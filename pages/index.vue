<template>
  <div v-if="count === 0" class="space-y-6">
    <section class="space-y-3 pt-2">
      <h1 class="text-3xl">{{ $t('landing.title') }}</h1>
      <p class="text-lg text-slate-700">{{ $t('landing.subtitle') }}</p>
      <NuxtLink to="/onboarding" class="btn-primary text-lg">{{ $t('landing.cta') }}</NuxtLink>
      <p class="text-sm text-slate-600">{{ $t('landing.free') }} {{ $t('app.localOnly') }}</p>
    </section>
    <ul class="grid gap-3 sm:grid-cols-3">
      <li v-for="n in [1, 2, 3]" :key="n" class="card">
        <h2>{{ $t(`landing.b${n}Title`) }}</h2>
        <p class="mt-1 text-slate-700">{{ $t(`landing.b${n}`) }}</p>
      </li>
    </ul>
  </div>
  <p v-else class="text-slate-600">{{ $t('common.loading') }}</p>
</template>

<script setup lang="ts">
import { db } from '~/lib/db'

const count = useLive(() => db().students.count(), -1)
watch(count, (c) => { if (c > 0) navigateTo('/dashboard', { replace: true }) })
</script>
