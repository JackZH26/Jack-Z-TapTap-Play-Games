'use strict'

const regions = []

function region(x, y, w, h, act) {
  regions.push({
    x,
    y,
    w,
    h,
    act,
  })
}

function tapWide(x, y) {
  for (let i = regions.length - 1; i >= 0; i--) {
    const b = regions[i]
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      b.act()
      paint()
      return
    }
  }
}

function tile(str, x, y, w, h, act, lit = !1, size = 28) {
  box(x, y, w, h, min(29, h / 2), lit ? amber : coal, lit ? null : bronze)
  label(str, x + w / 2, y + h / 2, size, lit ? ink : paper, 650, 'center', sans, w - 24)
  region(x, y, w, h, act)
}

function panel() {
  c.fillStyle = '#02080df2'
  coverCab()
}

function wideLog() {
  panel()
  const w = min(W - 64, 1460),
    x = (W - w) / 2
  if (page >= 0) {
    const mid = W / 2,
      top = H / 2 - 320
    tile('夜班簿', x, top, 202, 72, () => {
      page = -1
    })
    c.save()
    c.translate(mid - 324, 0)
    stub(page, receipts[page][leaf], top + 111)
    label('轻点翻页     ' + (leaf + 1) + ' / ' + receipts[page].length, 324, top + 476, 26, faint)
    c.restore()
    region(mid - 303, top + 85, 606, 436, () => {
      leaf = (leaf + 1) % receipts[page].length
    })
    const tw = (w - 36) / 3
    const take = () => {
      picked[page] = receipts[page][leaf]
      saveBook()
      page = -1
    }
    const rewind = () =>
      resumeTrip({
        n: page,
        d: rewindAt[page],
        refs: picked,
      })
    ;['带上这张', '练上个弯', '重跑本单'].forEach((name, i) =>
      tile(name, x + i * (tw + 18), top + 550, tw, 85, [take, rewind, () => openOrder(page)][i], 2 === i),
    )
    return
  }
  const y = H / 2 - 334,
    bw = (w - 192) / 2
  tile(
    '夜班簿  ' + receipts.flat().length + '/29',
    x,
    y,
    bw,
    78,
    () => {
      tab = 0
    },
    !tab,
  )
  tile(
    '回程周题',
    x + bw + 16,
    y,
    bw,
    78,
    () => {
      tab = 1
    },
    !!tab,
  )
  tile('关 闭', x + w - 160, y, 160, 78, closeBook)
  if (tab) {
    const tw = (w - 42) / 4,
      live = weekInfo().id
    weekly.forEach((v, i) => {
      const tx = x + (i % 4) * (tw + 14),
        ty = y + 106 + 140 * floor(i / 4)
      const current = live === i
      box(tx, ty, tw, 124, 18, current ? '#583013' : '#142331', current ? amber : '#475867')
      label(current ? '本周' : num(i), tx + 20, ty + 31, 23, amber, 600, 'left', sans, tw - 85)
      label(record[i] || '—', tx + tw - 18, ty + 31, 25, mint, 600, 'right')
      label(v, tx + tw / 2, ty + 80, 29, paper, 600, 'center', serif, tw - 24)
      region(tx, ty, tw, 124, () => openOrder(0, i, !current))
    })
    return
  }
  const tw = (w - 18) / 2
  for (let i = 0; i < 10; i++) {
    const tx = x + (i % 2) * (tw + 18),
      ty = y + 104 + 113 * floor(i / 2),
      open = i <= cleared()
    box(tx, ty, tw, 100, 15, open ? '#162938' : '#0d171e')
    label(
      num(i) + '   ' + orders[i].name,
      tx + 22,
      ty + 30,
      30,
      open ? amber : faint,
      620,
      'left',
      serif,
      tw - 132,
    )
    label(
      receipts[i].length + ' / ' + orders[i].results.length,
      tx + tw - 21,
      ty + 49,
      24,
      open ? mint : faint,
      600,
      'right',
    )
    label(
      memory(i) || (i === cleared() ? '接单出发' : '未接单'),
      tx + 22,
      ty + 72,
      23,
      open ? paper : '#879293',
      500,
      'left',
      sans,
      tw - 133,
    )
    open &&
      region(tx, ty, tw, 100, () => {
        if (receipts[i].length) {
          page = i
          leaf = max(0, receipts[i].indexOf(picked[i]))
        } else {
          openOrder(i)
        }
      })
  }
}

function widePause(s) {
  panel()
  const x = W / 2 - 440,
    y = H / 2 - 270
  label('临时停车', x, y + 69, 55, paper, 700, 'left', serif, 402)
  ;[
    '上推加速  ·  轻拉慢行  ·  拉到底刹车',
    '上键加速   S 慢行   下键刹车   M 看镜子   回车操作',
    '轻缓模式会避开正脸，减弱惊吓和晃动',
  ].forEach((v, i) => label(v, x, y + 186 + 96 * i, 25, 2 === i ? faint : paper, 550, 'left', sans, 411))
  const actions = [
    pauseGame,
    () => retry(s),
    () => book(s.run ? 1 : 0),
    () => {
      gentle = !gentle
      saveBook()
    },
    () => {
      hideGoal = !hideGoal
      forgetRanking()
      saveBook()
    },
  ]
  ;[
    '继续行程',
    '重跑本单',
    '夜班簿  ·  选单',
    '惊吓强度    ' + (gentle ? '轻缓' : '原版'),
    '好友目标    ' + (hideGoal ? '隐藏' : '显示'),
  ].forEach((v, i) => tile(v, x + 466, y + 22 + 101 * i, 414, 83, actions[i], !i))
}

function wideFinish(s) {
  panel()
  const x = W / 2 - 455,
    y = H / 2 - 252
  const rx = x + 595
  box(x, y, 558, 506, 24, '#101e25', '#695339')
  if (s.run) {
    const passed = null != s.practiceLeg ? s.wins > 0 : 0 === s.ending,
      mid = x + 279
    label((s.practice ? '练习  /  ' : '本周  /  ') + s.job.name, mid, y + 70, 27, amber, 600, 'center', sans, 508)
    label(
      (passed ? '送到' : '漏送') + '  ·  ' + s.points + ' 分',
      mid,
      y + 157,
      44,
      paper,
      700,
      'center',
      sans,
      505,
    )
    label(
      s.segments.map((v, i) => i + 1 + (s.practiceLeg || 0) + '段 ' + v).join('     '),
      mid,
      y + 234,
      24,
      mint,
      500,
      'center',
      sans,
      511,
    )
    label(returnHint(s, passed), mid, y + 307, 24, paper, 550, 'center', sans, 507)
    label(s.practice ? '练习不计榜' : '个人最好   ' + (record[s.id] || 0), mid, y + 411, 26, faint)
  } else {
    c.save()
    c.translate(x - 45, y)
    stub(s.n, s.ending, 63)
    label('超车 ' + s.flow.passes + '   ·   擦碰 ' + s.flow.hits, 324, 439, 24, faint)
    c.restore()
  }
  tile(s.run ? '选周题' : 9 === s.n ? '收车' : '下一单', rx, y, 314, 86, nextOrder, !0)
  tile(s.run ? '单练一段' : '从上个弯再试', rx, y + 105, 314, 83, () => retry(s, !0))
  tile('重跑本单', rx, y + 209, 314, 82, () => retry(s))
  tile('夜班簿  ·  选单', rx, y + 314, 314, 82, () => book())
  tile('回程周题', rx, y + 419, 314, 82, () => book(1))
}

function wideCab(s) {
  regions.length = 0
  beginCab()
  if (ledger) {
    return wideLog()
  }
  if (paused) {
    return widePause(s)
  }
  if ('end' === s.phase) {
    return wideFinish(s)
  }
  const mid = W / 2
  if ('coda' === s.phase) {
    panel()
    const y = H / 2 - 302
    label('00 : 41     /     槐树坪', mid, y + 41, 28, amber)
    label('今晚一共送了十趟。', mid, y + 132, 45, paper, 600, 'center', serif, 851)
    label('停车场里有十一台车。', mid, y + 202, 45, paper, 600, 'center', serif, 851)
    ;['第一单  ·  ' + memory(0), '山上  ·  ' + memory(8), '车里  ·  ' + memory(9)].forEach((t, i) =>
      label(t, mid, y + 293 + 55 * i, 28, mint),
    )
    tile('翻开夜班簿', mid - 406, y + 509, 391, 86, () => book())
    tile('再跑趟回程', mid + 15, y + 509, 391, 86, () => book(1), !0)
    return
  }
  const offer = 'offer' === s.phase,
    scale = clamp(W / 1370, 1, 1.17),
    x = W - 40 - 200 * scale,
    py = H - 36 - 399 * scale
  marker(s)
  windscreen(s)
  dashboard(s)
  c.save()
  c.translate(x, py)
  c.scale(scale, scale)
  box(-8, -8, 216, 414, 29, '#06090b', '#74807d')
  box(0, 0, 200, 399, 22, '#10191e')
  phone(s)
  c.restore()
  region(x - 14, py - 14, W - x - 15, H - py - 22, () => {
    offer ? accept() : equipment(s)
  })
  mirror(s)
  const [mx, my, mw, mh] = mirrorBounds(s)
  offer || region(mx - 12, my - 14, mw + 24, mh + 29, inspect)
  if (offer) {
    tile(gentle ? '轻缓模式' : '原版惊吓', 30, 30, 202, 78, () => {
      gentle = !gentle
      saveBook()
    })
    tile('回程周题', W - 236, 30, 206, 78, () => book(1))
    tile('夜班簿 ' + cleared() + '/10', W - 236, 124, 206, 78, () => book())
    const center = (W - 240) / 2,
      w = min(860, W - 320)
    c.save()
    c.shadowColor = '#000'
    c.shadowBlur = 14
    label(
      s.run ? (s.practice ? '练习 · ' : '本周 · ') + s.job.name : '第 ' + num(s.n) + ' 单   /   ' + s.job.name,
      center,
      H - 270,
      29,
      amber,
      650,
      'center',
      sans,
      w,
    )
    label(
      s.run ? '四段连送 · 三段过关' : '我在夜里开滴滴 2',
      center,
      H - 193,
      s.run ? 46 : 67,
      paper,
      750,
      'center',
      serif,
      w,
    )
    c.restore()
    safeRide && tile('从上个弯继续', center - w / 2, H - 126, 0.48 * w, 86, () => resumeTrip())
    const buttonWidth = safeRide ? 0.48 * w : min(w, 482)
    tile(
      s.run ? '开始回程' : '接单出发',
      safeRide ? center + 0.02 * w : center - buttonWidth / 2,
      H - 126,
      buttonWidth,
      86,
      accept,
      !0,
      33,
    )
    return
  }
  if (s.side) {
    panel()
    c.save()
    c.translate((W - 648) / 2, 0)
    displaySide(s)
    c.restore()
    region(0, 0, W, H, () => leaveSide(s))
  } else {
    const width = min(860, x - 295),
      tx = min(mid, x - 25 - width / 2)
    canResume(s) &&
      tile(
        safeRide ? '接着上次跑' : '续跑第 ' + num(offered()) + ' 单',
        W - 255,
        122,
        232,
        70,
        () => resumeTrip(),
        !1,
        25,
      )
    s.locked && tile('转回去', 34, 142, 202, 76, () => leaveSide(s))
    if ('ride' === s.phase && warning(s)) {
      box(mid - 219, 172, 438, 56, 18, '#2b1010eb', '#f89b63')
      label(s.flow.lane ? '来车    ·    靠右' : '来车   ·   正在并回', mid, 200, 25, '#ffd6a6', 700)
    }
    if (s.run) {
      const next = s.flags.filter((f) => f.value > s.points).sort((a, b) => a.value - b.value)[0]
      const left =
        s.segments.map((v) => (v ? '●' : '○')).join('  ') +
        (next ? '   距好友 ' + (next.value - s.points) + ' 分' : '')
      label(left, 135, 179, 23, mint, 600, 'center', sans, 248)
      if (!nearby(s) && s.zoom < 0.3 && s.until <= s.time && !warning(s)) {
        box(mid - 262, 165, 524, 58, 20, coal, '#5d807d')
        label(promptLeg(s), mid, 194, 26, amber, 600, 'center', sans, 500)
      }
    }
    if (s.until > s.time && s.line) {
      const rw = min(1130, x - 86),
        rx = min(mid - rw / 2, x - 45 - rw)
      box(rx, H - 262, rw, 118, 20, '#03070be6')
      label(s.speaker, rx + rw / 2, H - 234, 28, '我' === s.speaker ? amber : mint, 600, 'center', sans, rw - 25)
      dialogue(s.line, paper, rx + rw / 2, H - 183, rw - 33)
    }
    const hint = driveHint(s)
    if (hint) {
      if (near(s) && null === s.stop) {
        tile(hint, tx - width / 2, H - 116, width, 90, () => equipment(s), !0, 36)
      } else {
        box(tx - width / 2, H - 115, width, 80, 24, '#03080eee')
        label(
          hint,
          tx,
          H - 75,
          28,
          warning(s) ? '#ffad77' : s.charge ? mint : paper,
          620,
          'center',
          sans,
          width - 32,
        )
      }
    }
  }
  tile(
    muted ? '× ♪' : '♪',
    28,
    27,
    102,
    90,
    () => {
      muted = !muted
      syncAudio()
    },
    !1,
    33,
  )
  tile('Ⅱ', W - 130, 27, 102, 90, pauseGame, !1, 36)
}

