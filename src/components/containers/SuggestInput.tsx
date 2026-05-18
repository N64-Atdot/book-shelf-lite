import { useState, useEffect, useRef, useCallback } from 'react'
import { fetchSuggestions } from '../../api/bookApi'

interface Props {
  type: 'author' | 'publisher'
  value: string
  onChange: (value: string) => void
  style?: React.CSSProperties
}

export function SuggestInput({ type, value, onChange, style }: Props) {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [open, setOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const focusedRef = useRef(false)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!value.trim()) {
      setSuggestions([])
      setOpen(false)
      return
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await fetchSuggestions(type, value)
        setSuggestions(results)
        setOpen(focusedRef.current && results.length > 0)
        setActiveIndex(-1)
      } catch {
        setSuggestions([])
        setOpen(false)
      }
    }, 200)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [value, type])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectSuggestion = useCallback((suggestion: string) => {
    onChange(suggestion)
    setOpen(false)
    setSuggestions([])
  }, [onChange])

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      selectSuggestion(suggestions[activeIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => { focusedRef.current = true; suggestions.length > 0 && setOpen(true) }}
        onBlur={() => { focusedRef.current = false }}
        style={style}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
      />
      {open && (
        <ul style={styles.dropdown} role="listbox">
          {suggestions.map((s, i) => (
            <li
              key={s}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={() => selectSuggestion(s)}
              style={i === activeIndex ? { ...styles.item, ...styles.itemActive } : styles.item}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 100,
    margin: 0,
    padding: 0,
    listStyle: 'none',
    border: '1px solid #ccc',
    borderRadius: 4,
    backgroundColor: '#fff',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    maxHeight: 200,
    overflowY: 'auto',
  },
  item: {
    padding: '7px 10px',
    fontSize: 14,
    cursor: 'pointer',
    color: '#000',
    backgroundColor: '#fff',
  },
  itemActive: {
    backgroundColor: '#eff6ff',
  },
}
