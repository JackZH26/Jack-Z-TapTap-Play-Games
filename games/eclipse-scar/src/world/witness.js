// A door has a view into the opening positions of the adjoining room.
// No enemies simulate off-screen, no music, achievements, RNG or loot can
// affect the real save. A visit to an already-cleared chamber stays empty.
import { Raid } from '../game/combat.js'
import { Actors } from './actors.js'

export function welcome(view, s) {
  const from = s.room.id,
    id = view.r.id
  if (!view.r.doors.some((d) => d.to === from)) return
  const key = from + '-' + s.save.run + '-' + s.save.cleared.includes(id)
  if (view.cast?.key === key) return view.cast
  view.cast?.dispose()
  const save = { ...s.save, seen: [...s.save.seen], cleared: [...s.save.cleared] }
  const image = new Raid(save, id, from)
  const actors = new Actors({ current: view }, true)
  actors.frame(image, 0)
  actors.group.visible = false
  let previous = -1
  return (view.cast = {
    key,
    actors,
    image,
    show(clock) {
      const dt = previous < 0 ? 0 : Math.min(0.175, Math.max(0, clock - previous))
      previous = clock
      actors.group.visible = true
      image.clock = clock
      actors.frame(image, dt)
    },
    hide() {
      actors.group.visible = false
    },
    dispose() {
      actors.dispose()
      view.cast = null
    },
  })
}
