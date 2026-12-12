import { formatCents } from '~/lib/money'
import { getCategory, getProgram, localized } from '~/lib/programs'
import type { ProgramId } from '~/lib/types'

export function useFmt() {
  const { locale, t } = useI18n()
  const money = (cents: number) => formatCents(cents, locale.value)
  const date = (iso?: string | null) => {
    if (!iso) return ''
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
    return new Intl.DateTimeFormat(locale.value === 'es' ? 'es-US' : 'en-US', { dateStyle: 'medium' }).format(new Date(y!, m! - 1, d!))
  }
  const month = (ym: string) => {
    const [y, m] = ym.split('-').map(Number)
    return new Intl.DateTimeFormat(locale.value === 'es' ? 'es-US' : 'en-US', { month: 'long', year: 'numeric' }).format(new Date(y!, m! - 1, 1))
  }
  const categoryName = (programId: ProgramId, id: string | null) => {
    const c = getCategory(programId, id)
    return c ? localized(c as unknown as Record<string, unknown>, 'name', locale.value) : t('receipts.uncategorized')
  }
  const programName = (id: ProgramId) => t(`programs.${id}`)
  const portalName = (id: ProgramId) => getProgram(id).portal.name
  return { money, date, month, categoryName, programName, portalName, locale }
}

/** Simple app-wide announcements for a polite aria-live region. */
export function useToast() {
  const message = useState<string>('toast', () => '')
  let timer: ReturnType<typeof setTimeout> | undefined
  const show = (text: string) => {
    message.value = ''
    nextTick(() => (message.value = text))
    clearTimeout(timer)
    timer = setTimeout(() => (message.value = ''), 4000)
  }
  return { message, show }
}
