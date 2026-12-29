import { mix } from './timbre.js'

export const embedded = 'undefined' !== typeof window && !1

export const localState = {
  muted: !1,
}

const key = 'solo-hunt.v1'

export function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (data && 1 === data.version && Array.isArray(data.wins)) {
      return data
    }
  } catch {}
  return {
    version: 1,
    wins: [],
    done: [],
    best: 0,
    runs: 0,
    stamps: [],
    tables: {},
    path: [],
  }
}

export function write(data) {
  try {
    const value = JSON.stringify(data)
    localStorage.setItem(key, value)
    return !0
  } catch {
    return !1
  }
}

let ctx, out, channel

export function audio() {
  try {
    if (!ctx) {
      ctx = new AudioContext()
      out = ctx.destination
    }
    channel ??= mix(ctx, out)
    'suspended' === ctx.state && ctx.resume().catch(() => {})
  } catch {}
}

export function audioState() {
  return ctx ? '' + ctx.state : 'none'
}

const audible = () => channel && !localState.muted && !document.hidden && 'running' === ctx.state

export function cue(type, v) {
  audible() && channel.cue(type, v)
}

export function music(stage, i, boss) {
  audible() && channel.music(stage, i, boss)
}

export function silence() {
  channel?.stop()
}

let last = 0

export function buzz(preset) {
  const now = performance.now()
  now - last < 240 || (last = now)
}
