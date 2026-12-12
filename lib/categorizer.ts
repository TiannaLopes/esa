import { COMMONLY_NOT_ELIGIBLE, getProgram } from './programs'
import type { Confidence, EligibilityHint, ProgramId } from './types'

export interface Suggestion {
  categoryId: string | null
  confidence: Confidence
  matched: string[] // keywords that matched, shown to the parent as the reason
  hint: EligibilityHint
}

const normalize = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9áéíóúñü\s-]/g, ' ').replace(/\s+/g, ' ')} `

/** Whole-word match (plus simple plural); longer keywords may also match inside words. */
export function matches(text: string, keyword: string): boolean {
  const k = normalize(keyword).trim()
  if (!k) return false
  return text.includes(` ${k} `) || text.includes(` ${k}s `) || (k.length >= 6 && text.includes(k))
}

/**
 * Suggest a category from the vendor and description using each program's keyword lists.
 * Never claims approval: the hint is "likely", "check" (the purchasing guide) or "unlikely".
 */
export function suggestCategory(programId: ProgramId, vendor: string, description: string): Suggestion {
  const text = normalize(`${vendor} ${description}`)
  const blocked = COMMONLY_NOT_ELIGIBLE.filter((k) => matches(text, k))

  let best: { id: string; hits: string[]; verified: boolean } | null = null
  for (const cat of getProgram(programId).categories) {
    const hits = cat.keywords.filter((k) => matches(text, k))
    if (hits.length && (!best || hits.length > best.hits.length)) {
      best = { id: cat.id, hits, verified: cat.verified }
    }
  }

  if (blocked.length && (!best || blocked.length >= best.hits.length)) {
    return { categoryId: null, confidence: 'medium', matched: blocked, hint: 'unlikely' }
  }
  if (!best) return { categoryId: null, confidence: 'low', matched: [], hint: 'check' }

  const confidence: Confidence = best.hits.length >= 2 ? 'high' : 'medium'
  const hint: EligibilityHint = confidence === 'high' && best.verified ? 'likely' : 'check'
  return { categoryId: best.id, confidence, matched: best.hits, hint }
}
