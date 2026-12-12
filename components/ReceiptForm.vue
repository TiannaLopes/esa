<template>
  <form class="space-y-4" novalidate @submit.prevent="submit">
    <div>
      <label for="r-student" class="label">{{ $t('receipts.student') }}</label>
      <select id="r-student" v-model.number="form.studentId" class="input" required>
        <option v-for="s in students" :key="s.id" :value="s.id">{{ s.firstName }} ({{ $t(`programs.${s.programId}`) }})</option>
      </select>
    </div>

    <fieldset class="space-y-2">
      <legend class="label">{{ $t('receipts.photo') }} <span class="font-normal text-slate-600">({{ $t('common.optional') }})</span></legend>
      <div class="flex flex-wrap gap-2">
        <label class="btn-secondary cursor-pointer">
          📷 {{ $t('receipts.takePhoto') }}
          <input type="file" accept="image/*" capture="environment" class="sr-only" @change="onFile">
        </label>
        <label class="btn-secondary cursor-pointer">
          📎 {{ $t('receipts.chooseFile') }}
          <input type="file" accept="image/jpeg,image/png,image/heic,image/heif,image/webp,application/pdf" class="sr-only" @change="onFile">
        </label>
      </div>
      <p class="help">{{ $t('receipts.fileHelp') }}</p>
      <p v-if="fileError" class="error" role="alert">{{ fileError }}</p>
      <div v-if="form.file" class="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-2">
        <img v-if="previewUrl && form.fileType?.startsWith('image/')" :src="previewUrl" :alt="form.fileName || ''" class="h-20 w-20 rounded object-cover">
        <span class="break-all text-sm">{{ form.fileName }}</span>
        <button type="button" class="btn-danger btn-sm" @click="clearFile">{{ $t('receipts.removeFile') }}</button>
      </div>
    </fieldset>

    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label for="r-vendor" class="label">{{ $t('receipts.vendor') }}</label>
        <input id="r-vendor" v-model.trim="form.vendor" class="input" autocomplete="off" required :aria-invalid="tried && !form.vendor">
      </div>
      <div>
        <label for="r-date" class="label">{{ $t('receipts.date') }}</label>
        <input id="r-date" v-model="form.purchaseDate" type="date" class="input" required :aria-invalid="tried && !form.purchaseDate">
      </div>
    </div>
    <div>
      <label for="r-total" class="label">{{ $t('receipts.total') }}</label>
      <input id="r-total" v-model="form.total" class="input" inputmode="decimal" autocomplete="off" required :aria-invalid="tried && totalCents === null" placeholder="24.99">
    </div>
    <div>
      <label for="r-desc" class="label">{{ $t('receipts.description') }}</label>
      <textarea id="r-desc" v-model="form.description" class="input min-h-[88px]" aria-describedby="r-desc-help" />
      <p id="r-desc-help" class="help">{{ $t('receipts.descriptionHelp') }}</p>
    </div>

    <section v-if="program" class="rounded-lg border border-teal-200 bg-teal-50 p-3" aria-labelledby="sg-h" aria-live="polite">
      <h2 id="sg-h" class="text-base">{{ $t('suggest.title') }}</h2>
      <template v-if="suggestion.categoryId">
        <p class="mt-1 font-semibold">{{ categoryName(program.id, suggestion.categoryId) }}</p>
        <p class="text-sm text-slate-700">{{ $t('suggest.because', { words: suggestion.matched.join(', ') }) }} · {{ $t('suggest.confidence', { level: $t(`suggest.${suggestion.confidence}`) }) }}</p>
        <button v-if="form.categoryId !== suggestion.categoryId" type="button" class="btn-secondary btn-sm mt-2" @click="useSuggestion">{{ $t('suggest.use') }}</button>
      </template>
      <p v-else class="mt-1 text-sm">{{ suggestion.hint === 'unlikely' ? $t('suggest.because', { words: suggestion.matched.join(', ') }) : $t('suggest.none') }}</p>
      <p class="mt-2"><HintBadge :hint="suggestion.hint" /></p>
      <p class="help">{{ $t('suggest.hintNote') }} <NuxtLink to="/rules">{{ $t('suggest.guide') }}</NuxtLink></p>
    </section>

    <div v-if="program">
      <label for="r-cat" class="label">{{ $t('receipts.category') }}</label>
      <select id="r-cat" v-model="form.categoryId" class="input" @change="form.categorySource = 'manual'">
        <option :value="null">{{ $t('receipts.chooseCategory') }}</option>
        <option v-for="c in program.categories" :key="c.id" :value="c.id">{{ categoryName(program.id, c.id) }}</option>
      </select>
    </div>

    <p v-if="formError" class="error" role="alert">{{ formError }}</p>
    <button type="submit" class="btn-primary w-full sm:w-auto">{{ $t('receipts.save') }}</button>
  </form>
</template>

<script setup lang="ts">
import { suggestCategory } from '~/lib/categorizer'
import { centsToInput, parseCents } from '~/lib/money'
import { getProgram } from '~/lib/programs'
import type { Receipt, ReceiptDraft, Student } from '~/lib/types'

const props = defineProps<{ students: Student[]; initial?: Partial<Receipt> }>()
const emit = defineEmits<{ save: [ReceiptDraft] }>()
const { t } = useI18n()
const { categoryName } = useFmt()

const MAX_BYTES = 10 * 1024 * 1024
const ALLOWED = /^(image\/(jpeg|png|heic|heif|webp)|application\/pdf)$/

const form = reactive({
  studentId: props.initial?.studentId ?? props.students[0]?.id ?? 0,
  vendor: props.initial?.vendor ?? '',
  purchaseDate: props.initial?.purchaseDate ?? today(),
  total: centsToInput(props.initial?.totalCents),
  description: props.initial?.description ?? '',
  categoryId: (props.initial?.categoryId ?? null) as string | null,
  categorySource: (props.initial?.categorySource ?? null) as Receipt['categorySource'],
  file: props.initial?.file as Blob | undefined,
  fileName: props.initial?.fileName,
  fileType: props.initial?.fileType,
})
const tried = ref(false)
const fileError = ref('')
const formError = ref('')

const student = computed(() => props.students.find((s) => s.id === form.studentId))
const program = computed(() => (student.value ? getProgram(student.value.programId) : null))
const suggestion = computed(() => suggestCategory(student.value?.programId ?? 'fl-pep', form.vendor, form.description))
const totalCents = computed(() => parseCents(form.total))

// Fill the category from the suggestion until the parent picks one themselves.
watch(suggestion, (s) => {
  if (form.categorySource !== 'manual') {
    form.categoryId = s.categoryId
    form.categorySource = s.categoryId ? 'rules' : null
  }
})
watch(() => form.studentId, () => { if (form.categorySource === 'manual') form.categorySource = null })

const previewUrl = ref<string | null>(null)
watch(() => form.file, (f) => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = f ? URL.createObjectURL(f) : null
}, { immediate: true })
onBeforeUnmount(() => { if (previewUrl.value) URL.revokeObjectURL(previewUrl.value) })

function onFile(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  // Some phones report HEIC with an empty type; accept by extension.
  const type = f.type || (/\.(heic|heif)$/i.test(f.name) ? 'image/heic' : '')
  if (!ALLOWED.test(type)) { fileError.value = t('receipts.fileType'); return }
  if (f.size > MAX_BYTES) { fileError.value = t('receipts.fileTooBig'); return }
  fileError.value = ''
  form.file = f
  form.fileName = f.name
  form.fileType = type
}
function clearFile() { form.file = undefined; form.fileName = undefined; form.fileType = undefined }
function useSuggestion() { form.categoryId = suggestion.value.categoryId; form.categorySource = 'rules' }

function submit() {
  tried.value = true
  if (!form.vendor || !form.purchaseDate || !form.studentId) { formError.value = t('receipts.required'); return }
  if (totalCents.value === null) { formError.value = t('receipts.badTotal'); return }
  formError.value = ''
  emit('save', {
    studentId: form.studentId, vendor: form.vendor, purchaseDate: form.purchaseDate, totalCents: totalCents.value,
    description: form.description, categoryId: form.categoryId, categorySource: form.categorySource,
    file: form.file, fileName: form.fileName, fileType: form.fileType,
  })
}
</script>
