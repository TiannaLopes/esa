/** Parse user input like "1,234.5" or "$12" into integer cents. Returns null if invalid. */
export function parseCents(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null
  const s = String(input).replace(/[$,\s]/g, '')
  if (s === '' || !/^-?\d*(\.\d{0,2})?$/.test(s)) return null
  const n = Number(s)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 100)
}

export function formatCents(cents: number, locale = 'en'): string {
  return new Intl.NumberFormat(locale === 'es' ? 'es-US' : 'en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100)
}

/** Value for an <input type="number"> from cents. */
export function centsToInput(cents: number | undefined | null): string {
  if (cents === undefined || cents === null) return ''
  return (cents / 100).toFixed(2)
}
