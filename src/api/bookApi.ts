import { db, type BookRow } from '../db'
import type {
  Book,
  BookCreateInput,
  BookPreviewData,
  BookUpdateInput,
  Bookshelf,
  BookshelfCreateInput,
  BookshelfUpdateInput,
  BookCsvRow,
  BulkRegisterResult,
} from '../types/book'
import { fetchBookByIsbnFromExternal } from './isbnApi'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function upsertPublisher(name: string, furigana?: string | null): Promise<number> {
  const existing = await db.publishers.where('name').equals(name).first()
  if (existing) {
    if (furigana && !existing.furigana) {
      await db.publishers.update(existing.id!, { furigana })
    }
    return existing.id!
  }
  return db.publishers.add({ name, furigana: furigana ?? null })
}

async function upsertAuthor(name: string, furigana?: string): Promise<number> {
  const existing = await db.authors.where('name').equals(name).first()
  if (existing) {
    if (furigana && !existing.furigana) {
      await db.authors.update(existing.id!, { furigana })
    }
    return existing.id!
  }
  return db.authors.add({ name, furigana: furigana ?? null })
}

function splitNames(raw: string): string[] {
  const parts = raw.split(',').map((s) => s.trim()).filter(Boolean)
  return parts.length > 0 ? parts : [raw]
}

async function setBookAuthors(
  bookId: number,
  authorName: string,
  authorFurigana?: string,
): Promise<void> {
  await db.bookAuthors.where('bookId').equals(bookId).delete()
  const names = splitNames(authorName)
  const furiganas = authorFurigana ? authorFurigana.split(',').map((s) => s.trim()) : []
  for (let i = 0; i < names.length; i++) {
    const authorId = await upsertAuthor(names[i], furiganas[i])
    await db.bookAuthors.add({ bookId, authorId, sortOrder: i })
  }
}

async function getBookAuthors(bookId: number): Promise<[string[], string[]]> {
  const baRows = await db.bookAuthors.where('bookId').equals(bookId).sortBy('sortOrder')
  const authorIds = baRows.map((r) => r.authorId)
  const authorRows = await db.authors.bulkGet(authorIds)
  const names: string[] = []
  const furiganas: string[] = []
  for (const row of authorRows) {
    if (row) {
      names.push(row.name)
      furiganas.push(row.furigana ?? '')
    }
  }
  return [names, furiganas]
}

async function toBook(row: NonNullable<BookRow & { id: number }>): Promise<Book> {
  const publisher = await db.publishers.get(row.publisherId)
  const [authors, authorFuriganas] = await getBookAuthors(row.id)
  return {
    id: row.id,
    isbn: row.isbn,
    title: row.title,
    titleFurigana: row.titleFurigana,
    authors,
    authorFuriganas,
    publisher: publisher?.name ?? '',
    publisherFurigana: publisher?.furigana ?? null,
    publishedDate: row.publishedDate,
    coverUrl: row.coverUrl,
    description: row.description,
    bookshelfId: row.bookshelfId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export async function fetchBooks(bookshelfId?: number): Promise<Book[]> {
  const rows = bookshelfId !== undefined
    ? await db.books.where('bookshelfId').equals(bookshelfId).sortBy('createdAt')
    : await db.books.orderBy('createdAt').toArray()
  return Promise.all(rows.map((r) => toBook(r as BookRow & { id: number })))
}

export async function fetchBookByIsbn(isbn: string): Promise<BookPreviewData> {
  return fetchBookByIsbnFromExternal(isbn)
}

export async function fetchBookshelves(): Promise<Bookshelf[]> {
  const rows = await db.bookshelves.orderBy('id').toArray()
  return rows.map((r) => ({
    id: r.id!,
    name: r.name,
    description: r.description,
    createdAt: r.createdAt,
  }))
}

export async function getBookshelfById(id: number): Promise<Bookshelf> {
  const row = await db.bookshelves.get(id)
  if (!row) throw new ApiError(404, '本棚が見つかりません')
  return { id: row.id!, name: row.name, description: row.description, createdAt: row.createdAt }
}

export async function createBookshelf(input: BookshelfCreateInput): Promise<Bookshelf> {
  const id = await db.bookshelves.add({
    name: input.name,
    description: input.description,
    createdAt: new Date().toISOString(),
  })
  const row = await db.bookshelves.get(id)
  return { id: row!.id!, name: row!.name, description: row!.description, createdAt: row!.createdAt }
}

export async function updateBookshelf(id: number, input: BookshelfUpdateInput): Promise<Bookshelf> {
  await db.bookshelves.update(id, { name: input.name, description: input.description })
  const row = await db.bookshelves.get(id)
  if (!row) throw new ApiError(404, '本棚が見つかりません')
  return { id: row.id!, name: row.name, description: row.description, createdAt: row.createdAt }
}

export async function registerBook(input: BookCreateInput): Promise<Book> {
  const existing = await db.books.where('isbn').equals(input.isbn).first()
  if (existing) throw new ApiError(409, 'このISBNはすでに登録されています')

  return db.transaction('rw', [db.books, db.publishers, db.authors, db.bookAuthors], async () => {
    const publisherId = await upsertPublisher(input.publisher, input.publisherFurigana)
    const now = new Date().toISOString()
    const bookId = await db.books.add({
      isbn: input.isbn,
      title: input.title,
      titleFurigana: input.titleFurigana ?? null,
      publishedDate: input.publishedDate ?? null,
      coverUrl: input.coverUrl ?? null,
      description: input.description ?? null,
      bookshelfId: input.bookshelfId,
      publisherId,
      createdAt: now,
      updatedAt: now,
    })
    await setBookAuthors(bookId, input.author, input.authorFurigana)
    const row = await db.books.get(bookId)
    return toBook(row as BookRow & { id: number })
  })
}

export async function getBookById(id: number): Promise<Book> {
  const row = await db.books.get(id)
  if (!row) throw new ApiError(404, '本が見つかりません')
  return toBook(row as BookRow & { id: number })
}

export async function updateBook(id: number, input: BookUpdateInput): Promise<Book> {
  return db.transaction('rw', [db.books, db.publishers, db.authors, db.bookAuthors], async () => {
    const publisherId = await upsertPublisher(input.publisher, input.publisherFurigana)
    await db.books.update(id, {
      title: input.title,
      titleFurigana: input.titleFurigana ?? null,
      publishedDate: input.publishedDate ?? null,
      coverUrl: input.coverUrl ?? null,
      description: input.description ?? null,
      bookshelfId: input.bookshelfId,
      publisherId,
      updatedAt: new Date().toISOString(),
    })
    await setBookAuthors(id, input.author, input.authorFurigana)
    const row = await db.books.get(id)
    if (!row) throw new ApiError(404, '本が見つかりません')
    return toBook(row as BookRow & { id: number })
  })
}

export async function deleteBook(id: number): Promise<void> {
  return db.transaction('rw', [db.books, db.bookAuthors], async () => {
    await db.bookAuthors.where('bookId').equals(id).delete()
    await db.books.delete(id)
  })
}

export async function bulkRegisterBooks(books: BookCsvRow[]): Promise<BulkRegisterResult> {
  const result: BulkRegisterResult = { succeeded: 0, failed: [] }
  for (let i = 0; i < books.length; i++) {
    const row = books[i]
    try {
      await registerBook({
        isbn: row.isbn,
        title: row.title,
        titleFurigana: row.titleFurigana ?? null,
        author: row.author,
        authorFurigana: row.authorFurigana ?? undefined,
        publisher: row.publisher,
        publisherFurigana: row.publisherFurigana ?? null,
        publishedDate: row.publishedDate,
        coverUrl: null,
        description: null,
        bookshelfId: row.bookshelfId,
      })
      result.succeeded++
    } catch (err) {
      const message = err instanceof ApiError ? err.message : '不明なエラー'
      result.failed.push({ index: i, isbn: row.isbn, error: message })
    }
  }
  return result
}

export async function fetchSuggestions(type: 'author' | 'publisher', q: string): Promise<string[]> {
  if (!q.trim()) return []
  const table = type === 'author' ? db.authors : db.publishers
  const all = await table.toArray()
  return all
    .filter((r) => r.name.includes(q))
    .map((r) => r.name)
    .slice(0, 10)
}
