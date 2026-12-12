import { describe, expect, it } from 'vitest'
import { getProgram, listPrograms } from '../../lib/programs'
import { expectedDeposits, resolveDeadline, schoolYearBounds } from '../../lib/schedule'
import { suggestCategory } from '../../lib/categorizer'
import { summarize } from '../../lib/budget'
import { nextStatuses, transition, TransitionError } from '../../lib/status'
import { parseCents, formatCents } from '../../lib/money'
import { toCsv } from '../../lib/csv'
import type { Receipt, Student } from '../../lib/types'

describe('program data', () => {
  it('loads all three programs with valid categories and sources', () => {
    const ids = listPrograms().map((p) => p.id)
    expect(ids).toEqual(['fl-pep', 'fl-fes-ua', 'tx-tefa'])
    for (const p of listPrograms()) {
      expect(p.categories.length).toBeGreaterThan(5)
      expect(p.sources.length).toBeGreaterThan(0)
      for (const c of p.categories) {
        expect(c.name_en && c.name_es).toBeTruthy()
        if (c.verified) expect(c.source).toMatch(/^https:\/\//)
      }
      expect(new Set(p.categories.map((c) => c.id)).size).toBe(p.categories.length)
    }
  })
})

describe('schedule', () => {
  it('parses school years', () => {
    expect(schoolYearBounds('2026-27')).toEqual({ fall: 2026, spring: 2027 })
  })
  it('resolves PEP deadlines to the right calendar year', () => {
    const pep = getProgram('fl-pep')
    const app = pep.deadlines.find((d) => d.key === 'pep_application')!
    const plan = pep.deadlines.find((d) => d.key === 'pep_learning_plan')!
    expect(resolveDeadline(app, '2026-27')).toBe('2027-04-30')
    expect(resolveDeadline(plan, '2026-27')).toBe('2026-08-15')
  })
  it('uses fixed dates when given', () => {
    const d = getProgram('tx-tefa').deadlines[0]!
    expect(resolveDeadline(d, '2026-27')).toBe('2027-03-04')
  })
  it('splits quarterly deposits and keeps every cent', () => {
    const deps = expectedDeposits(getProgram('fl-pep'), '2026-27', 800001)
    expect(deps.map((d) => d.expectedDate)).toEqual(['2026-09-01', '2026-11-01', '2027-02-01', '2027-04-01'])
    expect(deps.reduce((t, d) => t + d.expectedCents, 0)).toBe(800001)
  })
  it('follows cumulative percent schedules (TEFA)', () => {
    const deps = expectedDeposits(getProgram('tx-tefa'), '2026-27', 1047400)
    expect(deps.map((d) => d.expectedCents)).toEqual([261850, 261850, 523700])
    expect(deps[0]!.expectedDate).toBe('2026-07-01')
    expect(deps[2]!.expectedDate).toBe('2027-04-01')
  })
  it('returns nothing for a zero award', () => {
    expect(expectedDeposits(getProgram('fl-pep'), '2026-27', 0)).toEqual([])
  })
})

describe('categorizer', () => {
  it('suggests school supplies with high confidence for clear matches', () => {
    const s = suggestCategory('fl-pep', 'Target', 'notebooks, pencils and crayons')
    expect(s.categoryId).toBe('school_supplies')
    expect(s.confidence).toBe('high')
    expect(s.hint).toBe('likely')
    expect(s.matched.length).toBeGreaterThanOrEqual(2)
  })
  it('suggests therapy for FES-UA speech therapy', () => {
    const s = suggestCategory('fl-fes-ua', 'Bright Kids Speech', 'speech therapy session')
    expect(s.categoryId).toBe('therapy_services')
  })
  it('asks the parent to check when a category is unverified', () => {
    const s = suggestCategory('fl-pep', 'Mathnasium', 'tutoring tutor')
    expect(s.categoryId).toBe('tutoring')
    expect(s.hint).toBe('check')
  })
  it('flags commonly not eligible purchases', () => {
    const s = suggestCategory('fl-pep', 'Publix', 'groceries')
    expect(s.hint).toBe('unlikely')
    expect(s.categoryId).toBeNull()
  })
  it('returns low confidence when nothing matches', () => {
    const s = suggestCategory('tx-tefa', 'Acme LLC', 'misc')
    expect(s).toMatchObject({ categoryId: null, confidence: 'low', hint: 'check' })
  })
  it('does not match short keywords inside other words', () => {
    // "ot" (occupational therapy) must not match "notebook"
    const s = suggestCategory('fl-fes-ua', 'Store', 'notebook')
    expect(s.categoryId).not.toBe('therapy_services')
  })
})

const student: Student = { id: 1, firstName: 'Ana', grade: '3', county: 'Broward', programId: 'fl-pep', schoolYear: '2026-27', awardCents: 800000, createdAt: '' }
const r = (over: Partial<Receipt>): Receipt => ({
  studentId: 1, vendor: 'V', purchaseDate: '2026-09-10', totalCents: 10000, description: '', categoryId: 'school_supplies',
  categorySource: 'rules', status: 'draft', appealCount: 0, createdAt: '', updatedAt: '', ...over,
})

describe('budget', () => {
  it('separates spent, pending and not-submitted and computes remaining', () => {
    const receipts = [
      r({ status: 'paid', totalCents: 10000, paidCents: 9000 }),
      r({ status: 'approved', totalCents: 5000 }),
      r({ status: 'submitted', totalCents: 2000 }),
      r({ status: 'appealed', totalCents: 1000 }),
      r({ status: 'draft', totalCents: 700 }),
      r({ status: 'denied', totalCents: 99999 }),
      r({ studentId: 2, status: 'paid', totalCents: 12345 }),
    ]
    const deposits = [{ studentId: 1, expectedDate: '2026-09-01', expectedCents: 200000, received: true }, { studentId: 1, expectedDate: '2026-11-01', expectedCents: 200000, received: false }]
    const s = summarize(student, getProgram('fl-pep'), receipts, deposits)
    expect(s.spentCents).toBe(14000)
    expect(s.pendingCents).toBe(3000)
    expect(s.notSubmittedCents).toBe(700)
    expect(s.depositedCents).toBe(200000)
    expect(s.remainingCents).toBe(800000 - 14000 - 3000)
    expect(s.byCategory.school_supplies).toBe(9000 + 5000 + 2000 + 1000 + 700)
    expect(s.capWarnings).toEqual([])
  })
  it('warns near the $24,000 account balance cap', () => {
    const big: Student = { ...student, awardCents: 3000000 }
    const deposits = [{ studentId: 1, expectedDate: '2026-09-01', expectedCents: 2200000, received: true }]
    const s = summarize(big, getProgram('fl-pep'), [], deposits)
    expect(s.capWarnings.map((c) => c.key)).toEqual(['account_balance_cap'])
  })
})

describe('status transitions', () => {
  it('allows appealing a denial only once', () => {
    const denied = r({ status: 'denied', appealCount: 0 })
    expect(nextStatuses(denied, false)).toEqual(['appealed'])
    const patch = transition(denied, 'appealed', false, '2026-12-12')
    expect(patch).toMatchObject({ status: 'appealed', appealCount: 1 })
    const deniedAgain = r({ status: 'denied', appealCount: 1 })
    expect(nextStatuses(deniedAgain, false)).toEqual([])
    expect(() => transition(deniedAgain, 'appealed', false, '2026-12-12')).toThrow(TransitionError)
  })
  it('records submitted and paid dates', () => {
    expect(transition(r({ status: 'ready' }), 'submitted', false, '2026-12-01').submittedAt).toBe('2026-12-01')
    expect(transition(r({ status: 'approved', totalCents: 500 }), 'paid', false, '2026-12-02')).toMatchObject({ paidAt: '2026-12-02', paidCents: 500 })
  })
  it('only offers marketplace status for marketplace programs', () => {
    expect(nextStatuses(r({ status: 'draft' }), true)).toContain('marketplace')
    expect(nextStatuses(r({ status: 'draft' }), false)).not.toContain('marketplace')
  })
  it('rejects skipping steps', () => {
    expect(() => transition(r({ status: 'draft' }), 'paid', false, '2026-12-01')).toThrow(TransitionError)
  })
})

describe('money and csv', () => {
  it('parses and formats cents', () => {
    expect(parseCents('$1,234.5')).toBe(123450)
    expect(parseCents('0.1')).toBe(10)
    expect(parseCents('abc')).toBeNull()
    expect(parseCents('-5')).toBeNull()
    expect(parseCents('1.234')).toBeNull()
    expect(formatCents(123450)).toBe('$1,234.50')
  })
  it('quotes CSV safely and blocks formula injection', () => {
    const csv = toCsv(['a', 'b'], [['x,y', '=SUM(A1)'], ['he said "hi"', null]])
    expect(csv).toBe('a,b\r\n"x,y",\'=SUM(A1)\r\n"he said ""hi""",')
  })
})
