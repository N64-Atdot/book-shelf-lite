import type { BookCsvRow, Bookshelf, CsvValidationError } from '../../types/book'

interface Props {
  rows: BookCsvRow[]
  errors: CsvValidationError[]
  bookshelves: Bookshelf[]
}

export function CsvPreviewTable({ rows, errors, bookshelves }: Props) {
  const errorsByRow = new Map<number, CsvValidationError[]>()
  for (const err of errors) {
    const list = errorsByRow.get(err.row) ?? []
    list.push(err)
    errorsByRow.set(err.row, list)
  }

  return (
    <div style={styles.wrapper}>
      <p style={styles.count}>{rows.length}件のデータを読み込みました</p>
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>行</th>
              <th style={styles.th}>ISBN</th>
              <th style={styles.th}>タイトル</th>
              <th style={styles.th}>著者</th>
              <th style={styles.th}>出版社</th>
              <th style={styles.th}>出版日</th>
              <th style={styles.th}>本棚</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const rowNum = i + 2
              const rowErrors = errorsByRow.get(rowNum) ?? []
              const hasError = rowErrors.length > 0
              const bookshelfName = row.bookshelfId !== null
                ? (bookshelves.find((s) => s.id === row.bookshelfId)?.name ?? `ID:${row.bookshelfId}`)
                : ''
              return (
                <tr key={i} style={hasError ? styles.errorRow : styles.normalRow}>
                  <td style={styles.td}>{rowNum}</td>
                  <td style={styles.td}>{row.isbn}</td>
                  <td style={styles.td}>{row.title}</td>
                  <td style={styles.td}>{row.author}</td>
                  <td style={styles.td}>{row.publisher}</td>
                  <td style={styles.td}>{row.publishedDate ?? ''}</td>
                  <td style={styles.td}>{bookshelfName}</td>
                  {hasError && (
                    <td style={styles.errorCell}>
                      {rowErrors.map((e, j) => (
                        <span key={j} style={styles.errorBadge}>{e.column ? `[${e.column}] ` : ''}{e.message}</span>
                      ))}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: { marginTop: 16 },
  count: { margin: '0 0 8px', fontSize: 14, color: '#666' },
  tableWrapper: { overflowX: 'auto' },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13,
  },
  th: {
    padding: '8px 12px',
    textAlign: 'left',
    backgroundColor: '#f5f5f5',
    borderBottom: '2px solid #ddd',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '6px 12px',
    borderBottom: '1px solid #ddd',
    maxWidth: 200,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  normalRow: {},
  errorRow: { backgroundColor: '#fff5f5' },
  errorCell: {
    padding: '6px 12px',
    borderBottom: '1px solid #ddd',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  errorBadge: {
    fontSize: 11,
    color: '#ef4444',
  },
}
