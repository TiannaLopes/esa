import type { Receipt, ReceiptStatus } from './types'

export const STATUSES: ReceiptStatus[] = ['draft', 'ready', 'submitted', 'pending', 'approved', 'denied', 'appealed', 'paid', 'marketplace']

/** Which statuses a receipt can move to next. */
export function nextStatuses(r: Pick<Receipt, 'status' | 'appealCount'>, marketplace: boolean): ReceiptStatus[] {
  switch (r.status) {
    case 'draft': return marketplace ? ['ready', 'marketplace'] : ['ready']
    case 'ready': return marketplace ? ['submitted', 'marketplace', 'draft'] : ['submitted', 'draft']
    case 'submitted': return ['pending', 'approved', 'denied']
    case 'pending': return ['approved', 'denied']
    case 'approved': return ['paid']
    case 'denied': return r.appealCount < 1 ? ['appealed'] : []
    case 'appealed': return ['approved', 'denied']
    case 'paid':
    case 'marketplace': return []
  }
}

export class TransitionError extends Error {}

/** Apply a status change, enforcing the "appeal once" rule. Returns the fields to update. */
export function transition(r: Receipt, to: ReceiptStatus, marketplace: boolean, today: string): Partial<Receipt> {
  if (to === 'appealed' && r.appealCount >= 1) throw new TransitionError('appeal_used')
  if (!nextStatuses(r, marketplace).includes(to)) throw new TransitionError('not_allowed')
  const patch: Partial<Receipt> = { status: to }
  if (to === 'submitted' && !r.submittedAt) patch.submittedAt = today
  if (to === 'appealed') patch.appealCount = r.appealCount + 1
  if (to === 'paid') {
    patch.paidAt = r.paidAt ?? today
    patch.paidCents = r.paidCents ?? r.totalCents
  }
  return patch
}

export const SPENT: ReceiptStatus[] = ['approved', 'paid', 'marketplace']
export const PENDING: ReceiptStatus[] = ['submitted', 'pending', 'appealed']
export const NOT_SUBMITTED: ReceiptStatus[] = ['draft', 'ready']
