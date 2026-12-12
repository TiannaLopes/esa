<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1>{{ $t('dashboard.title') }}</h1>
      <NuxtLink to="/receipts/new" class="btn-primary">+ {{ $t('dashboard.addReceipt') }}</NuxtLink>
    </div>

    <div v-if="loaded && !students.length" class="card space-y-3">
      <p>{{ $t('dashboard.empty') }}</p>
      <NuxtLink to="/onboarding" class="btn-primary">{{ $t('dashboard.setup') }}</NuxtLink>
    </div>

    <section v-for="s in cards" :key="s.student.id" class="card space-y-4" :aria-labelledby="`st-${s.student.id}`">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 :id="`st-${s.student.id}`" class="text-xl">{{ s.student.firstName }}</h2>
        <span class="badge bg-teal-100 text-teal-900">{{ programName(s.student.programId) }} · {{ s.student.schoolYear }}</span>
      </div>

      <ProgressBar :value="s.sum.spentCents + s.sum.pendingCents" :max="s.sum.awardedCents" :label="$t('dashboard.used', { percent: pct(s.sum.spentCents + s.sum.pendingCents, s.sum.awardedCents) })" />

      <dl class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div v-for="item in statItems(s.sum)" :key="item.k" class="rounded-lg bg-slate-50 p-3">
          <dt class="text-sm text-slate-700">{{ $t(`dashboard.${item.k}`) }}</dt>
          <dd class="text-lg font-bold" :class="item.k === 'remaining' && item.v < 0 ? 'text-red-800' : 'text-slate-900'">{{ money(item.v) }}</dd>
        </div>
      </dl>

      <p v-for="w in s.sum.capWarnings" :key="w.key" class="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900" role="note">
        {{ $t('dashboard.capWarning', { amount: money(w.amountCents), program: programName(s.student.programId) }) }}
      </p>

      <div v-if="Object.keys(s.sum.byCategory).length">
        <h3 class="font-semibold">{{ $t('dashboard.byCategory') }}</h3>
        <ul class="mt-1 divide-y divide-slate-100">
          <li v-for="[cat, cents] in sortedCats(s.sum.byCategory)" :key="cat" class="flex justify-between gap-2 py-1.5">
            <span>{{ categoryName(s.student.programId, cat === 'uncategorized' ? null : cat) }}</span>
            <span class="font-medium">{{ money(cents) }}</span>
          </li>
        </ul>
      </div>

      <details class="rounded-lg border border-slate-200 p-3">
        <summary class="cursor-pointer font-semibold">{{ $t('dashboard.deposits') }}</summary>
        <ul class="mt-2 space-y-2">
          <li v-for="d in depositsFor(s.student.id!)" :key="d.id" class="flex items-center justify-between gap-2">
            <span>{{ date(d.expectedDate) }} — {{ money(d.expectedCents) }}</span>
            <label class="flex items-center gap-2 text-sm">
              <input type="checkbox" class="h-5 w-5 accent-teal-700" :checked="d.received" @change="toggleDeposit(d.id!, ($event.target as HTMLInputElement).checked)">
              {{ $t('dashboard.markReceived') }}
            </label>
          </li>
        </ul>
      </details>
    </section>

    <section v-if="students.length" class="card" aria-labelledby="dl-h">
      <h2 id="dl-h">{{ $t('dashboard.nextDeadlines') }}</h2>
      <ul v-if="nextDeadlines.length" class="mt-2 divide-y divide-slate-100">
        <li v-for="d in nextDeadlines" :key="d.id" class="flex justify-between gap-3 py-2">
          <span>{{ deadlineTitle(d) }}<span v-if="studentName(d.studentId)" class="text-slate-600"> · {{ studentName(d.studentId) }}</span></span>
          <span class="shrink-0 font-medium" :class="d.dueDate < todayStr ? 'text-red-800' : ''">{{ date(d.dueDate) }}</span>
        </li>
      </ul>
      <p v-else class="mt-2 text-slate-600">{{ $t('deadlines.empty') }}</p>
      <NuxtLink to="/deadlines" class="mt-2 inline-block">{{ $t('deadlines.title') }} →</NuxtLink>
    </section>

    <section v-if="students.length" class="card" aria-labelledby="na-h">
      <h2 id="na-h">{{ $t('dashboard.needsAction') }}</h2>
      <ul class="mt-2 space-y-1">
        <li v-if="draftCount"><NuxtLink to="/status#draft">{{ $t('dashboard.drafts', { count: draftCount }) }}</NuxtLink></li>
        <li v-if="deniedCount"><NuxtLink to="/status#denied">{{ $t('dashboard.denied', { count: deniedCount }) }}</NuxtLink></li>
        <li v-if="!draftCount && !deniedCount" class="text-slate-600">{{ $t('dashboard.nothing') }}</li>
      </ul>
    </section>

    <NuxtLink v-if="hasTherapy" to="/therapy" class="btn-secondary">{{ $t('nav.therapy') }}</NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { summarize, type BudgetSummary } from '~/lib/budget'
import { getProgram } from '~/lib/programs'
import type { Deadline, Deposit, Receipt, Student } from '~/lib/types'

const { t } = useI18n()
useHead({ title: () => t('dashboard.title') })
const { money, date, categoryName, programName } = useFmt()
const deadlineTitle = useDeadlineTitle()
const todayStr = today()

const data = useLive(async () => {
  const d = db()
  const [students, receipts, deposits, deadlines] = await Promise.all([d.students.toArray(), d.receipts.toArray(), d.deposits.toArray(), d.deadlines.toArray()])
  return { students, receipts, deposits, deadlines, loaded: true }
}, { students: [] as Student[], receipts: [] as Receipt[], deposits: [] as Deposit[], deadlines: [] as Deadline[], loaded: false })

const students = computed(() => data.value.students)
const loaded = computed(() => data.value.loaded)
const cards = computed(() => students.value.map((student) => ({
  student,
  sum: summarize(student, getProgram(student.programId), data.value.receipts, data.value.deposits),
})))
const statItems = (s: BudgetSummary) => [
  { k: 'awarded', v: s.awardedCents },
  { k: 'deposited', v: s.depositedCents },
  { k: 'spent', v: s.spentCents },
  { k: 'pending', v: s.pendingCents },
  { k: 'notSubmitted', v: s.notSubmittedCents },
  { k: 'remaining', v: s.remainingCents },
]
const pct = (v: number, max: number) => (max > 0 ? Math.round((v / max) * 100) : 0)
const sortedCats = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1])
const depositsFor = (id: number) => data.value.deposits.filter((d) => d.studentId === id).sort((a, b) => a.expectedDate.localeCompare(b.expectedDate))
const toggleDeposit = (id: number, received: boolean) => db().deposits.update(id, { received })
const nextDeadlines = computed(() => data.value.deadlines.filter((d) => !d.done).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5))
const studentName = (id: number | null) => students.value.find((s) => s.id === id)?.firstName ?? ''
const draftCount = computed(() => data.value.receipts.filter((r) => r.status === 'draft' || r.status === 'ready').length)
const deniedCount = computed(() => data.value.receipts.filter((r) => r.status === 'denied' && r.appealCount < 1).length)
const hasTherapy = computed(() => students.value.some((s) => getProgram(s.programId).features?.therapyLog))

watch(() => data.value.loaded && data.value.students.length === 0, (empty) => { if (empty) navigateTo('/', { replace: true }) })
</script>
