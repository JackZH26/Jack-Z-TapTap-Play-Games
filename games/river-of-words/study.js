'use strict'

const REVIEW_GAPS = [1, 3, 7, 21]

let correctAlone = 0,
  studyAssist = !1

function localDay() {
  const x = new Date()
  return Math.floor(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 86400000)
}

function dueList() {
  const byTime = Object.entries(profile.spaced || {}).filter(([key, v]) => v.d <= localDay() && LEX[key])
  byTime.sort((a, b) => a[1].d - b[1].d)
  return [...new Set([...profile.mistakes, ...byTime.map(([k, v]) => k)])].filter((c) => LEX[c])
}

function remember(c) {
  if (LEX[c] && !isDemo()) {
    profile.seen.includes(c) || profile.seen.push(c)
    profile.spaced || (profile.spaced = {})
    profile.spaced[c] ||
      (profile.spaced[c] = {
        i: -1,
        d: localDay() + 1,
      })
  }
}

function assess(c) {
  const passed = 0 === inStep && !studyAssist
  passed && correctAlone++
  const v = profile.spaced[c],
    d = localDay()
  if (passed) {
    profile.mistakes = profile.mistakes.filter((k) => k !== c)
    if (v.i < 0 || v.d <= d) {
      const i = Math.min(REVIEW_GAPS.length - 1, v.i + 1)
      profile.spaced[c] = {
        i,
        d: d + REVIEW_GAPS[i],
      }
    }
  } else {
    profile.spaced[c] = {
      i: -1,
      d,
    }
    profile.mistakes.includes(c) || profile.mistakes.push(c)
  }
}

function startReview() {
  const due = dueList(),
    other = profile.seen
      .slice()
      .reverse()
      .filter((c) => !due.includes(c))
  const pool = Array.from(new Set([...due, ...other.slice(0, 10), ...'水山月船鱼人'])).filter(
    (k) => AUDIO_MAP[exampleAudio(k)] && LEX[k],
  )
  practiceList = pool.slice(0, 8)
  shuffle(practiceList)
  correctAlone = 0
  start('practice', chapter)
}

function practiceTask(c) {
  const audio = exampleAudio(c),
    phrase = EXAMPLES[audio] || audio
  const all = [...new Set([...profile.seen, ...'水山月鱼田木上船人白日'])].filter(
    (k) => k !== c && LEX[k] && !phrase.includes(k),
  )
  shuffle(all)
  const options = [c, ...all.slice(0, 2)]
  shuffle(options)
  return find(c, options.join(''), '听音辨字', 'Find the sound.', 'ink')
}

function aural() {
  return (
    'practice' === mode &&
    task &&
    !task.reveal &&
    !inStep &&
    !locked &&
    !path.length &&
    !sounds.muted &&
    'running' === sounds.ctx?.state
  )
}

function studyPrompt() {
  const clue = aural()
  $('safe').classList.toggle('aural', !!clue)
  if (!clue) {
    return ''
  }
  const single = exampleAudio(task.voice) === task.voice && !EXAMPLES[task.voice]
  return (
    '<span class="main"><b class="sample">' +
    svg('sound') +
    '</b> ' +
    T('听一听', 'Listen') +
    '</span><span class="q">' +
    (single
      ? T('哪一盏读这个音？', 'Tap the sound you hear.')
      : T('哪个字在刚才的词句里？', 'Find a character you heard.')) +
    '</span>'
  )
}

function syncAural() {
  if (riverSession.ready && 'practice' === mode && task && nodes.length) {
    paintPrompt()
    layout()
  }
}
