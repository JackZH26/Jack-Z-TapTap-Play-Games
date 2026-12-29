'use strict'

let gameTitle = currentTitle()

const levelName = (i) => word(['easy', 'normal', 'hard'][i])

const trackDetail = (t) => (isChinese() ? t.name : t.mix) + ' · ' + Math.round(t.bpm)

const $ = (id) => document.getElementById(id)

const asset = (path) => window.localAssets?.[path] || path

const discPath = (i) => asset('art/discs/' + tracks[i].uid + '.webp')

const posePath = (id) => (tracks[0].deck.includes(id) ? 'art/' : 'packs/') + 'poses/' + id + '.webp'

function preference(key, low, high, fallback) {
  const v = Number(read(key, fallback))
  return Number.isInteger(v) && v >= low && v <= high ? v : fallback
}

let song = 0,
  speed = preference('speed', 0, 2, 1),
  offset = preference('offset', -200, 200, 0)

let level = framed ? 1 : preference('difficulty', 0, 2, 1),
  reduced = !!preference('motion', 0, 1, +matchMedia('(prefers-reduced-motion: reduce)').matches)

let run,
  selectedPhoto,
  currentScreen = '',
  filter = '全部'

const bestKey = () => 'v3.' + tracks[song].uid + '.' + level

const formatTime = (length) => Math.floor(length / 60) + '∶' + pad(Math.floor(length % 60))

function popIn(el) {
  reduced ||
    el.animate(
      [
        {
          opacity: 0.4,
          scale: '.95',
          translate: '3% 0',
        },
        {
          opacity: 1,
          scale: 1,
          translate: '0 0',
        },
      ],
      {
        duration: 195,
        easing: 'ease-out',
      },
    )
}

function show(id) {
  currentScreen = id
  for (const page of $('safe').children) {
    'SECTION' === page.tagName ? (page.hidden = page.id !== id) : (page.hidden = !0)
  }
  if ('cover' === id) {
    $('titleImage').src = titleArt()
    setPalette('#46e4e5', '#2244e2')
  }
  if ('playfield' !== id) {
    clearStage('result' === id)
    popIn($(id))
  }
  layout()
}

function setPalette(tone, ink) {
  document.body.style.setProperty('--tone', tone)
  document.body.style.setProperty('--ink', ink)
}

function updateLevels() {
  const info = tracks[song]
  ;[...$('levels').children].forEach((b, i) => {
    b.textContent = levelName(i)
    const detail = document.createElement('small')
    detail.textContent = 'LV. ' + pad(info.levels[i])
    b.append(detail)
    b.classList.toggle('picked', i === level)
    b.setAttribute('aria-pressed', String(i === level))
  })
  const map = info.charts[level],
    record = Number(read(bestKey(), 0))
  $('record').textContent = 'BEST  ' + (record ? String(record).padStart(7, '0') : '—')
  $('total').textContent = word('notes', {
    notes: map.length,
    holds: map.filter((r) => r[3]).length,
  })
}

function selectSong(i) {
  song = (i + tracks.length) % tracks.length
  const info = tracks[song]
  setPalette(info.tone, info.ink)
  $('title').textContent = songTitle(info)
  $('metadata').textContent = [info.mix, Math.round(info.bpm) + ' BPM', formatTime(info.length)].join('　')
  $('counter').textContent = pad(song + 1) + ' / ' + tracks.length
  $('disc').src = discPath(song)
  $('disc').alt = word('disc', {
    name: info.name,
  })
  ;[...$('tracks').children].forEach((row, n) => row.classList.toggle('picked', n === song))
  updateLevels()
}

function slide(n) {
  silence()
  selectSong(song + n)
  popIn($('sleeve'))
  sample(song)
}

function initMenu() {
  $('toCover').onclick = () => {
    silence()
    show('cover')
  }
  $('enter').onclick = home
  $('prevSong').onclick = () => slide(-1)
  $('nextSong').onclick = () => slide(1)
  let down = 0,
    swipeUntil = 0
  $('sleeve').onpointerdown = (e) => {
    down = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  $('sleeve').onpointerup = (e) => {
    if (!(Math.abs(e.clientX - down) < 34)) {
      swipeUntil = performance.now() + 350
      slide(e.clientX < down ? 1 : -1)
    }
  }
  $('sleeve').onclick = () => {
    performance.now() > swipeUntil && sample(song)
  }
  $('libraryOpen').onclick = () => {
    silence()
    ;[...$('tracks').children].forEach((row, i) => {
      row.firstChild.src || (row.firstChild.src = discPath(i))
    })
    $('library').hidden = !1
    $('tracks').children[song].scrollIntoView({
      block: 'nearest',
    })
  }
  $('closeLibrary').onclick = () => ($('library').hidden = !0)
  for (const g of ['全部', ...new Set(tracks.map((t) => t.genre))]) {
    const b = document.createElement('button')
    b.textContent = '全部' === g ? word('all') : g
    b.classList.toggle('picked', g === filter)
    b.onclick = () => {
      filter = g
      ;[...$('filters').children].forEach((el) => el.classList.toggle('picked', el === b))
      ;[...$('tracks').children].forEach((el, i) => (el.hidden = '全部' !== g && tracks[i].genre !== g))
      $('tracks').scrollTop = 0
    }
    $('filters').append(b)
  }
  tracks.forEach((t, i) => {
    const b = document.createElement('button')
    b.innerHTML = '<img alt=""><span><small></small></span><b></b>'
    b.querySelector('span').prepend(songTitle(t))
    b.querySelector('small').textContent = trackDetail(t)
    b.querySelector('b').textContent = pad(i + 1)
    b.onclick = () => {
      $('library').hidden = !0
      slide(i - song)
    }
    $('tracks').append(b)
  })
  ;[...$('levels').children].forEach((b, i) => {
    b.onclick = () => {
      level = i
      write('difficulty', level)
      updateLevels()
    }
  })
}

function results() {
  const t = tracks[song],
    best = Number(read(bestKey(), 0))
  human && run.personal > best && write(bestKey(), run.personal)
  $('finalArt').src = discPath(song)
  resultLabels(t)
  $('finalMode').textContent = 0 === run.counts[3] ? 'FULL COMBO' : t.genre
  $('rank').textContent = rank(run.accuracy)
  $('final').textContent = String(run.score).padStart(7, '0')
  $('personal').textContent = run.assisted
    ? word('yours') + ' ' + run.personal
    : human && run.personal > best
      ? 'NEW RECORD'
      : 'BEST  ' + Math.max(best, run.personal)
  const values = [...run.counts, (100 * run.accuracy).toFixed(2) + '%', run.bestChain]
  $('details').replaceChildren(
    ...[...grades, word('accuracy'), word('combo')].map((name, i) => {
      const cell = document.createElement('div'),
        v = document.createElement('b')
      v.textContent = values[i]
      cell.append(name, v)
      return cell
    }),
  )
  $('album').replaceChildren()
  const count = run.photos.filter(Boolean).length
  $('captured').textContent = count + ' / 4　' + word(count ? 'choosePhoto' : 'stars')
  $('poster').disabled = !count
  $('nextTitle').textContent = tracks[(song + 1) % tracks.length].name
  run.photos.forEach((id, i) => {
    const b = document.createElement('button')
    b.setAttribute('aria-label', word('stagePhoto') + ' ' + (i + 1))
    $('album').append(b)
    b.disabled = !id
    if (!id) {
      b.textContent = '×'
      return
    }
    const image = new Image()
    image.src = poseURL(id)
    image.style.setProperty('--face', faces[id - 1] + '%')
    b.append(image)
    b.onclick = () => {
      selectedPhoto = id
      for (const button of $('album').children) {
        button.classList.toggle('picked', b === button)
      }
    }
    id !== run.photos.find(Boolean) || $('album .picked') || b.click()
  })
  show('result')
}

async function renderPoster() {
  const refreshing = !$('exporter').hidden
  const t = tracks[song],
    id = selectedPhoto
  const image = new Image()
  image.src = poseURL(id)
  try {
    await image.decode()
  } catch {
    return
  }
  if ('result' !== currentScreen || selectedPhoto !== id || (refreshing && $('exporter').hidden)) {
    return
  }
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1440
  const p = c.getContext('2d')
  p.fillStyle = t.ink
  p.fillRect(0, 0, 1080, 1440)
  p.save()
  p.translate(155, 16)
  p.rotate(-0.058)
  p.drawImage(image, 0, 0, 810, 1440)
  p.restore()
  p.fillStyle = '#171435'
  p.fillRect(0, 0, 1080, 96)
  p.fillStyle = '#fff'
  p.font = 'italic 900 53px Arial'
  p.fillText(gameTitle, 36, 68, 704)
  p.fillText('VOL. ' + pad(song + 1), 819, 68)
  p.save()
  p.translate(-5, 1132)
  p.rotate(-0.068)
  p.fillStyle = '#171435'
  p.fillRect(0, 0, 1120, 400)
  p.fillStyle = '#e3ff27'
  p.fillRect(0, -8, 1120, 18)
  p.font = 'italic 1000 90px Arial'
  p.fillText(t.name, 40, 104, 760)
  p.font = 'italic 1000 156px Arial'
  p.fillText(rank(run.accuracy), 827, 172, 180)
  p.fillStyle = '#fff'
  p.font = '900 80px Arial'
  p.fillText(String(run.score).padStart(7, '0'), 40, 197, 382)
  p.font = '700 46px Arial'
  p.fillText((100 * run.accuracy).toFixed(2) + '%  /  ' + run.bestChain + ' COMBO', 462, 191, 364)
  p.font = '700 38px Arial'
  p.fillText(
    (isChinese() ? t.zh : t.genre) +
      '    /    ' +
      names[level] +
      '   LV.' +
      t.levels[level] +
      (run.assisted ? '    /    ' + word('mine') + '  ' + run.personal : '    /    POSE ' + pad(id)),
    40,
    266,
    982,
  )
  p.restore()
  $('save').href = $('print').src = c.toDataURL('image/png')
  $('save').download = gameTitle + '-' + t.uid + '-' + names[level] + '.png'
  $('exporter').hidden = !1
}

function resultLabels(t) {
  $('finalTitle').textContent = songTitle(t) + (isChinese() ? ' / ' : '\n') + levelName(level)
  if ('result' !== currentScreen) {
    return
  }
  run.assisted && ($('personal').textContent = word('yours') + ' ' + run.personal)
  const count = run.photos.filter(Boolean).length
  $('captured').textContent = count + ' / 4　' + word(count ? 'choosePhoto' : 'stars')
  ;[...$('album').children].forEach((b, i) => b.setAttribute('aria-label', word('stagePhoto') + ' ' + (i + 1)))
  ;['accuracy', 'combo'].forEach((key, i) => {
    const el = $('details').children[grades.length + i]
    el && (el.firstChild.textContent = word(key))
  })
}
