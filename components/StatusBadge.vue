<template>
  <span class="badge" :class="cls">{{ $t(`status.${status}`) }}</span>
</template>

<script setup lang="ts">
import type { ReceiptStatus } from '~/lib/types'

const props = defineProps<{ status: ReceiptStatus }>()
// Colors are always paired with the text label, so meaning never depends on color alone.
const cls = computed(() => ({
  draft: 'bg-slate-200 text-slate-800',
  ready: 'bg-sky-100 text-sky-900',
  submitted: 'bg-indigo-100 text-indigo-900',
  pending: 'bg-amber-100 text-amber-900',
  approved: 'bg-emerald-100 text-emerald-900',
  denied: 'bg-red-100 text-red-900',
  appealed: 'bg-orange-100 text-orange-900',
  paid: 'bg-emerald-700 text-white',
  marketplace: 'bg-emerald-700 text-white',
}[props.status]))
</script>
