export type SortKey = 'createdAt' | 'title' | 'author'
export type SortOrder = 'asc' | 'desc'

export interface Book {
  id: number
  isbn: string
  title: string
  titleFurigana: string | null
  authors: string[]
  authorFuriganas: string[]
  publisher: string
  publisherFurigana: string | null
  publishedDate: string | null
  coverUrl: string | null
  description: string | null
  bookshelfId: number | null
  createdAt: string
  updatedAt: string
}

export interface BookPreviewData {
  isbn: string
  title: string
  titleFurigana: string | null
  authors: string[]
  authorFuriganas: string[]
  publisher: string
  publisherFurigana: string | null
  publishedDate: string | null
  coverUrl: string | null
  description: string | null
}

export interface Bookshelf {
  id: number
  name: string
  description: string | null
  createdAt: string
}

export interface BookCreateInput {
  isbn: string
  title: string
  titleFurigana?: string | null
  author: string
  authorFurigana?: string
  publisher: string
  publisherFurigana?: string | null
  publishedDate?: string | null
  coverUrl?: string | null
  description?: string | null
  bookshelfId: number | null
}

export interface BookshelfCreateInput {
  name: string
  description: string | null
}

export interface BookshelfUpdateInput {
  name: string
  description: string | null
}

export interface BookUpdateInput {
  title: string
  titleFurigana?: string | null
  author: string
  authorFurigana?: string
  publisher: string
  publisherFurigana?: string | null
  publishedDate?: string | null
  coverUrl?: string | null
  description?: string | null
  bookshelfId: number | null
}

export interface BookCsvRow {
  isbn: string
  title: string
  titleFurigana?: string | null
  author: string
  authorFurigana?: string | null
  publisher: string
  publisherFurigana?: string | null
  publishedDate: string | null
  bookshelfId: number | null
}

export interface CsvValidationError {
  row: number
  column: string
  message: string
}

export interface BulkRegisterResult {
  succeeded: number
  failed: { index: number; isbn: string; error: string }[]
}
