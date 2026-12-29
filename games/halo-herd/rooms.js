import { world, tick, DT, LIMIT, mass, dist, radius, clamp } from './world.js'

function claim(room, skin, now, token) {
  const all = room.w.players
  const median = all.map(mass).sort((a, b) => a - b)[6]
  const safety = (p) => {
    if (!p.parts.length) {
      return -100
    }
    let gap = 10
    for (const b of p.parts) {
      for (const q of all) {
        if (q !== p) {
          for (const c of q.parts) {
            c.m >= 1.2 * b.m && (gap = Math.min(gap, dist(b, c) - radius(c.m)))
          }
        }
      }
    }
    return gap - 5 * Math.abs(Math.log(Math.max(0.01, mass(p) / median)))
  }
  const free = all.filter((p) => !(p.id in room.inputs))
  const p = room.peers.size ? free.sort((a, b) => safety(b) - safety(a))[0] : all[0]
  const peer = {
    room,
    id: p.id,
    token,
    last: now,
    seen: new Set(),
    frame: -1,
  }
  p.skin = skin
  room.inputs[p.id] = {
    x: 0,
    z: 0,
  }
  room.peers.add(peer)
  return peer
}

function advance(room, now) {
  room.at = Math.max(now - 300, room.at)
  while (room.at + 1000 * DT <= now) {
    const absent = []
    for (const peer of room.peers) {
      room.inputs[peer.id] || absent.push([peer.id, room.w.players[peer.id].gain])
    }
    tick(room.w, room.inputs)
    for (const [id, earned] of absent) {
      room.w.players[id].gain = earned
    }
    for (const u of Object.values(room.inputs)) {
      u && (u.split = u.dash = !1)
    }
    room.at += 1000 * DT
  }
}

function apply(room, id, m) {
  const u = room.inputs[id] || {}
  room.inputs[id] = {
    x: Number.isFinite(m.x) ? clamp(m.x, -1, 1) : 0,
    z: Number.isFinite(m.z) ? clamp(m.z, -1, 1) : 0,
    dash: !0 === m.dash || !!u.dash,
    split: !0 === m.split || !!u.split,
  }
}

function snapshot(peer, m) {
  const { room, id } = peer,
    w = room.w
  const full = 'join' === m.op || m.ack !== peer.version
  const added = full ? w.food : w.food.filter((f) => !peer.seen.has(f.id))
  const set = new Set(w.food.map((f) => f.id))
  const removed = full ? [] : [...peer.seen].filter((key) => !set.has(key))
  peer.seen = set
  peer.version = (peer.version || 0) + 1
  return {
    id,
    version: peer.version,
    full,
    added,
    removed,
    humans: [...room.peers].map((p) => p.id),
    state: {
      map: w.map,
      t: w.t,
      events: w.events,
      seq: w.seq,
      players: w.players,
    },
  }
}

function player(room, id) {
  return [...room.peers].find((p) => p.id === id)
}

export const arenaRules = {
  seats: 5,
  options: (skin) => (Number.isInteger(skin) && skin >= 0 && skin <= 9 ? skin : null),
  create: (skin, now) => ({
    w: world(void 0, skin),
    peers: new Set(),
    inputs: {},
    at: now,
  }),
  accepts: (room) => room.w.t < LIMIT - 5,
  join: (room, _, skin) => claim(room, skin, room.at).id,
  pause(room, id) {
    room.inputs[id] = void 0
  },
  leave(room, id) {
    room.peers.delete(player(room, id))
    delete room.inputs[id]
  },
  advance,
  validate(m) {
    return m && Number.isFinite(m.x) && Number.isFinite(m.z)
      ? {
          x: m.x,
          z: m.z,
          dash: !0 === m.dash,
          split: !0 === m.split,
          ack: m.ack,
        }
      : null
  },
  apply(room, id, m) {
    apply(room, id, m)
    player(room, id).ack = m.ack
  },
  view(room, id) {
    const peer =
      id < 0
        ? {
            room,
            id,
            seen: new Set(),
          }
        : player(room, id)
    return snapshot(peer, {
      ack: peer.ack,
      op: peer.version ? 'step' : 'join',
    })
  },
}

export class Lobby {
  constructor() {
    this.rooms = []
    this.clients = new Map()
  }
  join(token, skin, now) {
    if (this.clients.has(token)) {
      return this.clients.get(token)
    }
    let room = this.rooms.find((r) => r.peers.size < arenaRules.seats && arenaRules.accepts(r))
    if (!room) {
      if (this.rooms.length >= 48) {
        return null
      }
      room = arenaRules.create(skin, now)
      this.rooms.push(room)
    }
    const peer = claim(room, skin, now, token)
    this.clients.set(token, peer)
    return peer
  }
  leave(peer) {
    const { room, id, token } = peer
    arenaRules.leave(room, id)
    this.clients.delete(token)
    room.peers.size || this.rooms.splice(this.rooms.indexOf(room), 1)
  }
  advance(now) {
    for (const peer of this.clients.values()) {
      now - peer.last > 6000 ? this.leave(peer) : now - peer.last > 700 && (peer.room.inputs[peer.id] = void 0)
    }
    for (const room of this.rooms) {
      advance(room, now)
    }
  }
  handle(token, m, now) {
    let peer = this.clients.get(token)
    if ('leave' === m.op) {
      peer && this.leave(peer)
      return {
        left: !0,
      }
    }
    if ('join' === m.op) {
      if (!Number.isInteger(m.skin) || m.skin < 0 || m.skin > 9) {
        return {
          error: 'skin',
        }
      }
      peer = this.join(token, m.skin, now)
    }
    if (!peer) {
      return {
        error: 'missing',
      }
    }
    peer.last = now
    if (Number.isSafeInteger(m.frame) && m.frame > peer.frame) {
      apply(peer.room, peer.id, m)
      peer.frame = m.frame
    }
    return snapshot(peer, m)
  }
}
