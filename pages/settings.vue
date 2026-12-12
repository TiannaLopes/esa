<template>
  <div class="space-y-4">
    <h1>{{ $t('settings.title') }}</h1>

    <nav class="card" :aria-label="$t('nav.more')">
      <ul class="flex flex-wrap gap-2">
        <li v-if="hasTherapy"><NuxtLink to="/therapy" class="btn-secondary btn-sm">{{ $t('nav.therapy') }}</NuxtLink></li>
        <li><NuxtLink to="/rules" class="btn-secondary btn-sm">{{ $t('nav.rules') }}</NuxtLink></li>
        <li><NuxtLink to="/support" class="btn-secondary btn-sm">{{ $t('nav.support') }}</NuxtLink></li>
        <li><NuxtLink to="/privacy" class="btn-secondary btn-sm">{{ $t('nav.privacy') }}</NuxtLink></li>
      </ul>
    </nav>

    <section class="card space-y-3" aria-labelledby="s-st">
      <h2 id="s-st">{{ $t('settings.students') }}</h2>
      <ul class="divide-y divide-slate-100">
        <li v-for="s in students" :key="s.id" class="py-3">
          <div v-if="editing !== s.id" class="flex flex-wrap items-center justify-between gap-2">
            <span><strong>{{ s.firstName }}</strong> · {{ $t(`programs.${s.programId}`) }} · {{ s.schoolYear }} · {{ money(s.awardCents) }}</span>
            <span class="flex gap-2">
              <button type="button" class="btn-secondary btn-sm" :aria-label="`${$t('student.edit')} ${s.firstName}`" @click="editing = s.id!">{{ $t('student.edit') }}</button>
              <button type="button" class="btn-danger btn-sm" :aria-label="`${$t('student.delete')}: ${s.firstName}`" @click="removeStudent(s)">{{ $t('student.delete') }}</button>
            </span>
          </div>
          <StudentForm v-else :initial="s" cancelable @save="(v) => saveStudent(s.id!, v)" @cancel="editing = null" />
        </li>
      </ul>
      <details>
        <summary class="cursor-pointer font-semibold text-teal-800">+ {{ $t('student.add') }}</summary>
        <div class="mt-3"><StudentForm :key="addKey" :submit-label="$t('student.add')" @save="addNew" /></div>
      </details>
    </section>

    <section class="card space-y-3" aria-labelledby="s-rem">
      <h2 id="s-rem">{{ $t('reminders.title') }}</h2>
      <template v-if="reminders.native">
        <label class="flex items-start gap-3">
          <input v-model="rem.enabled" type="checkbox" class="mt-1 h-5 w-5" aria-describedby="rem-help" @change="saveReminders(true)">
          <span class="font-semibold">{{ $t('reminders.enable') }}</span>
        </label>
        <div v-if="rem.enabled">
          <label for="rem-when" class="label">{{ $t('reminders.when') }}</label>
          <select id="rem-when" v-model="rem.preset" class="input" @change="saveReminders(false)">
            <option v-for="p in presets" :key="p" :value="p">{{ $t(`reminders.presets.${p}`) }}</option>
          </select>
        </div>
        <p id="rem-help" class="help">{{ $t('reminders.help') }}</p>
        <p v-if="denied" role="alert" class="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">{{ $t('reminders.denied') }}</p>
      </template>
      <p v-else class="text-sm text-slate-700">{{ $t('reminders.webNote') }}</p>
      <button type="button" class="btn-secondary" aria-describedby="cal-help" @click="calendar">{{ $t('reminders.calendar') }}</button>
      <p id="cal-help" class="help">{{ $t('reminders.calendarHelp') }}</p>
    </section>

    <section class="card space-y-3" aria-labelledby="s-data">
      <h2 id="s-data">{{ $t('settings.data') }}</h2>
      <p class="text-sm text-slate-700">{{ $t('app.localOnly') }}</p>
      <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button type="button" class="btn-secondary" @click="exportCsv">{{ $t('settings.exportCsv') }}</button>
        <button type="button" class="btn-secondary" @click="exportBackup">{{ $t('settings.backup') }}</button>
        <label class="btn-secondary cursor-pointer">
          {{ $t('settings.restore') }}
          <input type="file" accept="application/json,.json" class="sr-only" @change="restore">
        </label>
      </div>
      <p class="help">{{ $t('settings.backupHelp') }}</p>
      <button type="button" class="btn-danger" @click="wipe">{{ $t('settings.deleteAll') }}</button>
    </section>

    <section class="card" aria-labelledby="s-about">
      <h2 id="s-about">{{ $t('settings.about') }}</h2>
      <p class="text-sm text-slate-700">{{ $t('settings.version', { version: config.version }) }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { getProgram } from '~/lib/programs'
import type { Student } from '~/lib/types'
import { DEFAULT_REMINDERS, REMINDER_PRESETS, type ReminderPreset, type ReminderSettings } from '~/lib/reminders'

const { t } = useI18n()
useHead({ title: () => t('settings.title') })
const config = useAppConfig()
const { money } = useFmt()
const { show } = useToast()
const { exportBackup, importBackup, exportCsv } = useBackup()
const { ask } = useConfirm()
const reminders = useReminders()
const presets = Object.keys(REMINDER_PRESETS) as ReminderPreset[]
const rem = ref<ReminderSettings>({ ...DEFAULT_REMINDERS })
const denied = ref(false)
onMounted(async () => { rem.value = await loadReminderSettings() })

async function saveReminders(askPermission: boolean) {
  denied.value = false
  if (rem.value.enabled && askPermission && !(await reminders.requestPermission())) {
    rem.value.enabled = false
    denied.value = true
  }
  const n = await reminders.save({ ...rem.value })
  show(rem.value.enabled ? t('reminders.scheduled', { n }, n) : t('reminders.off'))
}
async function calendar() {
  const n = await reminders.exportCalendar(7)
  show(t('reminders.calendarDone', { n }))
}
const students = useLive(() => db().students.toArray(), [] as Student[])
const hasTherapy = computed(() => students.value.some((s) => getProgram(s.programId).features?.therapyLog))
const editing = ref<number | null>(null)
const addKey = ref(0)

async function saveStudent(id: number, v: Omit<Student, 'id' | 'createdAt'>) {
  await updateStudent(id, v)
  editing.value = null
  show(t('student.save') + ' ✓')
}
async function addNew(v: Omit<Student, 'id' | 'createdAt'>) {
  await addStudent(v)
  addKey.value++
  show(`${v.firstName} ✓`)
}
async function removeStudent(s: Student) {
  if (!(await ask(t('student.deleteConfirm', { name: s.firstName }), t('student.delete')))) return
  await deleteStudent(s.id!)
}
async function restore(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f || !(await ask(t('settings.restoreConfirm'), t('settings.restore'), false))) return
  try {
    await importBackup(f)
    show(t('settings.restored'))
  } catch {
    show(t('settings.restoreError'))
  }
}
async function wipe() {
  if (await ask(t('settings.deleteAllConfirm'), t('settings.deleteAll'))) await deleteAllData()
}
</script>
