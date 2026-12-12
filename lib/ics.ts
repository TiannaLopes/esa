/**
 * Calendar file (.ics) for deadlines, so web users get reminders from their own calendar app.
 * All-day events with a reminder alarm. RFC 5545: CRLF line endings, escaped text, lines folded at 75 octets.
 */
export interface IcsEvent {
  uid: string
  date: string // YYYY-MM-DD
  title: string
  description?: string
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

function fold(line: string): string {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const parts: string[] = []
  let cur = ''
  let len = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (len + n > (parts.length ? 74 : 75)) {
      parts.push(cur)
      cur = ''
      len = 0
    }
    cur += ch
    len += n
  }
  parts.push(cur)
  return parts.join('\r\n ')
}

const nextDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  const t = new Date(Date.UTC(y!, m! - 1, d! + 1))
  return t.toISOString().slice(0, 10)
}

const trigger = (days: number) => {
  const h = days * 24 - 9
  return h > 0 ? `TRIGGER:-PT${h}H` : `TRIGGER:PT${-h}H`
}

export function toIcs(events: IcsEvent[], opts: { alarmDaysBefore: number; stamp: Date }): string {
  const stamp = opts.stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ESA Copilot//Deadlines//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH']
  for (const e of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${e.date.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${nextDay(e.date).replace(/-/g, '')}`,
      `SUMMARY:${esc(e.title)}`,
      ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(e.title)}`,
      // All-day events start at midnight; remind at 9:00 local, N days before (or on the day when N = 0).
      trigger(opts.alarmDaysBefore),
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
