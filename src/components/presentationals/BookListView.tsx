import type { Book, Bookshelf } from '../../types/book'
import { BookGrid } from './BookGrid'
import { BookshelfFilter } from './BookshelfFilter'
import { BookSearchInput } from './BookSearchInput'
import { BookshelfSection } from './BookshelfSection'
import { SortSelect } from './SortSelect'

export type ViewMode = 'grid' | 'grouped'

interface Props {
  books: Book[]
  bookshelves: Bookshelf[]
  viewMode: ViewMode
  loading: boolean
  error: string | null
  searchQuery: string
  selectedBookshelfId: number | undefined
  sortValue: string
  unassigned: Book[]
  sortBooks: (books: Book[]) => Book[]
  onViewModeChange: (mode: ViewMode) => void
  onBookshelfSelect: (id: number | undefined) => void
  onSearchChange: (q: string) => void
  onSortChange: (v: string) => void
  onBookClick: (book: Book) => void
  onBookDelete: (book: Book) => void
  onBookDragStart: (book: Book) => void
  onDrop: (bookshelfId: number | null) => void
  onManageBookshelves: () => void
  onRegisterBook: () => void
  onImportCsv: () => void
  onEditBookshelf: (id: number) => void
}

export function BookListView({
  books,
  bookshelves,
  viewMode,
  loading,
  error,
  searchQuery,
  selectedBookshelfId,
  sortValue,
  unassigned,
  sortBooks,
  onViewModeChange,
  onBookshelfSelect,
  onSearchChange,
  onSortChange,
  onBookClick,
  onBookDelete,
  onBookDragStart,
  onDrop,
  onManageBookshelves,
  onRegisterBook,
  onImportCsv,
  onEditBookshelf,
}: Props) {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>本棚</h1>
        <div style={styles.actions}>
          <button onClick={onManageBookshelves} style={styles.manageButton}>
            本棚を管理
          </button>
          <button onClick={onImportCsv} style={styles.manageButton}>
            CSVで一括登録
          </button>
          <button onClick={onRegisterBook} style={styles.addButton}>
            + 本を登録
          </button>
        </div>
      </header>
      <div style={styles.toolbar}>
        <div style={styles.viewToggle}>
          <button
            onClick={() => onViewModeChange('grid')}
            style={viewMode === 'grid' ? styles.toggleActive : styles.toggleInactive}
          >
            一覧
          </button>
          <button
            onClick={() => onViewModeChange('grouped')}
            style={viewMode === 'grouped' ? styles.toggleActive : styles.toggleInactive}
          >
            本棚別
          </button>
        </div>
        {viewMode === 'grid' && (
          <BookshelfFilter
            bookshelves={bookshelves}
            selectedId={selectedBookshelfId}
            onChange={onBookshelfSelect}
          />
        )}
        <BookSearchInput value={searchQuery} onChange={onSearchChange} />
        <div style={{ marginLeft: 'auto' }}>
          <SortSelect value={sortValue} onChange={onSortChange} />
        </div>
      </div>
      {loading ? (
        <p style={styles.message}>読み込み中...</p>
      ) : error ? (
        <p style={{ ...styles.message, color: '#ef4444' }}>{error}</p>
      ) : books.length === 0 && searchQuery ? (
        <p style={styles.message}>「{searchQuery}」に一致する本が見つかりませんでした</p>
      ) : viewMode === 'grid' ? (
        <BookGrid books={sortBooks(books)} bookshelves={bookshelves} onBookClick={onBookClick} onBookDelete={onBookDelete} />
      ) : (
        <>
          {bookshelves.map((shelf) => (
            <BookshelfSection
              key={shelf.id}
              bookshelf={shelf}
              books={sortBooks(books.filter((b) => b.bookshelfId === shelf.id))}
              onBookClick={onBookClick}
              onBookDelete={onBookDelete}
              onBookDragStart={onBookDragStart}
              onDrop={onDrop}
              onEditBookshelf={() => onEditBookshelf(shelf.id)}
            />
          ))}
          {unassigned.length > 0 && (
            <BookshelfSection
              bookshelf={null}
              books={sortBooks(unassigned)}
              onBookClick={onBookClick}
              onBookDelete={onBookDelete}
              onBookDragStart={onBookDragStart}
              onDrop={onDrop}
            />
          )}
        </>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: '24px 16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, margin: 0 },
  actions: { display: 'flex', gap: 8 },
  manageButton: {
    padding: '8px 16px',
    backgroundColor: '#fff',
    color: '#3b82f6',
    border: '1px solid #3b82f6',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
  addButton: {
    padding: '8px 16px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
  toolbar: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 },
  viewToggle: { display: 'flex', gap: 0 },
  toggleActive: {
    padding: '6px 14px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: '1px solid #3b82f6',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
  toggleInactive: {
    padding: '6px 14px',
    backgroundColor: '#fff',
    color: '#3b82f6',
    border: '1px solid #3b82f6',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 14,
  },
  message: { textAlign: 'center', padding: '32px 0', color: '#666' },
}
