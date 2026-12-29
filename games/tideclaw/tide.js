export const gap = 1.5,
  limit = 2.55,
  count = 16
export const clamp = (x) => Math.max(-2.55, Math.min(2.55, x))
export function fresh() {
  const q = {
    x: 0,
    aim: 0,
    score: 0,
    personal: 0,
    combo: 0,
    precise: 0,
    index: 0,
    hp: 3,
    age: 0,
    flash: 0,
    over: !1,
    playing: !1,
  }
  wave(q)
  return q
}
export function wave(q) {
  const i = q.index,
    sign = i && Math.random() < 0.5 ? -1 : 1
  const x = i ? sign * (i % 3 === 1 ? 0.9 * Math.random() : 1.1 + 2.45 * Math.random()) : 2.4
  q.star = x
  q.safeX = x - 1.5 * sign
  q.spikes = [x - sign * (i % 3 === 1 ? -3 : 1.52)]
  i >= 6 && q.spikes.push(x - sign * (i % 3 === 1 ? 1.5 : 4.5))
  i >= 11 && Math.abs(x) < 2.27 && i % 3 !== 1 && q.spikes.push(x + 1.56 * sign)
  if (i % 3 === 1 && Math.random() < 0.5) {
    q.spikes = q.spikes.map((v) => 2 * x - v)
    q.safeX = x + 1.5 * sign
  }
  q.drift = i >= 8 ? (i % 3 === 1 ? 1.2 * Math.sign(x - q.spikes[0]) : -sign * (i >= 12 ? 1.02 : 0.74)) : 0
  q.age = 0
  q.duration = 2.42 - 0.082 * i
}
export function error(x, object) {
  return Math.abs(Math.abs(x - object) - 1.5)
}
export function resolve(q, human, medals) {
  const spike = q.spikes.find((s) => error(q.x, s) < 0.76)
  const miss = error(q.x, q.star)
  const ok = void 0 === spike && miss <= 0.72,
    perfect = ok && miss <= 0.23
  q.combo = ok ? q.combo + 1 : 0
  const gain = ok ? 80 + 10 * Math.min(q.combo, 6) + (perfect ? 50 : 0) : 0
  q.score += gain
  human && (q.personal += gain)
  ok || q.hp--
  q.hit = {
    ok,
    perfect,
    gain,
    x: spike ?? q.star,
    reason: ok ? '' : void 0 === spike ? 'miss' : 'sting',
    side: (spike ?? q.star) > q.x ? 1 : -1,
  }
  q.flash = 0.48
  q.index++
  q.over = !q.hp || 16 === q.index
  if (human) {
    ok && void 0
    perfect && void 0
    16 === q.combo && void 0
  }
  q.over || wave(q)
}

