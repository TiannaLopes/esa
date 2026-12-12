import { describe, expect, it } from 'vitest'
import { MAX_PENDING, planReminders } from '../../lib/reminders'
import { toIcs } from '../../lib/ics'
import type { Deadline } from '../../lib/types'

const dl = (id: number, dueDate: string, done = false): Deadline =>
  ({ id, studentId: 1, programId: 'fl-pep', ruleKey: null, title: `D${id}`, dueDate, done })
const now = new Date(2027, 0, 1, 12, 0) // Jan 1 2027, noon local

describe('planReminders', () => {
  it('returns nothing when reminders are off', () => {
    expect(planReminders([dl(1, '2027-02-01')], { enabled: false, preset: 'week' }, now)).toEqual([])
  })

  it('schedules 1 week, 1 day and same-day reminders at 9:00 local', () => {
    const plan = planReminders([dl(1, '2027-02-10')], { enabled: true, preset: 'week' }, now)
    expect(plan.map((r) => [r.daysBefore, r.at.getDate(), r.at.getHours()])).toEqual([[7, 3, 9], [1, 9, 9], [0, 10, 9]])
  })

  it('skips finished deadlines and reminder times already past', () => {
    const plan = planReminders([dl(1, '2027-01-02'), dl(2, '2027-03-01', true)], { enabled: true, preset: 'week' }, now)
    // Jan 2 deadline: the 7-day reminder (Dec 26) and 1-day (Jan 1 9:00) are past; only the same-day one is left
    expect(plan.map((r) => [r.deadlineId, r.daysBefore])).toEqual([[1, 0]])
  })

  it('gives stable unique ids so rescheduling replaces instead of duplicating', () => {
    const a = planReminders([dl(1, '2027-02-10'), dl(2, '2027-02-10')], { enabled: true, preset: 'week' }, now)
    const b = planReminders([dl(1, '2027-02-10'), dl(2, '2027-02-10')], { enabled: true, preset: 'week' }, now)
    expect(new Set(a.map((r) => r.id)).size).toBe(a.length)
    expect(a.map((r) => r.id)).toEqual(b.map((r) => r.id))
    expect(a.every((r) => r.id > 0 && r.id < 2 ** 31)).toBe(true)
  })

  it('stays under the iOS pending limit, soonest first', () => {
    const many = Array.from({ length: 40 }, (_, i) => dl(i + 1, `2027-${String((i % 11) + 2).padStart(2, '0')}-15`))
    const plan = planReminders(many, { enabled: true, preset: 'week' }, now)
    expect(plan.length).toBe(MAX_PENDING)
    expect(plan.every((r, i) => i === 0 || plan[i - 1]!.at <= r.at)).toBe(true)
  })
})

describe('toIcs', () => {
  const ics = toIcs([{ uid: 'deadline-1@esa', date: '2027-04-30', title: 'Learning plan, due; check', description: 'line1\nline2' }], {
    alarmDaysBefore: 7, stamp: new Date(Date.UTC(2027, 0, 1, 12)),
  })

  it('makes an all-day event with escaped text and CRLF endings', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('DTSTART;VALUE=DATE:20270430\r\n')
    expect(ics).toContain('DTEND;VALUE=DATE:20270501\r\n')
    expect(ics).toContain('SUMMARY:Learning plan\\, due\\; check\r\n')
    expect(ics).toContain('DESCRIPTION:line1\\nline2\r\n')
    expect(ics).toContain('DTSTAMP:20270101T120000Z')
  })

  it('reminds at 9:00 the chosen number of days before, or on the day', () => {
    expect(ics).toContain('TRIGGER:-PT159H') // 7 days minus 9 hours before midnight = 9:00 a week before
    const sameDay = toIcs([{ uid: 'x', date: '2027-04-30', title: 'x' }], { alarmDaysBefore: 0, stamp: new Date() })
    expect(sameDay).toContain('TRIGGER:PT9H')
  })

  it('folds lines longer than 75 bytes', () => {
    const long = toIcs([{ uid: 'x', date: '2027-04-30', title: 'Fecha límite '.repeat(10) }], { alarmDaysBefore: 1, stamp: new Date() })
    for (const line of long.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
})
