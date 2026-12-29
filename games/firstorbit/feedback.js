export function consoleAudio(bus, embedded, enabled) {
  let ctx, output, noise, engine
  const recent = new Map()
  function connect() {
    if (!enabled() || document.hidden || (embedded && !bus)) {
      return !1
    }
    try {
      ctx ??= bus?.context || new AudioContext()
      bus || 'running' === ctx.state || ctx.resume().catch(() => {})
      if (!output) {
        output = ctx.createGain()
        output.gain.value = 0.84
        output.connect(bus || ctx.destination)
      }
      return !0
    } catch {
      return !1
    }
  }
  function randomBuffer() {
    if (!noise) {
      noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate)
      const a = noise.getChannelData(0)
      for (let i = 0; i < a.length; i++) {
        a[i] = 2 * Math.random() - 1
      }
    }
    return noise
  }
  function note(hz, duration, amp, delay = 0, end = hz, kind = 'sine') {
    const at = ctx.currentTime + delay,
      gain = ctx.createGain()
    const src = 'air' === kind ? ctx.createBufferSource() : ctx.createOscillator()
    if ('air' === kind) {
      const band = ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.Q.value = 1.3
      band.frequency.value = hz
      src.buffer = randomBuffer()
      src.connect(band).connect(gain)
    } else {
      src.type = kind
      src.frequency.setValueAtTime(hz, at)
      src.frequency.exponentialRampToValueAtTime(end, at + duration)
      src.connect(gain)
    }
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(amp, at + Math.min(0.007, 0.08 * duration))
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    gain.connect(output)
    src.start(at)
    src.stop(at + duration + 0.01)
  }
  return {
    play: function play(cue) {
      if (!connect()) {
        return
      }
      const t = ctx.currentTime
      if (!(t - (recent.get(cue) ?? -1) < ('snap' === cue ? 0.22 : 0.045))) {
        recent.set(cue, t)
        switch (cue) {
          case 'pick':
            note(1330, 0.043, 0.04, 0, 810)
            note(310, 0.094, 0.063, 0.012, 254, 'triangle')
            break

          case 'step':
            note(686, 0.076, 0.05, 0, 505)
            note(1810, 0.032, 0.047, 0.008, 0, 'air')
            break

          case 'chart':
            note(659, 0.09, 0.043)
            note(988, 0.11, 0.031, 0.041)
            break

          case 'snap':
            note(1175, 0.069, 0.05)
            note(1760, 0.085, 0.019, 0.009)
            break

          case 'motor':
            note(185, 0.25, 0.04, 0, 354, 'triangle')
            note(1100, 0.22, 0.044, 0.015, 0, 'air')
            break

          case 'lock':
            note(960, 0.068, 0.23, 0, 0, 'air')
            note(174, 0.21, 0.21, 0, 68, 'triangle')
            note(1980, 0.052, 0.15, 0.055, 0, 'air')
            note(732, 0.21, 0.048, 0.067)
            break

          case 'back':
            note(582, 0.08, 0.047, 0, 326)
            note(247, 0.09, 0.032, 0.034)
            break

          case 'open':
            note(493, 0.117, 0.043)
            note(740, 0.15, 0.038, 0.039)
            break

          case 'pause':
            note(523, 0.13, 0.054)
            note(392, 0.18, 0.037, 0.062)
            break

          case 'count':
            note(523, 0.18, 0.104)
            note(1046, 0.12, 0.025)
            break

          case 'ignite':
            note(1046, 0.34, 0.081)
            note(116, 0.88, 0.22, 0.01, 35, 'triangle')
            break

          case 'gate':
            note(659, 0.17, 0.091)
            note(988, 0.25, 0.083, 0.105)
            break

          case 'split':
            note(236, 0.27, 0.21, 0, 54, 'triangle')
            note(1010, 0.18, 0.16, 0, 0, 'air')
            note(540, 0.26, 0.082, 0.085, 0, 'air')
            break

          case 'event':
            note(236, 0.22, 0.097, 0, 81, 'triangle')
            break

          case 'win':
            for (const [i, f] of [392, 587.33, 783.99, 987.77].entries()) {
              note(f, 0.48, 0.077 - 0.009 * i, 0.081 * i)
            }
            break

          case 'fail':
            note(294, 0.26, 0.079, 0, 247)
            note(196, 0.37, 0.075, 0.14, 165)
        }
      }
    },
    quiet: function quiet() {
      if (output) {
        if (engine) {
          engine.stop()
          engine = null
        }
        output.disconnect()
        output = null
        recent.clear()
      }
    },
    roar: function roar(on, stage) {
      if (engine) {
        engine.stop()
        engine = null
      }
      if (!on || !connect()) {
        return
      }
      const f = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      f.frequency.value = 1 === stage ? 280 : 174
      engine = ctx.createBufferSource()
      engine.buffer = randomBuffer()
      engine.loop = !0
      gain.gain.setValueAtTime(0, ctx.currentTime)
      gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.09)
      engine.connect(f).connect(gain).connect(output)
      engine.start()
    },
    get state() {
      return ctx ? (bus ? 'bus:' : '') + ctx.state : 'none'
    },
  }
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)')

export function accent(node, kind = 'confirm') {
  if (!node || !node.animate || reduce.matches || document.hidden) {
    return
  }
  const frames =
    'count' === kind
      ? [
          {
            scale: '1.18',
            opacity: 0.72,
          },
          {
            scale: '1',
            opacity: 1,
          },
        ]
      : 'open' === kind
        ? [
            {
              translate: '0 6px',
              opacity: 0.65,
            },
            {
              translate: '0 0',
              opacity: 1,
            },
          ]
        : [
            {
              boxShadow: '0 0 0 1px #90ffed, inset 0 0 24px #67f6e33d',
            },
            {
              boxShadow: '0 0 0 6px transparent, inset 0 0 0 transparent',
            },
          ]
  node.animate(frames, {
    duration: 'confirm' === kind ? 465 : 220,
    easing: 'cubic-bezier(.2,.8,.24,1)',
  })
}
