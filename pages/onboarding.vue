<template>
  <div class="space-y-5">
    <h1>{{ $t('onboarding.title') }}</h1>
    <p class="text-slate-700">{{ $t('onboarding.intro') }}</p>

    <div class="card">
      <label class="flex items-start gap-3">
        <input v-model="ack" type="checkbox" class="mt-1 h-5 w-5 shrink-0 accent-teal-700">
        <span>{{ $t('onboarding.ack') }}</span>
      </label>
    </div>

    <section v-if="students.length" class="card" aria-labelledby="added-h">
      <h2 id="added-h">{{ $t('onboarding.added') }}</h2>
      <ul class="mt-2 space-y-1">
        <li v-for="s in students" :key="s.id">{{ s.firstName }} — {{ $t(`programs.${s.programId}`) }}</li>
      </ul>
    </section>

    <section class="card" aria-labelledby="add-h">
      <h2 id="add-h" class="mb-3">{{ students.length ? $t('onboarding.addAnother') : $t('student.add') }}</h2>
      <StudentForm :key="formKey" :submit-label="$t('student.add')" @save="add" />
    </section>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button type="button" class="btn-primary w-full sm:w-auto" @click="finish">{{ $t('onboarding.finish') }}</button>
  </div>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'
import type { Student } from '~/lib/types'

const { t } = useI18n()
useHead({ title: () => t('onboarding.title') })
const ack = ref(false)
const error = ref('')
const formKey = ref(0)
const students = useLive(() => db().students.toArray(), [] as Student[])
const { show } = useToast()

async function add(s: Omit<Student, 'id' | 'createdAt'>) {
  if (!ack.value) { error.value = t('onboarding.ack'); return }
  error.value = ''
  await addStudent(s)
  formKey.value++
  show(`${s.firstName} ✓`)
}

async function finish() {
  if (!ack.value) { error.value = t('onboarding.ack'); return }
  if (!students.value.length) { error.value = t('onboarding.needOne'); return }
  await db().settings.put({ key: 'acknowledgedDisclaimer', value: new Date().toISOString() })
  navigateTo('/dashboard')
}
</script>
