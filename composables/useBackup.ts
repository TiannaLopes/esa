import { db } from '~/lib/db'
import { toCsv } from '~/lib/csv'
import { getCategory } from '~/lib/programs'
import { saveFile } from '~/lib/share'
import type { Receipt } from '~/lib/types'

const BACKUP_FORMAT = 'esa-copilot-backup'

const blobToDataUrl = (b: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result))
  r.onerror = () => reject(r.error)
  r.readAsDataURL(b)
})
const dataUrlToBlob = async (u: string) => (await fetch(u)).blob()

export function useBackup() {
  async function exportBackup() {
    const d = db()
    const receipts = await d.receipts.toArray()
    const data = {
      format: BACKUP_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      students: await d.students.toArray(),
      receipts: await Promise.all(receipts.map(async (r) => ({ ...r, file: r.file ? await blobToDataUrl(r.file) : undefined }))),
      deposits: await d.deposits.toArray(),
      deadlines: await d.deadlines.toArray(),
      therapy: await d.therapy.toArray(),
      settings: await d.settings.toArray(),
    }
    await saveFile(`esa-copilot-backup-${today()}.json`, new Blob([JSON.stringify(data)], { type: 'application/json' }))
  }

  async function importBackup(file: File) {
    const data = JSON.parse(await file.text())
    if (data?.format !== BACKUP_FORMAT || !Array.isArray(data.students) || !Array.isArray(data.receipts)) throw new Error('invalid')
    const receipts: Receipt[] = await Promise.all(data.receipts.map(async (r: Receipt & { file?: string }) => ({
      ...r,
      file: typeof r.file === 'string' && r.file.startsWith('data:') ? await dataUrlToBlob(r.file) : undefined,
    })))
    const d = db()
    await d.transaction('rw', [d.students, d.receipts, d.deposits, d.deadlines, d.therapy, d.settings], async () => {
      await Promise.all([d.students.clear(), d.receipts.clear(), d.deposits.clear(), d.deadlines.clear(), d.therapy.clear(), d.settings.clear()])
      await d.students.bulkAdd(data.students)
      await d.receipts.bulkAdd(receipts)
      await d.deposits.bulkAdd(data.deposits ?? [])
      await d.deadlines.bulkAdd(data.deadlines ?? [])
      await d.therapy.bulkAdd(data.therapy ?? [])
      await d.settings.bulkAdd(data.settings ?? [])
    })
  }

  async function exportCsv() {
    const d = db()
    const [students, receipts] = await Promise.all([d.students.toArray(), d.receipts.orderBy('purchaseDate').toArray()])
    const rows = receipts.map((r) => {
      const s = students.find((x) => x.id === r.studentId)
      return [
        s?.firstName, s?.programId, r.purchaseDate, r.vendor, (r.totalCents / 100).toFixed(2), r.description,
        s ? getCategory(s.programId, r.categoryId)?.name_en ?? '' : '', r.status, r.submittedAt, r.portalRef,
        r.paidCents != null ? (r.paidCents / 100).toFixed(2) : '', r.paidAt, r.fileName,
      ]
    })
    const csv = toCsv(['Student', 'Program', 'Date', 'Vendor', 'Amount', 'Description', 'Category', 'Status', 'Submitted', 'Portal ref', 'Paid amount', 'Paid date', 'File'], rows)
    await saveFile(`esa-copilot-receipts-${today()}.csv`, new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  }

  return { exportBackup, importBackup, exportCsv }
}
