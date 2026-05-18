import type { BookshelfUpdateInput } from '../../types/book'

interface Props {
  form: BookshelfUpdateInput
  saving: boolean
  error: string | null
  onFormChange: (patch: Partial<BookshelfUpdateInput>) => void
  onSubmit: (e: React.FormEvent) => void
  onBack: () => void
}

export function BookshelfEditView({ form, saving, error, onFormChange, onSubmit, onBack }: Props) {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button onClick={onBack} style={styles.backButton}>← 戻る</button>
        <h1 style={styles.title}>本棚を編集</h1>
      </header>

      <form onSubmit={onSubmit} style={styles.form}>
        <label style={styles.label}>
          <span>本棚名 <span style={styles.required}>*</span></span>
          <input
            value={form.name}
            onChange={(e) => onFormChange({ name: e.target.value })}
            placeholder="例: リビング本棚"
            style={styles.input}
            disabled={saving}
          />
        </label>

        <label style={styles.label}>
          説明
          <input
            value={form.description ?? ''}
            onChange={(e) => onFormChange({ description: e.target.value || null })}
            placeholder="例: リビングに置いている本棚"
            style={styles.input}
            disabled={saving}
          />
        </label>

        {error && <p style={styles.error}>{error}</p>}

        <div style={styles.actions}>
          <button type="submit" disabled={saving || !form.name.trim()} style={styles.button}>
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </form>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: 600, margin: '0 auto', padding: '24px 16px' },
  header: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 },
  backButton: { background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', fontSize: 14, padding: 0 },
  title: { fontSize: 24, margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  label: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 'bold' },
  required: { color: '#ef4444', fontWeight: 'normal' },
  input: { padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14, fontFamily: 'inherit' },
  error: { color: '#ef4444', fontSize: 14, margin: 0 },
  actions: { display: 'flex' },
  button: {
    padding: '10px 24px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontSize: 14,
    cursor: 'pointer',
  },
}
