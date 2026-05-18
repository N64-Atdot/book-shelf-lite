import type { BookPreviewData } from '../types/book'
import { ApiError } from './bookApi'

interface OpenBDSummary {
  isbn: string
  title: string
  author: string
  publisher: string
  pubdate: string
  cover: string
}

interface OpenBDTextContent {
  Text: string
  TextType: string
}

interface OpenBDContributor {
  PersonName?: { collationkey?: string }
}

interface OpenBDEntry {
  summary: OpenBDSummary
  onix?: {
    DescriptiveDetail?: { Contributor?: OpenBDContributor[] }
    CollateralDetail?: { TextContent?: OpenBDTextContent[] }
  }
}

async function fetchFromOpenBD(isbn: string): Promise<BookPreviewData | null> {
  const res = await fetch(`https://api.openbd.jp/v1/get?isbn=${encodeURIComponent(isbn)}`)
  const data = (await res.json()) as Array<OpenBDEntry | null>
  const entry = data[0]
  if (!entry) return null
  const { summary } = entry
  const description =
    entry.onix?.CollateralDetail?.TextContent?.find((tc) => tc.TextType === '03')?.Text ?? null
  const authorFuriganas = (entry.onix?.DescriptiveDetail?.Contributor ?? [])
    .map((c) => c.PersonName?.collationkey ?? '')
    .filter(Boolean)
  return {
    isbn: summary.isbn,
    title: summary.title,
    titleFurigana: null,
    authors: summary.author ? [summary.author] : [],
    authorFuriganas,
    publisher: summary.publisher,
    publisherFurigana: null,
    publishedDate: summary.pubdate || null,
    coverUrl:
      summary.cover ||
      `https://ndlsearch.ndl.go.jp/thumbnail/${encodeURIComponent(summary.isbn)}.jpg`,
    description,
  }
}

async function fetchFromNDL(isbn: string): Promise<BookPreviewData | null> {
  const res = await fetch(
    `https://ndlsearch.ndl.go.jp/api/opensearch?isbn=${encodeURIComponent(isbn)}`,
  )
  const text = await res.text()
  const parser = new DOMParser()
  const doc = parser.parseFromString(text, 'application/xml')
  const item = doc.querySelector('item')
  if (!item) return null

  const getText = (tag: string) => item.querySelector(tag)?.textContent ?? ''
  const title = getText('dc\\:title') || getText('title')
  if (!title) return null

  const creatorEls = item.querySelectorAll('dc\\:creator')
  const authors = Array.from(creatorEls)
    .map((el) => el.textContent ?? '')
    .filter(Boolean)
  const publisher = getText('dc\\:publisher')
  const titleFurigana = getText('dcndl\\:titleTranscription') || null
  const creatorTransEls = item.querySelectorAll('dcndl\\:creatorTranscription')
  const authorFuriganas = Array.from(creatorTransEls)
    .map((el) => el.textContent ?? '')
    .filter(Boolean)

  const rawPubDate = getText('pubDate')
  const publishedDate = (() => {
    if (!rawPubDate) return null
    const d = new Date(rawPubDate)
    if (isNaN(d.getTime())) return null
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })()

  const coverUrl = `https://ndlsearch.ndl.go.jp/thumbnail/${encodeURIComponent(isbn)}.jpg`

  return {
    isbn,
    title,
    titleFurigana,
    authors,
    authorFuriganas,
    publisher,
    publisherFurigana: null,
    publishedDate,
    coverUrl,
    description: null,
  }
}

export async function fetchBookByIsbnFromExternal(isbn: string): Promise<BookPreviewData> {
  const ndlData = await fetchFromNDL(isbn).catch(() => null)
  const data = ndlData ?? (await fetchFromOpenBD(isbn).catch(() => null))
  if (!data) throw new ApiError(404, 'この本は見つかりませんでした')
  return data
}
