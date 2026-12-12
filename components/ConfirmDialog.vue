<template>
  <!-- Native <dialog> with showModal(): traps focus, closes on Escape, and is announced by screen readers. -->
  <dialog ref="el" class="w-[min(92vw,28rem)] rounded-xl p-0 shadow-xl backdrop:bg-slate-900/50" aria-labelledby="confirm-msg" @cancel.prevent="close(false)">
    <div class="space-y-4 p-5">
      <p id="confirm-msg" class="text-base text-slate-900">{{ state.message }}</p>
      <div class="flex flex-wrap justify-end gap-2">
        <button ref="cancelBtn" type="button" class="btn-secondary" @click="close(false)">{{ $t('common.cancel') }}</button>
        <button type="button" :class="state.danger ? 'btn-danger' : 'btn-primary'" @click="close(true)">{{ state.confirmLabel }}</button>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
const { state, close } = useConfirm()
const el = ref<HTMLDialogElement | null>(null)
const cancelBtn = ref<HTMLButtonElement | null>(null)
let returnFocus: HTMLElement | null = null

watch(() => state.value.open, (open) => {
  const d = el.value
  if (!d) return
  if (open && !d.open) {
    returnFocus = document.activeElement as HTMLElement | null
    d.showModal()
    // Safe default: focus Cancel, so an accidental Enter never deletes anything.
    nextTick(() => cancelBtn.value?.focus())
  } else if (!open && d.open) {
    d.close()
    returnFocus?.focus?.()
  }
})
</script>
