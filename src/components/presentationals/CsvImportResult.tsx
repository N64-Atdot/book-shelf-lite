import type { BulkRegisterResult } from '../../types/book'

interface Props {
  result: BulkRegisterResult
  onReset: () => void
}

export function CsvImportResult({ result, onReset }: Props) {
  return (
    <div style={styles.wrapper}>
      <div style={styles.summary}>
        <span style={styles.succeeded}>✓ {result.succeeded}件 登録成功</span>
        {result.failed.length > 0 && (
          <span style={styles.failed}>✗ {result.failed.length}件 失敗</span>
        )}
      </div>
      {result.failed.length > 0 && (
        <div style={styles.failedList}>
          <p style={styles.failedTitle}>失敗した行:</p>
          <ul style={styles.list}>
            {result.failed.map((f, i) => (
              <li key={i} style={styles.listItem}>
                <span style={styles.rowBadge}>{f.index + 2}行目</span>
                <span style={styles.isbn}>{f.isbn}</span>
                <span style={styles.error}>{f.error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button onClick={onReset} style={styles.resetButton}>
        続けて登録する
      </button>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: { marginTop: 24 },
  summary: {
    display: 'flex',
    gap: 16,
    alignItems: 'center',
    marginBottom: 16,
    fontSize: 16,
    fontWeight: 'bold',
  },
  succeeded: { color: '#22c55e' },
  failed: { color: '#ef4444' },
  failedList: {
    border: '1px solid #fca5a5',
    borderRadius: 6,
    padding: '12px 16px',
    backgroundColor: '#fff5f5',
    marginBottom: 16,
  },
  failedTitle: { margin: '0 0 8px', fontSize: 13, fontWeight: 'bold', color: '#ef4444' },
  list: { margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 },
  listItem: { display: 'flex', gap: 8, alignItems: 'baseline', fontSize: 13 },
  rowBadge: {
    backgroundColor: '#fca5a5',
    color: '#7f1d1d',
    borderRadius: 4,
    padding: '1px 6px',
    fontSize: 11,
    flexShrink: 0,
  },
  isbn: { color: '#555', flexShrink: 0 },
  error: { color: '#ef4444' },
  resetButton: {
    padding: '8px 20px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
}
