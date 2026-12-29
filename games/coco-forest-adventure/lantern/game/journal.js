import { works, restored, chapters, chapterText, climate, mission, TOTAL } from './trail.js'
export function logbook(s, txt) {
  const w = mission(s),
    r = s.trail,
    done = r.seals >= TOTAL
  const title = done ? '三双脚印' : chapters[w.c][0]
  const tab = (i, name) =>
    '<button id="kit' + i + '" class="' + (r.kit === i ? 'gold' : '') + '">' + name + '</button>'
  const road = w.relay ? w.start + ' 至 ' + w.end + ' · ' + w.limit + ' 秒接力' : w.name
  let body = '<div class="ledger"><small>巡灯簿　' + r.seals + ' / 600</small><h2>' + title + '</h2>'
  body +=
    '<div class="constellation">' +
    chapters
      .map(
        ([n], i) =>
          '<span class="' + (i < w.c || done ? 'lit' : i === w.c ? 'current' : '') + '">' + n + '</span>',
      )
      .join('') +
    '</div>'
  if (!done) {
    body +=
      '<p>第 ' +
      (w.c + 1) +
      ' 章　' +
      w.j +
      ' / 60 灯<br>' +
      chapters[w.c][1] +
      (w.c === 9 ? ' 今夜沿用' + chapters[climate(s)][0] + '的规则。' : '') +
      '</p>'
    if (r.last === s.night) body += '<p>今夜的灯已经亮了。下夜要去' + road + '。</p>'
    else if (w.locked)
      body +=
        '<p>' +
        (r.seals === 599 ? '集齐过四季钟声才能点最后一灯。' : '先敲响任一季的钟，打开巡灯路线。') +
        '</p>'
    else
      body +=
        '<p><strong>' +
        road +
        '</strong><br>' +
        w.task +
        ' · ' +
        w.hint +
        '<br>或交付' +
        txt(w.item) +
        ' ' +
        (s.bag[w.item] || 0) +
        ' / ' +
        w.quantity +
        '。试炼达成时优先免交。</p><button id="route" class="wide gold">' +
        (w.leg ? '接力 · ' + w.seconds + ' 秒' : '前往' + w.name) +
        '</button>'
  } else body += '<p>爸爸和大家回家了。林子里还有灯，仍可以继续守夜。</p>'
  body +=
    '<p class="muted">每夜可点一灯，错过可再试。每 12 灯收到一张纸条。倒下保留进度。试炼回复 5 体力，交付回复 2 体力。</p></div>'
  if (r.seals >= 12) {
    body +=
      '<h3>随身装备</h3><div class="tabs">' +
      tab(1, '灯罩') +
      tab(2, '炉盖') +
      tab(3, '爪印石') +
      '</div><div class="muted">选一件，可随时更换。犬灯半径加 0.42 米，或节省 12% 炉料，或让爪印多留 4 秒。</div>'
  }
  body +=
    '<p>现场试炼 ' +
    r.field +
    '　物资交付 ' +
    r.paid +
    '　无伤试炼 ' +
    r.perfect +
    '<br>见过 ' +
    (r.seen.toString(2).split('1').length - 1) +
    ' 种怪物　回营救援 ' +
    r.falls +
    ' 次</p>'
  body +=
    '<h3>修复林道</h3><p class="muted">每章开放一处，交出材料后永久生效。黑潮中点灯需灯油或发光爪印。</p>'
  for (let i = w.c; i >= 0; i--) {
    const [n, items, bonus] = works[i],
      built = restored(s, i)
    const detail = built
      ? ''
      : Object.entries(items)
          .map(([id, count]) => txt(id) + ' ' + (s.bag[id] || 0) + '/' + count)
          .join('　')
    const can = Object.entries(items).every(([id, count]) => s.bag[id] >= count)
    body +=
      '<div class="row line"><div>' +
      n +
      '<span>' +
      bonus +
      '</span><span>' +
      detail +
      '</span></div>' +
      (built
        ? '已修复'
        : '<button id="fix' + i + '" ' + (can ? 'class="gold"' : 'disabled') + '>修复</button>') +
      '</div>'
  }
  body += '<h3>林中来信</h3>'
  for (let i = Math.floor(r.seals / 12) - 1; i >= 0; i--)
    body +=
      '<p><small>' +
      chapters[Math.floor(i / 5)][0] +
      '　' +
      (i + 1) +
      '</small><br>' +
      chapterText(i) +
      '</p>'
  if (r.seals < 12) body += '<p>还差 ' + (12 - r.seals) + ' 盏，松子就能打开树洞里的信箱。</p>'
  return body
}
