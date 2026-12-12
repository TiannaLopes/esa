<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const { locale, t } = useI18n()
// Keep <html lang> and the page title in sync with the chosen language (screen readers rely on it).
useHead(() => ({ htmlAttrs: { lang: locale.value === 'es' ? 'es' : 'en' }, titleTemplate: (title?: string) => (title ? `${title} · ${t('app.name')}` : t('app.name')) }))
</script>
