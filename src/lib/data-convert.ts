import * as XLSX from 'xlsx'

export type TabularFormat = 'csv' | 'json' | 'xlsx'

export function detectTabularFormat(fileName: string): TabularFormat | null {
  const extension = fileName.split('.').pop()?.toLowerCase()
  if (extension === 'csv') return 'csv'
  if (extension === 'json') return 'json'
  if (extension === 'xlsx') return 'xlsx'
  return null
}

export async function parseTabularFile(file: File): Promise<Record<string, unknown>[]> {
  const format = detectTabularFormat(file.name)
  if (!format) throw new Error('Format non reconnu — utilisez un fichier .csv, .json ou .xlsx.')

  if (format === 'json') {
    const data = JSON.parse(await file.text())
    if (!Array.isArray(data)) throw new Error("Le JSON doit contenir un tableau d'objets.")
    return data as Record<string, unknown>[]
  }

  const workbook =
    format === 'csv'
      ? XLSX.read(await file.text(), { type: 'string' })
      : XLSX.read(await file.arrayBuffer(), { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)
}

export async function exportTabular(
  rows: Record<string, unknown>[],
  format: TabularFormat,
): Promise<Blob> {
  if (format === 'json') {
    return new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' })
  }

  const sheet = XLSX.utils.json_to_sheet(rows)

  if (format === 'csv') {
    return new Blob([XLSX.utils.sheet_to_csv(sheet)], { type: 'text/csv' })
  }

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1')
  const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' })
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}
