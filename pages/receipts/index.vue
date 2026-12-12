<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1>{{ $t('receipts.title') }}</h1>
      <NuxtLink to="/receipts/new" class="btn-primary">+ {{ $t('receipts.new') }}</NuxtLink>
    </div>

    <div class="grid gap-3 sm:grid-cols-3" role="search">
      <div>
        <label for="f-q" class="label">{{ $t('receipts.search') }}</label>
        <input id="f-q" v-model="q" type="search" class="input">
      </div>
      <div>
        <label for="f-s" class="label">{{ $t('receipts.student') }}</label>
        <select id="f-s" v-model="studentFilter" class="input">
          <option value="">{{ $t('receipts.allStudents') }}</option>
          <option v-for="s in data.students" :key="s.id" :value="String(s.id)">{{ s.firstName }}</option>
        </select>
      </div>
      <div>
        <label for="f-st" class="label">{{ $t('status.current') }}</label>
        <select id="f-st" v-model="statusFilter" class="input">
          <option value="">{{ $t('receipts.allStatuses') }}</option>
          <option v-for="st in STATUSES" :key="st" :value="st">{{ $t(`status.${st}`) }}</option>
        </select>
      </div>
    </div>

    <p class="text-sm text-slate-700" aria-live="polite">{{ filtered.length }} {{ $t('common.of') }} {{ data.receipts.length }}</p>

    <p v-if="data.loaded && !data.receipts.length" class="card">{{ $t('receipts.empty') }}</p>
    <p v-else-if="data.loaded && !filtered.length" class="card">{{ $t('receipts.noMatch') }}</p>

    <ul class="space-y-2">
      <li v-for="r in filtered" :key="r.id">
        <NuxtLink :to="`/receipts/${r.id}`" class="card flex items-center justify-between gap-3 text-slate-900 no-underline hover:border-teal-400">
          <span class="min-w-0">
            <span class="block truncate font-semibold">{{ r.vendor }}</span>
            <span class="block text-sm text-slate-700">{{ date(r.purchaseDate) }} · {{ studentName(r.studentId) }} · {{ catName(r) }}</span>
          </span>
          <span class="flex shrink-0 flex-col items-end gap-1">
            <span class="font-bold">{{ money(r.totalCents) }}</span>
            <StatusBadge :status="r.status" />
          </span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { STATUSES } from '~/lib/status'
import type { Receipt, Student } from '~/lib/types'

const { t } = useI18n()
useHead({ title: () => t('receipts.title') })
const { money, date, categoryName } = useFmt()
const route = useRoute()
const q = ref('')
const studentFilter = ref(String(route.query.student ?? ''))
const statusFilter = ref(String(route.query.status ?? ''))

const data = useLive(async () => {
  const [students, receipts] = await Promise.all([db().students.toArray(), db().receipts.orderBy('purchaseDate').reverse().toArray()])
  return { students, receipts, loaded: true }
}, { students: [] as Student[], receipts: [] as Receipt[], loaded: false })

const studentName = (id: number) => data.value.students.find((s) => s.id === id)?.firstName ?? ''
const catName = (r: Receipt) => {
  const s = data.value.students.find((x) => x.id === r.studentId)
  return s ? categoryName(s.programId, r.categoryId) : ''
}
const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase()
  return data.value.receipts.filter((r) =>
    (!studentFilter.value || String(r.studentId) === studentFilter.value) &&
    (!statusFilter.value || r.status === statusFilter.value) &&
    (!needle || `${r.vendor} ${r.description}`.toLowerCase().includes(needle)))
})
</script>
