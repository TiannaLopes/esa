interface ConfirmState { open: boolean; message: string; confirmLabel: string; danger: boolean; resolve?: (ok: boolean) => void }

/**
 * In-app confirmation dialog (replaces window.confirm, which some WebViews and hosts block
 * and which can't be translated or styled). Rendered once by <ConfirmDialog /> in the layout.
 */
export function useConfirm() {
  const state = useState<ConfirmState>('confirm', () => ({ open: false, message: '', confirmLabel: '', danger: true }))
  const ask = (message: string, confirmLabel: string, danger = true) =>
    new Promise<boolean>((resolve) => {
      state.value = { open: true, message, confirmLabel, danger, resolve }
    })
  const close = (ok: boolean) => {
    const r = state.value.resolve
    state.value = { ...state.value, open: false, resolve: undefined }
    r?.(ok)
  }
  return { state, ask, close }
}
