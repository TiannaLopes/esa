<template>
  <div class="space-y-4">
    <h1>{{ $t('therapy.title') }}</h1>
    <p class="text-slate-700">{{ $t('therapy.intro') }}</p>
    <p v-if="!eligible.length" class="card">{{ $t('therapy.none') }}</p>

    <template v-else>
      <section class="card" aria-labelledby="th-add">
        <h2 id="th-add" class="mb-3">{{ $t('therapy.add') }}</h2>
        <form class="grid gap-3 sm:grid-cols-2" novalidate @submit.prevent="add">
          <div>
            <label for="th-s" class="label">{{ $t('receipts.student') }}</label>
            <select id="th-s" v-model.number="form.studentId" class="input">
              <option v-for="s in eligible" :key="s.id" :value="s.id">{{ s.firstName }}</option>
            </select>
          </div>
          <div>
            <label for="th-d" class="label">{{ $t('therapy.date') }}</label>
            <input id="th-d" v-model="form.date" type="date" class="input" required>
          </div>
          <div>
            <label for="th-p" class="label">{{ $t('therapy.provider') }}</label>
            <input id="th-p" v-model.trim="form.provider" class="input" required>
          </div>
          <div>
            <label for="th-sv" class="label">{{ $t('therapy.service') }}</label>
            <input id="th-sv" v-model.trim="form.service" class="input" required>
          </div>
          <div>
            <label for="th-m" class="label">{{ $t('therapy.minutes') }}</label>
            <input id="th-m" v-model.number="form.minutes" type="number" min="0" inputmode="numeric" class="input">
          </div>
          <div>
            <label for="th-c" class="label">{{ $t('therapy.cost') }}</label>
            <input id="th-c" v-model="form.cost" class="input" inputmode="decimal">
          </div>
          <p v-if="error" class="error sm:col-span-2" role="alert">{{ error }}</p>
          <div class="sm:col-span-2"><button type="submit" class="btn-primary">{{ $t('therapy.add') }}</button></div>
        </form>
      </section>

      <section v-for="m in months" :key="m.key" class="card" :aria-labelledby="`m-${m.key}`">
        <h2 :id="`m-${m.key}`">{{ $t('therapy.monthTotal', { month: month(m.key), sessions: m.items.length, minutes: m.minutes, cost: money(m.cost) }) }}</h2>
        <ul class="mt-2 divide-y divide-slate-100">
          <li v-for="s in m.items" :key="s.id" class="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>{{ date(s.date) }} · {{ studentName(s.studentId) }} · {{ s.service }} · {{ s.provider }} · {{ s.minutes }} min · {{ money(s.costCents) }}</span>
            <button type="button" class="btn-danger btn-sm" :aria-label="`${$t('therapy.delete')}: ${s.service} ${date(s.date)}`" @click="remove(s.id!)">{{ $t('therapy.delete') }}</button>
          </li>
        </ul>
      </section>
      <p v-if="!months.length" class="card text-slate-600">{{ $t('therapy.empty') }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { parseCents } from '~/lib/money'
import { getProgram } from '~/lib/programs'
import type { Student, TherapySession } from '~/lib/types'

const { t } = useI18n()
useHead({ title: () => t('therapy.title') })
const { money, date, month } = useFmt()
const { show } = useToast()
const data = useLive(async () => ({ students: await db().students.toArray(), sessions: await db().therapy.orderBy('date').reverse().toArray() }), { students: [] as Student[], sessions: [] as TherapySession[] })
const eligible = computed(() => data.value.students.filter((s) => getProgram(s.programId).features?.therapyLog))
const studentName = (id: number) => data.value.students.find((s) => s.id === id)?.firstName ?? ''
const months = computed(() => {
  const map = new Map<string, TherapySession[]>()
  for (const s of data.value.sessions) map.set(s.date.slice(0, 7), [...(map.get(s.date.slice(0, 7)) ?? []), s])
  return [...map.entries()].map(([key, items]) => ({ key, items, minutes: items.reduce((t, s) => t + s.minutes, 0), cost: items.reduce((t, s) => t + s.costCents, 0) }))
})

const form = reactive({ studentId: 0, date: today(), provider: '', service: '', minutes: 60, cost: '' })
watch(eligible, (e) => { if (!form.studentId && e[0]) form.studentId = e[0].id! }, { immediate: true })
const error = ref('')
async function add() {
  const cost = form.cost === '' ? 0 : parseCents(form.cost)
  if (!form.provider || !form.service || !form.date || cost === null) { error.value = cost === null ? t('receipts.badTotal') : t('receipts.required'); return }
  error.value = ''
  await db().therapy.add({ studentId: form.studentId, date: form.date, provider: form.provider, service: form.service, minutes: Number(form.minutes) || 0, costCents: cost, receiptId: null })
  form.provider = ''; form.service = ''; form.cost = ''
  show(t('therapy.added'))
}
const remove = (id: number) => db().therapy.delete(id)
</script>
