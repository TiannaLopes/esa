/** Build a CSV string (RFC 4180 quoting) from rows. */
export function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const esc = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : String(v)
    // Prevent spreadsheet formula injection from user-entered text.
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
  }
  return [headers, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
}
