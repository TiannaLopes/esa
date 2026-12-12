import type { Deadline } from './types'

/** How far ahead to remind, in days. Each preset also reminds on the morning of the due date. */
export const REMINDER_PRESETS = {
  week: [7, 1, 0],
  threeDays: [3, 1, 0],
  dayBefore: [1, 0],
} as const
export type ReminderPreset = keyof typeof REMINDER_PRESETS

export interface ReminderSettings {
  enabled: boolean
  preset: ReminderPreset
}
export const DEFAULT_REMINDERS: ReminderSettings = { enabled: false, preset: 'week' }

export interface PlannedReminder {
  /** Stable 31-bit id so rescheduling replaces rather than duplicates (Android needs a Java int). */
  id: number
  at: Date
  deadlineId: number
  daysBefore: number
  dueDate: string
}

/** iOS keeps at most 64 pending local notifications per app; stay under it. */
export const MAX_PENDING = 60
/** Reminders fire at 9:00 in the morning, phone's local time. */
export const REMINDER_HOUR = 9

const localDate = (iso: string, hour: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y!, m! - 1, d!, hour, 0, 0, 0)
}

/**
 * Work out which notifications should be pending right now.
 * Skips finished deadlines and any reminder time already past; soonest first, capped at MAX_PENDING.
 */
export function planReminders(deadlines: Deadline[], settings: ReminderSettings, now: Date): PlannedReminder[] {
  if (!settings.enabled) return []
  const offsets = REMINDER_PRESETS[settings.preset] ?? REMINDER_PRESETS.week
  const out: PlannedReminder[] = []
  for (const d of deadlines) {
    if (d.done || d.id == null || !/^\d{4}-\d{2}-\d{2}$/.test(d.dueDate)) continue
    for (const daysBefore of offsets) {
      const at = localDate(d.dueDate, REMINDER_HOUR)
      at.setDate(at.getDate() - daysBefore)
      if (at.getTime() <= now.getTime()) continue
      out.push({ id: (d.id * 16 + daysBefore) % 2 ** 31, at, deadlineId: d.id, daysBefore, dueDate: d.dueDate })
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_PENDING)
}
