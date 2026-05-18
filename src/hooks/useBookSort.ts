import { useState } from 'react'
import type { Book, SortKey, SortOrder } from '../types/book'

const STORAGE_KEY = 'book-sort-key'
const DEFAULT_SORT = 'createdAt:desc'

const VALID_VALUES = new Set([
  'createdAt:desc',
  'createdAt:asc',
  'title:asc',
  'title:desc',
  'author:asc',
  'author:desc',
])

function readStorage(): string {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v && VALID_VALUES.has(v) ? v : DEFAULT_SORT
  } catch {
    return DEFAULT_SORT
  }
}

export function useBookSort() {
  const [sortValue, setSortValue] = useState<string>(readStorage)

  function setSort(value: string) {
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // ignore
    }
    setSortValue(value)
  }

  function sortBooks(books: Book[]): Book[] {
    const [key, order] = sortValue.split(':') as [SortKey, SortOrder]
    return [...books].sort((a, b) => {
      const val = (book: Book) =>
        key === 'author'
          ? book.authors.join(', ')
          : (book[key as Exclude<SortKey, 'author'>] ?? '').toString()
      const cmp = val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0
      return order === 'asc' ? cmp : -cmp
    })
  }

  return { sortValue, setSort, sortBooks }
}
