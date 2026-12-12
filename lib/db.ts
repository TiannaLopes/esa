import Dexie, { type EntityTable } from 'dexie'
import type { Deadline, Deposit, Receipt, Student, TherapySession } from './types'

export interface Setting { key: string; value: unknown }

/** All app data lives in this on-device IndexedDB database. Nothing is sent to a server. */
export class EsaDb extends Dexie {
  students!: EntityTable<Student, 'id'>
  receipts!: EntityTable<Receipt, 'id'>
  deposits!: EntityTable<Deposit, 'id'>
  deadlines!: EntityTable<Deadline, 'id'>
  therapy!: EntityTable<TherapySession, 'id'>
  settings!: EntityTable<Setting, 'key'>

  constructor() {
    super('esa-copilot')
    this.version(1).stores({
      students: '++id, programId',
      receipts: '++id, studentId, status, purchaseDate, categoryId',
      deposits: '++id, studentId, expectedDate',
      deadlines: '++id, studentId, dueDate, done',
      therapy: '++id, studentId, date',
      settings: 'key',
    })
  }
}

let instance: EsaDb | null = null
export function db(): EsaDb {
  if (!instance) instance = new EsaDb()
  return instance
}
