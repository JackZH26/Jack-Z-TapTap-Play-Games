import { bind } from './language.js'

import * as host from './session.js'

import {
  press,
  tick,
  newPulse,
  timing,
  pointKey,
  album,
  boards,
  games,
  labels,
  calendar,
  season,
  paradeAwards,
  collect,
} from './pulse.js'

const save = host.archive,
  stage = {
    arcade: !0,
    id: 20,
    blocks: [],
    ports: {},
  }

const weekRules = ['飞车弧线', '尖刺伪拍', '低重力', '尖刺飞车']

const stampKey = (p) => boards[p.mode] + (p.mode % 2 ? p.date : '')

const live = (p) => !['won', 'lost'].includes(p.status)

const tones = {
  F: 330,
  B: 494,
  C: 370,
  D: 554,
  T: 660,
  V: 784,
}

export function arcade({
  ui,
  put,
  label,
  button,
  row,
  show,
  close,
  classic,
  get,
  finish,
  start,
  state,
  changed,
}) {
  let p,
    medals,
    fraction = 0,
    cursor = 0
  ui.crowned = save.album.some((i) => i >= 8)
  const best = () => (save.records[p.mode]?.key === stampKey(p) ? save.records[p.mode].score : 0)
  function reset(mode = 0, { seed, replay, resume } = {}) {
    p = resume ? JSON.parse(JSON.stringify(resume)) : newPulse(mode, replay?.seed ?? seed, replay?.date)
    p.level = stage
    medals = null
    fraction = cursor = 0
    ui.replay = replay
    ui.aim = null
    changed(p, resume ? 'restore' : 'fresh')
    resume && 'choice' === p.status && choose()
  }
  function retry() {
    reset(p.mode, {
      seed: p.seed,
    })
  }
  function store() {
    const { started, entry } = get()
    if (p && started && !ui.demo && !ui.replay && live(p) && 'takeover' !== entry) {
      save.arc = JSON.parse(
        JSON.stringify({
          ...p,
          tape: [],
          trail: [],
          level: void 0,
        }),
      )
      host.persist()
    }
  }
  function hud() {
    const t = timing(p),
      ready = 'ready' === p.status
    let guide = ready
      ? p.misses
        ? '保留进度 · 点一下重发'
        : '点机台发射 · 或向下拉'
      : 'fall' === p.status
        ? 'save' === t
          ? '现在点！'
          : '等币落到琴键'
        : 'spike' === t
          ? '红刺别点！'
          : 'taxi' === t
            ? '搭快车 · 下一拍更快'
            : 'wait' === t
              ? p.flash
                ? '别连点！等变金'
                : '圈变金时点一下'
              : 'perfect' === t
                ? '正中！点下一台'
                : t
                  ? '现在点！'
                  : '接力！'
    'choice' === p.status && (guide = '稳收还是翻倍？')
    ;('bank' !== p.status && 'won' !== p.status) || (guide = '已收 ' + p.payout + ' 分')
    'finale' === p.status && (guide = '巨兽醒了！')
    'recoil' === p.status && (guide = '下一拍 · ' + labels[p.next])
    'lost' === p.status && (guide = '币掉下去了')
    ready && ui.aim && (guide = '瞄准 ' + labels[ui.aim])
    ui.replay && (guide = '纪录回放 · 点屏幕退出')
    put('sign', (p.bet ? '已收 ' : games[p.mode] + '  ') + p.score + ' 分')
    put('tickets', '余币 ' + p.left)
    put('tip', guide)
  }
  function begin() {
    const { started, entry } = get()
    if (!(started || ui.demo || ui.replay)) {
      start()
      medals = void 0
    }
  }
  function decide(key = '') {
    ui.demo || ui.replay || begin()
    const sound = press(p, key)
    if (sound) {
      if ('wait' === sound) {
        host.sound(155)
      } else if ('oops' === sound) {
        host.sound(92)
      } else if ('launch' === sound) {
        host.sound(262)
      } else {
        const hz = 'save' === sound ? 523 : tones[p.prev] || 440
        host.sound(hz)
        host.sound(1.5 * hz, 0.078)
        ;('perfect' !== sound && 'choice' !== sound) || host.sound(2 * hz, 0.16)
        !ui.demo && ui.replay
      }
      if (live(p)) {
        if ('wait' !== sound) {
          store()
          state()
        }
      } else {
        settle()
      }
    }
  }
  function settle() {
    if (ui.demo || ui.replay) {
      return
    }
    if (!get().started) {
      reset(p.mode)
      return
    }
    const won = 'won' === p.status,
      full = 'fresh' === get().entry
    if (won) {
      for (const [i, n] of [330, 494, 660, 988, 1320].entries()) {
        host.sound(n, 0.084 * i)
      }
    } else {
      host.sound(98)
    }
    if (full) {
      paradeAwards(p, medals)
      won && (save.wins[p.mode] = stampKey(p))
      collect(p, save)
      ui.crowned = save.album.some((i) => i >= 8)
      if (p.score > best()) {
        save.records[p.mode] = {
          key: stampKey(p),
          score: p.score,
        }
        p.overflow ||
          (save.tape = {
            mode: p.mode,
            seed: p.seed,
            date: p.date,
            tape: p.tape,
            score: p.score,
          })
      }
    }
    'takeover' !== get().entry && (save.arc = null)
    host.persist()
    finish()
  }
  function advance() {
    if (ui.demo) {
      if (p.tick >= 423 || 'choice' === p.status || !live(p)) {
        reset()
        return
      }
      ;(('ready' === p.status && 40 === p.tick) || ('flying' === p.status && p.age === p.duration)) && decide()
    } else if (ui.replay) {
      const tape = ui.replay.tape
      ;('ready' === p.status || 'choice' === p.status) &&
        cursor < tape.length &&
        p.age >= 25 &&
        (p.tick = Math.max(p.tick, tape[cursor][0]))
      while (cursor < tape.length && tape[cursor][0] === p.tick) {
        decide(tape[cursor++][1])
      }
    }
    const was = p.status,
      event = tick(p)
    'flying' === p.status && p.age === p.duration - p.window && host.sound(784)
    'flying' === p.status && p.age === p.duration && host.sound(1047)
    'oops' === event && host.sound(128)
    if ('lost' === event && live(p)) {
      host.sound(103)
      store()
    }
    if ('street' === event) {
      store()
      state()
    }
    if (was !== p.status) {
      if ('choice' === p.status && !ui.demo && !ui.replay) {
        store()
        choose()
      }
      live(p) || settle()
    }
    if (!live(p) && p.age === ('won' === p.status ? 93 : 38)) {
      if (ui.replay) {
        reset(p.mode)
        library()
      } else {
        ui.demo || result()
      }
    }
  }
  function choose() {
    show('choice', '把这条街喂给它？')
    label('再接两拍翻倍，失手就丢本街分并结束。')
    function pick(key) {
      close()
      decide(key)
    }
    row(
      button('收下 ' + p.pot, () => pick('bank'), 'main'),
      button('翻倍 ≥ ' + 2 * p.pot, () => pick('bet'), 'push'),
    )
  }
  function result() {
    const won = 'won' === p.status,
      entry = get().entry
    show('result', won ? (3 === p.mode ? '巨兽打饱嗝了！' : '全街为你跳动！') : '硬币掉线了')
    label(p.score + ' 分', 'div', 'points')
    won ||
      label(
        (p.lostWhy || '没接到') +
          '，' +
          (p.bet ? '翻倍挑战结束。' : '备用币用完了。') +
          '本街掉了 ' +
          p.lost +
          ' 分。',
      )
    label(
      '第 ' + p.stage + ' 街 · 正中 ' + p.perfect + ' 次 · 救回 ' + p.saves + ' 次 · 翻倍 ' + p.doubles + ' 次',
    )
    p.marks.length && label('见证了 ' + p.marks.map((i) => album[i][0]).join('、'))
    const next = album.find((_, i) => !save.album.includes(i))
    next && label('下次试试「' + next[0] + '」 · ' + next[1])
    label(
      'fresh' === entry
        ? '本地最佳 ' + best() + '  ·  已收集 ' + save.album.length + '/' + album.length
        : 'restore' === entry
          ? '续玩练习 · 不计榜和收藏'
          : '演示接手 · 计榜，不计收藏',
    )
    won || label('错过金圈还有机会！落到琴键上再点。')
    row(
      button('再来一次', retry, 'main'),
      button(p.mode % 2 ? '换玩法' : '换条街', () => (p.mode % 2 ? hub() : reset(p.mode))),
    )
    row(button('贴纸与回放', library), button('选模式', hub))
  }
  function library() {
    show('album', '惊喜贴纸  ' + save.album.length + '/' + album.length)
    const grid = document.createElement('div')
    grid.className = 'stamps'
    album.forEach(([title, hint], i) => {
      const el = document.createElement('div'),
        found = save.album.includes(i)
      el.className = found ? 'found' : ''
      bind(el, (i >= 8 ? '♛ ' : found ? '★ ' : '☆ ') + title)
      const sub = document.createElement('small')
      bind(
        sub,
        hint + (12 === i ? ' ' + save.days.length + '/7' : 13 === i ? ' ' + save.giants.length + '/4' : ''),
      )
      el.append(sub)
      grid.append(el)
    })
    document.getElementById('panel').append(grid)
    label('完整开局并结算收录 · 任一皇冠贴纸可为笑脸币加冕')
    save.tape &&
      row(
        button(
          '播放最近破纪录的一局 · ' + save.tape.score + ' 分',
          () =>
            reset(save.tape.mode, {
              replay: save.tape,
            }),
          'done',
        ),
      )
    row(button('返回', hub, 'main'))
  }
  function hub() {
    show('hub', '心动时刻')
    row(
      button(live(p) ? '继续' : '看结算', () => (live(p) ? close() : result()), 'main'),
      button(save.mute ? '开声音' : '静音', () => {
        save.mute = !save.mute
        host.persist()
        host.volume()
        hub()
      }),
      button('玩法', help),
    )
    !save.arc ||
      get().started ||
      ui.replay ||
      row(
        button(
          '续玩第 ' + save.arc.stage + ' 街 · 练习',
          () =>
            reset(0, {
              resume: save.arc,
            }),
          'done',
        ),
      )
    label('新开一局  /  选择街区', 'h4')
    row(
      button('心跳巡游 · 五街', () => reset(0), 'push'),
      button('每日同街', () => reset(1)),
    )
    row(
      button('无尽夜场', () => reset(2)),
      button('巨物周赛', () => reset(3)),
    )
    label('每日同布局 · 本周巨物招式「' + weekRules[season(calendar(3))] + '」')
    row(
      button('贴纸 ' + save.album.length + '/' + album.length + ' · 回放', library, 'done'),
      button('经典街 · 选关', classic),
    )
  }
  function help() {
    get().started || (p.hinted = !0)
    show('help', '跟着心跳接力')
    label('点一台发射。白圈变金就点任意处，合到最紧时得正中。红刺先别碰。掉下去？等琴键变黄再点！')
    label('金圈时点另一台，指定下一跳。试试拳馆接篮筐！点空处时早拍优先去新台，尾拍回旧台，正中会找搭档。')
    label('每街集满心就能收分。选翻倍再打两拍，掉币立刻结束，只保留已收分。完整新局结算才收录贴纸。')
    label('抢拍两次会掉币。蓝色快车出现时可点搭车，多拿 120 分，但下一拍更急。')
    label('电脑用左右键选台，空格出手，P 暂停，R 重开。')
    row(
      button('开打', () => (live(p) ? close() : result()), 'main'),
      button('贴纸配方', library),
    )
  }
  return {
    reset,
    retry,
    hud,
    store,
    update: function update(dt) {
      fraction += 60 * dt * (ui.replay ? 1.5 : 1)
      while (fraction >= 1 && !get().overlay) {
        fraction--
        advance()
      }
    },
    input: function input(x, y, key) {
      if (ui.replay) {
        reset(p.mode)
      } else {
        decide(key || pointKey(p, x, y) || '')
        hud()
      }
    },
    hub,
    help,
    best,
  }
}

