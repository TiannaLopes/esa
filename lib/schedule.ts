import type { DeadlineRule, Program } from './types'

/** "2026-27" -> { fall: 2026, spring: 2027 } */
export function schoolYearBounds(schoolYear: string): { fall: number; spring: number } {
  const m = /^(\d{4})-(\d{2,4})$/.exec(schoolYear.trim())
  if (!m) throw new Error(`Bad school year: ${schoolYear}`)
  const fall = Number(m[1])
  return { fall, spring: fall + 1 }
}

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`

/** Concrete due date for a deadline rule in a school year, or null if it can't be resolved. */
export function resolveDeadline(rule: DeadlineRule, schoolYear: string): string | null {
  if (rule.fixedDate) return rule.fixedDate
  if (!rule.month || !rule.day) return null
  const { fall, spring } = schoolYearBounds(schoolYear)
  const year = rule.relativeTo === 'fallOfSchoolYear' ? fall : spring
  return isoDate(year, rule.month, rule.day)
}

/**
 * Months July-December belong to the fall calendar year of the school year,
 * January-June to the spring year.
 */
function yearForMonth(month: number, schoolYear: string): number {
  const { fall, spring } = schoolYearBounds(schoolYear)
  return month >= 7 ? fall : spring
}

export interface ExpectedDeposit { expectedDate: string; expectedCents: number }

/** Split an award into expected deposits following the program's schedule. Remainder goes on the last deposit. */
export function expectedDeposits(program: Program, schoolYear: string, awardCents: number): ExpectedDeposit[] {
  const dep = program.deposits
  if (awardCents <= 0) return []
  if (dep.schedule && dep.schedule.length) {
    const sorted = [...dep.schedule]
      .map((s) => ({ ...s, date: isoDate(yearForMonth(s.month, schoolYear), s.month, s.day) }))
      .sort((a, b) => a.date.localeCompare(b.date))
    let prev = 0
    let given = 0
    return sorted.map((s, i) => {
      const isLast = i === sorted.length - 1
      const amount = isLast ? awardCents - given : Math.round((awardCents * (s.cumulativePercent - prev)) / 100)
      prev = s.cumulativePercent
      given += amount
      return { expectedDate: s.date, expectedCents: amount }
    })
  }
  const months = dep.defaultMonths && dep.defaultMonths.length ? dep.defaultMonths : [9, 11, 2, 4]
  const dates = months.map((m) => isoDate(yearForMonth(m, schoolYear), m, 1)).sort()
  const base = Math.floor(awardCents / dates.length)
  return dates.map((d, i) => ({
    expectedDate: d,
    expectedCents: i === dates.length - 1 ? awardCents - base * (dates.length - 1) : base,
  }))
}
