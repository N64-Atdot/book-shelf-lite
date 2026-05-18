import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getBookshelfById, updateBookshelf, ApiError } from '../api/bookApi'
import type { BookshelfUpdateInput } from '../types/book'
import { BookshelfEditView } from '../components/presentationals/BookshelfEditView'

export function BookshelfEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<BookshelfUpdateInput>({ name: '', description: null })

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const shelf = await getBookshelfById(Number(id))
        setForm({ name: shelf.name, description: shelf.description })
      } catch {
        setError('本棚の情報を取得できませんでした')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('本棚名を入力してください')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await updateBookshelf(Number(id), { name: form.name.trim(), description: form.description })
      navigate(-1)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('保存に失敗しました')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 16px' }}>読み込み中...</div>

  return (
    <BookshelfEditView
      form={form}
      saving={saving}
      error={error}
      onFormChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
      onSubmit={handleSubmit}
      onBack={() => navigate(-1)}
    />
  )
}
