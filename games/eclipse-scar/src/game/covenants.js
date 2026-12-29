// Each battle has one optional room-specific feat. It never blocks a gate.
// Feats persist across journeys, their ash is paid only at the first clear of this run.
export const trials = [
  null,
  ['葬礼无人', '一击回爆收走三名亡者', 'Pallbearer', 'Fell three foes with one burst'],
  ['闭目安眠', '第一批援军到来前击碎双龛', 'Lay to Rest', 'Smash both censers before reinforcements'],
  ['风之缝', '不被风琴气浪击伤', 'Contrapuntal', 'Avoid all organ blasts'],
  ['逆锋', '完成一次末拍剑返', 'Return to Sender', 'Counter a major strike'],
  ['断弦', '先击杀一名弩手', 'Sever the String', 'Kill a Stitcher first'],
  ['淬火', '闪现穿过铁匠的落锤', 'Tempered', 'Dash through the smith’s hammer strike'],
  ['过桥人', '闪现避开扑击或弩箭', 'Fleet Feet', 'Dash through a pounce or bolt'],
  ['钟心', '躲入回响环的内圈', 'Hush', 'Stand in the eye of an echo'],
  ['不灭灯', '连续守在灯圈内三秒', 'Steadfast', 'Keep watch for three seconds without leaving'],
  ['等价交换', '踩亮秤盘，震倒至少两名敌人', 'Balance', 'Strike two foes with the scales'],
  ['卸冠', '王进入二式前击碎全部面具', 'Unmasked', 'Break all masks before phase II'],
  ['逆流', '闪现穿过喷发的熔流', 'Firewalker', 'Dash through a live spillway'],
  ['双灯祭', '在五秒内熄灭双灯', 'Lights Out', 'Snuff both lamps within five seconds'],
  ['残章', '保留至少一份契约，击败焚契修女', 'The Fine Print', 'Defeat the Oath Scribe with a pact intact'],
  ['借刀', '引敌踏中喷出的铁棘', 'Guillotine', 'Bait one foe onto the spikes'],
  ['四重奏', '终结前使用四种武器技', 'Quartet', 'Cast all four arts before the final blow'],
]
export const trialLabel = (id, en) => trials[id]?.[en ? 2 : 0] || ''
export const trialText = (id, en) => trials[id]?.[en ? 3 : 1] || ''
export const trialAsh = (id) => (!trials[id] ? 0 : [4, 8, 11, 13, 16].includes(id) ? 8 : 4)
export const trialCount = trials.filter(Boolean).length
export function earn(s) {
  if (s.trial || s.won || s.failed || !trials[s.room.id]) return
  s.trial = true
  s.fx('recovered', s.p, { id: s.room.id, tint: 0xffdb74 })
}
export function settleTrial(s) {
  const d = s.save,
    id = s.room.id
  if (id === 3) s.trial = !s.pipeBurn
  if (!s.trial || d.cleared.includes(id)) return
  if (!d.stamps.includes(id)) d.stamps.push(id)
  d.ash += trialAsh(id)
}
export function recordFall(s, e, source) {
  const id = s.room.id
  if (id === 1 && source === 'shadow' && ++s.burstKills >= 3) earn(s)
  if (id === 5 && s.kills === 1 && e.kind === 'archer') earn(s)
  if (id === 2 && e.kind === 'shrine' && !s.reinforced && !s.en.some((o) => o.kind === 'shrine' && o.hp > 0))
    earn(s)
  if (id === 11 && e.kind === 'mask' && s.boss.phase === 1 && !s.resistance) earn(s)
  if (id === 13 && e.kind === 'lamp') {
    if (s.firstLight == null) s.firstLight = s.time
    else if (s.time - s.firstLight <= 5) earn(s)
  }
}
export function recordDodge(s, h, inside) {
  const id = s.room.id
  if (id === 8 && h.name === 'ring' && Math.hypot(h.x - s.p.x, h.z - s.p.z) < h.inner) earn(s)
  if (!inside || s.p.inv <= 0) return
  if (id === 6 && h.owner?.boss && h.name === 'fall' && s.p.dashUntil >= s.time) earn(s)
  if ((id === 12 && h.name === 'spill') || (id === 7 && ['pounce', 'bolt'].includes(h.name))) earn(s)
}
