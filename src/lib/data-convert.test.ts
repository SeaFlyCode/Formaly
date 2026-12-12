import { describe, expect, it } from 'vitest'
import { detectTabularFormat, exportTabular, parseTabularFile } from './data-convert'

function textFile(name: string, content: string, type = 'text/plain'): File {
  return new File([content], name, { type })
}

describe('detectTabularFormat', () => {
  it('detects csv, json and xlsx by extension', () => {
    expect(detectTabularFormat('data.csv')).toBe('csv')
    expect(detectTabularFormat('data.json')).toBe('json')
    expect(detectTabularFormat('data.xlsx')).toBe('xlsx')
  })

  it('returns null for an unknown extension', () => {
    expect(detectTabularFormat('data.txt')).toBeNull()
  })
})

describe('parseTabularFile', () => {
  it('parses a CSV file into rows', async () => {
    const file = textFile('data.csv', 'name,age\nAda,36\nAlan,41', 'text/csv')
    const rows = await parseTabularFile(file)
    expect(rows).toEqual([
      { name: 'Ada', age: 36 },
      { name: 'Alan', age: 41 },
    ])
  })

  it('parses a JSON array file into rows', async () => {
    const file = textFile('data.json', JSON.stringify([{ a: 1 }, { a: 2 }]), 'application/json')
    const rows = await parseTabularFile(file)
    expect(rows).toEqual([{ a: 1 }, { a: 2 }])
  })

  it('rejects a JSON file that is not an array', async () => {
    const file = textFile('data.json', JSON.stringify({ a: 1 }), 'application/json')
    await expect(parseTabularFile(file)).rejects.toThrow(/tableau/)
  })

  it('rejects an unsupported extension', async () => {
    const file = textFile('data.txt', 'hello')
    await expect(parseTabularFile(file)).rejects.toThrow(/non reconnu/)
  })

  it('round-trips through xlsx export', async () => {
    const blob = await exportTabular([{ name: 'Ada', age: 36 }], 'xlsx')
    const xlsxFile = new File([blob], 'out.xlsx', { type: blob.type })
    const rows = await parseTabularFile(xlsxFile)
    expect(rows).toEqual([{ name: 'Ada', age: 36 }])
  })
})

describe('exportTabular', () => {
  const rows = [{ name: 'Ada', age: 36 }]

  it('exports CSV', async () => {
    const blob = await exportTabular(rows, 'csv')
    expect(blob.type).toBe('text/csv')
    const text = await blob.text()
    expect(text).toContain('name,age')
    expect(text).toContain('Ada,36')
  })

  it('exports JSON', async () => {
    const blob = await exportTabular(rows, 'json')
    expect(blob.type).toBe('application/json')
    expect(JSON.parse(await blob.text())).toEqual(rows)
  })

  it('exports XLSX', async () => {
    const blob = await exportTabular(rows, 'xlsx')
    expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    expect(blob.size).toBeGreaterThan(0)
  })
})
