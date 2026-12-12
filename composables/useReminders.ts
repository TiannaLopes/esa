import { Capacitor } from '@capacitor/core'
import { db } from '~/lib/db'
import { DEFAULT_REMINDERS, planReminders, type ReminderSettings } from '~/lib/reminders'
import { toIcs } from '~/lib/ics'
import { saveFile } from '~/lib/share'
import type { Deadline } from '~/lib/types'

const KEY = 'reminders'

export async function loadReminderSettings(): Promise<ReminderSettings> {
  const row = await db().settings.get(KEY)
  return { ...DEFAULT_REMINDERS, ...((row?.value as Partial<ReminderSettings>) ?? {}) }
}

/**
 * Deadline reminders.
 * - Native app: real local notifications, scheduled on the phone (nothing leaves the device).
 *   The whole set is replaced each time deadlines or settings change, so it can never drift.
 * - Web: browsers can't reliably notify while closed, so we offer a calendar file instead.
 */
export function useReminders() {
  const { t } = useI18n()
  const deadlineTitle = useDeadlineTitle()
  const native = Capacitor.isNativePlatform()

  async function plugin() {
    return (await import('@capacitor/local-notifications')).LocalNotifications
  }

  /** Ask the phone for permission. Returns false if the parent says no (or said no before). */
  async function requestPermission(): Promise<boolean> {
    if (!native) return false
    const LN = await plugin()
    let { display } = await LN.checkPermissions()
    if (display === 'prompt' || display === 'prompt-with-rationale') display = (await LN.requestPermissions()).display
    return display === 'granted'
  }

  async function sync(): Promise<number> {
    if (!native) return 0
    const LN = await plugin()
    const settings = await loadReminderSettings()
    const pending = await LN.getPending()
    if (pending.notifications.length) await LN.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
    if (!settings.enabled || (await LN.checkPermissions()).display !== 'granted') return 0

    const deadlines = await db().deadlines.toArray()
    const byId = new Map(deadlines.map((d) => [d.id, d]))
    const plan = planReminders(deadlines, settings, new Date())
    if (!plan.length) return 0
    await LN.schedule({
      notifications: plan.map((r) => {
        const d = byId.get(r.deadlineId)!
        return {
          id: r.id,
          title: deadlineTitle(d),
          body: r.daysBefore === 0 ? t('reminders.dueToday') : t('reminders.dueIn', { n: r.daysBefore }, r.daysBefore),
          schedule: { at: r.at, allowWhileIdle: true },
          extra: { path: '/deadlines' },
        }
      }),
    })
    return plan.length
  }

  async function save(next: ReminderSettings) {
    await db().settings.put({ key: KEY, value: { ...next } })
    return sync()
  }

  /** Calendar file with every open deadline; works on web and native. */
  async function exportCalendar(daysBefore: number) {
    const open = (await db().deadlines.toArray()).filter((d: Deadline) => !d.done)
    const ics = toIcs(
      open.map((d) => ({ uid: `deadline-${d.id}@esa-copilot`, date: d.dueDate, title: deadlineTitle(d), description: t('reminders.calendarNote') })),
      { alarmDaysBefore: daysBefore, stamp: new Date() },
    )
    await saveFile('esa-copilot-deadlines.ics', new Blob([ics], { type: 'text/calendar' }))
    return open.length
  }

  return { native, requestPermission, sync, save, exportCalendar }
}
