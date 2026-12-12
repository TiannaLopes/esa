<template>
  <div>
    <div class="h-3 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" :aria-valuenow="pct" aria-valuemin="0" aria-valuemax="100" :aria-label="label">
      <div class="h-full rounded-full bg-teal-700" :style="{ width: `${pct}%` }" />
    </div>
    <p class="mt-1 text-sm text-slate-700">{{ label }}</p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ value: number; max: number; label: string }>()
const pct = computed(() => (props.max > 0 ? Math.min(100, Math.max(0, Math.round((props.value / props.max) * 100))) : 0))
</script>
