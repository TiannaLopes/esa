<template>
  <div class="space-y-4">
    <NuxtLink to="/receipts">← {{ $t('common.back') }}</NuxtLink>
    <p v-if="state.loaded && !receipt" class="card">{{ $t('receipts.noMatch') }}</p>

    <template v-if="receipt && student && program">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h1>{{ receipt.vendor }} · {{ money(receipt.totalCents) }}</h1>
        <StatusBadge :status="receipt.status" />
      </div>

      <!-- Portal copy helper -->
      <section class="card" aria-labelledby="pt-h">
        <h2 id="pt-h">{{ $t('portal.title', { portal: program.portal.name }) }}</h2>
        <p class="mb-2 text-sm text-slate-700">{{ $t('portal.intro') }}</p>
        <p v-if="program.spendingModel === 'marketplace'" class="mb-2 rounded-lg bg-sky-50 p-2 text-sm text-sky-900">{{ $t('portal.marketplace', { portal: program.portal.name }) }}</p>
        <CopyRow :label="$t('portal.student')" :value="student.firstName" />
        <CopyRow :label="$t('portal.category')" :value="receipt.categoryId ? categoryName(program.id, receipt.categoryId) : ''" />
        <CopyRow :label="$t('portal.vendor')" :value="receipt.vendor" />
        <CopyRow :label="$t('portal.date')" :value="usDate(receipt.purchaseDate)" />
        <CopyRow :label="$t('portal.amount')" :value="(receipt.totalCents / 100).toFixed(2)" />
        <CopyRow :label="$t('portal.description')" :value="receipt.description" />
        <div class="mt-3 flex flex-wrap gap-2">
          <a :href="program.portal.url" target="_blank" rel="noopener" class="btn-secondary btn-sm">{{ $t('portal.openPortal', { portal: program.portal.name }) }} <span class="sr-only">{{ $t('common.opensNewTab') }}</span></a>
          <button v-if="receipt.file" type="button" class="btn-secondary btn-sm" @click="openFile">{{ $t('receipts.viewFile') }}</button>
        </div>
        <img v-if="fileUrl && receipt.fileType?.startsWith('image/')" :src="fileUrl" :alt="`${$t('receipts.photo')}: ${receipt.vendor}`" class="mt-3 max-h-96 w-auto rounded-lg border border-slate-200">
      </section>

      <!-- Status -->
      <section class="card space-y-3" aria-labelledby="st-h">
        <h2 id="st-h">{{ $t('status.title') }}</h2>
        <p>{{ $t('status.current') }}: <StatusBadge :status="receipt.status" /></p>
        <div v-if="next.length" class="flex flex-wrap gap-2" role="group" :aria-label="$t('status.moveTo')">
          <span class="self-center text-sm font-semibold">{{ $t('status.moveTo') }}:</span>
          <button v-for="s in next" :key="s" type="button" class="btn-secondary btn-sm" @click="move(s)">{{ $t(`status.${s}`) }}</button>
        </div>
        <p v-else class="text-slate-600">{{ receipt.status === 'denied' ? $t('status.appealUsed') : $t('status.none') }}</p>

        <details class="rounded-lg border border-slate-200 p-3" :open="receipt.status === 'denied' || receipt.status === 'paid'">
        <summary class="cursor-pointer font-semibold">{{ $t('status.details') }}</summary>
        <form class="mt-3 grid gap-3 sm:grid-cols-2" @submit.prevent="saveDetails">
          <div>
            <label for="d-sub" class="label">{{ $t('status.submittedAt') }}</label>
            <input id="d-sub" v-model="details.submittedAt" type="date" class="input">
          </div>
          <div>
            <label for="d-ref" class="label">{{ $t('status.portalRef') }}</label>
            <input id="d-ref" v-model.trim="details.portalRef" class="input" autocomplete="off">
          </div>
          <div>
            <label for="d-paid" class="label">{{ $t('status.paidCents') }}</label>
            <input id="d-paid" v-model="details.paid" class="input" inputmode="decimal" autocomplete="off">
          </div>
          <div>
            <label for="d-paidat" class="label">{{ $t('status.paidAt') }}</label>
            <input id="d-paidat" v-model="details.paidAt" type="date" class="input">
          </div>
          <div v-if="receipt.status === 'denied' || receipt.status === 'appealed' || details.denialReason" class="sm:col-span-2">
            <label for="d-deny" class="label">{{ $t('status.denialReason') }}</label>
            <textarea id="d-deny" v-model="details.denialReason" class="input min-h-[72px]" />
          </div>
          <div class="sm:col-span-2">
            <button type="submit" class="btn-primary btn-sm">{{ $t('common.save') }}</button>
          </div>
        </form>
        </details>
      </section>

      <!-- Edit -->
      <section class="card" aria-labelledby="ed-h">
        <h2 id="ed-h" class="mb-3">{{ $t('receipts.edit') }}</h2>
        <ReceiptForm :key="formKey" :students="state.students" :initial="receipt" @save="saveEdit" />
      </section>

      <button type="button" class="btn-danger" @click="remove">{{ $t('receipts.delete') }}</button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import { centsToInput, parseCents } from '~/lib/money'
import { getProgram } from '~/lib/programs'
import { saveFile } from '~/lib/share'
import { nextStatuses, transition, TransitionError } from '~/lib/status'
import type { Receipt, ReceiptDraft, ReceiptStatus, Student } from '~/lib/types'

const { t } = useI18n()
const { money, categoryName } = useFmt()
const { show } = useToast()
const { ask } = useConfirm()
const route = useRoute()
const id = Number(route.params.id)
const formKey = ref(0)

const state = useLive(async () => {
  const [receipt, students] = await Promise.all([db().receipts.get(id), db().students.toArray()])
  return { receipt, students, loaded: true }
}, { receipt: undefined as Receipt | undefined, students: [] as Student[], loaded: false })

const receipt = computed(() => state.value.receipt)
const student = computed(() => state.value.students.find((s) => s.id === receipt.value?.studentId))
const program = computed(() => (student.value ? getProgram(student.value.programId) : null))
const marketplace = computed(() => program.value?.spendingModel === 'marketplace')
const next = computed(() => (receipt.value ? nextStatuses(receipt.value, marketplace.value) : []))
useHead({ title: () => receipt.value?.vendor ?? t('receipts.edit') })

const details = reactive({ submittedAt: '', portalRef: '', paid: '', paidAt: '', denialReason: '' })
watch(receipt, (r) => {
  if (!r) return
  details.submittedAt = r.submittedAt ?? ''
  details.portalRef = r.portalRef ?? ''
  details.paid = centsToInput(r.paidCents)
  details.paidAt = r.paidAt ?? ''
  details.denialReason = r.denialReason ?? ''
}, { immediate: true })

const fileUrl = ref<string | null>(null)
watch(() => receipt.value?.file, (f) => {
  if (fileUrl.value) URL.revokeObjectURL(fileUrl.value)
  fileUrl.value = f ? URL.createObjectURL(f) : null
}, { immediate: true })
onBeforeUnmount(() => { if (fileUrl.value) URL.revokeObjectURL(fileUrl.value) })

/** Portals usually expect MM/DD/YYYY. */
const usDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${m}/${d}/${y}` }

function openFile() {
  const r = receipt.value
  if (r?.file) saveFile(r.fileName || 'receipt', r.file)
}

async function move(to: ReceiptStatus) {
  if (!receipt.value) return
  try {
    const patch = transition(receipt.value, to, marketplace.value, today())
    await db().receipts.update(id, { ...patch, updatedAt: nowIso() })
    show(`${t('status.updated')}: ${t(`status.${to}`)}`)
  } catch (e) {
    show(e instanceof TransitionError && e.message === 'appeal_used' ? t('status.appealUsed') : t('status.notAllowed'))
  }
}

async function saveDetails() {
  const paid = details.paid === '' ? undefined : parseCents(details.paid)
  if (paid === null) { show(t('receipts.badTotal')); return }
  await db().receipts.update(id, {
    submittedAt: details.submittedAt || undefined, portalRef: details.portalRef || undefined,
    paidCents: paid, paidAt: details.paidAt || undefined, denialReason: details.denialReason || undefined, updatedAt: nowIso(),
  })
  show(t('receipts.saved'))
}

async function saveEdit(draft: ReceiptDraft) {
  await db().receipts.update(id, { ...draft, updatedAt: nowIso() })
  formKey.value++
  show(t('receipts.saved'))
}

async function remove() {
  if (!(await ask(t('receipts.deleteConfirm'), t('receipts.delete')))) return
  await db().receipts.delete(id)
  show(t('receipts.deleted'))
  navigateTo('/receipts', { replace: true })
}
</script>
