// Retry transient asset failures without holding up the first playable frame.
// A scene that the player has left must not replace the current one.
export async function recover(load, current = () => true) {
  for (let retry = 0; current(); retry++) {
    if (navigator.onLine === false && location.protocol !== 'file:')
      await new Promise((ok) => window.addEventListener('online', ok, { once: true }))
    if (!current()) break
    try {
      return await load()
    } catch (e) {
      if (retry >= 3) throw e
      await new Promise((ok) => setTimeout(ok, 350 * 3 ** retry))
    }
  }
  return null
}
export function bitmap(path) {
  return recover(
    () =>
      new Promise((resolve, reject) => {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.onload = () => resolve(image)
        image.onerror = reject
        image.src = path
      }),
  )
}
