import { useState } from 'react'
import { fetchBookByIsbn, ApiError } from '../../api/bookApi'
import type { BookPreviewData } from '../../types/book'
import { BarcodeScannerModal } from './BarcodeScannerModal'

interface Props {
  onFound: (data: BookPreviewData) => void
}

export function ISBNSearchForm({ onFound }: Props) {
  const [isbn, setIsbn] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showScanner, setShowScanner] = useState(false)

  const handleSearch = async (isbnValue: string = isbn) => {
    if (!isbnValue.trim()) return
    setLoading(true)
    setError(null)
    try {
      const data = await fetchBookByIsbn(isbnValue.trim())
      onFound(data)
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError('この本は見つかりませんでした')
      } else {
        setError('通信エラーが発生しました')
      }
    } finally {
      setLoading(false)
    }
  }

  function handleDetected(detectedIsbn: string) {
    setIsbn(detectedIsbn)
    setShowScanner(false)
    handleSearch(detectedIsbn)
  }

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.heading}>ISBN検索</h2>
      <div style={styles.row}>
        <input
          type="text"
          value={isbn}
          onChange={(e) => setIsbn(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="例: 9784000000000"
          style={styles.input}
          disabled={loading}
        />
        <button onClick={() => handleSearch()} disabled={loading || !isbn.trim()} style={styles.button}>
          {loading ? '検索中...' : '検索'}
        </button>
        <button
          onClick={() => setShowScanner(true)}
          disabled={loading}
          style={styles.scanButton}
          title="バーコードでスキャン"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <path d="M1 6V1h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M21 6V1h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M1 16v5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M21 16v5h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="4"  y="6" width="1.5" height="10" fill="currentColor"/>
            <rect x="6.5" y="6" width="1"   height="10" fill="currentColor"/>
            <rect x="8.5" y="6" width="2"   height="10" fill="currentColor"/>
            <rect x="11.5" y="6" width="1"  height="10" fill="currentColor"/>
            <rect x="13.5" y="6" width="1.5" height="10" fill="currentColor"/>
            <rect x="16" y="6" width="2"    height="10" fill="currentColor"/>
            <line x1="1" y1="11" x2="21" y2="11" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
      {error && <p style={styles.error}>{error}</p>}
      {showScanner && (
        <BarcodeScannerModal
          onDetected={handleDetected}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: { marginBottom: 24 },
  heading: { fontSize: 16, marginBottom: 8 },
  row: { display: 'flex', gap: 8 },
  input: {
    flex: 1,
    padding: '8px 12px',
    border: '1px solid #ccc',
    borderRadius: 4,
    fontSize: 14,
  },
  button: {
    padding: '8px 16px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
  scanButton: {
    padding: '8px 12px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 18,
    color: '#111827',
  },
  error: { color: '#ef4444', fontSize: 13, marginTop: 6 },
}
