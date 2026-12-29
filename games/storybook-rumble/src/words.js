const translations = window.localText

const language = () =>
  translations?.lang || new URLSearchParams(location.search).get('lang') || navigator.language

const cache = new Map()

export function tr(key, values) {
  let pattern = cache.get(key)
  if (void 0 === pattern) {
    const path = 'title' === key ? '_meta.title' : 'ui.' + key
    const lang = language()
    const text = translations?.t(path)
    const fallback = base[key]
    const zh = /^zh/i.test(lang)
    const mismatch = text && (('en' === lang && /[\u3400-\u9fff]/.test(text)) || (zh && text === fallback?.[1]))
    pattern = !text || text === path || mismatch ? (fallback?.[zh ? 0 : 1] ?? key) : text
    cache.set(key, pattern)
  }
  return values ? pattern.replace(/\{(\w+)\}/g, (_, k) => values[k]) : pattern
}

export const hero = (id, field = 'name') => tr('hero' + id + '_' + field)

export function observeLanguage(render) {
  function refresh() {
    cache.clear()
    document.documentElement.lang = language()
    document.title = tr('title')
    render()
  }
  translations?.onLocaleChange(refresh)
  translations?.ready.then(refresh, refresh)
  refresh()
}

const base = {
  title: ['童话镇大乱斗', 'Storybook Rumble'],
  alive: ['存活', 'Alive'],
  pause: ['暂停和查看技能', 'Pause and view moves'],
  move: ['移动摇杆', 'Move'],
  attack: ['{tap} · 蓄力释放{charge}', '{tap} · Hold for {charge}'],
  special: ['大招 · {skill}', 'Super · {skill}'],
  map: [
    '方糖十字街，蓝点为自己，白线内为安全区',
    'Sugar Square. You are the blue dot. Stay inside the white line.',
  ],
  ko: ['击败', 'KOs'],
  time: ['存活秒数', 'Seconds'],
  cores: ['风芯', 'Cores'],
  leagueCount: ['童话镇联赛 · {count} 人存活', 'Candy League · {count} left'],
  place: ['第 {rank} 名', 'Rank {rank}'],
  summary: ['{hero} · 存活 {count} 人 · 风芯 {cores}', '{hero} · {count} left · Cores {cores}'],
  run: ['往圈内跑！', 'Get inside!'],
  final: ['最后收缩', 'Last circle'],
  closing: ['糖霜推进', 'Closing in'],
  soon: ['糖霜将至', 'Shrinks in'],
  clock: ['{phase} {seconds}s', '{phase} {seconds}s'],
  demo: ['AI 对战中 · 轻点接管', 'Demo · Tap to play'],
  seen: ['对手靠近，已能看见你', 'Spotted up close'],
  hidden: ['棉花糖隐身中 · 出手会现身', 'Hidden until you attack'],
  hide: ['停火且不受伤后隐身', 'Avoid combat to hide'],
  hint: ['左手走位 · 右手按住瞄准，松手出招', 'Left: move · Right: aim and release'],
  super: ['大招', 'Super'],
  last: ['上局第 {rank} 名 · {hero} 登场', 'Rank {rank} · Now {hero}'],
  win: ['冠军！', 'Winner!'],
  held: ['守住了最后一块奶油地！', 'You held the last patch of frosting!'],
  aim: ['拖动瞄准 · 松手出招 · 滑到叉号取消', 'Drag to aim · Release to cast · Slide to X to cancel'],
  tap: ['点按', 'Tap'],
  hold: ['蓄力', 'Hold'],
  again: ['再开一局 · 随机英雄', 'Play again · Random hero'],
  resume: ['继续对局', 'Resume'],
  unmute: ['打开声音', 'Sound on'],
  mute: ['关闭声音', 'Sound off'],
  reset: ['重新随机开局', 'New match'],
  need: ['大招还差 {n} 能量', 'Need {n} energy'],
  active: ['大招生效中', 'Super active'],
  blink: ['闪现', 'Blink'],
  blinkHelp: ['向前闪现五个身位，冷却十秒', 'Blink forward five body lengths. 10 second cooldown.'],
  reborn: ['新的战斗开始了', 'New battle!'],
  ready: ['大招就绪 · {skill}', 'Ready · {skill}'],
  duel: ['最后对决', 'Final duel'],
  beat: ['击败 {hero}', 'Beat {hero}'],
  blocked: ['前方受阻，换个方向', 'Blocked · Aim elsewhere'],
  empty: ['弹药恢复中', 'Reloading'],
  error: ['对局加载失败，请刷新重试', 'Load failed. Reload to retry.'],
  coreUp: ['+ 风芯', '+ Core'],
  spotted: ['被发现', 'Spotted'],
  cotton: ['糖云隐身', 'Concealed'],
  stealth: ['隐', 'Hidden'],
  accept: ['接受邀请', 'Accept'],
  online: ['联机', 'Online'],
  survival: ['糖果街区　/　8 人生存', 'Candy Town / 8-player survival'],
  league: ['童话镇联赛', 'Candy League'],
  goal: ['每人一位英雄，存活到最后', 'One hero each. Outlast the rest.'],
  match: ['快速匹配', 'Quick match'],
  create: ['开好友房', 'Create room'],
  paste: ['粘贴链接或房间码', 'Link or room code'],
  room: ['房间码', 'Room code'],
  join: ['加入对局', 'Join'],
  watch: ['观战', 'Watch'],
  bag: ['我的背包', 'Backpack'],
  invite: ['邀请', 'Invite'],
  copy: ['复制房间码', 'Copy room code'],
  leave: ['退出', 'Leave'],
  invited: ['收到好友邀请', 'Invite received'],
  bots: ['有空位时由电脑陪玩', 'Bots fill empty seats.'],
  copied: ['已复制', 'Copied'],
  watching: ['观战', 'Watching'],
  spectate: ['第 {rank} 名 · 观战中', 'Rank {rank} · Watching'],
  onlineCount: ['{count}/8 真人', '{count}/8 online'],
  waiting: ['{count} 人已就位', 'Ready: {count}'],
  done: ['比赛结束', 'Match over'],
  champion: ['夺得冠军', 'You won!'],
  placed: ['最终第 {rank} 名', 'Rank {rank}'],
  host: ['邀请好友，空位由电脑补齐', 'Invite friends. Bots fill in'],
  guest: ['等待队长开始', 'Waiting for the host'],
  wins: ['{hero} 赢得本局', '{hero} wins'],
  start: ['开始对局', 'Start'],
  pending: ['等待其他玩家', 'Waiting for others'],
  rematch: ['再来一局', 'Play again'],
  badCode: ['请粘贴完整的邀请链接或房间码', 'Paste the full invite link or room code.'],
  connecting: ['正在连接…', 'Connecting…'],
  reconnect: ['正在重连 · 电脑托管中', 'Reconnecting · Bot playing'],
  identity: ['登录状态已变化，请重新登录', 'Sign in again.'],
  duplicate: ['已在对局中', 'You are already in a match.'],
  full: ['暂无可用席位，可以观战', 'Room full. You can watch.'],
  gone: ['房间已结束或过期', 'Room closed or expired.'],
  lost: ['连接中断，请重新进入', 'Disconnected. Please rejoin.'],
  district0: ['草莓奶油湾', 'Berry Bay'],
  district1: ['薄荷雪晶港', 'Mint Harbor'],
  district2: ['蜜桃樱花町', 'Peach Blossom'],
  district3: ['蜂蜜柠檬园', 'Lemon Grove'],
  district4: ['春樱溪谷', 'Blossom Brook'],
  district5: ['夏雨双湾', 'Summer Rapids'],
  district6: ['枫火营地', 'Maple Camp'],
  district7: ['初雪松湖', 'Snowpine Lake'],
  district8: ['落日绿洲', 'Sunset Oasis'],
  spark: ['星光', 'Spark'],
  crown: ['王冠', 'Crown'],
  comet: ['彗星', 'Comet'],
  hero1_name: ['阿烬', 'Ash'],
  hero1_title: ['余火邮差', 'Ember Courier'],
  hero1_role: ['近战 · 突击', 'Melee · Dash'],
  hero1_tap: ['火漆连拳', 'Wax Combo'],
  hero1_tapText: ['左右两拳，双中加速。', 'Land both punches for a speed boost.'],
  hero1_hold: ['飞封突拳', 'Express Punch'],
  hero1_holdText: ['蓄满向前滑步，连打两拳。', 'Charge fully to lunge and punch twice.'],
  hero1_passive: ['回执', 'Return Slip'],
  hero1_super: ['彗星快递', 'Comet Rush'],
  hero1_superText: [
    '冲穿对手补一格，终点再炸开火印。',
    'Dash through a rival to reload one shot. Blast the landing spot.',
  ],
  hero2_name: ['砾叔', 'Flint'],
  hero2_title: ['山窑守卫', 'Kiln Keeper'],
  hero2_role: ['近战 · 重击', 'Melee · Heavy'],
  hero2_tap: ['脆壳掌', 'Shell Smash'],
  hero2_tapText: ['横扫前方，命中英雄获得护盾。', 'Swing in front of you. Hit a hero to gain a shield.'],
  hero2_hold: ['震糖锤', 'Sugar Slam'],
  hero2_holdText: ['扩大扇面，蓄满重锤减速敌人。', 'Charge for a wider swing. A full hit slows foes.'],
  hero2_passive: ['窑温', 'Kiln Heat'],
  hero2_super: ['焦糖反震', 'Caramel Quake'],
  hero2_superText: [
    '正面减伤两秒，吸收的冲击强化最后一震。',
    'Take 65% less damage from the front for 2s. Absorb more to slam harder.',
  ],
  hero3_name: ['晴翎', 'Plume'],
  hero3_title: ['逐日鹭', 'Sun Heron'],
  hero3_role: ['远程 · 狙击', 'Ranged · Sniper'],
  hero3_tap: ['金羽弹', 'Sun Dart'],
  hero3_tapText: ['快速直射，远距命中额外充能。', 'Shoot straight. Distant hits grant extra energy.'],
  hero3_hold: ['穿云矢', 'Sky Piercer'],
  hero3_holdText: ['蓄满穿透英雄，射程与速度提升。', 'Full charge fires a faster, longer shot through heroes.'],
  hero3_passive: ['远眺', 'Long Sight'],
  hero3_super: ['日冕双闪', 'Solar Flare'],
  hero3_superText: [
    '同线两次贯穿，第二道折光更宽、更强。',
    'Fire two piercing beams. The second hits wider and harder.',
  ],
  hero4_name: ['苔朵', 'Moss'],
  hero4_title: ['沼灯医师', 'Fen Medic'],
  hero4_role: ['远程 · 抛射', 'Ranged · Lob'],
  hero4_tap: ['菌伞泡', 'Spore Toss'],
  hero4_tapText: ['越墙抛射，命中英雄留下回血伞。', 'Lob over walls. Hit a hero to sprout a healing cap.'],
  hero4_hold: ['满月菇', 'Mooncap'],
  hero4_holdText: ['蓄力扩圈，拖动控制落点远近。', 'Charge for a wider splash. Drag to set range.'],
  hero4_passive: ['小菌伞', 'Sprout'],
  hero4_super: ['蜜露花园', 'Dew Garden'],
  hero4_superText: [
    '向前种花或点按在脚下开花，三次治疗自己并减速、伤害敌人。',
    'Tap to plant here or aim ahead. Three pulses heal you and slow and hurt foes.',
  ],
  hero5_name: ['绯尾', 'Scarlet'],
  hero5_title: ['枫林戏法师', 'Maple Trickster'],
  hero5_role: ['近战 · 旋舞', 'Melee · Spin'],
  hero5_tap: ['回身斩', 'Spin Slash'],
  hero5_tapText: ['旋身攻击一圈，适合绕背。', 'Spin to hit all around you, even behind you.'],
  hero5_hold: ['双叶舞', 'Twin Leaves'],
  hero5_holdText: ['蓄满追加反向斩，两段同中加速。', 'Charge fully to slash back. Land both hits to speed up.'],
  hero5_passive: ['踩叶', 'Leaf Step'],
  hero5_super: ['红叶龙卷', 'Maple Storm'],
  hero5_superText: [
    '疾跑带动三片环叶，结束时大范围收割。',
    'Sprint with three orbiting leaves. Finish with a wide slash.',
  ],
  hero6_name: ['霜团', 'Flurry'],
  hero6_title: ['雪线向导', 'Snow Guide'],
  hero6_role: ['远程 · 控速', 'Ranged · Slow'],
  hero6_tap: ['奶雪弹', 'Snow Puff'],
  hero6_tapText: ['两次命中叠成雪花，让敌人减速。', 'Land two hits to form a snowflake and slow your target.'],
  hero6_hold: ['霜花三重奏', 'Frost Trio'],
  hero6_holdText: [
    '蓄满散射三枚，贴身可快速叠雪花。',
    'Charge fully for three shots. Fire up close to stack frost.',
  ],
  hero6_passive: ['双结', 'Twin Frost'],
  hero6_super: ['极光滑道', 'Aurora Slide'],
  hero6_superText: [
    '滑行留下减速冰道，终点引爆霜花。',
    'Skate across the arena. Leave a slowing trail and burst at the end.',
  ],
  hero7_name: ['拍瓦', 'Tempo'],
  hero7_title: ['雷雨乐手', 'Storm Drummer'],
  hero7_role: ['近战 · 律动', 'Melee · Rhythm'],
  hero7_tap: ['切分拍', 'Offbeat'],
  hero7_tapText: [
    '前方短音波，跳向另一人并储存音符。',
    'Fire a short sound wave. It jumps to a second foe and stores a note.',
  ],
  hero7_hold: ['低音爆', 'Bass Drop'],
  hero7_holdText: [
    '蓄满敲出环形和弦，独奏时消耗音符追加伤害。',
    'Charge for a ring of sound. Spend notes during your solo for extra damage.',
  ],
  hero7_passive: ['采样', 'Sampler'],
  hero7_super: ['双城返场', 'Encore'],
  hero7_superText: [
    '闪现后两端爆响，短暂延迟后连线再响一拍。',
    'Blink and blast both ends. A delayed beat strikes along the line.',
  ],
  hero8_name: ['铃砂', 'Chime'],
  hero8_title: ['寻声人', 'Sound Seeker'],
  hero8_role: ['远程 · 弹射', 'Ranged · Bounce'],
  hero8_tap: ['跳跳铃', 'Bell Shot'],
  hero8_tapText: [
    '碰墙反弹一次，反弹命中使对手显形并补充弹药。',
    'Bounce once off a wall. A bank shot reveals your foe and reloads.',
  ],
  hero8_hold: ['回音糖球', 'Echo Drop'],
  hero8_holdText: ['蓄满反弹两次，每次反弹再加伤。', 'Charge fully to bounce twice. Each bounce adds damage.'],
  hero8_passive: ['余响', 'Resonance'],
  hero8_super: ['双响门铃', 'Trip Chime'],
  hero8_superText: [
    '横向布置两响铃线，踩中减速，间隔一秒可再响。',
    'Lay a bell line that slows foes. It can ring twice, one second apart.',
  ],
}
