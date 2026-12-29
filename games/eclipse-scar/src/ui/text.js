import { slots, houses, nameOf } from '../game/relics.js'
import { ui } from './locale.js'
import { captain } from '../game/siege.js'
import { bosses } from '../game/dungeon.js'
import { qualities, rarityEn, grade, weapons, glyphs } from '../game/arsenal.js'
import { relicEn } from '../game/names.js'

export const enSlots = ['Catalyst', 'Mask', 'Cuirass', 'Boots', 'Ring', 'Seal']
export const enHouses = ['Knell', 'Pierce', 'Tide', 'Frost', 'Cinder', 'Heaven', 'Shadows', 'Guard', 'Flurry']
export const slotName = (x, en) => (en ? enSlots[x] : slots[x])
export const houseName = (x, en) => (en ? enHouses[x] : houses[x])
export const itemName = (a, en) =>
  en ? (a ? relicEn[a.id] || 'Old ' + enSlots[a.slot] : 'Empty') : nameOf(a)
export const tierName = (a, en) => ui('quality' + grade(a), (en ? rarityEn : qualities)[grade(a)])
export const bossName = (id, en) => ui('boss' + id, captain(id)[en ? 2 : 1])
export const artName = (index, en) => ui('art' + index, en ? weapons[index].action : weapons[index].skill)
export const glyphName = (arm, i, en) => ui('glyph' + arm + '_' + i, glyphs[arm][i][en ? 2 : 0])
const masterRooms = new Map(Object.entries(bosses).map(([id, entry]) => [entry[0], id]))
export function label(r, en) {
  const fallback = en ? r.en : r.cn
  // An actor's sequence number is local to its encounter, not a room ID.
  if (r.kind === 'boss' && r.seat) return bossName(r.seat, en)
  if (r.kind === 'boss' && masterRooms.has(r.model)) return bossName(masterRooms.get(r.model), en)
  if (Array.isArray(r.doors)) return ui('room' + r.id, fallback)
  const index = weapons.indexOf(r)
  return index < 0 ? fallback : ui('weapon' + index, fallback)
}
export const actorName = label
export const speaker = (n, en) =>
  en
    ? n === 'RowanEcho'
      ? 'Rowan’s Echo'
      : n
    : {
        Ira: '伊拉',
        Rowan: '罗温',
        Severin: '塞维林',
        Bellkeeper: '司钟者',
        Ferrymother: '渡母',
        RowanEcho: '罗温的回声',
        King: '无面王',
      }[n]
const events = {
  cast: 'Cast',
  third: 'Third hit',
  full: 'Three shadows',
  guard: 'Guard',
  dash: 'Stop after a run',
  block: 'Counter',
  break: 'Shield break',
  wound: 'Wounded',
  first: 'First hit',
  double: 'Second shadow',
}
export function desc(r, en) {
  if (!r) return ''
  const name = r.id < 10 ? '' : houseName(r.house, en) + ' · '
  if (!en) return name + (r.on === 'skill' ? '施放对应主技' : r.when) + '，' + r.desc
  const n = r.n,
    count = (word) => n + ' ' + word + (n === 1 ? '' : 's')
  const z = {
    ward: 'Gain ' + n + ' barrier',
    nova: 'Shock foes within ' + (n / 22.5).toFixed(1) + ' m',
    rays: 'Fire ' + count('ray'),
    cut: 'Strike hardest foe for ' + n + '%',
    burn: 'Burn for ' + count('tick'),
    freeze: 'Freeze near foes for ' + n + 's',
    haste: 'Move 35% faster for ' + n + 's',
    pull: 'Pull lesser foes within ' + (n / 22.5).toFixed(1) + ' m',
    leech: 'Heal ' + n + ' life',
    refund: 'Reduce cooldown by ' + n + 's',
    storm: 'Lightning chains to ' + n,
    orbit: 'Summon ' + count('blade'),
    mark: 'Vulnerable for ' + n + 's',
    echo: 'Echo ' + count('blast'),
    mirror: 'Fire ' + count('blade') + ' behind',
    shard: 'Fire ' + count('shard'),
    execute: 'Hit foes below ' + n + '% life',
    twin: 'Strike ' + count('distant foe'),
  }
  return name + (events[r.on] || 'Matching art') + ' · ' + z[r.power]
}
export const heritage = [
  'Last blast pierces',
  'Keep a shadow after guarding',
  'No slowdown in water',
  'Breaking ward refunds 0.5s',
  'Replay the third explosion, shorter ward',
  'First two hits vs isolated elites are empowered',
  'Leave ice after running',
  'Blood Moon becomes a stronger outer ring',
  'Detonate one shadow',
  'Reverse explosions, empower the first',
]
export const sourceNames = [
  ['普攻', '武器技', '回爆', '剑返', '遗物', '魂灯', '机关'],
  ['Strikes', 'Arts', 'Rewind', 'Counter', 'Relics', 'Beacon', 'Traps'],
]
const objectives = [
  null,
  ['穿过亡者 · 松手回爆', 'Cross the dead · Release to burst'],
  ['击毁引魂龛，切断增援', 'Destroy censers to cut reinforcements'],
  ['避开交错风道', 'Dodge the organ blasts'],
  ['白闪松手 · 两影剑返', 'Two shadows · Release on white'],
  ['绕开深水，先斩弩手', 'Avoid deep water · Reach the archers'],
  ['击败铁匠 · 重燃炉火', 'Defeat the smith to light the forge'],
  ['侧避扑击，再穿阵', 'Sidestep the rush, then pierce'],
  ['落钟后，回到内圈', 'Step back inside the sound wave'],
  ['灯圈内移步，积满魂火', 'Dodge inside the light'],
  ['踏亮秤盘，震倒敌群', 'Stand on the lit scale to stun foes'],
  ['击碎王面，破除庇护', 'Break the bronze masks'],
  ['越过冷却的铁栅', 'Cross the grates between flares'],
  ['熄灭两盏逆潮灯', 'Extinguish the tide lamps'],
  ['毁约停火，留约得灰烬', 'Break oaths to stop fire or spare them for ash'],
  ['诱敌踏入铁棘，闪现脱身', 'Bait foes onto the teeth and dash away'],
  ['错开追线，收满三影', 'Dodge lines · Gather three shadows'],
]
export const objective = (id, en) => ui('goal' + id, objectives[id][+en])
const wardenTips = {
  1: ['横扫绕背 · 冲锋后退开', 'Flank sweeps · Leave the impact'],
  2: ['冥火追脚 · 持续移动', 'Keep moving past the pyres'],
  3: ['穿出箭道 · 小心横弩', 'Dodge bolts · Watch the flank'],
  5: ['侧闪箭扇 · 躲开追箭', 'Sidestep the fan and follow-up'],
  6: ['躲开落锤 · 回到环心', 'Dodge the hammer · Step back in'],
  7: ['横闪冲锋 · 贴近环心', 'Dash across · Return to the eye'],
  9: ['离开落潮 · 穿回内圈', 'Leave the pool · Dodge inside'],
  10: ['引开落锤 · 踩亮秤盘', 'Bait the slam · Trigger a scale'],
  12: ['避开熔流 · 横闪突刺', 'Leave the stream · Sidestep'],
  14: ['避开墨线 · 留约得余烬', 'Dodge ink · Spare pacts for ash'],
  15: ['错开铁棘 · 侧闪落锤', 'Avoid spikes · Dodge the slam'],
}
export function bossLesson(s, en) {
  const id = s.room.id
  if (id === 14 && !s.en.some((e) => e.kind === 'pact' && e.hp > 0))
    return ui('tactic14Broken', en ? 'Dodge ink · Keep clear of seals' : '横闪墨线 · 躲开连环落印')
  if (wardenTips[id]) return ui('tactic' + id, wardenTips[id][+en])
  if (id !== 11 && id !== 13) return objective(id, en)
  const n = s.en.reduce((sum, e) => sum + (e.guard && e.hp > 0 ? 1 : 0), 0)
  if (n) {
    const block = (en ? 'Resist ' : '减伤 ') + Math.round(s.resistance * 100) + '% · '
    if (id === 13)
      return (
        block +
        (en
          ? n === 1
            ? 'Extinguish last lamp'
            : 'Extinguish both lamps'
          : n === 1
            ? '熄灭最后一盏灯'
            : '熄灭两盏逆潮灯')
      )
    return block + (en ? 'Break masks · ' : '击碎王面 · ') + n
  }
  if (id === 13)
    return s.haz.some((h) => h.name === 'surge')
      ? en
        ? 'Surge · Return inside the ring'
        : '回潮 · 回到内圈'
      : en
        ? 'Keep moving out of the pools'
        : '踏出潮圈 · 继续移动'
  return s.haz.some((h) => h.name === 'crown')
    ? en
      ? 'Sweep · Dodge behind him'
      : '横扫 · 闪到身后'
    : en
      ? 'Sidestep the rush and return cut'
      : '侧移 · 留意回斩'
}
export const attacks = {
  swipe: ['朽刃', 'Rustblade', 7],
  pounce: ['猎犬飞扑', 'Pounce', 10],
  bolt: ['贯骨弩', 'Bolt', 8],
  pyre: ['冥火', 'Pyre', 2],
  cleave: ['断头斩', 'Cleave', 0],
  reverb: ['刑环', 'Reverb', 3],
  vow: ['赤金扇印', 'Sun fan', 0],
  cross: ['迟祷十字', 'Late cross', 4],
  afterglow: ['余晖', 'Afterglow', 2],
  bell: ['坠钟', 'Falling bell', 2],
  ring: ['回响环潮', 'Echo', 3],
  chime: ['扫钟', 'Swing', 0],
  sabre: ['王命冲刺', 'King’s rush', 10],
  twin: ['逆令', 'Reverse order', 1],
  crown: ['碎冠', 'Shattered crown', 9],
  tide: ['噬魂潮', 'Soul tide', 2],
  surge: ['回涌', 'Surge', 3],
  sickle: ['断日镰', 'Solar scythe', 0],
  backlash: ['折返火链', 'Chain return', 0],
  scar: ['黑日炽环', 'Solar ring', 3],
  blackFire: ['焚心', 'Black fire', 2],
  meridian: ['天裂', 'Meridian', 4],
  falling: ['追魂赤线', 'Pursuit', 1],
  briar: ['弹起的铁棘', 'Briar spikes', 6],
  rip: ['逆涌', 'Rip current', 1],
  pipe: ['风琴管', 'Pipe blast', 1],
  spill: ['熔流', 'Spillway', 1],
  embers: ['灰烬雨', 'Ember rain', 2],
  edict: ['焚书墨线', 'Burning script', 1],
  emberSeal: ['余烬落印', 'Ember seals', 2],
  late: ['夜尽', 'Nightfall', 5],
  verdict: ['审判', 'Verdict', 1],
  fall: ['天坠', 'Skyfall', 2],
}
export const advice = [
  ['移出扇面，或在最后亮起时放两影剑返。', 'Leave the fan, or release two shadows at the final flash.'],
  ['横移避开红线，留意下一道。', 'Sidestep the line. Watch for the next one.'],
  ['落点锁定后离开红圈，别折返。', 'Move after the circle locks. Keep moving.'],
  ['环心是空的。第一拍落地后向内闪现。', 'The centre is safe. Dash in after the first hit.'],
  ['向斜前方移动，别顺着任一条光带跑。', 'Move diagonally, across both arms of the cross.'],
  ['击杀可以续时，优先清理低血量的敌人。', 'Kills buy time. Finish weakened foes first.'],
  ['把敌人引进红环，等铁棘露尖再闪出。', 'Lure foes into the ring. Dash away as the spikes rise.'],
  ['绕到亡者背后，避开正面的刀锋。', 'Circle behind the Nameless to avoid the blade.'],
  ['横移避开弩箭，别沿着箭道后退。', 'Dodge sideways. Backing away leaves you in the line of fire.'],
  ['绕到王的背后，留意外圈震波。', 'Get behind the king. Watch for the outer shockwave.'],
  ['横闪避开冲锋，等敌人冲过再追击。', 'Dash sideways. Strike as they pass.'],
]

const tabNames = {
  smith: ['旧影锻炉', 'Forge of Echoes'],
  imprints: ['留痕', 'Feats'],
  gallery: ['敌影图鉴', 'Bestiary'],
  arms: ['兵器', 'Arms'],
  bag: ['行囊', 'Relics'],
  map: ['回廊', 'Map'],
  pause: ['休整', 'Rest'],
  help: ['技法', 'Guide'],
  codex: ['遗物图录', 'Codex'],
  gear: ['铸造', 'Forge'],
  plan: ['配装预览', 'Suggested set'],
  report: ['战报', 'Record'],
  spoils: ['战利品', 'Spoils'],
  defeat: ['影散', 'Fallen'],
  final: ['日冕熄灭', 'Daybreak'],
  reset: ['新远征', 'New journey'],
  contract: ['誓约', 'Vows'],
  erase: ['分解遗物', 'Salvage'],
  book: ['远征志', 'Chronicle'],
}
export const tabTitle = (page, en) => ui('tab' + page, tabNames[page][+en])
