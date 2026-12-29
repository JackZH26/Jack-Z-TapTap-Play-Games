import { calendar, COATS, FLEET, SHIFTS, metres, STEP, clamp } from './route.js'
import portraits from '../assets/portraits.webp'
import credits from '../assets/credits.json'
import { MILESTONES, storage } from './profile.js'

export const $ = (id) => document.getElementById(id)
const icon = (name) => '<svg aria-hidden="true" class="icon"><use href="#' + name + '"/></svg>'
const button = (id, text, symbol = '', secondary = false) =>
  '<button data-action="' +
  id +
  '" class="button' +
  (secondary ? ' alt' : '') +
  '">' +
  (symbol ? icon(symbol) : '') +
  text +
  '</button>'
const heading = (text) => '<h2 id="panelHeading">' + text + '</h2>'
const item = (label, n) => '<div>' + label + '<b>' + n + '</b></div>'
const note = (text) => '<p class="small">' + text + '</p>'
function catIcon(i) {
  return (
    '<span class="catIcon" aria-hidden="true" style="background-position:' +
    ((i % 4) * 100) / 3 +
    '% ' +
    Math.floor(i / 4) * 50 +
    '%"></span>'
  )
}
const source = (url, name) =>
  '<a href="' + url + '" target="_blank" rel="noreferrer noopener">' + name + '</a>'
function attribution() {
  return (
    '<details id="credits"><summary>制作与素材署名</summary>' +
    '<p>小猫与车辆根据以下 ' +
    source('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0') +
    ' 模型改制。已精简网格、重做材质，并加入毛发、动作、车灯和轮轴。</p>' +
    credits.map(([, title, author, url]) => '<p>' + source(url, title) + ' · ' + author + '</p>').join('') +
    '<p>路面与天空 · ' +
    source('https://polyhaven.com/license', 'Poly Haven CC0') +
    '</p>' +
    '<p>Three.js · fflate · Noto Sans SC</p></details>'
  )
}

export class Interface {
  constructor(p, board) {
    document.documentElement.style.setProperty('--faces', 'url("' + portraits + '")')
    this.p = p
    this.board = board
    this.page = ''
    this.sequence = 0
    this.updateSound()
    this.sheet = $('sheet')
    this.panel = $('panel')
    this.inside = $('sheetBody')
  }
  updateSound() {
    $('volume').innerHTML = icon(this.p.muted ? 'silent' : 'sound')
    $('volume').setAttribute('aria-label', this.p.muted ? '打开声音' : '静音')
    $('volume').setAttribute('aria-pressed', String(this.p.muted))
  }
  screen(name, cat) {
    $('game').dataset.screen = name
    $('home').hidden = name !== 'home'
    $('running').hidden = name !== 'run'
    $('boot').hidden = name !== 'boot'
    $('volume').hidden = name !== 'home' && name !== 'run'
    $('record').textContent = this.p.best
    $('catName').textContent = COATS[cat][0]
    if (name === 'home') {
      $('homeBest').textContent = this.p.best
    }
    if (name === 'run') {
      this.shown = -1
      this.chain = -1
      $('near').hidden = $('beat').hidden = $('firstFlick').hidden = true
    }
  }
  updateRun(g) {
    const d = metres(g)
    $('firstFlick').hidden = g.swipes !== 0 || g.t < 0.54 || g.t > 2.71
    if (d !== this.shown) {
      this.shown = d
      $('dist').textContent = d
      $('record').textContent = Math.max(d, this.p.best)
      if (d > 0 && d % 50 === 0) this.flash('beat', d + ' 米')
    }
    if (this.chain !== g.chain) {
      this.chain = g.chain
      $('combo').textContent = '连擦 ×' + this.chain
      $('combo').hidden = this.chain < 2
    }
    // Show actual approaching positions, not a prediction about player actions.
    const w = g.course.waves.find((w) => w.group.some((c) => c.clear >= g.t))
    const guide = $('laneGuide')
    const marks = guide.children
    const risk = (slot) => w?.group.some((c) => c.slot === slot && !c.passed && c.when - g.t < 1.56) ?? false
    for (let i = 0; i < 5; i++) marks[i].classList.toggle('danger', risk(i - 2))
    guide.classList.toggle('alert', risk(Math.round(g.x / STEP)))
    marks[5].style.left = 'calc(50% + ' + clamp(g.x / STEP, -2, 2) * 20.2 + '%)'
  }
  flash(id, message, side = 0) {
    const el = $(id)
    el.textContent = message
    if (side) {
      el.style.left = side < 0 ? '9%' : 'auto'
      el.style.right = side > 0 ? '9%' : 'auto'
    }
    el.hidden = false
    el.className = ''
    void el.offsetWidth
    el.className = 'flash'
  }
  toast(message) {
    clearTimeout(this.toastTimer)
    $('toast').textContent = message
    $('toast').hidden = false
    this.toastTimer = setTimeout(() => ($('toast').hidden = true), 2450)
  }
  clearToast() {
    clearTimeout(this.toastTimer)
    $('toast').hidden = true
  }
  open(page, content, canDismiss = true) {
    this.clearToast()
    this.page = page
    this.sequence++
    this.sheet.hidden = false
    this.panel.dataset.page = page
    this.inside.innerHTML = content
    this.inside.scrollTop = 0
    $('dismiss').hidden = !canDismiss
    $('home').inert = $('running').inert = $('volume').inert = true
  }
  hide() {
    this.clearToast()
    this.page = ''
    this.sequence++
    this.sheet.hidden = true
    this.inside.replaceChildren()
    $('home').inert = $('running').inert = $('volume').inert = false
  }
  paused(g, restored = false) {
    this.open(
      'pause',
      heading(restored ? '找回上次的旅程' : '暂停') +
        '<div class="numbers">' +
        metres(g) +
        '<small>米</small></div>' +
        '<p>' +
        COATS[g.cat][0] +
        ' · 最远 ' +
        Math.max(metres(g), this.p.best) +
        ' 米</p>' +
        (g.scene === 'rescue'
          ? note('继续观看小猫获救')
          : g.hit
            ? note('继续观看小猫升空')
            : note('左右轻滑挪一步，连续滑动可以穿过车道。<br>留意橙色转向灯和上方的来车提示。')) +
        button('resume', '继续') +
        '<div class="actions">' +
        button('mute', this.p.muted ? '打开声音' : '静音', this.p.muted ? 'silent' : 'sound', true) +
        (g.scene !== 'run' ? '' : button('abandon', '回到起点', 'homeIcon', true)) +
        '</div>',
      false,
    )
  }
  result(g, result) {
    const savedCat = g.scene === 'saved'
    const medals = result.newMedals
    const detail = medals.length
      ? '<div class="awards"><b>解锁 ' +
        medals.length +
        ' 项成就</b>' +
        medals.map(([title]) => '<span>' + title + '</span>').join('') +
        '</div>'
      : note(savedCat ? '50 米处的 1% 奇遇' : '再跑 ' + (50 - (result.distance % 50)) + ' 米就到下一个路标')
    const saved = storage.volatile ? '当前浏览器限制存储，成绩仅本次有效' : ''
    this.open(
      'result',
      '<div class="summary">' +
        catIcon(g.cat) +
        heading(savedCat ? '小猫得救了' : result.record ? '新的最远纪录' : '这一程结束了') +
        '<div class="numbers">' +
        result.distance +
        '<small>米</small></div>' +
        '<span class="winner" id="placing">' +
        this.rankText(result) +
        '</span>' +
        note(
          COATS[g.cat][0] + (savedCat ? ' · 在 50 米处被好心人抱上了车' : ' · 遇到了' + FLEET[g.hit.type][5]),
        ) +
        '</div><div class="againBox">' +
        '<div class="scoreDetail">' +
        item('最远米数', result.best) +
        item('躲过车辆', g.dodged) +
        item('最高连擦', g.topChain) +
        '</div>' +
        detail +
        (saved ? note(saved) : '') +
        button('retry', '再来一局', 'again') +
        '<div class="actions">' +
        button('home', '回到起点', 'homeIcon', true) +
        button('ranks', '米数榜', 'trophy', true) +
        '</div></div>',
      false,
    )
    const seq = this.sequence
  }
  rankText(result) {
    const saved = result.rank ? '本机第 ' + result.rank + ' 名' : '本机未进前 50'
    return saved
  }
  collection() {
    const p = this.p,
      { week, shift } = calendar()
    this.open(
      'collection',
      heading('猫咪图鉴') +
        '<p>已遇见 ' +
        p.records.filter(Boolean).length +
        ' / 12 · 每局随机换一只</p>' +
        '<div class="collection">' +
        COATS.map(
          ([name], i) =>
            '<div class="' +
            (p.records[i] ? '' : 'unseen') +
            '">' +
            catIcon(i) +
            '<b>' +
            name +
            '</b><small>' +
            (p.records[i] ? p.records[i] + ' 米' : '尚无记录') +
            '</small></div>',
        ).join('') +
        '</div><h3>本周夜路 · ' +
        SHIFTS[shift] +
        '</h3>' +
        note('跑过 150 米后开始变化 · 本周最远 ' + (p.week === week ? p.weeklyBest : 0) + ' 米') +
        note(
          [
            '车队三车并排，试着贴线穿行。',
            '跟着橙色转向灯提前判断车缝。',
            '大车车身更长，看清车尾再切回。',
            '两侧同时压线，短空隙要提前选位。',
          ][shift],
        ) +
        '<h3>成就 · 累计 ' +
        p.total +
        ' 米</h3>' +
        note('单局最多穿缝 ' + p.twins + ' 次 · 极限闪避 ' + p.precise + ' 次') +
        MILESTONES.map(
          ([name, desc, test]) =>
            '<div class="ach ' +
            (test(p) ? 'done' : '') +
            '">' +
            icon('paw') +
            '<b>' +
            name +
            '</b>' +
            desc +
            '</div>',
        ).join('') +
        attribution(),
    )
  }
  async ranks() {
    const scope = 'local'
    this.open('ranks', heading('本机排行榜') + '<div id="entries"><p>正在读取成绩</p></div>')
    const seq = this.sequence
    try {
      const { code, list, me } = await this.board.read(scope)
      if (this.sequence !== seq) return
      const local = scope === 'local'
      const rows = list
        .map((row, i) => {
          const mine = !local && code === row.code
          const date = local ? new Date(row.at) : null
          const stamp = local
            ? date.toLocaleString('zh-CN', {
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : row.code
          return (
            '<li class="' +
            (mine ? 'mine' : '') +
            '"><em>' +
            row.rank +
            '</em>' +
            catIcon(row.cat) +
            '<span>' +
            COATS[row.cat][0] +
            (mine ? ' · 我' : '') +
            '<small>' +
            stamp +
            '</small></span><b>' +
            row.metres +
            ' 米</b></li>'
          )
        })
        .join('')
      $('entries').innerHTML =
        note('本机成绩 · 按实际前进米数取前 50 局') +
        (rows ? '<ol class="rows">' + rows + '</ol>' : '<p>还没有成绩，跑一局就能上榜。</p>')
    } catch {
      if (this.sequence === seq)
        $('entries').innerHTML = '<p>无法读取本机成绩。</p>' + button('refresh', '重新读取', 'again', true)
    }
  }
}
