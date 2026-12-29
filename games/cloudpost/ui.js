import { SKINS, PRICES, NAMES, rankOf } from './core.js'

import { TRACK_NAMES, THEMES } from './track.js'

export const button = (action, label, style = 'primary') =>
  `<button class="${style}" data-action="${action}">${label}</button>`

const medal = (r) => (1 === r ? '金邮戳' : r <= 3 ? '银邮戳' : '铜邮戳')

export class PostUI {
  constructor(state, show) {
    this.state = state
    this.show = show
    this.chapter = 0
  }
  title() {
    const { save } = this.state()
    this.show(
      'title',
      `<small>带一封信，去云的那一头</small><img class="hero" src="img/ground${save.skin}.webp" alt="松鼠邮差"><h2 id="sheet-title" class="brand">云轨快递</h2><p>沿云端滑行，展开纸翼，<br>把长长的弯路飞成一条近路。</p>${button('start', '准备送信')}${button('routes', '打开路线册', 'secondary')}<div class="subrow">${button('skins', '雪橇收藏', 'flat')}${button('help', '怎么玩', 'flat')}</div>`,
    )
  }
  pause() {
    const { save, embedded } = this.state()
    this.show(
      'pause',
      `<small>邮包放好，歇一会再出发</small><h2 id="sheet-title">暂歇云站</h2><div class="settings"><label>音乐<input aria-label="音乐音量" type="range" min="0" max="1" step=".05" data-setting="music" value="${save.settings.music}"></label><label>音效<input aria-label="音效音量" type="range" min="0" max="1" step=".05" data-setting="sound" value="${save.settings.sound}"></label><label>拖动灵敏度<input aria-label="拖动灵敏度" type="range" min=".7" max="1.3" step=".05" data-setting="sensitivity" value="${save.settings.sensitivity}"></label><label>减少动态效果<input type="checkbox" data-setting="reduced" ${save.settings.reduced ? 'checked' : ''}></label></div>${button('resume', '继续送信')}<div class="subrow">${button('routes', '路线册', 'secondary')}${button('skins', '雪橇', 'secondary')}${button('stamps', '邮戳', 'secondary')}</div>${button('retry', '重新出发，不结算', 'flat')}${button('help', '玩法说明', 'flat')}${embedded ? button('giveback', '让 AI 接着送', 'flat') : button('title', '返回标题', 'flat')}`,
    )
  }
  help() {
    this.show(
      'help',
      `<small>同一根手指，在云上也能转向</small><h2 id="sheet-title">云轨邮差手册</h2><ol class="help"><li>左右拖动横移。按下不会跳到手指位置；松手会停下横移，沿轨道继续前进。电脑用 A/D 或左右键，P 暂停。</li><li>拖过厚边会离轨展开纸翼，空中继续左右拖动修正。没有跳跃键，也没有隐形护栏。</li><li>从滑面上方顺向落回轨道才算成功；空心邮戳环只提示真实预测落点，不会把你吸过去。</li><li>可以直接飞进终点邮局，名次按真实抵达时刻计算。空中名次暂按起跳位置，落轨后更新。</li><li>前三送达解锁下一站；首发有12站、6款雪橇与12枚路线邮戳。外观不改变速度、纸翼或判定。</li><li>赛场是本地训练赛，其他邮差都是 AI。AI 使用相同速度和落轨规则，可能飞空；重开不会领奖。</li></ol>${button('resume', '知道了')}`,
    )
  }
  skins() {
    const { save } = this.state()
    this.show(
      'skins',
      `<small>邮票 ${save.wallet} · 只改变外观</small><h2 id="sheet-title">雪橇收藏</h2><div class="grid">${SKINS.map((name, i) => `<button class="item ${save.skin === i ? 'selected' : ''}" data-skin="${i}"><img src="img/ground${i}.webp" alt="${name}"><b>${name}</b><small>${save.skin === i ? '正在使用' : save.owned.includes(i) ? '已拥有 · 点击使用' : PRICES[i] + ' 邮票'}</small></button>`).join('')}</div>${button('resume', '返回')}`,
    )
  }
  routes(chapter = this.chapter) {
    this.chapter = Math.max(0, Math.min(2, chapter))
    const { save } = this.state()
    this.show(
      'routes',
      `<small>${Object.keys(save.records).length}/12 条邮路已送达</small><h2 id="sheet-title">我的路线册</h2><div class="tabs">${THEMES.map((n, i) => `<button data-chapter="${i}" class="${this.chapter === i ? 'selected' : ''}">${n}</button>`).join('')}</div><div class="grid routegrid">${Array.from(
        {
          length: 4,
        },
        (_, i) => {
          const n = 4 * this.chapter + i + 1,
            r = save.records[n]
          return `<button class="item ${n === save.entry ? 'selected' : ''} ${n > save.unlocked ? 'locked' : ''}" data-course="${n}" ${n > save.unlocked ? 'disabled' : ''}><span class="number">${String(n).padStart(2, '0')}</span><img src="img/stamp${n - 1}.webp" alt="路线邮戳"><b>${TRACK_NAMES[n - 1]}</b><small>${r ? `${medal(r.rank)} · ${r.time.toFixed(2)}s` : n > save.unlocked ? '上一站前三名解锁' : '已解锁 · 点击开新局'}</small></button>`
        },
      ).join('')}</div><p>每站至少有一条常规路线；前三名就能往前走。</p>${button('resume', '返回')}`,
    )
  }
  stamps() {
    const { save } = this.state()
    this.show(
      'stamps',
      `<small>每站保留最好的邮戳，时间单独记录</small><h2 id="sheet-title">十二站邮戳</h2><div class="grid stamps">${TRACK_NAMES.map(
        (name, i) => {
          const r = save.records[i + 1]
          return `<div class="item ${r ? '' : 'locked'}"><img src="img/stamp${i}.webp" alt="${name}"><b>${name}</b><small>${r ? medal(r.rank) : '送达后收集'}</small><small>${r ? `捷径 ${r.shortcuts.length} 条` : '前三解锁下一站'}</small></div>`
        },
      ).join('')}</div>${button('resume', '返回')}`,
    )
  }
  result() {
    const { run, reward } = this.state(),
      p = run.racers[0],
      finished = 'finished' === p.status,
      human = 'human' === run.finishedBy,
      rank = finished ? rankOf(run) : null
    const tied =
        finished &&
        run.racers.some((r) => r.id && null !== r.finishedAt && Math.abs(r.finishedAt - p.finishedAt) < 1e-6),
      rows = run.racers.slice().sort((a, b) => (a.finishedAt ?? 1 / 0) - (b.finishedAt ?? 1 / 0) || a.id - b.id)
    const table = rows
      .map((r) => {
        const arrived = null !== r.finishedAt,
          tie =
            arrived &&
            run.racers.some(
              (o) => o !== r && null !== o.finishedAt && Math.abs(o.finishedAt - r.finishedAt) < 1e-6,
            )
        return `<tr class="${0 === r.id ? 'self' : ''}"><td>${arrived ? (tie ? '并列' : '') + rankOf(run, r.id) : '—'}</td><td>${NAMES[r.id]}${r.id ? ' · AI' : ''}</td><td>${arrived ? r.finishedAt.toFixed(2) + 's' : 'fallen' === r.status ? '坠落' : '未抵达'}</td></tr>`
      })
      .join('')
    const gap = rank > 3 && null != rows[2].finishedAt ? (p.finishedAt - rows[2].finishedAt).toFixed(2) : null
    this.show(
      'result',
      `<small>第 ${run.track.index} 站 · ${run.track.name}</small>\n   ${finished ? `<div class="finish-place">${tied ? '并列第' : '第'} ${rank} 名<small>${medal(rank)}</small></div><h2 id="sheet-title" class="sr-only">邮件送达结果</h2>` : `<h2 id="sheet-title">这封信，再送一次</h2><p>${'dnf' === run.result ? '本次未抵达，再找一条稳稳的路。' : '飞出后松手，向下层木轨轻拖，对准空心邮戳。'}</p>`}\n   <div class="metrics"><div><b>${finished ? p.finishedAt.toFixed(2) + 's' : '未抵达'}</b><small>真实到达时间</small></div><div><b>${p.shortcuts.length}</b><small>成功捷径</small></div></div>\n   ${gap ? `<small>距前三还差 ${gap}s</small>` : ''}\n   <div class="reward ${human ? '' : 'demo'}">${human ? `+${reward} 邮票` : 'AI 演示 · 未计入个人奖励'}</div>\n   ${button('next', human && finished && rank <= 3 ? (12 === run.track.index ? '十二站已送达 · 再挑战' : '下一站') : '再送一次')}\n   <div class="subrow">${button('routes', '路线册', 'secondary')}${button('stamps', '看邮戳', 'secondary')}</div>\n   <small>本局实际到达情况</small><table class="results" aria-label="本局实际抵达情况"><tbody>${table}</tbody></table>`,
    )
  }
}
