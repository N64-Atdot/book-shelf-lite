import { useMemo } from 'react'
import type { Book, Bookshelf } from '../types/book'

export function useBookSearch(books: Book[], bookshelves: Bookshelf[], query: string): Book[] {
  return useMemo(() => {
    if (!query) return books
    const q = query.toLowerCase()
    const shelfMap = new Map(bookshelves.map((s) => [s.id, s.name.toLowerCase()]))
    return books.filter((book) => {
      if (book.title.toLowerCase().includes(q)) return true
      if (book.authors.some((a) => a.toLowerCase().includes(q))) return true
      if (book.bookshelfId !== null) {
        const shelfName = shelfMap.get(book.bookshelfId)
        if (shelfName?.includes(q)) return true
      }
      return false
    })
  }, [books, bookshelves, query])
}
