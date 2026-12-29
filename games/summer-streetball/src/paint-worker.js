// Keep shader compilation, skinning and mesh uploads off the input thread.
import { Court } from './court.js'

let view

self.onmessage = async ({ data: m }) => {
  try {
    if (m.canvas) {
      const bay = new OffscreenCanvas(m.bay.width, m.bay.height)
      bay.getContext('2d').drawImage(m.bay, 0, 0)
      m.bay.close()
      view = new Court(m.canvas, {
        bay,
      })
      m.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault()
        postMessage({
          lost: !0,
        })
      })
      await view.ready
      // Spread texture uploads across turns so the compositor can keep presenting
      // the live canvas while the new surface gets its first frame.
      const maps = new Set()
      view.scene.traverse((node) => {
        const map = node.material?.map
        map?.image && maps.add(map)
      })
      for (const map of maps) {
        view.renderer.initTexture(map)
        await new Promise((resolve) => setTimeout(resolve, 8))
      }
      await view.renderer.compileAsync(view.scene, view.camera)
      postMessage({
        ready: !0,
      })
    } else if (m.size) {
      view.resize(...m.size)
    } else if (m.upgrade && view) {
      await view.upgradeAthlete(m.upgrade.id, m.upgrade.buf)
    } else if (m.state) {
      view.draw(m.state, m.dt, m.wall, m.reduced)
      postMessage({
        paint: !0,
        draws: view.renderer.info.render.calls,
      })
    }
  } catch (error) {
    postMessage({
      failed: error.message,
    })
  }
}
