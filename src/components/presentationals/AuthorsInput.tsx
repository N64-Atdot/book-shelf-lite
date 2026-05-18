import { SuggestInput } from '../containers/SuggestInput'
import { FuriganaAutoButton } from '../containers/FuriganaAutoButton'

interface Props {
  authors: string[]
  authorFuriganas: string[]
  onChange: (authors: string[], furiganas: string[]) => void
  inputStyle?: React.CSSProperties
}

export function AuthorsInput({ authors, authorFuriganas, onChange, inputStyle }: Props) {
  function handleAuthorChange(index: number, value: string) {
    const next = [...authors]
    next[index] = value
    onChange(next, authorFuriganas)
  }

  function handleFuriganaChange(index: number, value: string) {
    const next = [...authorFuriganas]
    next[index] = value
    onChange(authors, next)
  }

  function handleAdd() {
    onChange([...authors, ''], [...authorFuriganas, ''])
  }

  function handleRemove(index: number) {
    onChange(
      authors.filter((_, i) => i !== index),
      authorFuriganas.filter((_, i) => i !== index),
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {authors.map((author, index) => (
        <div key={index} style={styles.row}>
          <div style={styles.nameField}>
            <SuggestInput
              type="author"
              value={author}
              onChange={(v) => handleAuthorChange(index, v)}
              style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
            />
          </div>
          <div style={styles.furiganaField}>
            <div style={styles.furiganaRow}>
              <input
                type="text"
                value={authorFuriganas[index] ?? ''}
                onChange={(e) => handleFuriganaChange(index, e.target.value)}
                placeholder="よみがな"
                style={{ ...inputStyle, flex: 1, minWidth: 0, boxSizing: 'border-box' }}
              />
              <FuriganaAutoButton
                sourceText={author}
                onFill={(v) => handleFuriganaChange(index, v)}
              />
            </div>
          </div>
          {authors.length > 1 && (
            <button
              type="button"
              onClick={() => handleRemove(index)}
              style={styles.removeButton}
              aria-label="著者を削除"
            >
              ×
            </button>
          )}
        </div>
      ))}
      <button type="button" onClick={handleAdd} style={styles.addButton}>
        + 著者を追加
      </button>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  row: { display: 'flex', gap: 6, alignItems: 'center' },
  nameField: { flex: 3, minWidth: 0 },
  furiganaField: { flex: 2, minWidth: 0 },
  furiganaRow: { display: 'flex', gap: 4, alignItems: 'center' },
  removeButton: {
    flexShrink: 0,
    width: 28,
    height: 28,
    padding: 0,
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    color: '#999',
    cursor: 'pointer',
    fontSize: 16,
    lineHeight: 1,
  },
  addButton: {
    alignSelf: 'flex-start',
    padding: '4px 10px',
    border: '1px solid #ccc',
    borderRadius: 4,
    background: '#fff',
    color: '#555',
    cursor: 'pointer',
    fontSize: 13,
  },
}
