import type { Book, BookUpdateInput, Bookshelf } from '../../types/book'
import { SuggestInput } from '../containers/SuggestInput'
import { AuthorsInput } from './AuthorsInput'
import { FuriganaAutoButton } from '../containers/FuriganaAutoButton'
import { toDateInputValue } from '../../utils/date'

interface Props {
  book: Book
  bookshelves: Bookshelf[]
  form: Omit<BookUpdateInput, 'author' | 'authorFurigana'>
  authors: string[]
  authorFuriganas: string[]
  saving: boolean
  deleting: boolean
  error: string | null
  onFormChange: (patch: Partial<Omit<BookUpdateInput, 'author' | 'authorFurigana'>>) => void
  onAuthorsChange: (authors: string[], furiganas: string[]) => void
  onSubmit: (e: React.FormEvent) => void
  onDelete: () => void
  onBack: () => void
}

export function BookEditView({
  book,
  bookshelves,
  form,
  authors,
  authorFuriganas,
  saving,
  deleting,
  error,
  onFormChange,
  onAuthorsChange,
  onSubmit,
  onDelete,
  onBack,
}: Props) {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button onClick={onBack} style={styles.backButton}>← 戻る</button>
        <h1 style={styles.title}>本を編集</h1>
      </header>

      <form onSubmit={onSubmit} style={styles.form}>
        <div style={styles.layout}>
          <div style={styles.coverWrapper}>
            {form.coverUrl ? (
              <img
                src={form.coverUrl}
                alt="表紙プレビュー"
                style={styles.coverImage}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                onLoad={(e) => { (e.target as HTMLImageElement).style.display = 'block' }}
              />
            ) : (
              <div style={styles.coverPlaceholder}>No Cover</div>
            )}
          </div>
          <div style={styles.fields}>
            <label style={styles.label}>
              ISBN（変更不可）
              <input value={book.isbn} disabled style={{ ...styles.input, ...styles.disabled }} />
            </label>

            <label style={styles.label}>
              <span>タイトル <span style={styles.required}>*</span></span>
              <input
                value={form.title}
                onChange={(e) => onFormChange({ title: e.target.value })}
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              タイトル読み仮名
              <div style={styles.furiganaRow}>
                <input
                  value={form.titleFurigana ?? ''}
                  onChange={(e) => onFormChange({ titleFurigana: e.target.value || null })}
                  placeholder="例: ほんのたいとる"
                  style={{ ...styles.input, flex: 1 }}
                />
                <FuriganaAutoButton
                  sourceText={form.title}
                  onFill={(v) => onFormChange({ titleFurigana: v })}
                />
              </div>
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 'bold', color: '#9ca3af' }}>著者名 <span style={styles.required}>*</span></span>
              <AuthorsInput
                authors={authors}
                authorFuriganas={authorFuriganas}
                onChange={onAuthorsChange}
                inputStyle={styles.input}
              />
            </div>

            <label style={styles.label}>
              <span>出版社 <span style={styles.required}>*</span></span>
              <SuggestInput
                type="publisher"
                value={form.publisher}
                onChange={(v) => onFormChange({ publisher: v })}
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              出版社読み仮名
              <div style={styles.furiganaRow}>
                <input
                  value={form.publisherFurigana ?? ''}
                  onChange={(e) => onFormChange({ publisherFurigana: e.target.value || null })}
                  placeholder="例: しゅっぱんしゃめい"
                  style={{ ...styles.input, flex: 1 }}
                />
                <FuriganaAutoButton
                  sourceText={form.publisher}
                  onFill={(v) => onFormChange({ publisherFurigana: v })}
                />
              </div>
            </label>

            <label style={styles.label}>
              出版日
              <input
                type="date"
                value={toDateInputValue(form.publishedDate)}
                onChange={(e) => onFormChange({ publishedDate: e.target.value || null })}
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              表紙 URL
              <input
                value={form.coverUrl ?? ''}
                onChange={(e) => onFormChange({ coverUrl: e.target.value || null })}
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              説明
              <textarea
                value={form.description ?? ''}
                onChange={(e) => onFormChange({ description: e.target.value || null })}
                rows={4}
                style={{ ...styles.input, resize: 'vertical' }}
              />
            </label>

            <label style={styles.label}>
              本棚
              <select
                value={form.bookshelfId ?? ''}
                onChange={(e) => onFormChange({ bookshelfId: Number(e.target.value) })}
                style={styles.input}
              >
                {bookshelves.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <div style={styles.formActions}>
          <button type="submit" disabled={saving || deleting} style={styles.button}>
            {saving ? '保存中...' : '保存'}
          </button>
          <button type="button" onClick={onDelete} disabled={saving || deleting} style={styles.deleteButton}>
            {deleting ? '削除中...' : '削除'}
          </button>
        </div>
      </form>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 720, margin: '0 auto', padding: '24px 16px' },
  header: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 },
  backButton: { background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', fontSize: 14, padding: 0 },
  title: { fontSize: 24, margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  layout: { display: 'flex', gap: 24, alignItems: 'flex-start' },
  coverWrapper: {
    width: 120,
    flexShrink: 0,
    aspectRatio: '2/3',
    backgroundColor: '#f5f5f5',
    border: '1px solid #ddd',
    borderRadius: 6,
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
  coverPlaceholder: { color: '#aaa', fontSize: 12 },
  fields: { flex: 1, display: 'flex', flexDirection: 'column', gap: 12 },
  label: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 'bold', color: '#9ca3af' },
  required: { color: '#ef4444', fontWeight: 'normal' },
  furiganaRow: { display: 'flex', gap: 6, alignItems: 'center' },
  input: { padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14, fontFamily: 'inherit' },
  disabled: { backgroundColor: '#f5f5f5', color: '#999', cursor: 'not-allowed' },
  error: { color: '#ef4444', fontSize: 14, margin: 0 },
  formActions: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  button: {
    padding: '10px 24px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontSize: 14,
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '10px 24px',
    backgroundColor: '#fff',
    color: '#ef4444',
    border: '1px solid #ef4444',
    borderRadius: 6,
    fontSize: 14,
    cursor: 'pointer',
  },
}
