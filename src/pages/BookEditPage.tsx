import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getBookById, updateBook, deleteBook, fetchBookshelves } from '../api/bookApi'
import type { Book, BookUpdateInput, Bookshelf } from '../types/book'
import { BookEditView } from '../components/presentationals/BookEditView'

export function BookEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [book, setBook] = useState<Book | null>(null)
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [authors, setAuthors] = useState<string[]>([''])
  const [authorFuriganas, setAuthorFuriganas] = useState<string[]>([''])
  const [form, setForm] = useState<Omit<BookUpdateInput, 'author' | 'authorFurigana'>>({
    title: '',
    titleFurigana: null,
    publisher: '',
    publisherFurigana: null,
    publishedDate: null,
    coverUrl: null,
    description: null,
    bookshelfId: 0,
  })

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const [b, shelves] = await Promise.all([getBookById(Number(id)), fetchBookshelves()])
        setBook(b)
        setBookshelves(shelves)
        setAuthors(b.authors.length > 0 ? b.authors : [''])
        setAuthorFuriganas(b.authorFuriganas.length > 0 ? b.authorFuriganas : [''])
        setForm({
          title: b.title,
          titleFurigana: b.titleFurigana,
          publisher: b.publisher,
          publisherFurigana: b.publisherFurigana,
          publishedDate: b.publishedDate,
          coverUrl: b.coverUrl,
          description: b.description,
          bookshelfId: b.bookshelfId,
        })
      } catch {
        setError('本の情報を取得できませんでした')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim() || !authors.some((a) => a.trim()) || !form.publisher.trim()) {
      setError('タイトル、著者名、出版社は必須です')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await updateBook(Number(id), {
        ...form,
        author: authors.filter(Boolean).join(', '),
        authorFurigana: authorFuriganas.filter(Boolean).join(', ') || undefined,
      })
      navigate(-1)
    } catch {
      setError('保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!book || !window.confirm(`「${book.title}」を削除しますか？`)) return
    setDeleting(true)
    try {
      await deleteBook(Number(id))
      navigate(-1)
    } catch {
      setError('削除に失敗しました')
    } finally {
      setDeleting(false)
    }
  }

  function handleAuthorsChange(newAuthors: string[], newFuriganas: string[]) {
    setAuthors(newAuthors)
    setAuthorFuriganas(newFuriganas)
  }

  if (loading) return <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>読み込み中...</div>
  if (!book) return <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>本が見つかりません</div>

  return (
    <BookEditView
      book={book}
      bookshelves={bookshelves}
      form={form}
      authors={authors}
      authorFuriganas={authorFuriganas}
      saving={saving}
      deleting={deleting}
      error={error}
      onFormChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
      onAuthorsChange={handleAuthorsChange}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
      onBack={() => navigate(-1)}
    />
  )
}
