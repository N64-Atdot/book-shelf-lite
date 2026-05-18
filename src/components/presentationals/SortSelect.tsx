interface Props {
  value: string
  onChange: (value: string) => void
}

const OPTIONS = [
  { value: 'createdAt:desc', label: '登録日（新しい順）' },
  { value: 'createdAt:asc',  label: '登録日（古い順）' },
  { value: 'title:asc',      label: 'タイトル（昇順）' },
  { value: 'title:desc',     label: 'タイトル（降順）' },
  { value: 'author:asc',     label: '著者名（昇順）' },
  { value: 'author:desc',    label: '著者名（降順）' },
]

export function SortSelect({ value, onChange }: Props) {
  return (
    <label style={styles.wrapper}>
      <span style={styles.label}>並び順:</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={styles.select}>
        {OPTIONS.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: '#aaa',
    whiteSpace: 'nowrap',
  },
  select: {
    padding: '4px 8px',
    border: '1px solid #444',
    borderRadius: 4,
    fontSize: 13,
    backgroundColor: '#1a1a1a',
    color: '#fff',
    cursor: 'pointer',
  },
}
