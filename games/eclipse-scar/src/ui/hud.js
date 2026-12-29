import { panel } from './panel.js'
import { raise, damageNumbers, gauge } from './strikes.js'
import { markedDoor } from '../game/wayfinding.js'
import { by, icon, tile, content } from './icons.js'
import { weapons, grade, gradeColor } from '../game/arsenal.js'
import { pad, rooms, passable, sealed, clamp, countSeals, distance, heading } from '../game/dungeon.js'
import { contains, finalBeat, waveTotal } from '../game/foes.js'
import { trialLabel } from '../game/covenants.js'
import { pageLang, translation, ui, useEnglish } from './locale.js'
import { objective, bossLesson, bossName, artName, label, itemName, speaker } from './text.js'
import { spokenLine } from '../sound/dialogue.js'
import { browserState } from '../game/local.js'
import { box, carve, locate } from './bearings.js'
import { src } from '../stream.js'

const num = (x) => x.toFixed(0)
const shortArms = ['Sword', 'Spear', 'Maul', 'Staff']
const touch = () => matchMedia('(pointer:coarse)').matches
const show = (el, cond) => {
  if (el.hidden === !!cond) el.hidden = !cond
}
const scale = (el, n) => {
  const t = 'scaleX(' + clamp(n, 0, 1).toFixed(4) + ')'
  if (el.style.transform !== t) el.style.transform = t
}
function markButton(id, title, key, symbol, tag) {
  const el = by(id)
  el.setAttribute('aria-label', title)
  el.title = title + (key ? '  [ ' + key + ' ]' : '')
  panel(
    el,
    symbol +
      (tag ? '<span class="time"></span>' : '') +
      (touch() || !key ? (tag ? '<small>' + title + '</small>' : '') : '<kbd>' + key + '</kbd>'),
  )
}
export class HUD {
  constructor(stage) {
    this.stage = stage
    this.root = by('interface')
    document.documentElement.style.setProperty('--atlas', 'url("' + src('assets/insignia.webp') + '")')
    document.documentElement.style.setProperty('--icons', 'url("' + src('assets/icons.webp') + '")')
    this.canvas = by('hud')
    this.ctx = this.canvas.getContext('2d')
    this.marks = [...document.querySelectorAll('#shadows i')]
    this.resize()
    this.line = 0
    this.texts = []
    this.last = ''
  }
  resize() {
    const s = this.stage,
      dpr = Math.min(2, devicePixelRatio)
    this.width = s.width
    this.height = s.height
    this.canvas.width = Math.round(s.width * dpr)
    this.canvas.height = Math.round(s.height * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.short = s.width > s.height && s.height < 590
    this.narrow = s.width <= s.height
    const field = by('field').getBoundingClientRect()
    this.pad = [field.top, Math.max(0, s.width - field.right), Math.max(0, s.height - field.bottom), field.left]
    const [top, right, bottom, left] = this.pad
    const width = (this.safeW = s.width - left - right),
      height = (this.safeH = s.height - top - bottom)
    this.narrow = width <= height
    this.short = !this.narrow && height < 590
    s.playArea = { width, height }
    this.edgeBounds = { left, top, right: s.width - right, bottom: s.height - bottom }
    this.boundsKey = null
    const shift = this.narrow ? Math.max(0, Math.min(40, (605 - height) * 0.26)) : 0
    if (top + right + bottom + left + shift > 0)
      s.camera.setViewOffset(
        s.width,
        s.height,
        (right - left) * 0.47,
        (bottom - top) * 0.5 + shift,
        s.width,
        s.height,
      )
    else if (s.camera.view?.enabled) s.camera.clearViewOffset()
  }
  caption(n) {
    this.line = n
    let el = by('caption')
    if (n) {
      const l = spokenLine(n, this.en)
      const name = document.createElement('strong')
      name.textContent = speaker(l.speaker, this.en)
      el.replaceChildren(name, '　' + l.text)
    } else el.replaceChildren()
    el.hidden = !n
  }
  load(s) {
    this.wound = this.bossWound = null
    this.s = s
    this.last = ''
    this.prevCD = {}
    this.texts = []
    this.message = null
    this.spoils = false
    this.caption(0)
    this.invalidate(s)
  }
  invalidate(s) {
    const en = (this.en = useEnglish(s.save.lang)),
      r = s.room
    this.message = this.vaultCue = null
    content(by('cue'), '')
    this.portrait = undefined
    document.documentElement.lang = pageLang(s.save.lang)
    document.title =
      translation('_meta.title', en ? 'Eclipse Scar' : '蚀痕') +
      ' · ' +
      ui('subtitle', en ? 'Vespers' : '黑日回廊')
    by('stage').setAttribute('aria-label', document.title)
    by('announcement').classList.toggle('chapel', !!r.boss)
    by('announcement').classList.toggle('wake', r.id === 1 && !s.from)
    content(by('chapter'), (en ? 'V E S P E R S' : '黑 日 回 廊') + '　/　' + pad(r.id))
    content(by('location'), label(r, en))
    content(by('lore'), en ? r.story : r.lore)
    content(by('roomTag'), pad(r.id) + '　' + label(r, en))
    const names = en ? ['Map', 'Relics', 'Pause'] : ['地图', '行囊', '暂停']
    for (const [i, k] of ['map', 'bag', 'pause'].entries())
      markButton(k + 'Key', ui(k, names[i]), ['M', 'I', 'Esc'][i], icon(k))
    const badge = document.createElement('i')
    badge.className = 'badge'
    badge.hidden = true
    by('bagKey').appendChild(badge)
    this.badge = badge
    markButton('dash', ui('dash', en ? 'Dash' : '闪现'), 'Shift', icon('dash'), true)
    markButton('release', ui('rewind', en ? 'Rewind' : '收影'), 'Space', icon('release'), true)
    content(
      by('viewHint'),
      en ? 'Move  WASD     Orbit  RMB     Arms  1–4' : '移动  WASD    旋转视角  右键    换武  1–4',
    )
    this.last = ''
    this.weapon(s)
    this.caption(this.line)
  }
  weapon(s) {
    const id = s.save.weapon,
      n = s.save.previous === id ? (id + 1) % 4 : s.save.previous,
      w = weapons[id],
      en = this.en
    if (this.last === id + '/' + n) return
    this.last = id + '/' + n
    content(by('weapon'), label(w, en))
    content(by('weaponType'), en ? shortArms[id] : '')
    by('weaponType').title = label(w, en)
    by('weaponType').setAttribute('aria-label', label(w, en))
    markButton('quick', ui('armoury', en ? 'Armoury' : '兵器与铭刻'), 'B', tile(id))
    markButton('skill', ui('skill', en ? 'Art' : '主技'), 'E', tile(id + 4), true)
    markButton('swap', ui('swap', en ? 'Swap' : '换武'), 'Q', tile((id + 1) % 4), true)
    const button = by('skill')
    button.title = artName(id, en)
    button.setAttribute('aria-label', ui('skill', ui('skill', en ? 'Art' : '主技')) + ' · ' + button.title)
    this.prevCD = {}
  }
  toast(zh, en, life = 1.46, style = '') {
    this.message = { text: this.en ? en : zh, expires: this.s.clock + life, style }
  }
  event(e, s) {
    const p = s.p,
      k = e.type
    switch (k) {
      case 'hit':
      case 'hurt':
      case 'heal':
        if (!s.save.quietHud) raise(this.texts, e, s.clock)
        break
      case 'swap': {
        this.weapon(s)
        if (s.final) break
        const ready = !s.won && s.cd[e.tag] <= 0,
          mobile = touch()
        const hint = ready ? (mobile ? ' · 点主技' : ' · 按 E') : ''
        const title = ready
          ? shortArms[e.tag] + (mobile ? ' · Tap Art' : ' · Press E')
          : 'Armed · ' + shortArms[e.tag]
        this.toast('已换' + weapons[e.tag].cn + hint, title, 1.14, '#cce7fd')
        this.message.arm = true
        if (ready) by('skill').querySelector('.tile')?.classList.add('armed')
        break
      }
      case 'cast':
        this.toast(artName(e.tag, false), artName(e.tag, true), 0.86)
        this.message.arm = true
        break
      case 'evade':
        this.toast('擦身闪过', 'Narrow escape', 0.91, '#bcedff')
        break
      case 'weights':
        this.toast('落秤 · 震倒 ' + e.total + ' 名敌人', 'Stunned · ' + e.total, 1.08)
        break
      case 'recovered':
        this.toast('留痕 · ' + trialLabel(e.id, false), trialLabel(e.id, true), 1.25)
        break
      case 'lit':
        this.toast('魂火已燃', 'Beacon lit')
        break
      case 'vault':
        this.vaultCue = {
          name: (this.en
            ? ['Moonrise', 'Skypiercer', 'Starfall', 'Air Sigil']
            : ['月升斩', '穿月刺', '坠星击', '浮空印'])[e.tag],
          until: s.clock + 1.04,
        }
        this.message = null
        break
      case 'release':
        if (e.n === 3) this.toast('三影回爆', 'Shadow Rewind', 0.77, '#fff0bc')
        break
      case 'counter':
        this.toast('剑返 · 破势', 'Counter · Exposed', 1.21)
        break
      case 'shatter':
        this.toast('护幕破碎', 'Veil broken', 1)
        break
      case 'unguarded':
        this.toast('庇护已断', 'Bond shattered')
        break
      case 'early':
        this.toast('获得护盾 · 白闪时可剑返', 'Shield gained · Counter on white')
        break
      case 'arrival':
        this.toast(
          '末波 · ' + bossName(s.room.id, false),
          'Final wave · ' + bossName(s.room.id, true),
          1.46,
          '#ffdc97',
        )
        break
      case 'phase':
        this.toast(['', '', '二式 · 变招', '三式 · 终祷'][e.phase], ['', '', 'Phase II', 'Phase III'][e.phase])
        break
      case 'finish':
        this.vaultCue = null
        this.toast('走近光柱，收集银痕', 'Walk into the silver beams', 2.12)
        break
      case 'mark':
        if (s.final && e.n === 3) this.message = null
        break
      case 'victory':
        this.spoils = true
        if (s.room.id !== 16)
          this.toast(s.room.boss ? '时印归位' : '门已开启', s.room.boss ? 'Seal reclaimed' : 'Gates open', 1.94)
        break
    }
  }
  skill(id, ratio, n) {
    const text = n > 0.11 ? (n > 1 ? n.toFixed(0) : n.toFixed(1)) : ''
    const el = by(id)
    // On equipment/language changes the inner icon is rebuilt, but the
    // previous radial cooldown belongs to the button itself. Write zero once.
    if (ratio > 0 || this.prevCD[id] !== 0) {
      el.style.setProperty('--cool', clamp(ratio, 0, 1).toFixed(3))
      content(el.querySelector('.time'), text)
    }
    this.prevCD[id] = n
  }
  frame(s, visible = true, holding = true) {
    this.root.hidden = !visible
    this.canvas.hidden = !visible || s.closing
    if (!visible) return
    const p = s.p,
      en = this.en,
      r = s.room,
      id = r.id,
      marks = s.marks.length,
      b = s.boss
    const nameChanged = this.en !== useEnglish(s.save.lang)
    if (nameChanged) this.invalidate(s)
    this.root.classList.toggle('daybreak', s.closing)
    this.root.classList.toggle('quiet', !!s.save.quietHud)
    if (s.save.quietHud) this.texts.length = 0
    if (s.closing) {
      by('caption').hidden = !this.line
      by('hurt').style.opacity = 0
      this.texts.length = 0
      return
    }
    // Fade within the announcement window. A CSS transition past its end
    // would cross-print the next objective or health bar on every entry.
    const deadline = s.revisit ? 1.31 : !s.started && !s.won ? 3.26 : 0
    const intro = s.clock < deadline
    const portrait = this.stage.portrait === true
    const announcement = by('announcement')
    this.root.classList.toggle('salute', portrait)
    if (portrait !== this.portrait || nameChanged) {
      this.portrait = portrait
      content(by('location'), portrait ? bossName(id, en) : label(r, en))
      content(
        by('chapter'),
        portrait
          ? pad(r.id) + '　/　' + label(r, en)
          : (en ? 'V E S P E R S' : '黑 日 回 廊') + '　/　' + pad(r.id),
      )
    }
    announcement.style.opacity = intro
      ? String(s.save.motion ? clamp((deadline - s.clock) / 0.33, 0, 1) : 1)
      : '0'
    if (announcement.hidden === intro) announcement.hidden = !intro
    this.weapon(s)
    content(by('health'), num(p.hp) + ' / ' + p.max)
    this.wound = gauge(this.wound, p.hp / p.max, s.clock, s.save.motion)
    scale(by('wound'), this.wound.remain)
    scale(by('hp'), p.hp / p.max)
    scale(by('shield'), s.veil / p.max)
    const full = marks === 3 && !s.won
    const brace = s.brace,
      counter = !!brace && brace.len - brace.age <= finalBeat(brace)
    const waiting = !!brace && !counter
    const boss = !!b && !s.won && !s.failed
    const seal = countSeals(s.save.cleared)
    for (let i = 0; i < 3; i++) this.marks[i].classList.toggle('lit', marks > i && !s.won)
    by('shadows').classList.toggle('full', full || counter)
    const plunge = this.vaultCue && this.vaultCue.until > s.clock && !counter && !full && !s.won
    by('shadows').classList.toggle('aerial', !!plunge)
    by('release').classList.toggle('hot', full || counter)
    by('release').classList.toggle('answer', counter)
    by('shadows').classList.toggle('answer', counter)
    const small = by('release').querySelector('small')
    const ready = s.final && full
    const releaseName = s.final
      ? full
        ? ui('finish', en ? 'Finish' : '终结')
        : ui('gather', en ? 'Gather' : '收集')
      : counter
        ? ui('counter', en ? 'Counter' : '剑返')
        : waiting
          ? ui('wait', en ? 'Wait' : '待闪')
          : full && s.canVault
            ? ui('vault', en ? 'Vault' : '腾空')
            : marks === 3
              ? ui('burst', en ? 'Burst' : '引爆')
              : marks > 0
                ? ui('guard', en ? 'Guard' : '成盾')
                : ui('trace', en ? 'Trace' : '收影')
    content(
      by('shadowText'),
      s.final
        ? full
          ? ui('ready', en ? 'Ready' : '已集齐')
          : (en ? 'Shard ' : '银痕 ') + marks + '/3'
        : plunge
          ? this.vaultCue.name
          : counter
            ? ui('counter', en ? 'Counter' : '剑返')
            : waiting
              ? ui('wait', en ? 'Wait' : '待闪')
              : full && !holding
                ? releaseName
                : full && s.canVault
                  ? ui('vaultNow', en ? 'Vault' : '松手腾空')
                  : full
                    ? ui('release', en ? 'Release' : '松手')
                    : s.won
                      ? ui('clear', en ? 'Clear' : '已净化')
                      : (en ? 'Trace ' : '影 ') + marks + '/3',
    )
    const hand = by('release')
    if (hand.getAttribute('aria-label') !== releaseName) {
      hand.setAttribute('aria-label', releaseName)
      hand.title = releaseName + (touch() ? '' : '  [ Space ]')
    }
    if (hand.disabled !== (s.final && !ready)) hand.disabled = s.final && !ready
    if (by('skill').disabled !== s.final) by('skill').disabled = s.final
    if (small) content(small, releaseName)
    show(by('bossbar'), boss && !intro)
    if (boss) {
      content(by('bossLine'), label(b, en) + '　' + ['', 'I', 'II', 'III'][b.phase])
      const tip = s.final
        ? full
          ? ui('end', en ? 'Release to end the eclipse' : '银痕已齐 · 松手终结')
          : (en ? 'Gather silver shards · ' : '收集银痕　') + marks + ' / 3'
        : waiting
          ? ui('hold', en ? 'Two shadows · Wait for white' : '双影已留 · 等待白闪')
          : counter
            ? ui('counterNow', en ? 'Release now · Counter' : '白闪松手 · 剑返')
            : b.stagger > 0 && b.expose <= 0
              ? ui('interrupted', en ? 'Interrupted · Strike now' : '打断 · 追击')
              : b.expose > 0
                ? ui('exposed', en ? 'Exposed  +38%' : '破势　伤害 +38%')
                : b.veil
                  ? ui('veil', en ? 'Veil · Dodge or counter' : '护幕 · 躲开或末拍剑返')
                  : bossLesson(s, en)
      this.bossWound = gauge(this.bossWound, b.hp / b.max, s.clock, s.save.motion)
      scale(by('bossWound'), this.bossWound.remain)
      const state = s.final ? 'last' : b.expose > 0 ? 'open' : b.veil || s.resistance > 0 ? 'held' : 'ready'
      const bar = by('bossbar')
      if (bar.dataset.guard !== state) bar.dataset.guard = state
      if (bar.dataset.stage !== String(b.phase)) bar.dataset.stage = b.phase
      content(by('bossState'), tip)
      scale(by('bossHp'), b.hp / b.max)
    }
    const living = s.en.filter((e) => e.hp > 0)
    let direct = this.nearGate(s)
    let target = s.won ? ui('gate', en ? 'Walk through a gate' : '走入墙边的传送门') : objective(id, en)
    if (!boss) {
      const wave = s.won ? '' : ' · ' + s.wave + '/' + waveTotal(id)
      content(by('roomTag'), pad(id) + '　' + label(r, en) + wave)
    }
    if (!s.won && ((id === 1 && s.wave > 1) || (r.boss && !boss)))
      target = (en ? 'Enemies left · ' : '清除守卫 · 剩余 ') + living.length
    if (id === 2 && !s.won) {
      const n = living.filter((x) => x.object).length
      target = n
        ? (en ? 'Destroy censers · ' : '引魂龛 · 剩余 ') + n
        : en
          ? 'Clear the guard'
          : '援军已断 · 消灭余敌'
    }
    if (id === 6 && s.won) target = en ? 'Four gates · Bind loot at the echo' : '四门皆通 · 找旧影定向寻宝'
    if (id === 10 && s.balance?.lock > 0 && !s.won)
      target = en ? 'Next · The other plate' : '换边 · 另一秤盘即将亮起'
    if (id === 14 && !s.won) {
      const n = living.filter((x) => x.object).length
      target = n
        ? (en ? 'Break pacts to stop fire or save them for +' : '毁约停火，留约额外得灰烬 +') + n * 4
        : en
          ? 'Pacts broken · Clear the guard'
          : '契约已毁 · 消灭余敌'
    }
    if (id === 9 && !s.won)
      target =
        s.lamp?.value >= 6
          ? en
            ? 'Clear the shoal'
            : '消灭余敌'
          : target + '　' + num(((s.lamp?.value || 0) / 6) * 100) + '%'
    if (s.incoming)
      target =
        s.wave + 1 === waveTotal(id)
          ? (en ? 'Final wave · ' : '末波 · ') + bossName(id, en)
          : (en ? 'Next wave · ' : '下一波 · ') + (s.wave + 1) + ' / ' + waveTotal(id)
    if (s.won && id === 1 && s.save.seen.length === 1 && !direct)
      target = ui('firstGate', en ? 'Walk through a gate · Drag right to turn' : '走近亮门 · 右侧拖动转镜')
    const guided = markedDoor(s)
    if (guided && !direct)
      target = (en ? 'Follow the wisps · ' : '循光过门 · ') + pad(guided.to) + ' ' + label(rooms[guided.to], en)
    if (s.won && direct && passable(s, direct))
      target = ui('cross', en ? 'Cross the threshold' : '跨过门槛进入下一室')
    if (s.won && direct && !passable(s, direct))
      target = (en ? 'Final gate · Seals ' : '终门封印　') + seal + ' / 4'
    content(by('objective'), target)
    show(by('guide'), !intro && !boss)
    const t = s.clock
    const gate = by('entrance'),
      can = (!!direct && passable(s, direct) && s.gateLock <= 0 && !s.final) || s.atForge
    show(gate, can)
    if (can) {
      const key = touch() ? '' : '  F'
      const txt = s.atForge
        ? en
          ? 'Echo · Bind loot'
          : '旧影 · 定向寻宝'
        : s.won
          ? (en ? 'Enter ' : '前往 ') + pad(direct.to) + ' ' + label(rooms[direct.to], en)
          : s.retreatAt != null
            ? ui('withdraw', en ? 'Again to reset fight' : '再按撤退 · 重置本房') + key
            : (en ? 'Retreat to ' : '撤到 ') + pad(direct.to) + key
      if (gate.textContent !== txt) {
        panel(gate, icon(s.atForge ? 'bag' : 'gate') + '<span>' + txt + '</span>')
        this.boundsKey = ''
      }
    }
    const achieved = s.won && !s.revisit
    const reward = by('loot')
    if (achieved && this.spoils && reward.dataset.room !== s.save.run + '_' + id + '_' + en) {
      reward.dataset.room = s.save.run + '_' + id + '_' + en
      panel(
        reward,
        tile(12) +
          '<span>' +
          (en ? 'In bag' : '已入行囊') +
          ' × ' +
          s.prizes.length +
          '　' +
          ui('inspect', en ? 'Inspect' : '查看') +
          '</span>',
      )
    }
    this.badge.hidden = !this.spoils
    by('bagKey').classList.toggle(
      'stowed',
      !!(s.save.motion && this.spoils && achieved && t - s.clearAt > 0.57 && t - s.clearAt < 2.18),
    )
    show(reward, achieved && this.spoils && !can && t - s.clearAt > 0.6)
    const hint = by('tutorial')
    const noob = id === 1 && !s.save.cleared.length && !s.won && !boss && !s.incoming
    hint.classList.toggle('departure', noob && !s.started)
    const indicate = noob && !s.started && s.save.motion && s.en.length > 0
    by('stick').classList.toggle('beckon', !!indicate)
    // Match the three HUD diamonds to the release control. Keep the actual
    // thumb under the finger, and lift only a transparent imprint above it.
    const nudge = (noob || s.final) && full && !s.failed
    this.root.classList.toggle('lift', !!nudge)
    this.root.classList.toggle('retryLift', !!(noob && s.earlyLift && nudge && !s.explosions))
    this.root.classList.toggle('demonstrate', !!(nudge && s.save.motion))
    if (indicate) {
      const tip = s.en[1] || s.en[0],
        a = this.stage.project(p.x, 0.1, p.z),
        b = this.stage.project(tip.x, 0.1, tip.z)
      by('stick').style.setProperty('--toward', Math.atan2(b.x - a.x, a.y - b.y).toFixed(3) + 'rad')
    }
    let text = ''
    if (noob) {
      if (!s.started)
        text = touch()
          ? ui('drag', en ? 'Drag toward the dead' : '拖动屏幕，穿过亡者')
          : en
            ? 'Move with WASD or drag toward the dead'
            : '拖动或 WASD 移动，擦身收影'
      else if (full && !holding)
        text = touch()
          ? ui('tapBurst', en ? 'Tap Burst to detonate' : '点引爆，释放三影')
          : ui('spaceBurst', en ? 'Press Space to burst' : '按空格，引爆三影')
      else if (full) text = en ? 'Release movement for a triple burst' : '松开移动，引爆三影'
      else if (s.wave === 1 && s.explosions === 0)
        text = (en ? 'Pass close to collect  ' : '贴近收影　') + marks + ' / 3'
      else if (!s.stat.skills)
        text = touch()
          ? ui('cast', en ? 'Tap Art to cleave' : '点主技，斩开敌群')
          : en
            ? 'Press E for your weapon art'
            : '按 E 施放武器技'
    }
    if (s.final)
      text = full
        ? ui('endNow', en ? 'Release or tap Finish' : '松开移动或点终结')
        : marks === 2
          ? ui('lastShard', en ? 'One silver shard left' : '还差最后一枚')
          : ''
    if (counter)
      text = s.counters > 0 || s.save.quietHud ? '' : ui('parry', en ? 'Release to counter' : '立即松手 · 剑返')
    if (
      s.failed ||
      can ||
      (this.line && (this.short || this.safeH < 625 || this.safeW < 810) && !counter) ||
      this.spoils
    )
      text = ''
    content(hint, text)
    const timeLeft = s.final
      ? ''
      : s.save.contract === 4 && !s.won
        ? (en ? 'Time ' : '余时 ') + Math.ceil(s.remaining) + ' s'
        : ''
    content(by('status'), timeLeft || '')
    if (
      this.message &&
      !(this.message.arm && brace) &&
      this.message.expires > t &&
      (!s.save.quietHud || s.final || s.won || !s.boss) &&
      !(this.narrow && this.spoils && !reward.hidden && this.safeH < 712)
    ) {
      content(by('cue'), this.message.text)
      by('cue').style.opacity = 1
      by('cue').style.color = this.message.style
    } else by('cue').style.opacity = 0
    by('caption').hidden = !this.line || can || !!this.spoils || !!counter
    by('hurt').style.opacity = clamp(
      s.red * (p.hp < p.max * 0.28 ? 1.52 : 1.17) * (0.54 + 0.46 * s.save.motion),
      0,
      0.81,
    )
    this.skill('skill', s.cd[s.save.weapon] / (weapons[s.save.weapon].cd * s.attr.cdr), s.cd[s.save.weapon])
    this.skill('dash', p.dashCd / (s.save.contract === 3 ? 0.51 : 1.32 * s.attr.cdr), p.dashCd)
    by('skill').classList.toggle(
      'buffer',
      s.queue.some((q) => q.key === 'skill'),
    )
    by('skill').classList.toggle('hot', s.started && !s.final && !s.won && s.cd[s.save.weapon] <= 0)
    content(by('drag'), touch() ? ui('move', en ? 'Move' : '移动') : 'W A S D')
    if (portrait) this.ctx.clearRect(0, 0, this.width, this.height)
    else this.overlay(s, can)
  }
  nearGate(s) {
    const q = s.nearest
    return q && distance(s.p, q) <= 2.32 ? q : null
  }
  safeAreas(s) {
    const tag = [
      s.room.id,
      s.won,
      s.final,
      s.started,
      this.spoils,
      !!this.line,
      this.en,
      by('entrance').hidden,
      by('loot').hidden,
      by('guide').hidden,
      by('bossbar').hidden,
      by('status').textContent,
      by('tutorial').textContent,
      this.root.className,
    ].join('/')
    if (this.boundsKey !== tag || !this.areas?.length) {
      this.boundsKey = tag
      this.areas = []
      for (const k of [
        'profile',
        'corners',
        'stick',
        'swap',
        'skill',
        'dash',
        'release',
        'loot',
        'entrance',
        'status',
        'tutorial',
        'caption',
        'guide',
        'bossbar',
      ]) {
        const e = by(k)
        if (e.hidden || (e.matches(':empty:not(button)') && k !== 'stick')) continue
        const b = e.getBoundingClientRect()
        if (b.width < 2 || b.height < 2) continue
        const pad = ['swap', 'skill', 'release', 'dash', 'stick'].includes(k) ? 13 : 4
        if (k === 'stick' && e.classList.contains('pushed')) {
          const x = e.offsetLeft + this.pad[3],
            y = e.offsetTop + this.pad[0]
          this.areas.push({ left: x - 1, right: x + b.width + 1, top: y - 1, bottom: y + b.height + pad })
        } else this.areas.push({ left: b.left - 2, right: b.right + 2, top: b.top - 2, bottom: b.bottom + pad })
      }
    }
    return this.areas.slice()
  }
  marker(p, ink, text, edge, theta, hot) {
    const c = this.ctx
    c.save()
    c.translate(p.x, p.y)
    c.shadowColor = '#060307'
    c.shadowBlur = 4
    if (edge) {
      c.save()
      c.rotate(theta)
      c.fillStyle = ink
      if (hot) {
        // Keep the arrow's bearing. Teeth, a bolt or a cleaver convey a different
        // response. The rim fills on the same clock as the floor warning.
        c.fillStyle = '#200f11ef'
        c.beginPath()
        c.arc(0, 0, 12, 0, Math.PI * 2)
        c.fill()
        c.strokeStyle = ink
        c.lineWidth = 2.2
        c.beginPath()
        c.arc(0, 0, 10.5, -Math.PI / 2, Math.PI * (2 * clamp(hot.age / hot.len, 0, 1) - 0.5))
        c.stroke()
        c.fillStyle = ink
        c.beginPath()
        c.moveTo(0, -16)
        c.lineTo(4, -10)
        c.lineTo(-4, -10)
        c.fill()
        c.lineWidth = 1.75
        c.beginPath()
        if (hot.name === 'pounce') {
          for (const x of [-1, 1]) {
            c.moveTo(x * 6, -4)
            c.lineTo(x * 3, 5)
            c.lineTo(x, -4)
            c.closePath()
          }
          c.fill()
        } else if (hot.shot || hot.name === 'pyre') {
          c.moveTo(0, 6)
          c.lineTo(0, -5)
          c.moveTo(-4, 1)
          c.lineTo(0, 6)
          c.lineTo(4, 1)
          c.stroke()
        } else {
          c.moveTo(-5, 4)
          c.lineTo(6, -6)
          c.lineTo(4, 0)
          c.lineTo(-3, 5)
          c.fill()
        }
      } else {
        c.beginPath()
        c.moveTo(0, -12)
        c.lineTo(5, -3)
        c.lineTo(0, -5)
        c.lineTo(-5, -3)
        c.closePath()
        c.fill()
      }
      c.restore()
    }
    if (!text) {
      c.restore()
      return
    }
    c.font = (this.short ? '600 11px' : '600 12px') + ' system-ui,"Microsoft Yahei"'
    c.textAlign = 'center'
    const width = c.measureText(text).width + 19
    const off = edge ? (theta > 1.89 || theta < -1.89 ? -17 : 17) : 0
    const x = clamp(p.x, width / 2 + 4 + this.pad[3], this.width - width / 2 - 4 - this.pad[1]) - p.x
    c.fillStyle = '#0e0c11db'
    c.strokeStyle = ink
    c.lineWidth = 0.8
    c.beginPath()
    c.moveTo(x - width / 2 - 5, off)
    for (const [a, b] of [
      [-0.5, -10],
      [0.5, -10],
      [0.5, 0],
      [0.5, 10],
      [-0.5, 10],
    ])
      c.lineTo(x + width * a + (b === 0 ? 5 : 0), off + b)
    c.closePath()
    c.fill()
    c.stroke()
    c.fillStyle = ink
    c.fillText(text, x, off + 4)
    c.restore()
  }
  overlay(s, near) {
    const c = this.ctx,
      w = this.width,
      h = this.height,
      en = this.en,
      p = s.p,
      proj = (a, y) => this.stage.project(a.x, y, a.z)
    c.clearRect(0, 0, w, h)
    if (s.failed) return
    const inside = (a, m = 0) => a.visible && a.x > m && a.x < w - m && a.y > m && a.y < h - m
    const point = proj(p, 1)
    let bars
    const free = () =>
      bars ??
      (bars = this.safeAreas(s).concat(
        box(point.x, point.y, this.safeW < 501 ? 21 : 31, this.safeH < 290 ? 29 : 41),
      ))
    const labelWidth = (text) => {
      c.font = (this.short ? '600 11px' : '600 12px') + ' system-ui,"Microsoft Yahei"'
      return Math.ceil(c.measureText(text).width / 2) + 16
    }
    const onField = (x, y, text) => {
      const b = this.edgeBounds,
        r = labelWidth(text)
      if (x - r < b.left || x + r > b.right || y < b.top + 13 || y > b.bottom - 13 || carve(free(), x, y, r, 13))
        return false
      bars.push(box(x, y, r, 13))
      return true
    }
    const edge = (a, ink, text = '', hot = false) => {
      // Projection flips when a landmark is behind the camera. Compute this
      // bearing in the floor plane so a rear exit always points back.
      const yaw = this.stage.orbit
      const x = a.x - p.x,
        z = a.z - p.z
      const dx = (x * Math.cos(yaw) - z * Math.sin(yaw)) * Math.max(w, h)
      const dz = (x * Math.sin(yaw) + z * Math.cos(yaw)) * Math.max(w, h)
      if (Math.abs(dx) + Math.abs(dz) < 0.01) return
      const theta = Math.atan2(dx, -dz)
      const fallback = a.to ? pad(a.to) : ''
      for (const caption of new Set(text ? [text, fallback, ''] : [''])) {
        const bw = caption ? labelWidth(caption) : hot ? 17 : 9,
          bh = caption ? 21 : hot ? 17 : 12
        const q = locate(this.edgeBounds, free(), point, theta, bw, bh)
        if (!q) continue
        bars.push(box(q.x, q.y, bw + 1, bh + 1))
        if (caption) q.y -= Math.abs(theta) > 1.89 ? -8 : 8
        this.marker(q, ink, caption, true, theta, hot)
        break
      }
    }
    // Reserve space for the nearest real threat before passive landmarks.
    const calls = new Set()
    if (s.started && !s.won)
      for (const h of s.haz
        .filter((h) => h.owner && contains(h, p))
        .sort((a, b) => a.len - a.age - b.len + b.age)) {
        const e = h.owner
        if (calls.has(e) || e.hp <= 0 || inside(proj(e, 0.4), 12) || inside(proj(e, e.height + 0.36), 10))
          continue
        calls.add(e)
        edge(e, h.len - h.age < finalBeat(h) ? '#ffe091' : '#ff7659', '', h)
      }
    for (const e of s.en) {
      if (e.hp <= 0 || e.appear < 0.64 || e.spawn > 0 || calls.has(e)) continue
      const a = proj(e, e.height + 0.36)
      if (!inside(a, 10)) {
        const foot = proj(e, 0.4)
        if (!inside(foot, 12) && s.started) edge(e, e.object ? '#8beaca' : e.boss ? '#ffbd68' : '#ff7357')
        continue
      }
      if (e.boss || !s.started || a.y < this.pad[0] + (this.short ? 59 : 83) || a.x < 34 || a.x > w - 34) continue
      const width = e.object || e.kind === 'elite' ? 53 : 37
      c.fillStyle = '#0e090bcf'
      c.fillRect(a.x - width * 0.5 - 2, a.y - 3, width + 4, 6)
      c.fillStyle = e.object ? '#51d7c7' : e.kind === 'elite' ? '#f8b160' : '#d14d38'
      c.fillRect(a.x - width * 0.5, a.y - 1.5, (width * e.hp) / e.max, 3)
      if (e.object || e.kind === 'elite') {
        c.font = '11px system-ui'
        c.textAlign = 'center'
        c.fillStyle = '#ffe8bd'
        c.shadowColor = '#080507'
        c.shadowBlur = 3
        c.fillText(label(e, en), a.x, a.y - 8)
        c.shadowBlur = 0
      }
    }
    if (s.keeper && !s.atForge) {
      const at = proj(s.keeper, 2.53)
      if (inside(at, 44) && at.y > this.pad[0] + 93 && onField(at.x, at.y, en ? 'Rowan’s Echo' : '罗温的旧影'))
        this.marker(at, '#a6f7e9', en ? 'Rowan’s Echo' : '罗温的旧影', false, 0)
    }
    if (s.balance && !s.won && !s.balance.lock && !inside(proj(s.balance, 0.8), 20))
      edge(s.balance, '#80ffdb', en ? 'Scale' : '秤盘')
    for (const m of s.remnants) {
      const gem = proj(m, 1.37)
      if (!inside(gem, 18) || carve(free(), gem.x, gem.y, 9, 13)) edge(m, '#b9f6ff', en ? 'Shard' : '银痕')
    }
    if (s.lamp && s.lamp.value < 6 && !inside(proj(s.lamp, 0.8), 20))
      edge(s.lamp, '#88ffde', en ? 'Beacon' : '魂灯')
    if (s.won || s.started)
      for (const g of s.room.doors) {
        const open = passable(s, g),
          d = distance(g, p)
        if (near || (!s.won && d > 4.3) || (this.stage.gateBlend > 0.3 && d > 9)) continue
        const color =
          markedDoor(s) === g
            ? '#8dfffd'
            : open
              ? s.save.cleared.includes(g.to)
                ? '#9ae5dc'
                : '#ffda8f'
              : '#ff957c'
        const loc = proj(g, 2.18)
        const locked = sealed(g, s.save.cleared)
        const title =
          !open && !locked
            ? en
              ? 'Sealed'
              : '封锁'
            : locked
              ? (en ? 'Seals ' : '缺印 ') + (4 - countSeals(s.save.cleared))
              : pad(g.to) + ' ' + label(rooms[g.to], en)
        if (inside(loc, 39) && onField(loc.x, loc.y, title)) this.marker(loc, color, title, false)
        else if (s.won) edge(g, color, d < 7 && this.safeW > 540 ? title : pad(g.to))
      }
    if (this.texts.length)
      damageNumbers(
        c,
        this.texts,
        s.clock,
        proj,
        this.edgeBounds,
        free(),
        this.short || this.safeW < 490,
        s.save.motion,
      )
  }
}
