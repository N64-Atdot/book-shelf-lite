import type { Bookshelf } from '../../types/book'

interface Props {
  bookshelves: Bookshelf[]
  name: string
  description: string
  loading: boolean
  error: string | null
  listError: string | null
  onNameChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onSubmit: () => void
  onEditShelf: (id: number) => void
  onBack: () => void
}

export function BookshelfManageView({
  bookshelves,
  name,
  description,
  loading,
  error,
  listError,
  onNameChange,
  onDescriptionChange,
  onSubmit,
  onEditShelf,
  onBack,
}: Props) {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button onClick={onBack} style={styles.backButton}>← 一覧に戻る</button>
        <h1 style={styles.title}>本棚の管理</h1>
      </header>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>新しい本棚を登録</h2>
        <div style={styles.field}>
          <label style={styles.label}>本棚名 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="例: リビング本棚"
            style={styles.input}
            disabled={loading}
          />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>説明</label>
          <input
            type="text"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="例: リビングに置いている本棚"
            style={styles.input}
            disabled={loading}
          />
        </div>
        {error && <p style={styles.error}>{error}</p>}
        <button onClick={onSubmit} disabled={loading || !name.trim()} style={styles.button}>
          {loading ? '登録中...' : '登録する'}
        </button>
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>登録済みの本棚</h2>
        {listError ? (
          <p style={styles.error}>{listError}</p>
        ) : bookshelves.length === 0 ? (
          <p style={styles.empty}>本棚が登録されていません</p>
        ) : (
          <ul style={styles.list}>
            {bookshelves.map((shelf) => (
              <li key={shelf.id} style={styles.listItem}>
                <div style={styles.shelfInfo}>
                  <span style={styles.shelfName}>{shelf.name}</span>
                  {shelf.description && <span style={styles.shelfDesc}>{shelf.description}</span>}
                </div>
                <button
                  onClick={() => onEditShelf(shelf.id)}
                  style={styles.editButton}
                  title="編集"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 600, margin: '0 auto', padding: '24px 16px' },
  header: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 },
  backButton: { background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', fontSize: 14, padding: 0 },
  title: { fontSize: 24, margin: 0 },
  section: { marginBottom: 40 },
  sectionTitle: { fontSize: 16, marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid #eee' },
  field: { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 },
  label: { fontSize: 13, color: '#555' },
  input: { padding: '8px 12px', border: '1px solid #ccc', borderRadius: 4, fontSize: 14 },
  error: { color: '#ef4444', fontSize: 13, margin: '0 0 12px' },
  button: {
    padding: '8px 20px',
    backgroundColor: '#22c55e',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
  empty: { color: '#999', fontSize: 14 },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  listItem: {
    padding: '12px 16px',
    border: '1px solid #eee',
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  shelfInfo: { display: 'flex', flexDirection: 'column', gap: 2, flex: 1 },
  shelfName: { fontWeight: 'bold', fontSize: 14 },
  shelfDesc: { fontSize: 12, color: '#888' },
  editButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#888',
    padding: 4,
    borderRadius: 4,
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
}
