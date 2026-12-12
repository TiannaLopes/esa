import { NOT_SUBMITTED, PENDING, SPENT } from './status'
import type { Deposit, Program, Receipt, Student } from './types'

export interface BudgetSummary {
  awardedCents: number
  depositedCents: number
  spentCents: number
  pendingCents: number
  notSubmittedCents: number
  remainingCents: number
  byCategory: Record<string, number>
  capWarnings: { key: string; amountCents: number }[]
}

/** Amount that counts for a receipt: what was actually paid if known, else the receipt total. */
const amountOf = (r: Receipt) => (r.status === 'paid' && r.paidCents != null ? r.paidCents : r.totalCents)

export function summarize(student: Student, program: Program, receipts: Receipt[], deposits: Deposit[]): BudgetSummary {
  const mine = receipts.filter((r) => r.studentId === student.id)
  const sum = (list: Receipt[]) => list.reduce((t, r) => t + amountOf(r), 0)
  const spent = sum(mine.filter((r) => SPENT.includes(r.status)))
  const pending = sum(mine.filter((r) => PENDING.includes(r.status)))
  const notSubmitted = sum(mine.filter((r) => NOT_SUBMITTED.includes(r.status)))
  const deposited = deposits.filter((d) => d.studentId === student.id && d.received).reduce((t, d) => t + d.expectedCents, 0)

  const byCategory: Record<string, number> = {}
  for (const r of mine) {
    if (r.status === 'denied') continue
    const key = r.categoryId ?? 'uncategorized'
    byCategory[key] = (byCategory[key] ?? 0) + amountOf(r)
  }

  // Unspent money sitting in the account = deposited - spent. Warn when it gets within 10% of a cap.
  const balance = deposited - spent
  const capWarnings = program.caps
    .filter((c) => balance >= c.amountCents * 0.9)
    .map((c) => ({ key: c.key, amountCents: c.amountCents }))

  return {
    awardedCents: student.awardCents,
    depositedCents: deposited,
    spentCents: spent,
    pendingCents: pending,
    notSubmittedCents: notSubmitted,
    remainingCents: student.awardCents - spent - pending,
    byCategory,
    capWarnings,
  }
}
