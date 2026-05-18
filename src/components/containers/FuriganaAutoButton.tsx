interface Props {
  sourceText: string
  onFill: (value: string) => void
}

export function FuriganaAutoButton(_props: Props) {
  return (
    <button
      type="button"
      disabled
      style={styles.button}
      title="自動生成は利用できません（サーバーなし版）"
    >
      自動生成
    </button>
  )
}

const styles: Record<string, React.CSSProperties> = {
  button: {
    flexShrink: 0,
    padding: '4px 8px',
    border: '1px solid #ccc',
    borderRadius: 4,
    background: '#f5f5f5',
    color: '#aaa',
    cursor: 'not-allowed',
    fontSize: 12,
    whiteSpace: 'nowrap',
  },
}
