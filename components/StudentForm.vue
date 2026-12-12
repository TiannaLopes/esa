<template>
  <form class="space-y-4" novalidate @submit.prevent="submit">
    <div>
      <label :for="`${uid}-name`" class="label">{{ $t('student.firstName') }}</label>
      <input :id="`${uid}-name`" v-model.trim="form.firstName" class="input" autocomplete="off" required :aria-describedby="`${uid}-name-help`" :aria-invalid="!!errors.firstName">
      <p :id="`${uid}-name-help`" class="help">{{ $t('student.firstNameHelp') }}</p>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label :for="`${uid}-grade`" class="label">{{ $t('student.grade') }}</label>
        <select :id="`${uid}-grade`" v-model="form.grade" class="input">
          <option value="PK">{{ $t('student.gradePreK') }}</option>
          <option value="K">{{ $t('student.gradeK') }}</option>
          <option v-for="g in 12" :key="g" :value="String(g)">{{ g }}</option>
        </select>
      </div>
      <div>
        <label :for="`${uid}-county`" class="label">{{ $t('student.county') }}</label>
        <input :id="`${uid}-county`" v-model.trim="form.county" class="input" autocomplete="off">
      </div>
    </div>
    <div>
      <label :for="`${uid}-program`" class="label">{{ $t('student.program') }}</label>
      <select :id="`${uid}-program`" v-model="form.programId" class="input">
        <option v-for="p in programs" :key="p.id" :value="p.id">{{ $t(`programs.${p.id}`) }}</option>
      </select>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label :for="`${uid}-year`" class="label">{{ $t('student.schoolYear') }}</label>
        <select :id="`${uid}-year`" v-model="form.schoolYear" class="input">
          <option value="2026-27">2026-27</option>
          <option value="2027-28">2027-28</option>
        </select>
      </div>
      <div>
        <label :for="`${uid}-award`" class="label">{{ $t('student.award') }}</label>
        <input :id="`${uid}-award`" v-model="form.award" class="input" inputmode="decimal" autocomplete="off" :aria-describedby="`${uid}-award-help`" :aria-invalid="!!errors.award">
        <p :id="`${uid}-award-help`" class="help">{{ $t('student.awardHelp') }}</p>
      </div>
    </div>
    <p v-if="errorText" class="error" role="alert">{{ errorText }}</p>
    <div class="flex flex-wrap gap-2">
      <button type="submit" class="btn-primary">{{ submitLabel || $t('student.save') }}</button>
      <button v-if="cancelable" type="button" class="btn-secondary" @click="$emit('cancel')">{{ $t('common.cancel') }}</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { listPrograms } from '~/lib/programs'
import { centsToInput, parseCents } from '~/lib/money'
import type { ProgramId, Student } from '~/lib/types'

const props = defineProps<{ initial?: Partial<Student>; submitLabel?: string; cancelable?: boolean }>()
const emit = defineEmits<{ save: [Omit<Student, 'id' | 'createdAt'>]; cancel: [] }>()
const { t } = useI18n()
const uid = useId()
const programs = listPrograms()

const form = reactive({
  firstName: props.initial?.firstName ?? '',
  grade: props.initial?.grade ?? 'K',
  county: props.initial?.county ?? '',
  programId: (props.initial?.programId ?? 'fl-pep') as ProgramId,
  schoolYear: props.initial?.schoolYear ?? '2026-27',
  award: centsToInput(props.initial?.awardCents),
})
const errors = reactive({ firstName: false, award: false })
const errorText = ref('')

function submit() {
  const cents = form.award === '' ? 0 : parseCents(form.award)
  errors.firstName = !form.firstName
  errors.award = cents === null
  if (errors.firstName || errors.award) {
    errorText.value = errors.firstName ? t('student.nameRequired') : t('receipts.badTotal')
    return
  }
  errorText.value = ''
  emit('save', { firstName: form.firstName, grade: form.grade, county: form.county, programId: form.programId, schoolYear: form.schoolYear, awardCents: cents! })
}
</script>
