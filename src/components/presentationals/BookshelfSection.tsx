import { useState } from 'react'
import type { Book, Bookshelf } from '../../types/book'
import { BookCard } from './BookCard'

interface Props {
  bookshelf: Bookshelf | null
  books: Book[]
  onBookClick?: (book: Book) => void
  onBookDelete?: (book: Book) => void
  onBookDragStart?: (book: Book) => void
  onDrop?: (bookshelfId: number | null) => void
  onEditBookshelf?: () => void
}

export function BookshelfSection({ bookshelf, books, onBookClick, onBookDelete, onBookDragStart, onDrop, onEditBookshelf }: Props) {
  const [dragOver, setDragOver] = useState(false)

  return (
    <section
      style={{ ...styles.section, ...(dragOver ? styles.dragOver : {}) }}
      onDragOver={(e) => { if (onDrop) { e.preventDefault(); setDragOver(true) } }}
      onDragEnter={(e) => { if (onDrop) { e.preventDefault(); setDragOver(true) } }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        onDrop?.(bookshelf ? bookshelf.id : null)
      }}
    >
      <div style={styles.header}>
        <div style={styles.nameRow}>
          <h2 style={styles.name}>{bookshelf ? bookshelf.name : '未分類'}</h2>
          {bookshelf && onEditBookshelf && (
            <button
              onClick={onEditBookshelf}
              style={styles.editButton}
              title="編集"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
          )}
        </div>
        {bookshelf?.description && (
          <p style={styles.description}>{bookshelf.description}</p>
        )}
      </div>
      {books.length === 0 ? (
        <p style={styles.empty}>この本棚に本はありません</p>
      ) : (
        <div style={styles.scroll}>
          {books.map(book => (
            <div key={book.id} style={styles.cardWrapper}>
              <BookCard
                book={book}
                onClick={onBookClick ? () => onBookClick(book) : undefined}
                onDelete={onBookDelete ? () => onBookDelete(book) : undefined}
                onDragStart={onBookDragStart}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

const styles: Record<string, React.CSSProperties> = {
  section: {
    marginBottom: 40,
    borderRadius: 8,
    padding: '8px 8px 0',
    transition: 'background-color 0.15s ease, border-color 0.15s ease',
    border: '2px solid transparent',
  },
  dragOver: {
    backgroundColor: 'rgba(59, 130, 246, 0.06)',
    border: '2px solid #3b82f6',
  },
  header: {
    borderBottom: '2px solid #3b82f6',
    marginBottom: 16,
    paddingBottom: 8,
  },
  nameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    margin: '0 0 4px',
    color: '#fff',
  },
  editButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#aaa',
    padding: 2,
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#aaa',
    margin: 0,
  },
  scroll: {
    display: 'flex',
    flexDirection: 'row',
    gap: 12,
    overflowX: 'auto',
    paddingBottom: 8,
  },
  cardWrapper: {
    flex: '0 0 140px',
    display: 'flex',
    flexDirection: 'column',
  },
  empty: {
    color: '#999',
    fontSize: 14,
    margin: 0,
  },
}
