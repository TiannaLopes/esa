<template>
  <span class="badge" :class="cls">{{ icon }} {{ $t(`suggest.${hint}`) }}</span>
</template>

<script setup lang="ts">
import type { EligibilityHint } from '~/lib/types'

const props = defineProps<{ hint: EligibilityHint }>()
const cls = computed(() => ({ likely: 'bg-emerald-100 text-emerald-900', check: 'bg-amber-100 text-amber-900', unlikely: 'bg-red-100 text-red-900' }[props.hint]))
const icon = computed(() => ({ likely: '✓', check: '?', unlikely: '✕' }[props.hint]))
</script>
