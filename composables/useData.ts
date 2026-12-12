import { liveQuery } from 'dexie'
import { db } from '~/lib/db'
import { getProgram } from '~/lib/programs'
import { expectedDeposits, resolveDeadline } from '~/lib/schedule'
import type { Receipt, Student } from '~/lib/types'

/** Reactive ref that re-runs a Dexie query whenever the underlying tables change. */
export function useLive<T>(query: () => Promise<T> | T, initial: T) {
  const value = shallowRef<T>(initial)
  let sub: { unsubscribe: () => void } | null = null
  onMounted(() => {
    sub = liveQuery(query).subscribe({ next: (v) => (value.value = v), error: (e) => console.error(e) })
  })
  onBeforeUnmount(() => sub?.unsubscribe())
  return value
}

export const today = () => new Date().toISOString().slice(0, 10)
export const nowIso = () => new Date().toISOString()

/** Add a student and generate their expected deposits and program deadlines. */
export async function addStudent(s: Omit<Student, 'id' | 'createdAt'>): Promise<number> {
  const d = db()
  return d.transaction('rw', d.students, d.deposits, d.deadlines, async () => {
    const id = (await d.students.add({ ...s, createdAt: nowIso() })) as number
    const program = getProgram(s.programId)
    for (const dep of expectedDeposits(program, s.schoolYear, s.awardCents)) {
      await d.deposits.add({ studentId: id, ...dep, received: false })
    }
    // Deadlines already past when the family sets up are filed as done (they can undo it on the Deadlines page).
    const now = today()
    for (const rule of program.deadlines) {
      const due = resolveDeadline(rule, s.schoolYear)
      if (due) await d.deadlines.add({ studentId: id, programId: program.id, ruleKey: rule.key, title: rule.title_en, dueDate: due, done: due < now })
    }
    return id
  })
}

/** Update a student; regenerate not-yet-received deposits if the award or program changed. */
export async function updateStudent(id: number, patch: Partial<Student>) {
  const d = db()
  await d.transaction('rw', d.students, d.deposits, async () => {
    const before = await d.students.get(id)
    if (!before) return
    await d.students.update(id, patch)
    const after = { ...before, ...patch }
    if (after.awardCents !== before.awardCents || after.programId !== before.programId || after.schoolYear !== before.schoolYear) {
      const received = await d.deposits.where({ studentId: id }).filter((x) => x.received).toArray()
      const receivedTotal = received.reduce((t, x) => t + x.expectedCents, 0)
      await d.deposits.where({ studentId: id }).filter((x) => !x.received).delete()
      const remaining = Math.max(0, after.awardCents - receivedTotal)
      const plan = expectedDeposits(getProgram(after.programId), after.schoolYear, remaining)
        .filter((p) => !received.some((r) => r.expectedDate === p.expectedDate))
      for (const dep of plan) await d.deposits.add({ studentId: id, ...dep, received: false })
    }
  })
}

export async function deleteStudent(id: number) {
  const d = db()
  await d.transaction('rw', [d.students, d.receipts, d.deposits, d.deadlines, d.therapy], async () => {
    await d.receipts.where({ studentId: id }).delete()
    await d.deposits.where({ studentId: id }).delete()
    await d.deadlines.where({ studentId: id }).delete()
    await d.therapy.where({ studentId: id }).delete()
    await d.students.delete(id)
  })
}

export async function saveReceipt(r: Omit<Receipt, 'id' | 'createdAt' | 'updatedAt'> & { id?: number }): Promise<number> {
  const d = db()
  if (r.id) {
    await d.receipts.update(r.id, { ...r, updatedAt: nowIso() })
    return r.id
  }
  return (await d.receipts.add({ ...r, createdAt: nowIso(), updatedAt: nowIso() } as Receipt)) as number
}

export async function deleteAllData() {
  await db().delete()
  location.reload()
}
