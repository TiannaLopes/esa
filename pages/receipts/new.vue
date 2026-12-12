<template>
  <div class="space-y-4">
    <NuxtLink to="/receipts">← {{ $t('common.back') }}</NuxtLink>
    <h1>{{ $t('receipts.new') }}</h1>
    <div v-if="students.length" class="card">
      <ReceiptForm :students="students" @save="save" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import type { ReceiptDraft, Student } from '~/lib/types'

const { t } = useI18n()
useHead({ title: () => t('receipts.new') })
const { show } = useToast()
const students = useLive(() => db().students.toArray(), [] as Student[])

async function save(draft: ReceiptDraft) {
  const id = await saveReceipt({ ...draft, status: 'draft', appealCount: 0 })
  show(t('receipts.saved'))
  navigateTo(`/receipts/${id}`, { replace: true })
}
</script>
