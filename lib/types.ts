// Shared types. Money is always integer cents.

export type ProgramId = 'fl-pep' | 'fl-fes-ua' | 'tx-tefa'

export interface SourceRef { label: string; url: string }

export interface Category {
  id: string
  name_en: string
  name_es: string
  keywords: string[]
  verified: boolean
  source?: string
}

export interface ProgramRule {
  key: string
  text_en: string
  text_es: string
  verified: boolean
  source?: string
  notes?: string
}

export interface DeadlineRule {
  key: string
  title_en: string
  title_es: string
  month?: number
  day?: number
  relativeTo?: 'springOfSchoolYear' | 'fallOfSchoolYear'
  fixedDate?: string
  verified: boolean
  source?: string
  notes?: string
}

export interface Cap {
  key: string
  amountCents: number
  description_en: string
  description_es: string
  verified: boolean
  source?: string
}

export interface DepositSchedule {
  frequency: 'quarterly' | 'scheduled'
  verified: boolean
  notes?: string
  defaultMonths?: number[]
  schedule?: { month: number; day: number; cumulativePercent: number }[]
}

export interface Program {
  id: ProgramId
  state: 'FL' | 'TX'
  name: string
  shortName: string
  administrators: string[]
  portal: { name: string; url: string }
  schoolYear: string
  lastVerified: string
  disclaimer: string
  spendingModel?: 'reimbursement' | 'marketplace'
  features?: { therapyLog?: boolean }
  sources: SourceRef[]
  caps: Cap[]
  deposits: DepositSchedule
  rules: ProgramRule[]
  deadlines: DeadlineRule[]
  categories: Category[]
}

export type ReceiptStatus =
  | 'draft'
  | 'ready'
  | 'submitted'
  | 'pending'
  | 'approved'
  | 'denied'
  | 'appealed'
  | 'paid'
  | 'marketplace'

export type Confidence = 'high' | 'medium' | 'low'
export type EligibilityHint = 'likely' | 'check' | 'unlikely'

export interface Student {
  id?: number
  firstName: string
  grade: string
  county: string
  programId: ProgramId
  schoolYear: string
  awardCents: number
  createdAt: string
}

export interface Receipt {
  id?: number
  studentId: number
  vendor: string
  purchaseDate: string // YYYY-MM-DD
  totalCents: number
  description: string
  categoryId: string | null
  categorySource: 'rules' | 'manual' | null
  status: ReceiptStatus
  submittedAt?: string
  portalRef?: string
  paidCents?: number
  paidAt?: string
  denialReason?: string
  appealCount: number
  file?: Blob
  fileName?: string
  fileType?: string
  createdAt: string
  updatedAt: string
}

export interface Deposit {
  id?: number
  studentId: number
  expectedDate: string
  expectedCents: number
  received: boolean
}

export interface Deadline {
  id?: number
  studentId: number | null
  programId: ProgramId | null
  ruleKey: string | null
  title: string // custom deadlines store literal text; rule deadlines resolve by ruleKey
  dueDate: string
  done: boolean
}

export interface TherapySession {
  id?: number
  studentId: number
  date: string
  provider: string
  service: string
  minutes: number
  costCents: number
  receiptId?: number | null
}

/** Fields edited in the receipt form. */
export type ReceiptDraft = Pick<Receipt, 'studentId' | 'vendor' | 'purchaseDate' | 'totalCents' | 'description' | 'categoryId' | 'categorySource' | 'file' | 'fileName' | 'fileType'>
