interface Props {
  value: string
  onChange: (value: string) => void
}

export function BookSearchInput({ value, onChange }: Props) {
  return (
    <div style={styles.wrapper}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="タイトル・著者・本棚名で検索"
        style={styles.input}
      />
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    padding: '6px 12px',
    borderRadius: 4,
    border: '1px solid #ccc',
    fontSize: 14,
    width: 220,
  },
}
