import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchBookshelves } from '../api/bookApi'
import { ISBNSearchForm } from '../components/containers/ISBNSearchForm'
import { BookRegisterForm } from '../components/containers/BookRegisterForm'
import type { BookPreviewData, Bookshelf } from '../types/book'

export function BookRegisterPage() {
  const navigate = useNavigate()
  const [preview, setPreview] = useState<BookPreviewData | null>(null)
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([])

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchBookshelves()
        setBookshelves(data)
      } catch {
        /* 本棚取得失敗時は空リストのまま */
      }
    }
    void load()
  }, [])

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton}>← 戻る</button>
        <h1 style={styles.title}>本を登録</h1>
      </header>
      <ISBNSearchForm onFound={setPreview} />
      {preview && (
        <BookRegisterForm
          key={preview.isbn}
          preview={preview}
          bookshelves={bookshelves}
          onSuccess={() => navigate(-1)}
          onContinue={() => setPreview(null)}
        />
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 720, margin: '0 auto', padding: '24px 16px' },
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
