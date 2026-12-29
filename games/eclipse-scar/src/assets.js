import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'meshoptimizer/decoder'
import { bytes, canPrefetch } from './stream.js'
import { browserState } from './game/local.js'
import { needsHound } from './game/siege.js'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const fetched = new Map()
export const tex = {},
  models = {},
  moves = {}
export let sky
function cached(k, run) {
  if (!fetched.has(k))
    fetched.set(
      k,
      Promise.resolve()
        .then(run)
        .catch((e) => {
          fetched.delete(k)
          throw e
        }),
    )
  return fetched.get(k)
}
async function zipped(n, fine = false) {
  const raw = await bytes(fine ? 'packs/' + n + '-fine.bin' : 'assets/' + n + '.bin')
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')))
}
export function texture(n, first = false, fine = false) {
  return cached('tex-' + n + (fine ? '-fine' : ''), async () => {
    const blob = new Blob(
      [await bytes(fine ? 'packs/' + n + '-fine.webp' : (first ? 'assets/' : 'packs/') + n + '.webp')],
      { type: 'image/webp' },
    )
    const url = URL.createObjectURL(blob)
    try {
      const t = await new T.TextureLoader().loadAsync(url)
      t.colorSpace = T.SRGBColorSpace
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 4
      t.name = n + (fine ? '-fine' : '')
      tex[n] = t
      return t
    } finally {
      URL.revokeObjectURL(url)
    }
  })
}
export const getModel = (n, fine = !!globalThis.__vesperFiles && (n === 'argent' || n === 'dead')) =>
  cached('model-' + n + (fine ? '-fine' : ''), async () => {
    const raw =
      n === 'argent' || n === 'dead'
        ? await (await zipped(n, fine)).arrayBuffer()
        : await bytes('packs/' + n + '.glb')
    const gl = await loader.parseAsync(raw, '')
    const root = gl.scene
    root.updateMatrixWorld(true)
    const box = new T.Box3().setFromObject(root, true)
    const size = box.getSize(new T.Vector3())
    const clip = gl.animations[0]
    clip.tracks = clip.tracks.filter((t) => t.name.endsWith('quaternion'))
    if (fine || !models[n]?.fine) models[n] = { root, box, size, clip, fine }
    return models[n]
  })
const materials = ['slate', 'marble', 'screen', 'frieze', 'brass', 'patina']
let inFlight = false,
  refined = false,
  retryAt = 0
export function polish(update) {
  if (inFlight || refined || performance.now() < retryAt || !canPrefetch()) return
  inFlight = true
  const signal = browserState.signal
  const check = () => {
    if (signal?.aborted || !canPrefetch()) throw Error('Suspended')
  }
  const suits = async () => {
    for (const model of ['argent', 'dead']) {
      check()
      await getModel(model, true)
    }
  }
  const tiles = async () => {
    for (const n of [...materials, 'insignia', 'icons']) {
      check()
      if (!materials.includes(n)) {
        const file = 'packs/' + n + '-fine.webp'
        const blob = new Blob([await cached(file, () => bytes(file))], { type: 'image/webp' })
        check()
        const variable = n === 'insignia' ? '--atlas' : '--icons'
        if (!document.documentElement.dataset[n]) {
          document.documentElement.style.setProperty(variable, 'url("' + URL.createObjectURL(blob) + '")')
          document.documentElement.dataset[n] = 'hi'
        }
      } else await texture(n, false, true)
    }
    check()
    update()
  }
  Promise.allSettled([suits(), tiles()]).then((results) => {
    refined = results.every((r) => r.status === 'fulfilled')
    if (!refined) retryAt = signal?.aborted ? 0 : performance.now() + 6500
    inFlight = false
  })
}
export const ready = async (progress, prepare) => {
  const tasks = [
    getModel('argent'),
    getModel('dead'),
    ...materials.map((t) => texture(t, true, !!globalThis.__vesperFiles)),
    cached('studio', async () => {
      const raw = await (await zipped('light')).arrayBuffer()
      sky = new T.DataTexture(new Uint16Array(raw), 336, 256, T.RGBAFormat, T.HalfFloatType)
      sky.mapping = T.CubeUVReflectionMapping
      sky.magFilter = sky.minFilter = T.LinearFilter
      sky.needsUpdate = true
    }),
    cached('motion', async () => {
      const data = await (await zipped('motion')).json()
      for (const [key, tracks] of Object.entries(data)) {
        // The old idle clip turns the pelvis through a right angle. Anchor the
        // feet to the combat heading and leave the gaze and breathing above it.
        moves[key] = new T.AnimationClip(
          key,
          -1,
          tracks.map(([k, p, t, v]) => {
            if (key === 'idle' && k.match(/Hips|Spine|Neck|Head$/)) {
              const a = new T.Quaternion(),
                e = new T.Euler()
              for (let i = 0; i < v.length; i += 4) {
                e.setFromQuaternion(a.fromArray(v, i), 'YXZ')
                e.y *= k.endsWith('Hips') ? 0.125 : k.endsWith('Head') ? 0.46 : 0.44
                a.setFromEuler(e).normalize().toArray(v, i)
              }
            }
            return new T.QuaternionKeyframeTrack(k + '.quaternion', t, v)
          }),
        )
      }
    }),
  ]
  const priming = prepare?.(Promise.all(tasks.slice(2, -1)))
  let i = 0
  await Promise.all([priming, ...tasks.map((p) => p.then(() => progress(++i / tasks.length)))])
}
export function stageAssets(r) {
  if (r.id === 1) return Promise.resolve([])
  const { id, boss } = r,
    list = []
  if (boss) list.push(getModel(boss[0]))
  if (id === 6) list.push(getModel('rowan'))
  if (needsHound(id)) list.push(getModel('hound'))
  if ([2, 3, 4, 5, 6, 11, 14, 16].includes(id)) list.push(texture('carpet'))
  if ([3, 4].includes(id)) for (let i = 0; i < 4; i++) list.push(texture('glass' + i))
  if ([5, 9, 13].includes(id)) list.push(texture('shale'), texture('moss'))
  if ([2, 5, 6, 7, 8, 9, 10, 13, 14, 15].includes(id)) list.push(texture('oak'))
  if ([7, 8].includes(id)) list.push(texture('rime'))
  if ([12, 15, 16].includes(id)) list.push(texture('basalt'))
  return Promise.all(list)
}
