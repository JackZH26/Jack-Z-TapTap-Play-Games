export function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {}
  } catch {
    return {}
  }
}
export function saveData(key, save) {
  try {
    localStorage.setItem(key, JSON.stringify(save))
  } catch {}
}
