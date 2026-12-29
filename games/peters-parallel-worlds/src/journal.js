const key = 'peter.journal.v1'
export function readSave() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    if (data && typeof data === 'object' && !Array.isArray(data)) return data
  } catch {}
  return {}
}
export function persist(book) {
  try {
    localStorage.setItem(key, JSON.stringify(book))
  } catch {}
}
