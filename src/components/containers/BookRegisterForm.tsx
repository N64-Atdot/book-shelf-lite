import { useState, useEffect } from 'react'
import { registerBook, ApiError } from '../../api/bookApi'
import type { BookPreviewData, Bookshelf } from '../../types/book'
import { SuggestInput } from './SuggestInput'
import { AuthorsInput } from '../presentationals/AuthorsInput'
import { FuriganaAutoButton } from './FuriganaAutoButton'
import { toDateInputValue } from '../../utils/date'

interface Props {
  preview: BookPreviewData
  bookshelves: Bookshelf[]
  onSuccess: () => void
  onContinue?: () => void
}

export function BookRegisterForm({ preview, bookshelves, onSuccess, onContinue }: Props) {
  const [form, setForm] = useState({
    title: preview.title,
    titleFurigana: preview.titleFurigana ?? '',
    authors: preview.authors.length > 0 ? preview.authors : [''],
    authorFuriganas: preview.authorFuriganas.length > 0 ? preview.authorFuriganas : [''],
    publisher: preview.publisher,
    publisherFurigana: preview.publisherFurigana ?? '',
    publishedDate: preview.publishedDate ?? '',
    coverUrl: preview.coverUrl ?? `https://ndlsearch.ndl.go.jp/thumbnail/${encodeURIComponent(preview.isbn)}.jpg`,
    description: preview.description ?? '',
    bookshelfId: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (!success) return
    const timer = setTimeout(() => setSuccess(null), 3000)
    return () => clearTimeout(timer)
  }, [success])

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleAuthorsChange(authors: string[], furiganas: string[]) {
    setForm((prev) => ({ ...prev, authors, authorFuriganas: furiganas }))
  }

  const handleSubmit = async (mode: 'navigate' | 'continue') => {
    if (!form.bookshelfId) {
      setError('本棚を選択してください')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await registerBook({
        isbn: preview.isbn,
        title: form.title,
        titleFurigana: form.titleFurigana || null,
        author: form.authors.filter(Boolean).join(', '),
        authorFurigana: form.authorFuriganas.filter(Boolean).join(', ') || undefined,
        publisher: form.publisher,
        publisherFurigana: form.publisherFurigana || null,
        publishedDate: form.publishedDate || null,
        coverUrl: form.coverUrl || null,
        description: form.description || null,
        bookshelfId: Number(form.bookshelfId),
      })
      if (mode === 'continue') {
        setSuccess(`「${form.title}」を登録しました`)
        onContinue?.()
      } else {
        onSuccess()
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError('このISBNはすでに登録されています')
      } else if (err instanceof ApiError && err.status === 400) {
        setError(err.message)
      } else {
        setError('エラーが発生しました')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.heading}>本の情報を確認・編集</h2>
      {success && <p style={styles.success}>{success}</p>}
      <div style={styles.layout}>
        <div style={styles.coverWrapper}>
          {form.coverUrl ? (
            <img src={form.coverUrl} alt={form.title} style={styles.cover} />
          ) : (
            <div style={styles.placeholder}>No Cover</div>
          )}
        </div>
        <div style={styles.fields}>
          <Field label="タイトル" value={form.title} onChange={(v) => handleChange('title', v)} />
          <div style={styles.field}>
            <label style={styles.label}>タイトル読み仮名</label>
            <div style={styles.furiganaRow}>
              <input
                type="text"
                value={form.titleFurigana}
                onChange={(e) => handleChange('titleFurigana', e.target.value)}
                placeholder="例: ほんのたいとる"
                style={{ ...styles.input, flex: 1 }}
              />
              <FuriganaAutoButton
                sourceText={form.title}
                onFill={(v) => handleChange('titleFurigana', v)}
              />
            </div>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>著者</label>
            <AuthorsInput
              authors={form.authors}
              authorFuriganas={form.authorFuriganas}
              onChange={handleAuthorsChange}
              inputStyle={styles.input}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>出版社</label>
            <SuggestInput type="publisher" value={form.publisher} onChange={(v) => handleChange('publisher', v)} style={styles.input} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>出版社読み仮名</label>
            <div style={styles.furiganaRow}>
              <input
                type="text"
                value={form.publisherFurigana}
                onChange={(e) => handleChange('publisherFurigana', e.target.value)}
                placeholder="例: しゅっぱんしゃめい"
                style={{ ...styles.input, flex: 1 }}
              />
              <FuriganaAutoButton
                sourceText={form.publisher}
                onFill={(v) => handleChange('publisherFurigana', v)}
              />
            </div>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>出版日</label>
            <input
              type="date"
              value={toDateInputValue(form.publishedDate)}
              onChange={(e) => handleChange('publishedDate', e.target.value)}
              style={styles.input}
            />
          </div>
          <Field label="書影URL" value={form.coverUrl} onChange={(v) => handleChange('coverUrl', v)} />
          <div style={styles.field}>
            <label style={styles.label}>説明</label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              style={{ ...styles.input, resize: 'vertical' }}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>本棚 *</label>
            <select
              value={form.bookshelfId}
              onChange={(e) => handleChange('bookshelfId', e.target.value)}
              style={styles.input}
            >
              <option value="">選択してください</option>
              {bookshelves.map((shelf) => (
                <option key={shelf.id} value={shelf.id}>
                  {shelf.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      {error && <p style={styles.error}>{error}</p>}
      <div style={styles.buttons}>
        <button onClick={() => handleSubmit('navigate')} disabled={loading} style={styles.button}>
          {loading ? '登録中...' : '登録する'}
        </button>
        {onContinue && (
          <button onClick={() => handleSubmit('continue')} disabled={loading} style={styles.continueButton}>
            {loading ? '登録中...' : '連続登録'}
          </button>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={styles.input} />
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {},
  heading: { fontSize: 16, marginBottom: 16 },
  furiganaRow: { display: 'flex', gap: 6, alignItems: 'center' },
  layout: { display: 'flex', gap: 24, alignItems: 'flex-start' },
  coverWrapper: { width: 120, flexShrink: 0 },
  cover: { width: '100%', borderRadius: 4 },
  placeholder: {
    width: '100%',
    aspectRatio: '2/3',
    backgroundColor: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#aaa',
    fontSize: 12,
    borderRadius: 4,
  },
  fields: { flex: 1, display: 'flex', flexDirection: 'column', gap: 12 },
  field: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 13, color: '#9ca3af' },
  input: {
    padding: '6px 10px',
    border: '1px solid #ccc',
    borderRadius: 4,
    fontSize: 14,
    width: '100%',
    boxSizing: 'border-box',
  },
  success: {
    color: '#16a34a',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: 4,
    padding: '8px 12px',
    fontSize: 13,
    marginBottom: 12,
  },
  error: { color: '#ef4444', fontSize: 13, marginTop: 12 },
  buttons: { display: 'flex', gap: 8, marginTop: 20 },
  button: {
    padding: '10px 24px',
    backgroundColor: '#22c55e',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 15,
  },
  continueButton: {
    padding: '10px 24px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 15,
  },
}
