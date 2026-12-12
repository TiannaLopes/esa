<template>
  <div class="space-y-4">
    <h1>{{ $t('status.title') }}</h1>
    <p class="text-slate-700">{{ $t('status.boardIntro') }}</p>
    <section v-for="g in groups" :id="g.status" :key="g.status" class="card scroll-mt-4" :aria-labelledby="`g-${g.status}`">
      <h2 :id="`g-${g.status}`" class="flex items-center gap-2">
        <StatusBadge :status="g.status" /> <span>({{ g.items.length }}) · {{ money(g.total) }}</span>
      </h2>
      <ul v-if="g.items.length" class="mt-2 divide-y divide-slate-100">
        <li v-for="r in g.items" :key="r.id">
          <NuxtLink :to="`/receipts/${r.id}`" class="flex justify-between gap-3 py-2 text-slate-900 no-underline hover:underline">
            <span class="min-w-0 truncate">{{ r.vendor }} · {{ studentName(r.studentId) }} · {{ date(r.purchaseDate) }}</span>
            <span class="shrink-0 font-semibold">{{ money(r.totalCents) }}</span>
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="mt-2 text-sm text-slate-600">{{ $t('status.empty') }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { STATUSES } from '~/lib/status'
import type { Receipt, Student } from '~/lib/types'

const { t } = useI18n()
useHead({ title: () => t('status.title') })
const { money, date } = useFmt()
const data = useLive(async () => ({ students: await db().students.toArray(), receipts: await db().receipts.toArray() }), { students: [] as Student[], receipts: [] as Receipt[] })
const studentName = (id: number) => data.value.students.find((s) => s.id === id)?.firstName ?? ''
const usesMarketplace = computed(() => data.value.students.some((s) => s.programId === 'tx-tefa'))
const groups = computed(() => STATUSES
  .filter((s) => s !== 'marketplace' || usesMarketplace.value)
  .map((status) => {
    const items = data.value.receipts.filter((r) => r.status === status).sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate))
    return { status, items, total: items.reduce((t, r) => t + r.totalCents, 0) }
  }))
</script>
