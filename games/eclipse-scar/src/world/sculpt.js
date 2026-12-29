// Room construction is independent of the renderer. After the first room the
// transfer list allows a single background worker to do the vertex expansion.
import * as T from 'three'
import { rooms, rng } from '../game/dungeon.js'
import { foundation } from './rift.js'
import { markPier } from './cutaway.js'
import { Batch } from './geometry.js'
import { clerestory } from './clerestory.js'
import { illumination } from './radiance.js'
import { walls, prop } from './masonry.js'
import { floor, vista } from './floor.js'

function pack(b) {
  const g = b.geometry()
  const out = { index: g.index.array }
  for (const [name, attr] of Object.entries(g.attributes)) out[name] = attr.array
  out.sphere = [...g.boundingSphere.center.toArray(), g.boundingSphere.radius]
  return out
}
export function buildStructure(id) {
  const r = rooms[id],
    rand = rng(195 + id * 9157),
    lamps = []
  const main = new Batch(),
    festoon = new Batch(),
    base = new Batch(),
    obj = { userData: {} }
  floor(base, r, rand)
  walls(main, r, rand, lamps)
  for (const [i, o] of r.solids.entries())
    if (o.kind !== 'structure') {
      const start = festoon.q.length
      prop(festoon, o, r, rand, lamps)
      markPier(festoon, start, i)
    }
  vista(festoon, r, rand, lamps, obj)
  const kit = [base, main, festoon]
  if (obj.userData.orb) kit.push(obj.userData.orb)
  const land = foundation(r)
  return {
    land: land && pack(land),
    parts: kit.map(pack),
    lamps,
    field: illumination(r, lamps),
    transmission: clerestory(r),
  }
}
export function unpack({ index, sphere, ...atts }, mat, i) {
  const g = new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(index, 1))
  for (const [key, arr] of Object.entries(atts)) g.setAttribute(key, new T.BufferAttribute(arr, 3))
  g.boundingSphere = new T.Sphere(new T.Vector3(...sphere), sphere[3])
  const mesh = new T.Mesh(g, mat)
  mesh.receiveShadow = true
  mesh.castShadow = i !== 0
  return mesh
}
let worker,
  asset = typeof STREAMED !== 'undefined' && STREAMED ? 'chapter.js' : null,
  dead = false
const jobs = new Map()
function fallback() {
  dead = true
  worker?.terminate()
  worker = null
  for (const [id, { resolve, reject, timer }] of jobs) {
    clearTimeout(timer)
    try {
      resolve(buildStructure(id))
    } catch (e) {
      reject(e)
    }
  }
  jobs.clear()
}
export function launchWorker(tag) {
  if (tag) asset = tag.src || tag.textContent
}
function init() {
  if (!asset || dead) return
  try {
    const url =
      asset === 'chapter.js'
        ? asset
        : asset.startsWith('http:') || asset.startsWith('https:')
          ? asset
          : asset.startsWith('file:')
            ? null
            : URL.createObjectURL(new Blob([asset], { type: 'text/javascript' }))
    if (!url) {
      dead = true
      return
    }
    worker = new Worker(url, { name: 'vesper-rooms', type: asset === 'chapter.js' ? 'module' : 'classic' })
    if (url.startsWith('blob:')) URL.revokeObjectURL(url)
    worker.onmessage = ({ data }) => {
      const record = jobs.get(data.id)
      if (!record) return
      clearTimeout(record.timer)
      jobs.delete(data.id)
      if (data.error) {
        record.reject(new Error(data.error))
        return
      }
      record.resolve(data.object)
    }
    worker.onerror = (e) => {
      e.preventDefault()
      fallback()
    }
    worker.onmessageerror = fallback
  } catch {
    fallback()
  }
}
export async function structure(id, background = false) {
  if ((id === 1 && !background) || dead || !asset) return buildStructure(id)
  if (!worker) init()
  if (!worker) return buildStructure(id)
  if (!jobs.has(id)) {
    let resolve, reject
    const promise = new Promise((ok, bad) => {
      resolve = ok
      reject = bad
    })
    const timer = setTimeout(fallback, 8500)
    jobs.set(id, { promise, resolve, reject, timer })
    try {
      worker.postMessage(id)
    } catch {
      fallback()
    }
    return promise
  }
  return jobs.get(id).promise
}
