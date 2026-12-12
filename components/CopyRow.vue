<template>
  <div class="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-0">
    <div class="min-w-0">
      <p class="text-xs font-semibold uppercase tracking-wide text-slate-600">{{ label }}</p>
      <p class="break-words text-slate-900">{{ value || '—' }}</p>
    </div>
    <button type="button" class="btn-secondary btn-sm shrink-0" :aria-label="`${$t('portal.copy')} ${label}`" :disabled="!value" @click="copy">
      {{ copied ? $t('portal.copied') : $t('portal.copy') }}
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ label: string; value: string }>()
const copied = ref(false)
const { show } = useToast()
const { t } = useI18n()
async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
  } catch {
    // Fallback for older WebViews without the async clipboard API.
    const ta = document.createElement('textarea')
    ta.value = props.value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  copied.value = true
  show(`${t('portal.copied')}: ${props.label}`)
  setTimeout(() => (copied.value = false), 2000)
}
</script>
