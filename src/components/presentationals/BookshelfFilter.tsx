import type { Bookshelf } from '../../types/book'

interface Props {
  bookshelves: Bookshelf[]
  selectedId: number | undefined
  onChange: (id: number | undefined) => void
}

export function BookshelfFilter({ bookshelves, selectedId, onChange }: Props) {
  return (
    <div style={styles.wrapper}>
      <label htmlFor="bookshelf-filter" style={styles.label}>本棚で絞り込み:</label>
      <select
        id="bookshelf-filter"
        value={selectedId ?? ''}
        onChange={(e) => {
          const val = e.target.value
          onChange(val === '' ? undefined : Number(val))
        }}
        style={styles.select}
      >
        <option value="">すべて</option>
        {bookshelves.map((shelf) => (
          <option key={shelf.id} value={shelf.id}>
            {shelf.name}
          </option>
        ))}
      </select>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: '#fff',
  },
  select: {
    padding: '6px 12px',
    borderRadius: 4,
    border: '1px solid #ccc',
    fontSize: 14,
  },
}
