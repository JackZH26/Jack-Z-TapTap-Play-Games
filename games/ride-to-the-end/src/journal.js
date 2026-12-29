const key = 'horizon.road.journal.v1'
export function read() {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}
export function write(save) {
  try {
    localStorage.setItem(key, JSON.stringify(save))
  } catch {}
}
