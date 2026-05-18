import Papa from 'papaparse'
import type { BookCsvRow, CsvValidationError } from '../types/book'

const REQUIRED_COLUMNS = ['isbn', 'title', 'author', 'publisher'] as const
const ISBN_RE = /^\d{13}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function detectEncoding(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  // UTF-8 BOM: EF BB BF
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 'utf-8'

  // Scan for SHIFT_JIS specific byte ranges
  for (let i = 0; i < bytes.length - 1; i++) {
    const b = bytes[i]
    // SHIFT_JIS lead byte ranges: 0x81-0x9F, 0xE0-0xFC
    if ((b >= 0x81 && b <= 0x9f) || (b >= 0xe0 && b <= 0xfc)) {
      const next = bytes[i + 1]
      if ((next >= 0x40 && next <= 0x7e) || (next >= 0x80 && next <= 0xfc)) {
        return 'shift_jis'
      }
    }
  }
  return 'utf-8'
}

export function decodeBuffer(buffer: ArrayBuffer): string {
  const encoding = detectEncoding(buffer)
  const decoder = new TextDecoder(encoding)
  return decoder.decode(buffer)
}

export function parseCsv(text: string): BookCsvRow[] {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  })

  return result.data.map((obj) => {
    const isbn = (obj['isbn'] ?? '').replace(/-/g, '')
    const bookshelfIdRaw = obj['bookshelfid'] ?? ''
    const bookshelfId =
      bookshelfIdRaw !== '' && !isNaN(Number(bookshelfIdRaw)) ? Number(bookshelfIdRaw) : null

    return {
      isbn,
      title: obj['title'] ?? '',
      titleFurigana: obj['titlefurigana'] || null,
      author: obj['author'] ?? '',
      authorFurigana: obj['authorfurigana'] || null,
      publisher: obj['publisher'] ?? '',
      publisherFurigana: obj['publisherfurigana'] || null,
      publishedDate: obj['publisheddate'] || null,
      bookshelfId,
    }
  })
}

export function validateCsvRows(rows: BookCsvRow[]): CsvValidationError[] {
  const errors: CsvValidationError[] = []

  if (rows.length > 200) {
    errors.push({ row: 0, column: '', message: '一度に登録できるのは200行までです' })
    return errors
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const rowNum = i + 2 // 1-indexed + header row

    for (const col of REQUIRED_COLUMNS) {
      if (!row[col]) {
        errors.push({ row: rowNum, column: col, message: `${col} は必須です` })
      }
    }

    if (row.isbn && !ISBN_RE.test(row.isbn)) {
      errors.push({
        row: rowNum,
        column: 'isbn',
        message: 'ISBNは13桁の数字で入力してください（ハイフン除去後）',
      })
    }

    if (row.publishedDate && !DATE_RE.test(row.publishedDate)) {
      errors.push({
        row: rowNum,
        column: 'publishedDate',
        message: '出版日はYYYY-MM-DD形式で入力してください',
      })
    }
  }

  return errors
}
