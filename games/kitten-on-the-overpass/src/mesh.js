import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js'

// The exported meshes store positions in local units, normals, material id,
// baked occlusion and axle number. Deltas share one vertex buffer across LODs.
export function unpack(stream) {
  const raw = unzlibSync(stream)
  const begin = 4 + new DataView(raw.buffer, raw.byteOffset).getUint32(0, true)
  const info = JSON.parse(new TextDecoder().decode(raw.subarray(4, begin)))
  let at = begin
  function take(Type, len) {
    const buf = new Type(raw.buffer, raw.byteOffset + at, len)
    at += buf.byteLength
    return buf
  }
  const count = info.vertices
  const quantized = take(Int16Array, count * 3)
  const position = new Float32Array(count * 3)
  for (let j = 0; j < position.length; j++) position[j] = quantized[j] * info.step[j % 3]
  const normals = take(Int8Array, count * 3)
  const attributes = take(Uint8Array, count * 3)
  const coords = info.uv ? take(Uint16Array, count * 2) : null
  const indices = info.lengths.map((m) => {
    const arr = take(Uint16Array, m)
    for (let i = 1; i < m; i++) arr[i] += arr[i - 1]
    return arr
  })
  return { info, position, normals, attributes, coords, indices }
}
