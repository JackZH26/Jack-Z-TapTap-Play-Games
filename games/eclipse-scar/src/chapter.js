import { buildStructure } from './world/sculpt.js'
self.onmessage = ({ data: id }) => {
  if (!Number.isInteger(id) || id < 1 || id > 16) return
  try {
    const object = buildStructure(id)
    const transfer = [object.field.buffer, object.transmission.buffer]
    if (object.land) for (const v of Object.values(object.land)) if (v.buffer) transfer.push(v.buffer)
    for (const part of object.parts)
      for (const v of Object.values(part)) if (v.buffer) transfer.push(v.buffer)
    self.postMessage({ id, object }, transfer)
  } catch (e) {
    self.postMessage({ id, error: e.message })
  }
}
