import { useState } from 'react'
import type { BookCsvRow, BulkRegisterResult, CsvValidationError } from '../types/book'
import { bulkRegisterBooks } from '../api/bookApi'
import { decodeBuffer, parseCsv, validateCsvRows } from '../utils/csvParser'
import { ApiError } from '../api/bookApi'

const MAX_FILE_SIZE = 1 * 1024 * 1024 // 1MB

interface UseCsvImportReturn {
  rows: BookCsvRow[]
  errors: CsvValidationError[]
  result: BulkRegisterResult | null
  loading: boolean
  apiError: string | null
  handleFile: (file: File) => Promise<void>
  handleSubmit: () => Promise<void>
  handleReset: () => void
}

export function useCsvImport(): UseCsvImportReturn {
  const [rows, setRows] = useState<BookCsvRow[]>([])
  const [errors, setErrors] = useState<CsvValidationError[]>([])
  const [result, setResult] = useState<BulkRegisterResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  async function handleFile(file: File): Promise<void> {
    setApiError(null)
    setResult(null)

    if (file.size > MAX_FILE_SIZE) {
      setErrors([{ row: 0, column: '', message: 'ファイルサイズは1MB以下にしてください' }])
      setRows([])
      return
    }

    const buffer = await file.arrayBuffer()
    const text = decodeBuffer(buffer)
    const parsed = parseCsv(text)
    const validationErrors = validateCsvRows(parsed)
    setRows(parsed)
    setErrors(validationErrors)
  }

  async function handleSubmit(): Promise<void> {
    if (errors.length > 0 || rows.length === 0) return
    setLoading(true)
    setApiError(null)
    try {
      const res = await bulkRegisterBooks(rows)
      setResult(res)
      setRows([])
      setErrors([])
    } catch (err) {
      if (err instanceof ApiError) {
        setApiError(err.message)
      } else {
        setApiError('通信エラーが発生しました')
      }
    } finally {
      setLoading(false)
    }
  }

  function handleReset(): void {
    setRows([])
    setErrors([])
    setResult(null)
    setApiError(null)
    setLoading(false)
  }

  return { rows, errors, result, loading, apiError, handleFile, handleSubmit, handleReset }
}
