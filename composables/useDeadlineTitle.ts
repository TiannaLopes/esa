import { getProgram, localized } from '~/lib/programs'
import type { Deadline } from '~/lib/types'

/** Rule-based deadlines are shown in the current language; custom ones show what the parent typed. */
export function useDeadlineTitle() {
  const { locale } = useI18n()
  return (d: Deadline) => {
    if (d.programId && d.ruleKey) {
      const rule = getProgram(d.programId).deadlines.find((r) => r.key === d.ruleKey)
      if (rule) return localized(rule as unknown as Record<string, unknown>, 'title', locale.value)
    }
    return d.title
  }
}
