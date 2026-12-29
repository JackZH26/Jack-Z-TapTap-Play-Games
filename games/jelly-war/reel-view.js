import { slotArt } from './icons.js'

export class ReelView {
  constructor(root) {
    this.root = root
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    this.duration = this.reduced ? 0.2 : 1.02
    this.value = ''
    root.replaceChildren(
      ...Array.from(
        {
          length: 3,
        },
        () => {
          const slot = document.createElement('span'),
            track = document.createElement('span')
          track.className = 'reel-track'
          slot.append(track)
          return slot
        },
      ),
    )
    const parser = new DOMParser()
    this.icons = new Map(
      Object.entries(slotArt).map(([key, svg]) => [
        key,
        parser.parseFromString(svg, 'text/html').body.firstElementChild,
      ]),
    )
    this.tracks = [...root.querySelectorAll('.reel-track')]
  }
  symbols(keys) {
    return keys.map((key) => {
      const icon = document.createElement('span')
      icon.className = 'reel-symbol'
      icon.dataset.symbol = key
      icon.append(this.icons.get(key).cloneNode(!0))
      return icon
    })
  }
  show(keys) {
    if (this.value !== keys.join('')) {
      this.value = keys.join('')
      this.keys = [...keys]
      this.tracks.forEach((track, i) => {
        track.replaceChildren(...this.symbols([keys[i]]))
        track.style.transform = 'translateY(0%)'
        track.style.filter = ''
      })
    }
  }
  start(keys) {
    const old = this.keys || ['A', 'C', 'E'],
      pool = Object.keys(slotArt)
    this.value = ''
    this.keys = [...keys]
    this.lengths = this.tracks.map((track, i) => {
      const sequence = this.reduced
        ? [keys[i]]
        : [
            old[i],
            ...Array.from(
              {
                length: 8 + 2 * i,
              },
              (_, n) => pool[(n + 2 * i) % pool.length],
            ),
            keys[i],
          ]
      track.replaceChildren(...this.symbols(sequence))
      track.style.transform = 'translateY(0%)'
      return sequence.length - 1
    })
  }
  update(elapsed) {
    this.tracks.forEach((track, i) => {
      const t = Math.min(1, elapsed / (this.reduced ? 0.2 : 0.6 + 0.16 * i)),
        distance = this.lengths[i] * (1 - (1 - t) ** 3)
      track.style.transform = `translateY(${100 * -distance}%)`
      track.style.filter = t < 0.7 && !this.reduced ? 'blur(.45px)' : ''
    })
  }
}
