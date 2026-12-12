import { describe, expect, it } from 'vitest'
import en from '../../i18n/locales/en.json'
import es from '../../i18n/locales/es.json'

const keys = (o: Record<string, unknown>, prefix = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`]))

describe('translations', () => {
  it('English and Spanish have exactly the same keys', () => {
    expect(keys(es).sort()).toEqual(keys(en).sort())
  })
  it('no translation is empty', () => {
    for (const [name, dict] of [['en', en], ['es', es]] as const) {
      const flat = keys(dict)
      for (const k of flat) {
        const v = k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], dict)
        expect(String(v).trim(), `${name}:${k}`).not.toBe('')
      }
    }
  })
  it('placeholders match between languages', () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort()
    for (const k of keys(en)) {
      const get = (d: object) => String(k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], d))
      expect(vars(get(es)), k).toEqual(vars(get(en)))
    }
  })
})
