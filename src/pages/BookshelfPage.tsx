import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchBookshelves, createBookshelf, ApiError } from '../api/bookApi'
import { BookshelfManageView } from '../components/presentationals/BookshelfManageView'
import type { Bookshelf } from '../types/book'

export function BookshelfPage() {
  const navigate = useNavigate()
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [listError, setListError] = useState<string | null>(null)

  async function loadBookshelves() {
    try {
      const data = await fetchBookshelves()
      setBookshelves(data)
    } catch {
      setListError('本棚一覧の取得に失敗しました')
    }
  }

  useEffect(() => {
    void loadBookshelves()
  }, [])

  async function handleSubmit() {
    if (!name.trim()) {
      setError('本棚名を入力してください')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await createBookshelf({ name: name.trim(), description: description.trim() || null })
      setName('')
      setDescription('')
      void loadBookshelves()
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('エラーが発生しました')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <BookshelfManageView
      bookshelves={bookshelves}
      name={name}
      description={description}
      loading={loading}
      error={error}
      listError={listError}
      onNameChange={setName}
      onDescriptionChange={setDescription}
      onSubmit={handleSubmit}
      onEditShelf={(id) => navigate(`/bookshelves/${id}/edit`)}
      onBack={() => navigate('/')}
    />
  )
}
