import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchBookshelves } from '../api/bookApi'
import { CsvImportForm } from '../components/containers/CsvImportForm'
import type { Bookshelf } from '../types/book'

export function CsvImportPage() {
  const navigate = useNavigate()
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([])

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchBookshelves()
        setBookshelves(data)
      } catch {
        /* 本棚取得失敗は無視（bookshelfId なしでも登録可能） */
      }
    }
    void load()
  }, [])

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton}>
          ← 戻る
        </button>
        <h1 style={styles.title}>CSVで一括登録</h1>
      </header>
      <CsvImportForm bookshelves={bookshelves} />
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: '24px 16px', maxWidth: 960, margin: '0 auto' },
  header: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 },
  backButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#3b82f6',
    fontSize: 14,
    padding: 0,
  },
  title: { fontSize: 24, margin: 0 },
}
