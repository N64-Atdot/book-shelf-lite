import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fetchBooks, fetchBookshelves, deleteBook, updateBook } from '../api/bookApi'
import { BookListView } from '../components/presentationals/BookListView'
import type { ViewMode } from '../components/presentationals/BookListView'
import { useBookSort } from '../hooks/useBookSort'
import { useBookSearch } from '../hooks/useBookSearch'
import type { Book, Bookshelf } from '../types/book'

export function BookListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const viewMode: ViewMode = searchParams.get('view') === 'grouped' ? 'grouped' : 'grid'
  const [books, setBooks] = useState<Book[]>([])
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([])
  const [selectedBookshelfId, setSelectedBookshelfId] = useState<number | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [draggingBook, setDraggingBook] = useState<Book | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const { sortValue, setSort, sortBooks } = useBookSort()
  const filteredBooks = useBookSearch(books, bookshelves, searchQuery)

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchBookshelves()
        setBookshelves(data)
      } catch {
        /* フィルター取得失敗は無視 */
      }
    }
    void load()
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const bookshelfId = viewMode === 'grouped' ? undefined : selectedBookshelfId
    async function load() {
      try {
        const data = await fetchBooks(bookshelfId)
        setBooks(data)
      } catch {
        setError('データの読み込みに失敗しました')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [selectedBookshelfId, viewMode])

  async function handleDrop(targetBookshelfId: number | null) {
    if (!draggingBook || draggingBook.bookshelfId === targetBookshelfId) return
    const original = draggingBook
    setBooks((prev) => prev.map((b) => (b.id === draggingBook.id ? { ...b, bookshelfId: targetBookshelfId } : b)))
    try {
      await updateBook(draggingBook.id, {
        title: draggingBook.title,
        author: draggingBook.authors.join(', '),
        publisher: draggingBook.publisher,
        publishedDate: draggingBook.publishedDate,
        coverUrl: draggingBook.coverUrl,
        description: draggingBook.description,
        bookshelfId: targetBookshelfId,
      })
    } catch {
      setBooks((prev) => prev.map((b) => (b.id === original.id ? original : b)))
      setError('本棚の移動に失敗しました')
    } finally {
      setDraggingBook(null)
    }
  }

  async function handleBookDelete(book: Book) {
    if (!window.confirm(`「${book.title}」を削除しますか？`)) return
    try {
      await deleteBook(book.id)
      setBooks((prev) => prev.filter((b) => b.id !== book.id))
    } catch {
      setError('削除に失敗しました')
    }
  }

  const shelfIds = useMemo(() => new Set(bookshelves.map((s) => s.id)), [bookshelves])
  const unassigned = useMemo(
    () => filteredBooks.filter((b) => b.bookshelfId === null || !shelfIds.has(b.bookshelfId)),
    [filteredBooks, shelfIds],
  )

  return (
    <BookListView
      books={filteredBooks}
      bookshelves={bookshelves}
      viewMode={viewMode}
      loading={loading}
      error={error}
      searchQuery={searchQuery}
      selectedBookshelfId={selectedBookshelfId}
      sortValue={sortValue}
      unassigned={unassigned}
      sortBooks={sortBooks}
      onViewModeChange={(mode) => setSearchParams(mode === 'grouped' ? { view: 'grouped' } : {})}
      onBookshelfSelect={setSelectedBookshelfId}
      onSearchChange={setSearchQuery}
      onSortChange={setSort}
      onBookClick={(book) => navigate(`/books/${book.id}`)}
      onBookDelete={handleBookDelete}
      onBookDragStart={setDraggingBook}
      onDrop={handleDrop}
      onManageBookshelves={() => navigate('/bookshelves')}
      onRegisterBook={() => navigate('/register')}
      onImportCsv={() => navigate('/import')}
      onEditBookshelf={(id) => navigate(`/bookshelves/${id}/edit`)}
    />
  )
}
