export function toDateInputValue(value: string | null | undefined): string {
  if (!value) return ''
  if (/^\d{8}$/.test(value)) return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  return ''
}
