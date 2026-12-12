<template>
  <span v-if="verified" class="badge bg-emerald-100 text-emerald-900">✓ {{ $t('rules.verified') }}</span>
  <span v-else class="badge bg-amber-100 text-amber-900">! {{ $t('rules.verify') }}</span>
</template>

<script setup lang="ts">
defineProps<{ verified: boolean }>()
</script>
