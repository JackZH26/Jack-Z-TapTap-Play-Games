import { pack, browserState } from './game/local.js'
// Player-requested menu art is still available. Only active gameplay can
// prefetch audio, refinements or neighbouring rooms.
export const canPrefetch = () => true && true && !browserState.paused && !globalThis.document?.hidden
export async function bytes(file) {
  if (globalThis.__vesperFiles?.[file]) {
    const b = atob(globalThis.__vesperFiles[file]),
      raw = new Uint8Array(b.length)
    for (let i = 0; i < b.length; i++) raw[i] = b.charCodeAt(i)
    return raw.buffer
  }
  if (file.startsWith('packs/')) return pack(file.slice(6))
  const r = await fetch(file)
  if (!r.ok) throw new Error(file + ' ' + r.status)
  return r.arrayBuffer()
}
export function src(path) {
  const data = globalThis.__vesperFiles?.[path]
  if (data) return 'data:image/webp;base64,' + data
  return path
}
