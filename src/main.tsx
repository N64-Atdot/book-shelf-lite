import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { BookListPage } from './pages/BookListPage'
import { BookRegisterPage } from './pages/BookRegisterPage'
import { BookEditPage } from './pages/BookEditPage'
import { BookshelfPage } from './pages/BookshelfPage'
import { BookshelfEditPage } from './pages/BookshelfEditPage'
import { CsvImportPage } from './pages/CsvImportPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<BookListPage />} />
        <Route path="/register" element={<BookRegisterPage />} />
        <Route path="/import" element={<CsvImportPage />} />
        <Route path="/bookshelves" element={<BookshelfPage />} />
        <Route path="/bookshelves/:id/edit" element={<BookshelfEditPage />} />
        <Route path="/books/:id" element={<BookEditPage />} />
      </Routes>
    </HashRouter>
  </StrictMode>,
)
