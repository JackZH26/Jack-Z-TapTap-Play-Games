const tau = 2 * Math.PI

function synth(seconds, score) {
  const l = new Float32Array(Math.ceil(32e3 * seconds)),
    r = new Float32Array(l.length)
  let state = 71
  const noise = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2147483648 - 1
  function layer(start, len, hz, end, level, pan = 0, mode = 0, attack = 0.003) {
    let phase = 0,
      lp = 0,
      hp = 0
    const left = level * Math.sqrt(0.5 - 0.5 * pan),
      right = level * Math.sqrt(0.5 + 0.5 * pan)
    const n = Math.min(l.length - Math.floor(32e3 * start), Math.floor(32e3 * len))
    for (let i = 0, j = Math.floor(32e3 * start); i < n; i++, j++) {
      const q = i / n,
        t = i / 32e3,
        f = end + (hz - end) * (1 - q) ** 4
      phase += (tau * f) / 32e3
      const env = Math.min(1, t / attack) * (1 - q) ** (1 === mode ? 1.9 : 3)
      let sample
      if (1 === mode) {
        lp += Math.min(0.9, (4.6 * f) / 32e3) * (noise() - lp)
        hp += Math.min(0.5, (1.1 * f) / 32e3) * (lp - hp)
        sample = 2.6 * (lp - hp)
      } else {
        sample =
          2 === mode
            ? Math.sin(phase + 0.47 * Math.sin(2.02 * phase) * (1 - q)) + 0.22 * Math.sin(3.02 * phase)
            : Math.sin(phase)
      }
      l[j] += sample * env * left
      r[j] += sample * env * right
    }
  }
  function air(at, len, pitch, end, amp = 0.4, pan = 0, rise = 0.026) {
    layer(at, len, pitch, end, amp, pan, 1, rise)
  }
  score({
    layer,
    glass: function glass(at, pitch, amp = 0.4, pan = 0) {
      layer(at, 0.57, pitch, 0.998 * pitch, amp, pan, 2)
      layer(at, 0.33, 2.74 * pitch, 2.71 * pitch, 0.21 * amp, -pan)
      layer(at, 0.84, 1.5 * pitch, 1.501 * pitch, 0.23 * amp, pan, 0.0, 0.023)
    },
    air,
    hit: function hit(at, power = 0.62) {
      layer(at, 0.33, 185, 49, power, 0, 2)
      air(at, 0.126, 6200, 680, 0.3 * power, 0, 0.002)
    },
  })
  let peak = 0.72
  for (let j = 0; j < l.length; j++) {
    j > 1312 && (l[j] += 0.17 * r[j - 1312])
    j > 2021 && (r[j] += 0.19 * l[j - 2021])
    j > 3528 && (l[j] += 0.095 * r[j - 3528])
    j > 4431 && (r[j] += 0.09 * l[j - 4431])
    peak = Math.max(peak, Math.abs(l[j]), Math.abs(r[j]))
  }
  for (let j = 0; j < l.length; j++) {
    l[j] /= peak
    r[j] /= peak
  }
  return [l, r]
}

const recipes = {
  press: ({ layer, air }) => {
    layer(0, 0.061, 1070, 450, 0.39, 0, 2)
    air(0, 0.055, 5000, 3400, 0.23, 0, 0.001)
  },
  crit: ({ glass, hit }) => {
    hit(0, 0.53)
    glass(0.017, 1290, 0.27)
    glass(0.054, 1935, 0.17, 0.42)
  },
  quake: ({ air, hit, layer }) => {
    hit(0, 0.86)
    air(0.034, 0.37, 1240, 160, 0.6)
    layer(0.01, 0.54, 117, 52, 0.48)
  },
  volley: ({ air, glass }) => {
    air(0, 0.12, 6340, 400, 0.5, 0.4, 0.003)
    glass(0.029, 1022, 0.39, -0.3)
  },
  forge: ({ hit, glass }) => {
    hit(0, 0.76)
    ;[660, 880, 1320].forEach((f, i) => glass(0.088 * i, f, 0.31, 0.62 * i - 0.6))
  },
  summon: ({ glass, air }) => {
    air(0, 0.79, 540, 3280, 0.46, 0, 0.19)
    glass(0.2, 550, 0.31, -0.33)
    glass(0.37, 825, 0.31, 0.33)
  },
  portal: ({ layer, air, glass, hit }) => {
    air(0, 0.69, 550, 7100, 0.72, -0.53, 0.11)
    hit(0.13, 0.8)
    layer(0.04, 0.74, 240, 55, 0.63, 0, 2, 0.09)
    for (const [i, f] of [330, 495, 660, 990].entries()) {
      glass(0.12 + 0.081 * i, f, 0.31, 0.48 * Math.sin(3.7 * i))
    }
    air(0.25, 0.73, 3700, 660, 0.51, 0.54, 0.03)
  },
  burst: ({ hit, layer, air }) => {
    hit(0, 0.88)
    layer(0.12, 0.6, 190, 54, 0.59)
    air(0.03, 0.63, 4700, 123, 0.66, -0.27, 0.032)
  },
  wheel: ({ air, hit, layer }) => {
    air(0, 0.54, 1400, 410, 0.73, -0.6, 0.076)
    air(0.073, 0.5, 2500, 490, 0.6, 0.6, 0.057)
    hit(0.065, 0.83)
    layer(0.107, 0.43, 119, 57, 0.4)
    layer(0.05, 0.27, 240, 105, 0.31, 0.2, 2)
    for (let i = 0; i < 6; i++) {
      air(0.14 + 0.04 * i, 0.052, 5300, 1800, 0.17, Math.sin(i), 0.001)
    }
  },
  frost: ({ air, glass, layer }) => {
    layer(0, 0.26, 498, 104, 0.41, 0, 2)
    air(0, 0.22, 8400, 1100, 0.56, 0, 0.007)
    layer(0, 0.19, 2400, 475, 0.2, 0.25)
    for (const [i, f] of [1420, 1875, 2840].entries()) {
      glass(0.018 + 0.042 * i, f, 0.28 - 0.042 * i, 0.64 * i - 0.64)
    }
  },
  volt: ({ air, layer, hit }) => {
    hit(0.01, 0.62)
    layer(0.035, 0.36, 263, 84, 0.42, 0, 2)
    for (const [i, f] of [210, 380, 295, 690].entries()) {
      const t = 0.046 * i
      air(t, 0.082, 8100, 510, 0.72, Math.sin(3.9 * i), 0.001)
      layer(t, 0.113, 3 * f, f, 0.31, 0.4 * Math.cos(4 * i), 2)
    }
  },
  fuse: ({ air, hit }) => {
    for (let i = 0; i < 9; i++) {
      air(0.03 * i, 0.14, 3900 - 290 * i, 850, 0.43, 0.22 * (i - 4), 0.005)
    }
    air(0.12, 0.5, 800, 380, 0.73)
    hit(0.025, 0.54)
    hit(0.24, 0.6)
  },
  fall: ({ air, layer }) => {
    layer(0.07, 0.29, 400, 90, 0.31, -0.1, 2, 0.08)
    layer(0, 0.37, 1850, 325, 0.31, -0.18, 2, 0.09)
    air(0, 0.43, 3600, 800, 0.76, 0.38, 0.2)
  },
  wind: ({ air, layer }) => {
    for (const i of [0, 1]) {
      layer(0.31 * i, 0.28, 180, 69, 0.47, i ? 0.64 : -0.64)
      air(0.31 * i, 0.32, 1700, 640, 0.76, i ? -0.6 : 0.6, 0.06)
      layer(0.31 * i, 0.35, i ? 376 : 787, i ? 699 : 315, 0.17, i ? 0.5 : -0.5, 0, 0.05)
    }
  },
  crack: ({ air, hit, glass }) => {
    hit(0)
    air(0.01, 0.31, 7100, 900, 0.6, 0.2, 0.005)
    glass(0.052, 1750, 0.22, -0.5)
  },
  pop: ({ hit, glass, air }) => {
    hit(0)
    air(0.013, 0.3, 2200, 400, 0.49)
    glass(0.025, 568, 0.26)
  },
  light: ({ glass }) => glass(0, 660, 0.61),
  guard: ({ glass, air }) => {
    glass(0, 523, 0.32)
    glass(0.067, 784, 0.36, 0.25)
    air(0.02, 0.48, 1400, 600, 0.41, -0.3, 0.064)
  },
  blocked: ({ hit, glass }) => {
    hit(0, 0.44)
    glass(0, 1175, 0.49)
  },
  danger: ({ layer }) => {
    for (const t of [0, 0.17]) {
      layer(t, 0.31, 275, 174, 0.51, 0.12, 2)
      layer(t, 0.24, 405, 320, 0.23, -0.12)
    }
  },
  hurt: ({ air, hit }) => {
    hit(0, 0.76)
    air(0.01, 0.19, 1230, 325, 0.66, 0, 0.004)
  },
  dart: ({ air, layer }) => {
    air(0, 0.087, 5300, 930, 0.58, 0, 0.001)
    layer(0, 0.164, 1110, 241, 0.44, 0, 2)
    layer(0.004, 0.18, 390, 98, 0.49)
    air(0.081, 0.102, 5300, 1560, 0.24, 0.22, 0.001)
  },
  kill: ({ air, layer }) => {
    air(0, 0.14, 1243, 395, 0.72, 0, 0.001)
    layer(0.01, 0.15, 382, 128, 0.4, -0.24, 2)
  },
  choice: ({ glass }) => {
    glass(0, 440, 0.45, -0.3)
    glass(0.065, 660, 0.32, 0.3)
  },
  win: ({ glass, hit }) => {
    hit(0, 0.35)
    ;[440, 554, 660, 880].forEach((p, i) => glass(0.109 * i, p, 0.37, 0.34 * (i - 1.5)))
  },
  fail: ({ layer }) => {
    for (const i of [0, 1, 2]) {
      layer(0.18 * i, 0.79, 248 * 0.79 ** i, 197 * 0.79 ** i, 0.6, 0.23 * i, 2, 0.03)
    }
  },
  pluck: ({ layer, air }) => {
    layer(0, 1.46, 221.3, 220, 0.54, -0.3, 2, 0.011)
    layer(0.009, 1.26, 329, 330, 0.29, 0.48, 0, 0.02)
    air(0, 0.067, 4000, 800, 0.22, 0, 0.003)
  },
  pad: ({ layer }) => {
    for (let i = 0; i < 4; i++) {
      const f = [110, 165, 220, 220.7][i]
      layer(0, 3.1, f, 0.998 * f, 0.28, i % 2 ? -0.45 : 0.45, 0, 0.36)
    }
  },
}

const notes = ['wheel', 'frost', 'volt', 'fuse', 'fall', 'wind']

export function sample(key) {
  return synth(
    'pad' === key
      ? 3.2
      : 'pluck' === key || 'fail' === key || 'win' === key
        ? 1.54
        : 'dart' === key || 'kill' === key
          ? 0.34
          : 1,
    recipes[key],
  )
}

export const bankRate = 32e3

export function mix(ctx, out) {
  const cache = new Map(),
    voices = new Set(),
    recent = new Map()
  const input = ctx.createGain(),
    limiter = ctx.createWaveShaper()
  input.gain.value = 0.25
  limiter.curve = Float32Array.from(
    {
      length: 2049,
    },
    (_, i) => {
      const x = (i - 1024) / 256,
        a = Math.abs(x)
      return a < 0.55 ? x : Math.sign(x) * (0.55 + 0.37 * Math.tanh((a - 0.55) / 0.37))
    },
  )
  input.connect(limiter)
  limiter.connect(out)
  function play(key, vol, speed = 1, pan = 0) {
    const time = ctx.currentTime
    if (time - (recent.get(key) ?? -1) < ('kill' === key ? 0.075 : 'crit' === key ? 0.115 : 0.025)) {
      return
    }
    if (voices.size >= 18 && ['dart', 'kill', 'pluck', 'pad', 'crit'].includes(key)) {
      return
    }
    voices.size >= 26 && voices.values().next().value.stop()
    if (!cache.has(key)) {
      const [l, r] = sample(key),
        buf = ctx.createBuffer(2, l.length, 32e3)
      buf.copyToChannel(l, 0)
      buf.copyToChannel(r, 1)
      cache.set(key, buf)
    }
    recent.set(key, time)
    const src = ctx.createBufferSource(),
      gain = ctx.createGain()
    src.buffer = cache.get(key)
    src.playbackRate.value = speed
    gain.gain.value = vol
    const stereo = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null
    src.connect(gain)
    if (stereo) {
      stereo.pan.value = pan
      gain.connect(stereo)
      stereo.connect(input)
    } else {
      gain.connect(input)
    }
    src.start()
    const voice = {
      stop() {
        src.stop()
        voices.delete(voice)
      },
    }
    src.onended = () => {
      voices.delete(voice)
      gain.disconnect()
      stereo?.disconnect()
      src.disconnect()
    }
    voices.add(voice)
  }
  return {
    stop() {
      for (const voice of voices) {
        voice.stop()
      }
      recent.clear()
    },
    cue(type, v) {
      'cast' === type
        ? play(notes[v], 0.36, 1 + 0.032 * Math.sin(6 * ctx.currentTime))
        : 'dart' === type
          ? play('dart', 0.145, 1 + 0.067 * Math.sin(9 * ctx.currentTime), 0.39 * (v || 0))
          : 'portal' === type
            ? play('portal', 0.34, [1, 1.12, 0.84, 1.25, 0.94][v])
            : 'light' === type
              ? play('light', 0.23, [1, 1, 1.25, 1.5][v])
              : 'revive' === type || 'stagger' === type
                ? play('win', 0.21, 1.28)
                : 'pop' === type
                  ? play('pop', 0.23, 1 + 0.14 * (v || 0))
                  : Object.hasOwn(recipes, type) &&
                    play(
                      type,
                      {
                        press: 0.109,
                        burst: 0.32,
                        crit: 0.149,
                        kill: 0.11,
                        hurt: 0.31,
                        danger: 0.32,
                        choice: 0.17,
                      }[type] || 0.21,
                      1 + 0.018 * Math.sin(11 * ctx.currentTime),
                    )
    },
    music(stage, i, boss) {
      const root = [110, 130.81, 98, 146.83, 123.47][stage]
      const chord = [0, -5, -2, 3, 0, 3, 5, -2][Math.floor(i / 8) % 8]
      const hz = root * 2 ** (chord / 12)
      i % 8 === 0 && play('pad', 0.075, hz / 110)
      if (i % 8 !== 3 && i % 8 !== 7) {
        const steps = [12, 19, 15, 24, 22, 19, 12, 7, 15, 19, 24, 19, 12, 10, 7, 15]
        const p = steps[(i + 3 * stage + 5 * Math.floor(i / 16)) % 16]
        play('pluck', i % 4 ? 0.039 : 0.061, (hz / 220) * 2 ** (p / 12))
      }
      boss && i % 2 === 0 && play('hurt', 0.074, 0.78)
    },
  }
}
