const cache = new Map()

const colors = [1, 0.79, 1.13, 0.69, 1.28, 0.86]

export function waveform(index, soft, variation = 0) {
  const key = 6 * index + 3 * Number(soft) + variation
  if (cache.has(key)) {
    return cache.get(key)
  }
  const length = Math.ceil(32e3 * (soft ? 0.31 : 1.26)),
    out = new Float32Array(length)
  let seed = 15719 + 317 * key
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
  const pitch = colors[index] * (1 + 0.019 * variation)
  const { sin, exp, PI, tanh } = Math
  let slow = 0,
    mid = 0,
    last = 0,
    tone = 0,
    ring = 0
  const p = (2 * PI * pitch) / 32e3
  for (let i = 0; i < length; i++) {
    const t = i / 32e3
    const noise = rnd()
    slow += 0.067 * (noise - slow)
    mid += 0.45 * (noise - mid)
    const snap = noise - last
    last = noise
    tone += p * ((soft ? 93 : 59) + (soft ? 480 : 207) * exp(-t * (soft ? 175 : 82)))
    ring += p * (soft ? 242 : 125)
    let y
    if (soft) {
      y =
        0.73 * sin(tone) * exp(45 * -t) +
        0.26 * sin(ring) * exp(72 * -t) +
        0.8 * (mid - slow) * exp(39 * -t) +
        0.13 * snap * exp(320 * -t)
    } else {
      const body = sin(tone) * exp(17 * -t) * 0.86 + sin(ring) * exp(32 * -t) * 0.31
      const edge = snap * (0.31 * exp(275 * -t) + 0.09 * exp(49 * -t))
      const blast = 1.5 * (mid - slow) * exp(25 * -t) + 2.6 * slow * exp(12 * -t)
      y = body + edge + blast + 0.1 * sin(i * p * 823) * exp(70 * -t)
    }
    const time = t - (soft ? 0.075 : 0.116)
    time > 0 &&
      (y +=
        (0.16 * (noise - mid) * exp(155 * -time) +
          (0.109 * sin(i * p * 1586) + 0.095 * sin(i * p * 683)) * exp(78 * -time)) *
        (soft ? 0.68 : 1))
    if (!soft) {
      for (const [delay, g] of taps) {
        i > delay && (y += out[i - delay] * g)
      }
      y += 0.55 * slow * exp(4.9 * -t) * Math.min(1, 17 * t)
    }
    out[i] = (soft ? 0.238 : 0.805) * tanh(1.35 * y) * Math.min(1, (i + 1) / 9, (length - i) / 180)
  }
  cache.set(key, out)
  return out
}

const taps = [
  [1376, 0.24],
  [3168, 0.165],
  [5824, 0.135],
  [9120, 0.079],
]

export function playShot(ac, gain, gun, n) {
  const samples = waveform(gun.k, gun.quiet, n % 3)
  const b = ac.createBuffer(1, samples.length, 32e3)
  b.copyToChannel(samples, 0)
  const source = ac.createBufferSource()
  source.buffer = b
  source.connect(gain)
  source.start()
  return source
}
