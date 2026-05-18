import Dexie, { type Table } from 'dexie'

export interface BookshelfRow {
  id?: number
  name: string
  description: string | null
  createdAt: string
}

export interface PublisherRow {
  id?: number
  name: string
  furigana: string | null
}

export interface AuthorRow {
  id?: number
  name: string
  furigana: string | null
}

export interface BookRow {
  id?: number
  isbn: string
  title: string
  titleFurigana: string | null
  publishedDate: string | null
  coverUrl: string | null
  description: string | null
  bookshelfId: number | null
  publisherId: number
  createdAt: string
  updatedAt: string
}

export interface BookAuthorRow {
  bookId: number
  authorId: number
  sortOrder: number
}

class BookShelfDB extends Dexie {
  bookshelves!: Table<BookshelfRow>
  publishers!: Table<PublisherRow>
  authors!: Table<AuthorRow>
  books!: Table<BookRow>
  bookAuthors!: Table<BookAuthorRow>

  constructor() {
    super('book-shelf-lite')
    this.version(1).stores({
      bookshelves: '++id, name',
      publishers: '++id, &name',
      authors: '++id, &name',
      books: '++id, &isbn, bookshelfId, publisherId, createdAt',
      bookAuthors: '[bookId+authorId], bookId, authorId',
    })
  }
}

export const db = new BookShelfDB()
