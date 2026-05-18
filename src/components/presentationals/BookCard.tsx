import { useState } from 'react'
import type { Book } from '../../types/book'

interface Props {
  book: Book
  bookshelfName?: string
  onClick?: () => void
  onDelete?: () => void
  onDragStart?: (book: Book) => void
}

export function BookCard({ book, bookshelfName, onClick, onDelete, onDragStart }: Props) {
  const [coverFailed, setCoverFailed] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [dragging, setDragging] = useState(false)

  return (
    <div
      draggable={!!onDragStart}
      style={{
        ...styles.card,
        ...(onClick ? styles.clickable : {}),
        ...(onClick && hovered && !dragging ? styles.hovered : {}),
        ...(dragging ? styles.dragging : {}),
      }}
      onClick={onClick}
      onMouseEnter={() => onClick && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        setDragging(true)
        onDragStart?.(book)
      }}
      onDragEnd={() => setDragging(false)}
    >
      <div style={styles.coverWrapper}>
        {book.coverUrl && !coverFailed ? (
          <img
            src={book.coverUrl}
            alt={book.title}
            loading="lazy"
            style={styles.cover}
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <div style={styles.placeholder}>
            <span>No Cover</span>
          </div>
        )}
      </div>
      <div style={styles.info}>
        <p style={styles.title} title={book.title}>
          {book.title}
        </p>
        {bookshelfName && (
          <p style={styles.bookshelf}>{bookshelfName}</p>
        )}
        <div style={styles.footer}>
          <p style={styles.author}>{book.authors.join(', ')}</p>
          {onDelete && (
            <button
              style={styles.deleteButton}
              onClick={(e) => { e.stopPropagation(); onDelete() }}
              title="削除"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    border: '1px solid #ddd',
    borderRadius: 8,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#fff',
    minWidth: 0,
    flex: 1,
  },
  coverWrapper: {
    width: '100%',
    aspectRatio: '2/3',
    backgroundColor: '#f5f5f5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cover: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholder: {
    color: '#aaa',
    fontSize: 12,
  },
  info: {
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  title: {
    margin: '0 0 4px',
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  bookshelf: {
    margin: '0 0 4px',
    fontSize: 11,
    color: '#3b82f6',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  author: {
    margin: 0,
    fontSize: 12,
    color: '#666',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 1,
    WebkitBoxOrient: 'vertical',
    flex: 1,
    minWidth: 0,
  },
  clickable: {
    cursor: 'pointer',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
  },
  hovered: {
    transform: 'translateY(-4px)',
    boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
  },
  dragging: {
    opacity: 0.5,
    cursor: 'grabbing',
  },
  deleteButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#aaa',
    padding: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
}
