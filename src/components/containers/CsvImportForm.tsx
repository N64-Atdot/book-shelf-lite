import { useRef, useState } from 'react'
import type { Bookshelf } from '../../types/book'
import { useCsvImport } from '../../hooks/useCsvImport'
import { CsvPreviewTable } from '../presentationals/CsvPreviewTable'
import { CsvImportResult } from '../presentationals/CsvImportResult'

interface Props {
  bookshelves: Bookshelf[]
}

const TEMPLATE_HEADER = 'isbn,title,titleFurigana,author,authorFurigana,publisher,publisherFurigana,publishedDate,bookshelfId\n'

export function CsvImportForm({ bookshelves }: Props) {
  const { rows, errors, result, loading, apiError, handleFile, handleSubmit, handleReset } = useCsvImport()
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function downloadTemplate() {
    const blob = new Blob(['﻿' + TEMPLATE_HEADER], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'books_template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) await handleFile(file)
    if (inputRef.current) inputRef.current.value = ''
  }

  async function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) await handleFile(file)
  }

  const hasValidationErrors = errors.length > 0
  const canSubmit = rows.length > 0 && !hasValidationErrors && !loading

  if (result) {
    return <CsvImportResult result={result} onReset={handleReset} />
  }

  return (
    <div>
      <div style={styles.templateRow}>
        <button onClick={downloadTemplate} style={styles.templateButton}>
          雛形CSVをダウンロード
        </button>
        <span style={styles.templateNote}>カラム: isbn, title, author, publisher, publishedDate, bookshelfId</span>
      </div>

      <div
        style={{ ...styles.dropzone, ...(dragOver ? styles.dropzoneDragOver : {}) }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          style={{ display: 'none' }}
          onChange={onFileChange}
        />
        <p style={styles.dropzoneText}>
          CSVファイルをドラッグ&ドロップ<br />または<span style={styles.clickLink}>クリックしてファイルを選択</span>
        </p>
        <p style={styles.dropzoneNote}>最大1MB・200行まで・UTF-8またはSHIFT_JIS</p>
      </div>

      {hasValidationErrors && (
        <div style={styles.errorBox}>
          <p style={styles.errorTitle}>バリデーションエラー ({errors.length}件)</p>
          <ul style={styles.errorList}>
            {errors.map((e, i) => (
              <li key={i} style={styles.errorItem}>
                {e.row > 0 ? `${e.row}行目` : ''}
                {e.column ? ` [${e.column}]` : ''}: {e.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {apiError && (
        <p style={styles.apiError}>{apiError}</p>
      )}

      {rows.length > 0 && (
        <CsvPreviewTable rows={rows} errors={errors} bookshelves={bookshelves} />
      )}

      {rows.length > 0 && (
        <div style={styles.submitRow}>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            style={{ ...styles.submitButton, ...(canSubmit ? {} : styles.submitButtonDisabled) }}
          >
            {loading ? '登録中...' : `${rows.length}件を一括登録`}
          </button>
          <button onClick={handleReset} style={styles.cancelButton}>
            キャンセル
          </button>
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  templateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  templateButton: {
    padding: '6px 14px',
    backgroundColor: '#fff',
    color: '#3b82f6',
    border: '1px solid #3b82f6',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 13,
    flexShrink: 0,
  },
  templateNote: {
    fontSize: 12,
    color: '#9ca3af',
  },
  dropzone: {
    border: '2px dashed #ccc',
    borderRadius: 8,
    padding: '32px 16px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'border-color 0.15s, background-color 0.15s',
    backgroundColor: '#fafafa',
  },
  dropzoneDragOver: {
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  dropzoneText: {
    margin: '0 0 8px',
    fontSize: 14,
    color: '#555',
    lineHeight: 1.8,
  },
  clickLink: {
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  dropzoneNote: {
    margin: 0,
    fontSize: 12,
    color: '#9ca3af',
  },
  errorBox: {
    marginTop: 16,
    border: '1px solid #fca5a5',
    borderRadius: 6,
    padding: '12px 16px',
    backgroundColor: '#fff5f5',
  },
  errorTitle: {
    margin: '0 0 8px',
    fontSize: 13,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  errorList: {
    margin: 0,
    padding: '0 0 0 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  errorItem: {
    fontSize: 13,
    color: '#ef4444',
  },
  apiError: {
    marginTop: 12,
    color: '#ef4444',
    fontSize: 14,
  },
  submitRow: {
    display: 'flex',
    gap: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  submitButton: {
    padding: '10px 24px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 'bold',
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
    cursor: 'not-allowed',
  },
  cancelButton: {
    padding: '10px 16px',
    backgroundColor: '#fff',
    color: '#666',
    border: '1px solid #ccc',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
}
