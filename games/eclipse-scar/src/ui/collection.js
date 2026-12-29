import { rooms, seals, pad } from '../game/dungeon.js'
import { clicker as btn, icon, tile } from './icons.js'
import { label, bossName } from './text.js'
import { retainers, enemyList } from '../game/foes.js'
import { bytes } from '../stream.js'

const codex = {
  4: [
    '鎏火失日杖',
    '钟楼还没动工，塞维林就在墓地里为全城人刻好了忌日。你的名字排在第一行。',
    '主教举杖把彩光收拢成扇面，随后交叉封路。',
    '斜穿扇边，离开锁定处击碎护幕。也可留两影，在末拍松手，换来更长的破势时间。',
    'Staff of the Lost Sun',
    'Before the bell tower rose, Severin carved a day of death for every citizen. Your name came first.',
    'He raises his staff. A fan of light contracts, and two paths cross.',
    'Slip past the fan and leave the marked spot to break his veil. Release two shadows on the last beat for a longer opening.',
  ],
  8: [
    '封喉钟槌',
    '赫岚把最后一声丧钟倒扣在自己头上。听到回声的只有他。',
    '重槌在脚下或你的落点敲响，第一声之外还会有两重余波。',
    '先离开内圈，中心落锤后立刻折返。看到横扫时再拉开距离。',
    'Tongueless Bell',
    'Herlan trapped the last toll beneath his own helm. He alone could hear it.',
    'The hammer strikes at his feet or yours. Up to two echoes spread from the first blow.',
    'Step outside, then turn back into the quiet center as the hammer lands. Back away from the broad sweep.',
  ],
  11: [
    '百相刑刃',
    '王曾请三名画师为他画像。三个画师，从此没有一个人敢照镜子。',
    '三张铜面各替王挡下五分之一的伤害。他的突进会沿原路回斩。',
    '先沿外圈打碎面具。横移躲开直刺后，等回刃过去再追。',
    'Blade of a Hundred Faces',
    'Three painters sat before the king. None of them could look into a mirror again.',
    'Each mask wards off a fifth of the damage. A thrust can be followed by a return cut.',
    'Break the masks on a circuit. Step sideways and let the returning edge pass before giving chase.',
  ],
  13: [
    '溺星灯杖',
    '缇汐每晚留两盏灯，一盏等出航的少年，一盏等沉船的自己。',
    '两座灯各承担 27% 的伤害。水面会依次标记你的足迹。',
    '先击破岸侧灯座。沿一个方向引走浪涌，等最后一圈落定再回身。',
    'Star of the Drowned',
    'Tisse leaves two lights burning. One for a boy at sea, and one for herself, lost with the ship.',
    'Each lamp wards off 27% of damage. Rising tides trace your footsteps.',
    'Take out the two lamps. Keep walking one way to draw the tide away, then turn on the final pulse.',
  ],
  16: [
    '断日镰',
    '塞维林的影子立在王冠上。天亮之前，你必须亲手为这场葬礼收尾。',
    '镰形横扫后跟随环状日蚀。十字和天坠会追踪你最后站立的位置。',
    '冲过镰锋，靠近内圈。终幕收回散落的三道影子，松手熄灭日冕。',
    'Scythe of Eclipse',
    'The vicar’s shadow stands atop the crown. Only your hand can end the funeral.',
    'A ring of darkness follows the scythe. A cross and falling fire track your last position.',
    'Dash through the sweep and stay near the center. In the last rite, gather three scattered shadows and release them.',
  ],
}
const retinue = {
  dead: [
    1,
    '断颈刀',
    'The Hewn Edge',
    '墓碑比尸体先送到。凿掉名字的缺口，正好能嵌进这柄刀。',
    'The stones came before the dead. The blade fits the gap where a name was cut away.',
    '刀尖拖地，随后挥向面前。',
    'The blade scrapes the flagstones before a short sweep.',
    '错身从侧面穿过三人，收满影后松手回爆。',
    'Brush past three of them, then release to retrace your steps.',
  ],
  archer: [
    1,
    '白骨缝线弩',
    'Bone Crossbow',
    '殓衣人用一根线缝合尸身，剩下的线，绷上了弩臂。',
    'The shroud maker had thread left over. It became a bowstring.',
    '双手把弩放平，长线沿瞄准方向射出。',
    'Both hands level the bow before a long, straight shot.',
    '等弩手停步再横移，沿红线旁边逼近。',
    'Wait for the archer to stop, then step sideways and follow the edge of the lane in.',
  ],
  heavy: [
    2,
    '烙纹断刃',
    'Branded Cleaver',
    '每送走一口棺，他就从刀口凿下一块铁，钉在棺盖上。',
    'At every burial he chipped a nail from the blade to seal the lid.',
    '双肩抬高后劈斩前方。红扇形亮边收紧的一瞬可剑返。',
    'Both shoulders rise before the cleave. The bright edge signals a counter window.',
    '贴到背后，或留两影在红印发亮时松手。',
    'Slip behind the armor, or release two shadows on the bright beat.',
  ],
  witch: [
    3,
    '紫焰星盘',
    'Astrolabe',
    '祭司仍在为沉入水底的钟楼校准星时。',
    'The bell tower sank, yet the priest still keeps its time by the stars.',
    '星盘高举，你脚下出现灼烧印。',
    'The astrolabe rises and a brand appears at your feet.',
    '别急着折返。等它落下，再穿过旧印近身。',
    'Let the brand fall. Cross the spent mark to close the gap.',
  ],
  hound: [
    5,
    '引路项圈',
    'Wayfinder Collar',
    '它把整座墓城都嗅了一遍。项圈上的名字始终找不到主人。',
    'It has tracked the name on its collar through the entire necropolis. Its master is still missing.',
    '伏低后扑出，落点沿直线推进。',
    'It crouches and springs down a short, narrow lane.',
    '横移到侧面，趁它转身前追击。',
    'Sidestep the lunge and strike before it turns.',
  ],
  elite: [
    10,
    '赤骨处刑剑',
    'Redbone Greatsword',
    '他从不为自己记数。每斩一人，刃脊便多出一枚铜钉。',
    'He has no need to count. A new rivet appears on the spine for every life taken.',
    '横斩后还有一圈外震，退得太远会踩中。',
    'A hollow shock follows the cut and catches anyone backing away.',
    '穿过第一斩，留在环心。也可用钟槌打断。',
    'Dash through the first strike and stay inside the ring, or interrupt with the maul.',
  ],
}
let wanted = false
function portraits() {
  if (wanted) return
  wanted = true
  bytes('packs/retainers.webp')
    .then((raw) => {
      const url = URL.createObjectURL(new Blob([raw], { type: 'image/webp' }))
      document.documentElement.style.setProperty('--portraits', 'url("' + url + '")')
    })
    .catch(() => {
      wanted = false
    })
}
function guard(id, en) {
  portraits()
  const kind = retainers[id - 20],
    entry = retinue[kind],
    where = entry[0]
  const belt = retainers
    .map((code, i) => {
      const name = enemyList[code][+en]
      return btn(
        'boss-' + (20 + i),
        '<span class="portrait" style="background-position:' +
          i * 20 +
          '% 50%"><b>' +
          pad(i + 1) +
          '</b></span>',
        'equip' + (id === 20 + i ? ' selected' : ''),
        'aria-label="' + name + '" aria-pressed="' + (id === 20 + i) + '"',
      )
    })
    .join('')
  const note = (name, i) => '<div class="sub"><b>' + name + '</b></div><p>' + entry[i + +en] + '</p>'
  return (
    '<div class="arsenal retinue">' +
    belt +
    '</div><div class="name">' +
    enemyList[kind][+en] +
    '</div>' +
    '<small>' +
    label(rooms[where], en) +
    '　·　' +
    entry[1 + +en] +
    '</small>' +
    '<p class="epitaph">' +
    entry[3 + +en] +
    '</p><div class="block">' +
    note(en ? 'Read the wind-up' : '读招', 5) +
    note(en ? 'Counterplay' : '应对', 7) +
    '</div>' +
    '<div class="actions">' +
    btn(
      'mapto-' + where,
      icon('map') + (en ? 'Find in ' : '查看 ') + pad(where) + '　' + label(rooms[where], en),
      'can',
    ) +
    '</div>'
  )
}
export function gallery(s, id, en) {
  if (id >= 20) return guard(id, en)
  const r = rooms[id],
    d = codex[id],
    k = en ? 4 : 0
  const belt = seals
    .concat(16)
    .map((n, j) =>
      btn(
        'boss-' + n,
        tile(n === 16 ? 15 : 8 + j) + '<span>' + pad(n) + '</span>',
        'equip' + (id === n ? ' selected' : ''),
        'aria-label="' + bossName(n, en) + '" aria-pressed="' + (id === n) + '"',
      ),
    )
    .join('')
  const note = (name, line) => '<div class="sub"><b>' + name + '</b></div><p>' + line + '</p>'
  return (
    '<div class="arsenal">' +
    belt +
    '</div><div class="name">' +
    bossName(id, en) +
    '</div>' +
    '<small>' +
    pad(id) +
    '　' +
    label(r, en) +
    '　·　' +
    d[k] +
    '</small>' +
    '<p class="epitaph">' +
    d[k + 1] +
    '</p><div class="block">' +
    note(en ? 'Read the wind-up' : '读招', d[k + 2]) +
    note(en ? 'Counterplay' : '应对', d[k + 3]) +
    '</div>' +
    '<div class="actions">' +
    btn('mapto-' + id, icon('map') + (en ? 'Show on map' : '在地图上查看'), 'can') +
    (s.save.cleared.includes(id) ? '<span class="claimed">' + (en ? 'Cleared' : '已净化') + '</span>' : '') +
    '</div>'
  )
}
export function exhibit(page, en, compare = false, fitted = false) {
  const hint = en ? 'Drag to turn' : '拖动转身'
  const label = compare
    ? fitted
      ? en
        ? 'Original'
        : '看原装'
      : en
        ? 'Try on'
        : '试穿'
    : page !== 'gallery'
      ? en
        ? 'Try move'
        : '试招'
      : en
        ? 'Show move'
        : '演示'
  return (
    '<div id="model" role="group" aria-label="' +
    hint +
    '">' +
    (page === 'gallery' ? '<output data-strike aria-live="polite"></output>' : '') +
    '<div class="preparing">' +
    (en ? 'Summoning' : '正在召唤') +
    '</div>' +
    '<div class="figcontrols">' +
    btn('enlarge', icon('seal') + '<span data-magnify>' + (en ? 'Zoom' : '近看') + '</span>', 'demoKey') +
    '<span>' +
    hint +
    '</span>' +
    btn(compare ? 'fit' : 'demo', icon('swap') + label, 'demoKey') +
    '</div></div>'
  )
}
