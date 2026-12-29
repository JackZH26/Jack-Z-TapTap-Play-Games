let loading = new AbortController()
export const browserState = {
  paused: false,
  get signal() {
    return loading.signal
  },
}
export function cancelLoads() {
  loading.abort()
  loading = new AbortController()
}
export async function pack(name) {
  if (!/^[a-z0-9_-]+\.[a-z0-9]+$/i.test(name)) throw Error('Invalid asset')
  const response = await fetch('packs/' + name, { signal: loading.signal })
  if (!response.ok) throw Error('Missing ' + name)
  return response.arrayBuffer()
}
export const storage = {
  getItem(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key)
    } catch {}
  },
}
export function checkpoint(key, str) {
  try {
    localStorage.setItem(key, str)
  } catch {}
}
