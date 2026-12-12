import pep from '../data/programs/fl-pep.json'
import fesua from '../data/programs/fl-fes-ua.json'
import tefa from '../data/programs/tx-tefa.json'
import common from '../data/programs/_common.json'
import type { Category, Program, ProgramId } from './types'

const PROGRAMS = [pep, fesua, tefa] as unknown as Program[]

export const COMMONLY_NOT_ELIGIBLE: string[] = common.commonlyNotEligibleKeywords

export function listPrograms(): Program[] {
  return PROGRAMS
}

export function getProgram(id: ProgramId | string): Program {
  const p = PROGRAMS.find((x) => x.id === id)
  if (!p) throw new Error(`Unknown program: ${id}`)
  return p
}

export function getCategory(programId: ProgramId | string, categoryId: string | null): Category | undefined {
  if (!categoryId) return undefined
  return getProgram(programId).categories.find((c) => c.id === categoryId)
}

/** Pick the English or Spanish field from a bilingual JSON object. */
export function localized<T extends Record<string, unknown>>(obj: T, base: string, locale: string): string {
  const key = `${base}_${locale === 'es' ? 'es' : 'en'}`
  return String(obj[key] ?? obj[`${base}_en`] ?? '')
}
