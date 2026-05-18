import type { Book, Bookshelf } from '../../types/book'
import { BookCard } from './BookCard'

interface Props {
  books: Book[]
  bookshelves?: Bookshelf[]
  onBookClick?: (book: Book) => void
  onBookDelete?: (book: Book) => void
}

export function BookGrid({ books, bookshelves, onBookClick, onBookDelete }: Props) {
  if (books.length === 0) {
    return <p style={{ color: '#666', textAlign: 'center', padding: '32px 0' }}>登録された本がありません</p>
  }

  return (
    <div style={styles.grid}>
      {books.map((book) => {
        const bookshelfName = bookshelves?.find((s) => s.id === book.bookshelfId)?.name
        return (
          <BookCard
            key={book.id}
            book={book}
            bookshelfName={bookshelfName}
            onClick={onBookClick ? () => onBookClick(book) : undefined}
            onDelete={onBookDelete ? () => onBookDelete(book) : undefined}
          />
        )
      })}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: 16,
  },
}
