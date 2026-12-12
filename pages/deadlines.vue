<template>
  <div class="space-y-4">
    <h1>{{ $t('deadlines.title') }}</h1>
    <p class="text-sm text-slate-700">{{ $t('deadlines.remindNote') }}</p>

    <section v-for="g in groups" :key="g.key" class="card" :aria-labelledby="`dg-${g.key}`">
      <h2 :id="`dg-${g.key}`" :class="g.key === 'overdue' ? 'text-red-800' : ''">{{ $t(`deadlines.${g.key}`) }} ({{ g.items.length }})</h2>
      <ul v-if="g.items.length" class="mt-2 divide-y divide-slate-100">
        <li v-for="d in g.items" :key="d.id" class="flex flex-wrap items-center justify-between gap-2 py-2">
          <div class="min-w-0">
            <p class="font-medium" :class="d.done ? 'text-slate-500 line-through' : ''">{{ title(d) }}</p>
            <p class="text-sm text-slate-700">
              {{ date(d.dueDate) }} · {{ studentName(d.studentId) || $t('deadlines.everyone') }} ·
              {{ d.ruleKey ? $t('deadlines.fromRules') : $t('deadlines.custom') }}
              <VerifyBadge v-if="d.ruleKey && !ruleVerified(d)" :verified="false" />
            </p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn-secondary btn-sm" :aria-label="`${d.done ? $t('deadlines.undo') : $t('deadlines.markDone')}: ${title(d)}`" @click="toggle(d)">{{ d.done ? $t('deadlines.undo') : $t('deadlines.markDone') }}</button>
            <button v-if="!d.ruleKey" type="button" class="btn-danger btn-sm" :aria-label="`${$t('deadlines.delete')}: ${title(d)}`" @click="remove(d.id!)">{{ $t('deadlines.delete') }}</button>
          </div>
        </li>
      </ul>
      <p v-else class="mt-2 text-sm text-slate-600">{{ $t('deadlines.empty') }}</p>
    </section>

    <section class="card" aria-labelledby="add-dl">
      <h2 id="add-dl" class="mb-3">{{ $t('deadlines.add') }}</h2>
      <form class="grid gap-3 sm:grid-cols-3" @submit.prevent="add">
        <div class="sm:col-span-3">
          <label for="dl-t" class="label">{{ $t('deadlines.titleLabel') }}</label>
          <input id="dl-t" v-model.trim="form.title" class="input" required>
        </div>
        <div>
          <label for="dl-d" class="label">{{ $t('deadlines.due') }}</label>
          <input id="dl-d" v-model="form.dueDate" type="date" class="input" required>
        </div>
        <div>
          <label for="dl-s" class="label">{{ $t('deadlines.forStudent') }}</label>
          <select id="dl-s" v-model="form.studentId" class="input">
            <option :value="null">{{ $t('deadlines.everyone') }}</option>
            <option v-for="s in data.students" :key="s.id" :value="s.id">{{ s.firstName }}</option>
          </select>
        </div>
        <div class="flex items-end">
          <button type="submit" class="btn-primary w-full">{{ $t('deadlines.save') }}</button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { getProgram } from '~/lib/programs'
import type { Deadline, Student } from '~/lib/types'

const { t } = useI18n()
useHead({ title: () => t('deadlines.title') })
const { date } = useFmt()
const title = useDeadlineTitle()
const { show } = useToast()
const todayStr = today()

const data = useLive(async () => ({ students: await db().students.toArray(), deadlines: await db().deadlines.orderBy('dueDate').toArray() }), { students: [] as Student[], deadlines: [] as Deadline[] })
const studentName = (id: number | null) => data.value.students.find((s) => s.id === id)?.firstName ?? ''
const ruleVerified = (d: Deadline) => !!(d.programId && getProgram(d.programId).deadlines.find((r) => r.key === d.ruleKey)?.verified)
const groups = computed(() => [
  { key: 'overdue', items: data.value.deadlines.filter((d) => !d.done && d.dueDate < todayStr) },
  { key: 'upcoming', items: data.value.deadlines.filter((d) => !d.done && d.dueDate >= todayStr) },
  { key: 'done', items: data.value.deadlines.filter((d) => d.done) },
])

const form = reactive({ title: '', dueDate: '', studentId: null as number | null })
async function add() {
  if (!form.title || !form.dueDate) return
  await db().deadlines.add({ title: form.title, dueDate: form.dueDate, studentId: form.studentId, programId: null, ruleKey: null, done: false })
  form.title = ''; form.dueDate = ''
  show(t('deadlines.save') + ' ✓')
}
const toggle = (d: Deadline) => db().deadlines.update(d.id!, { done: !d.done })
const remove = (id: number) => db().deadlines.delete(id)
</script>
