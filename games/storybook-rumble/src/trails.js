import { grid, compile } from './grid.js'

const plans = {
  spring: [
    'XXXXXXXXXXXXXXXXXXXXXXX',
    'XXXX.....~~........XXXX',
    'XXX...S..~~.GG...S..XXX',
    'XX.......~~.GGRR.....XX',
    'X..GGTTB.==.....B.....X',
    '.....T...==.W..........',
    '..FB.CC..~~....C.AA....',
    '.S...CC..~~...BC.AA....',
    '...R...G~~~.G.TC..G..S.',
    '...R...G~~..G.....GB...',
    '...R...G......B..TG....',
    '.CC...W.........W...CC.',
    '....GT..B......G...R...',
    '...BG.....G..~~G...R...',
    '.S..G..CT.G.~~~G...R...',
    '....AA.CB...~~..CC...S.',
    '....AA.C....~~..CC.BF..',
    '..........W.==...T.....',
    'X.....B.....==.BTTGG..X',
    'XX.....RRGG.~~.......XX',
    'XXX..S...GG.~~..S...XXX',
    'XXXX........~~.....XXXX',
    'XXXXXXXXXXXXXXXXXXXXXXX',
  ],
  summer: [
    'XXXX...............XXXX',
    'XXX.....SGG....S....XXX',
    'XX..CC...............XX',
    'X...CCTTB.W....BAA....X',
    'X..S..T......T..AA....X',
    'X...B........TGG.CC...X',
    'X~~....GG~~..TGG....S.X',
    'X~~~~||~~~~.......RB..X',
    'X~~~~||~~~~...W..RR...X',
    'X~~..CC...GG....B.....X',
    'XXX.FCC..B..........XXX',
    'XXXGG..TT.....TT..GGXXX',
    'XXX..........B..CCF.XXX',
    'X.....B....GG...CC..~~X',
    'X...RR..W...~~~~||~~~~X',
    'X..BR.......~~~~||~~~~X',
    'X.S....GGT..~~GG....~~X',
    'X...CC.GGT........B...X',
    'X....AA..T......T..S..X',
    'X....AAB....W.BTTCC...X',
    'XX...............CC..XX',
    'XXX....S....GGS.....XXX',
    'XXXX...............XXXX',
  ],
  autumn: [
    'XXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXX',
    'XXX.................XXX',
    'XX....S........SGG...XX',
    'X......GGRRRR.....T...X',
    '...T.B.GG......B..T....',
    '...TC.AA...W.CC.AA...S.',
    '.S..C.AA.G..F...AA.BR..',
    '...BC....G....P.CC..R..',
    'XX..PPP.BG..B.P.CC.G.XX',
    'XX..GG.............G.XX',
    'XX.G.W..T.....T..W.G.XX',
    'XX.G.............GG..XX',
    'XX.G.CC.P.B..GB.PPP..XX',
    '..R..CC.P....G....CB...',
    '..RB.AA...F..G.AA.C..S.',
    '.S...AA.CC.W...AA.CT...',
    '....T..B......GG.B.T...',
    'X...T.....RRRRGG......X',
    'XX...GGS........S....XX',
    'XXX.................XXX',
    'XXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXX',
  ],
  winter: [
    'XXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXX.......XXXXXXXX',
    'XXXXXXXXS.....SXXXXXXXX',
    'XXX.GGG..B...B.GGG..XXX',
    'XXX..~~.P.....P.~~..XXX',
    'XXX.~~~.P.F...P.~~~.XXX',
    'XXX.~~~.PG...GP.~~~.XXX',
    'XXX..CCC.G.W.G.CCC..XXX',
    'X.S.B.RRR.....RRR.B.S.X',
    'X...P....B...B....G...X',
    'X...P.CC..........GAA.X',
    'X.AAG.W.........W.GAA.X',
    'X.AAG..........CC.P...X',
    'X...G....B...B....P...X',
    'X.S.B.RRR.....RRR.B.S.X',
    'XXX..CCC.G.W.G.CCC..XXX',
    'XXX.~~~.PG...GP.~~~.XXX',
    'XXX.~~~.P...F.P.~~~.XXX',
    'XXX..~~.P.....P.~~..XXX',
    'XXX..GGG.B...B..GGG.XXX',
    'XXXXXXXXS.....SXXXXXXXX',
    'XXXXXXXX.......XXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXX',
  ],
  desert: [
    'XXXXXXXX...........XXXX',
    'XXXXXXX.SGG......S..XXX',
    'XXXXXX.......RR......XX',
    'XXXXX..F........C.B...X',
    'XXXX..GGB......~~......',
    'XXX..RR..K.W.G~~~~CC...',
    'XX...RR......G~~~~CC.S.',
    'X..B.KR......G~~~..B...',
    'XS....CC....B..~~.K...X',
    'XX.GG.CC.B.....GG....XX',
    'XX.GG..RR....K...W.RRXX',
    'XXRR...............RRXX',
    'XXRR.W...K....RR..GG.XX',
    'XX....GG.....B.CC.GG.XX',
    'X...K.~~..B....CC....SX',
    '...B..~~~G......RK.B..X',
    '.S.CC~~~~G......RR...XX',
    '...CC~~~~G.W.K..RR..XXX',
    '......~~......BGG..XXXX',
    'X...B.C........F..XXXXX',
    'XX......RR.......XXXXXX',
    'XXX..S......GGS.XXXXXXX',
    'XXXX...........XXXXXXXX',
  ],
}

const legend = {
  ...grid.legend,
  '=': 'open',
  '|': 'open',
}

for (const c of 'X~TAPRKF') {
  legend[c] = 'wall'
}

const worlds = new Map()

export function trail(name) {
  if (!Object.hasOwn(plans, name)) {
    return null
  }
  if (!worlds.has(name)) {
    const rows = plans[name],
      world = compile({
        ...grid,
        id: name,
        name,
        legend,
        rows,
      })
    const { n } = world,
      flat = rows.join('')
    world.neighbours = Array.from(flat, (_, i) =>
      [i - n, i + 1, i + n, i - 1].filter(
        (j) =>
          j >= 0 &&
          j < flat.length &&
          'wall' !== legend[flat[j]] &&
          (Math.abs(i - j) > 1 || Math.floor(j / n) === Math.floor(i / n)),
      ),
    )
    worlds.set(name, world)
  }
  return worlds.get(name)
}

export function routesFor(world, boxes) {
  const { n, tile, neighbours } = world,
    mid = (n - 1) / 2
  const closed = new Uint8Array(n * n),
    queue = new Int16Array(n * n)
  for (const p of boxes) {
    closed[(p.y / tile + mid) * n + p.x / tile + mid] = 1
  }
  const cache = new Map()
  return {
    has(id) {
      return id >= 0 && id < neighbours.length
    },
    get(id) {
      if (cache.has(id)) {
        return cache.get(id)
      }
      const next = new Int16Array(n * n).fill(-1)
      queue[0] = next[id] = id
      for (let i = 0, end = 1; i < end; i++) {
        const p = queue[i]
        for (const q of neighbours[p]) {
          if (next[q] < 0 && !closed[q]) {
            queue[end++] = q
            next[q] = p
          }
        }
      }
      cache.set(id, next)
      return next
    },
  }
}

export function placeTrail(g, name) {
  const world = trail(name)
  if (!world) {
    return
  }
  g.trail = world
  const cells = (type) =>
    world[type].map(([x, y, r, hx, hy], i) => ({
      x,
      y,
      r,
      hx,
      hy,
      i,
    }))
  g.walls = cells('wall')
  g.grass = cells('grass')
  g.cotton = cells('cotton')
  g.cover = g.grass.concat(g.cotton)
  g.wells = cells('well').map((w) => ({
    ...w,
    open: 6,
    charge: 0,
  }))
  g.boxes = cells('cache').map((p, i) => ({
    ...g.boxes[i],
    ...p,
  }))
  g.blocks = g.walls.concat(g.boxes)
  for (const a of g.people) {
    const index = grid.spawn.findIndex(([x, y]) => x === a.x && y === a.y)
    const [x, y] = world.spawn[index]
    a.x = x
    a.y = y
    a.face = a.dir = Math.atan2(-y, -x)
  }
}
