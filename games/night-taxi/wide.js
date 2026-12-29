'use strict'

const wideTargets = []

function wideTap(x, y) {
  for (let j = wideTargets.length - 1; j >= 0; j--) {
    const b = wideTargets[j]
    if (x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h) {
      b.run()
      paint()
      return
    }
  }
}

function wideRegion(x, y, w, h, run) {
  wideTargets.push({
    x,
    y,
    w,
    h,
    run,
  })
}

function tile(x, y, w, h, text, run, primary = !1, size = 28) {
  box(x, y, w, h, min(28, h / 2), primary ? amber : '#09131dec', primary ? '#ffd89f' : '#dbd6b568')
  label(text, x + w / 2, y + h / 2, size, primary ? '#26190e' : paper, 650, 'center', sans, w - 26)
  wideRegion(x, y, w, h, run)
}

function wideBook() {
  const mid = W / 2
  const w = min(W - 48, 1380),
    x = mid - w / 2
  c.fillStyle = '#030a0ff5'
  coverCab()
  if (page >= 0) {
    const last = receipts[page][leaf],
      record = page < 2 ? ends[page ? last + 3 : last] : tales[page].results[last]
    const bw = min(974, w)
    box(mid - bw / 2, 30, bw, 654, 30, '#101d24', '#bb9068')
    label(
      num(page) + '     /     ' + orders[page].time + '     /     ' + orders[page].name,
      mid,
      94,
      28,
      amber,
      600,
    )
    label(orders[page].from + ' · ' + orders[page].to, mid, 150, 33, paper, 600, 'center', sans, bw - 54)
    label(record[0], mid, 252, 57, paper, 700, 'center', serif)
    label(record[1], mid, 329, 32, paper, 500, 'center', sans, bw - 56)
    label(record[2], mid, 384, 32, paper, 500, 'center', sans, bw - 56)
    label(memory(page, last), mid, 455, 28, mint, 550)
    const count = receipts[page].length
    label(count > 1 ? '点击换票    ' + (leaf + 1) + ' / ' + count : '已收录  1  张', mid, 520, 26, amber)
    wideRegion(mid - bw / 2, 412, bw, 152, () => {
      leaf = (leaf + 1) % count
    })
    tile(mid - 281, 574, 263, 75, '返回', () => {
      page = -1
    })
    tile(mid + 18, 574, 263, 75, '再跑这单', () => openOrder(page), !0)
    return
  }
  label('夜 班 簿', x, 78, 48, paper, 700, 'left', serif, w - 280)
  tile(x + w - 209, 37, 209, 79, '返回    ×', () => {
    ledger = !1
  })
  label('点订单翻看小票或重跑，圆点代表已收录结果', x, 145, 26, faint, 500, 'left', sans, w - 16)
  const tw = w / 2 - 10
  for (let j = 0; j < 10; j++) {
    const tx = x + (j % 2) * (tw + 20),
      ty = 191 + 99 * floor(j / 2),
      open = j <= cleared()
    box(tx, ty, tw, 90, 16, open ? '#172934' : '#0d171e')
    label(num(j), tx + 19, ty + 45, 26, open ? amber : '#88959d', 700, 'left', 'monospace')
    label(
      open ? orders[j].name : '未派单',
      tx + 70,
      ty + 45,
      30,
      open ? paper : '#859296',
      600,
      'left',
      serif,
      tw - 137,
    )
    for (let k = 0; k < receipts[j].length; k++) {
      rim(c, tx + tw - 54 + 14 * k, ty + 44, 3, 4, 0, 7, amber)
    }
    open &&
      wideRegion(tx, ty, tw, 90, () => {
        if (memory(j)) {
          page = j
          leaf = receipts[j].length - 1
        } else {
          openOrder(j)
        }
      })
  }
}

function wideCab(s) {
  const mid = W / 2,
    activeRide = !['offer', 'end', 'coda'].includes(s.phase)
  wideTargets.length = 0
  beginCab()
  windscreen(s)
  dashboard(s)
  if (s.zoom > 0) {
    c.fillStyle = 'rgba(0,0,0,' + 0.28 * s.zoom + ')'
    coverCab()
  }
  const [mx, my, mw, mh] = mirrorBounds(s)
  box(mid - 22, -stage.top, 44, my + 14 + stage.top, 8, '#110f12')
  box(mx - 10, my - 10, mw + 20, mh + 20, 24, '#070a0b', '#63676b')
  box(mx, my, mw, mh, 17, '#14191b')
  c.save()
  c.clip()
  c.clearRect(mx - 1, my - 1, mw + 2, mh + 2)
  c.restore()
  if (s.flash && !gentle) {
    c.fillStyle = 'rgba(244,233,208,' + 0.68 * s.flash + ')'
    coverCab()
  }
  if (ledger) {
    return wideBook()
  }
  const log = () => {
    ledger = !0
    page = -1
  }
  const flip = () => {
    gentle = !gentle
    saveBook()
  }
  const bw = min(1040, W - 48)
  if (paused) {
    c.fillStyle = '#03090def'
    coverCab()
    label('临时停车', mid, 95, 60, paper, 700, 'center', serif)
    label('上推加速 · 下拉制动 · 松手巡航', mid, 191, 34, paper, 550, 'center', sans, bw - 58)
    label('点后视镜看乘客，进站时下拉停车', mid, 248, 30, faint, 500, 'center', sans, bw - 58)
    tile(mid - 284, 330, 568, 96, '继续行程', pauseGame, !0)
    tile(mid - 284, 455, 270, 80, '重跑本单', () => openOrder(s.n))
    tile(mid + 14, 455, 270, 80, '夜班簿  ·  选单', log)
    tile(mid - 284, 563, 568, 80, gentle ? '惊吓强度   轻缓' : '惊吓强度   原版', flip)
    return
  }
  if ('coda' === s.phase || 'end' === s.phase) {
    const final = 'coda' === s.phase
    box(mid - bw / 2, 37, bw, 646, 30, '#050e15f2', '#906952')
    label(
      final ? '00:01     /     白 水 镇' : num(s.n) + '   ' + s.job.to + '    /    夜 班 小 票',
      mid,
      96,
      26,
      amber,
      600,
    )
    const e = final
      ? [
          '交 班 簿',
          '清点失物，座位底下还有',
          taxiText.text('coda', {
            a: taxiText.line(memory(2) || '一封信'),
            b: taxiText.line(memory(7) || '一盏灯'),
          }),
          s.chosen ? '水那头，有人在试我的喇叭。' : '墙上挂钟往回走了一格。',
          '手机亮了。槐树坪，一位乘客。',
          '我在夜里开滴滴    ·    完',
        ]
      : s.n >= 2
        ? nightEnding(s)
        : ends[s.ending]
    label(e[0], mid, 184, 54, paper, 700, 'center', serif)
    for (let j = 1; j < e.length; j++) {
      label(
        e[j],
        mid,
        final ? 211 + 57 * j : 201 + 77 * j,
        31,
        j === e.length - 1 ? amber : paper,
        550,
        'center',
        sans,
        bw - 70,
      )
    }
    if (final) {
      tile(mid - 255, 559, 510, 85, '翻看十张小票', log, !0)
    } else {
      tile(mid - 284, 516, 270, 85, '重跑本单', () => openOrder(s.n))
      tile(mid + 14, 516, 270, 85, 9 === s.n ? '收车' : '接下一单', nextOrder, !0)
      tile(mid - 140, 609, 280, 65, '夜班簿 ' + cleared() + '/10', log)
    }
    return
  }
  const ps = clamp(W / 1040, 0.82, 1.18),
    pw = 200 * ps,
    py = H - 26 - 399 * ps,
    px = W - 24 - pw
  c.save()
  c.translate(px, py)
  c.scale(ps, ps)
  box(0, 0, 200, 399, 22, '#040709', '#8d979b')
  box(7, 7, 186, 382, 18, '#10191e', '#273942')
  phone(s)
  c.restore()
  const operate = () => {
    'offer' === s.phase ? accept() : near(s) ? pullIn() : equipment(s)
  }
  wideRegion(px, py, pw, 399 * ps, operate)
  if (activeRide) {
    tile(23, 32, 106, 94, muted ? '× ♪' : '♪', () => {
      muted = !muted
      syncAudio()
    })
    tile(W - 129, 32, 106, 94, 'Ⅱ', pauseGame)
    wideRegion(mx - 8, my - 9, mw + 16, mh + 18, inspect)
    box(20, 403, 184, 71, 30, '#050c11dd')
    label(Math.round(s.v) + ' km/h', 112, 439, 33, amber, 700)
    if (s.until > s.time && s.line) {
      const width = min(1100, px - 40),
        left = min(mid - width / 2, px - 20 - width),
        cx = left + width / 2
      const col = '我' === s.speaker ? paper : '后排' === s.speaker ? '#ffc099' : mint
      box(left, 485, width, 125, 20, '#03090ee8')
      label(s.speaker, cx, 511, 26, col, 650)
      dialogue(s.line, col, cx, 565, width - 24)
    }
    const hint = drivingHint(s)
    if (hint) {
      const nearStop = near(s) && null === s.stop,
        tw = min(818, px - 45),
        x = min(mid - tw / 2, px - tw - 20)
      if (nearStop) {
        tile(x, 624, tw, 86, hint, operate, !0, 34)
      } else {
        box(x, 624, tw, 80, 28, '#050b11de')
        label(hint, x + tw / 2, 664, 29, eventWindow(s) ? amber : paper, 600, 'center', sans, tw - 38)
      }
    }
  } else {
    const cx = 0.5 * px
    tile(20, 28, min(205, mx - 45), 78, gentle ? '轻缓模式' : '原版惊吓', flip)
    let lw = min(228, mx - 45)
    tile(W - 20 - lw, 28, lw, 78, '夜班簿 ' + cleared() + '/10', log)
    box(15, 393, px - 30, 308, 28, '#050c12ca')
    label(
      chapters[s.n] + '   /   ' + num(s.n) + '   ' + s.job.name,
      cx,
      440,
      27,
      amber,
      600,
      'center',
      sans,
      px - 50,
    )
    label('我在夜里开滴滴', cx, 515, 65, paper, 700, 'center', serif, px - 62)
    let tw = min(px - 86, 440)
    tile(cx - tw / 2, 581, tw, 91, memory(s.n) ? '再跑一趟' : '接单出发', operate, !0)
  }
  canResume(s) &&
    tile(19, 142, 286, 71, '续跑第 ' + num(min(9, cleared())) + ' 单', () => openOrder(min(9, cleared())))
}
