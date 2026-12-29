'use strict'

const languageAPI = window.localText

const activeLocale = () =>
  languageAPI?.lang || new URLSearchParams(location.search).get('lang') || navigator.language

const isChinese = () => /^zh/i.test(activeLocale())

const missingEnglish = (text, source) => /^en(?:-|$)/i.test(activeLocale()) && text === source

const localWords = {
  coverWord: ['的夏天', 'Summer'],
  artAlt: ['《Cindy 的夏天》封面，身穿粉色运动装的 Cindy 腾跃', 'Cindy dancing in her pink tracksuit'],
  enter: ['选曲开始', 'Pick a song'],
  library: ['全部单曲', 'All songs'],
  backCover: ['回到封面', 'Back to cover'],
  settings: ['演奏设置', 'Play settings'],
  prev: ['上一首', 'Previous song'],
  next: ['下一首', 'Next song'],
  playPreview: ['播放或停止八秒试听', 'Play or stop an 8-second preview'],
  preview: ['试听', 'Preview'],
  stop: ['停止', 'Stop'],
  retrySample: ['重试听', 'Try again'],
  lyrics: ['歌词', 'Lyrics'],
  play: ['开始演奏', 'Play'],
  songInfo: ['曲名与暂停', 'Song and pause menu'],
  pause: ['暂停', 'Pause'],
  poster: ['制作成绩海报', 'Make a score poster'],
  select: ['返回选曲', 'Song list'],
  retry: ['再来一次', 'Retry'],
  closeLibrary: ['关闭曲库', 'Close library'],
  how: [
    '箭头底边触线时点同一列。长条按住到尾，双箭头同时点，击中星标抓拍。',
    'Tap when the arrow meets the line. Hold long notes to the end. Tap pairs together. Hit stars for photos.',
  ],
  speed: ['下落速度', 'Note speed'],
  slow: ['舒缓', 'Slow'],
  standard: ['常速', 'Normal'],
  fast: ['高速', 'Fast'],
  offset: ['判定偏移', 'Timing'],
  offsetHelp: ['偏晚用 ＋，偏早用 −', 'Late? Use +. Early? Use −.'],
  songs: ['选曲', 'Songs'],
  restart: ['重新开始', 'Restart'],
  closeLyrics: ['关闭歌词', 'Close lyrics'],
  listen: ['听完整首', 'Play full song'],
  stopSong: ['停止播放', 'Stop playing'],
  posterAlt: ['本局成绩海报', 'Score poster'],
  saveHint: ['长按或右键点击图片保存', 'Press and hold or right-click the poster to save.'],
  save: ['保存海报', 'Save poster'],
  back: ['返回', 'Back'],
  easy: ['入门', 'Easy'],
  normal: ['标准', 'Normal'],
  hard: ['挑战', 'Hard'],
  notes: ['{notes} 音符 · {holds} 长按', '{notes} notes · {holds} holds'],
  disc: ['{name} 唱片封面', '{name} cover art'],
  all: ['全部', 'All'],
  yours: ['接手后个人分', 'Your score since takeover'],
  accuracy: ['准确率', 'Accuracy'],
  combo: ['最高连击', 'Max combo'],
  choosePhoto: ['点选照片', 'Pick a photo'],
  stars: ['击中星标抓拍', 'Hit stars for photos'],
  stagePhoto: ['舞台照', 'Stage photo'],
  mine: ['个人分', 'Your score'],
  personal: ['个人', 'You'],
  failed: ['音乐加载失败', 'Couldn’t load music'],
  retryMusic: ['重试播放', 'Retry audio'],
  enable: ['轻触开启音乐', 'Tap to enable audio'],
  loading: ['音乐加载中…', 'Loading music…'],
  paused: ['暂停演奏', 'Paused'],
  animLow: ['切图动效　轻量', 'Motion · Reduced'],
  animFull: ['切图动效　动感', 'Motion · Full'],
  resume: ['继续演奏', 'Resume'],
  done: ['完成', 'Done'],
  options: ['速度与延迟', 'Speed and timing'],
  tap: ['箭头底边触线时，点同一列', 'Tap when the arrow hits the line'],
  hold: ['长条按住到尾', 'Hold to the end'],
  snap: ['击中星标抓拍', 'Hit stars for photos'],
  chord: ['双箭头同时点', 'Tap both together'],
  streak: ['连击', 'combo'],
}

const lyricsEn = {
  2: "[Verse]\nDraw a circle on the window, tuck the sun inside\nHalf a song on my desk, just a little courage shy\nClose my laptop, race down the stairs\nHalf a line in my pocket waits for you\n\n[Pre-Chorus]\nThe subway doors slide open, wind scatters the beat\nYou catch the word I never finished singing\n\n[Chorus]\nPick it up, pick it up, the light in my pocket\nHalf each, let's sing this song out loud\nPass it on, pass it on, from fingertips to shoulders\nEven the black kitten steps on the offbeat\n\n[Post-Chorus]\nHey Cindy, catch my light\nNext stop, the whole city sings along\n\n[Chorus]\nPick it up, pick it up, the light in my pocket\nHalf each, let's sing this song out loud\nPass it on, pass it on, from fingertips to shoulders\nEven the black kitten steps on the offbeat\n\n[Outro]\nPick it up, pass it on",
  3: '[Verse]\nI sketched a window on a whim\nYou gave it wings\nShe tapped the rain into a drumbeat\nThe black cat walked in on the bass\n\n[Pre-Chorus]\nWho says a sketch has to stay on paper?\nThree, two, one, hear it sing\n\n[Chorus]\nOne more spark, spark, lands in your hand\nA tiny line of words grows into a fairground\nOne more spark, spark, give me five\nOne bright idea just lit up the room\n\n[Bridge]\nYou draw, I sing\nWe make it swing\n\n[Final Chorus]\nOne more spark, spark, lands in your hand\nTonight we open on the rooftop\nOne more spark, spark, give me five\nThe little black cat hits play',
  4: "[Verse]\nThe rain just stopped, the platform's a mirror\nOne step and the city shatters\nThe blue you sent lights up my palm\nAnd paints the pavement like the sea\n[Build]\nHalf a step back, then pull me close\nCount three waves and off we go\n[Chorus]\nRide the tide, ride the tide\nSquare by square, I jump into the blue beat\nSide to side, side to side\nEvery raindrop sways with me\n[Drop]\nRide it, ride it, leave a streak of light\nRide it, ride it, catch a wave with me\n[Bridge]\nI'll save the surf inside my headphones\nAnd send it to you at the next stop\n[Chorus]\nRide the tide, ride the tide\nSquare by square, I jump into the blue beat\nSide to side, side to side\nEvery raindrop sways with me\n[Outro]\nRide the tide",
  5: '[Verse]\nThe last bus pulls the street into a line\nThe window shows two faces, both mine\nOne says wait through one more red\nOne hits play instead\n[Pre-Chorus]\nHalf a beat too late, we pass each other by\nHalf a beat ahead, you catch my eye\n[Chorus]\nFlash back, flash back\nNeon turns a corner in my eyes\nNo sleep, no sleep\nCatch that trail of blue I left behind\n[Drop]\nOne flash, then another\nDance the night into the day\n[Bridge]\nEyes shut, the light stays on\nCount to four, the doors slide open\n[Chorus]\nFlash back, flash back\nNeon turns a corner in my eyes\nNo sleep, no sleep\nCatch that trail of blue I left behind\n[Outro]\nFlash back, flash back',
  6: "[Verse]\nHit the button for the top floor\nPush through a door of clouds\nThe wind blows the question mark off my head\nA cat races out of my shadow\n[Build]\nThree, two, one, step on the wind\nLet me float for a second or two\n[Chorus]\nCloud nine, we fly\nAbove the rooftops, kick away the gray\nCloud nine, so high\nMy sneakers draw a ribbon in the sky\n[Drop]\nRun run run, watch me catch you\nRun run run, even the sky steps aside\n[Bridge]\nDon't wake me till I land\nThere's half a cloud I haven't danced across\n[Chorus]\nCloud nine, we fly\nAbove the rooftops, kick away the gray\nCloud nine, so high\nMy sneakers draw a ribbon in the sky\n[Outro]\nWe fly, we fly",
  7: "[Verse]\nI buff my white sneakers till they shine\nStep outside, rain's right on time\nIn a puddle the towers stand on their heads\nOne little shake and they're speakers instead\nThe flower lady waves from the left\nA kitten on the right nods in time\nMissed my bus? That's fine\nThis corner's my studio tonight\n[Chorus]\nWalk it out, tap twice\nLittle splashes off the tips of my shoes\nTalk it out, dream out loud\nNot one wasted word hits the ground\n[Verse]\nOne ticket, two coins\nA melody circles my ear\nI fold today into a paper plane\nAnd fly it to tomorrow's window\n[Chorus]\nWalk it out, tap twice\nLittle splashes off the tips of my shoes\nTalk it out, dream out loud\nNot one wasted word hits the ground\n[Outro]\nWalk it out",
  8: "[Verse]\nTwo in the morning, phone face down\nThe moon sticks a hello on my window\nMessage bubbles queue up in a line\nI sneak away inside the beat\nDon't rush me, don't chase me, I've got plans\nOne song of space all to myself\n[Chorus]\nNo reply, I'm offline tonight\nMy heartbeat's in airplane mode\nNo reply, wait till tomorrow\nLet me dance this one through\n[Break]\nOne second on mute\nHere comes the bass\n[Verse]\nHeadphones on, nobody make a sound\nDrums slip inside my oversized coat\nThe black cat jumps on my keyboard\nAnd replies for me with three little dots\n[Chorus]\nNo reply, I'm offline tonight\nMy heartbeat's in airplane mode\nNo reply, wait till tomorrow\nLet me dance this one through\n[Outro]\nThree little dots",
  9: "[Verse]\nA loose lace, I nearly fall\nI drop into a crouch and make it a dance\nMy friend's doubled over laughing\nDon't you dare cut that shot\n[Build]\nOne frame forward, two frames back\nPick my coolest pose for the cover\n[Chorus]\nFlip it, flip it, rewind and go\nThat awkward second gets a standing ovation\nKick it, kick it, against the beat\nMiss a step, dance a whole extra row\n[Verse]\nI stick my mistakes up on the wall\nIn a row they make a whole routine\nI mark the spot where I fell\nNext time through, my toes light up\n[Chorus]\nFlip it, flip it, rewind and go\nThat awkward second gets a standing ovation\nKick it, kick it, against the beat\nMiss a step, dance a whole extra row\n[Outro]\nAgain, again",
  10: "[Verse]\nSeven and a half minutes of alarm\nI hit snooze with my pillow\nSunlight squeezes through the curtains\nLike a slice of toast just right\n[Pre-Chorus]\nSlippers on the wrong feet, that's fine\nSway with the flick of the cat's tail\n[Chorus]\nLazy Sunday, curled up on the couch\nThe foam swirls round the rim of my cup\nLazy Sunday, time swings slow\nToday's good mood stays open all night\n[Verse]\nOpen a book I'm halfway through\nDance a dance that stays indoors\nThe bass bounces off the ceiling\nAnd knocks the sleep right out the window\n[Chorus]\nLazy Sunday, curled up on the couch\nThe foam swirls round the rim of my cup\nLazy Sunday, time swings slow\nToday's good mood stays open all night\n[Outro]\nFive more minutes in bed",
  11: "[Verse]\nA mint leaf brushes the ice\nOne little clink and summer wakes up\nYou say it's too hot to think\nI throw the window open wide\n[Pre-Chorus]\nHear that hum under the city?\nEven the AC has a tune\n[Chorus]\nOn the offbeat, half a beat behind\nShake the stars out of the soda\nOn the offbeat, better step aside\nI might laugh a little too hard\n[Bridge]\nA sip of cool air, a hint of sweet\nSpin them round on the tip of my tongue\n[Chorus]\nOn the offbeat, half a beat behind\nShake the stars out of the soda\nOn the offbeat, better step aside\nI might laugh a little too hard\n[Outro]\nClink, summer wakes up",
  12: '[Verse]\nTake the dream I left unfinished yesterday\nSpread it on the table, cut it into a rainbow\nYou say it needs a little red\nI print my heartbeat in the middle\n[Build]\nClick, flash\nTurn the volume all the way up\n[Chorus]\nHot press, print a shot\nCatch me dancing in midair\nHot step, stomp out loud\nMake this whole street my stage\n[Verse]\nThe wind pastes posters on the footbridge\nA black cat grins in the corner\nIf the colors ever fade\nTouch them up with a brand-new beat\n[Chorus]\nHot press, print a shot\nCatch me dancing in midair\nHot step, stomp out loud\nMake this whole street my stage\n[Outro]\nClick, flash\nPrint it on my heart',
}

function word(id, args) {
  const key = 'ui.' + id,
    text = languageAPI?.t(key),
    zh = isChinese(),
    pair = localWords[id]
  const value =
    text && text !== key && !(zh ? text === pair[1] : missingEnglish(text, pair[0])) ? text : pair[zh ? 0 : 1]
  return args ? value.replace(/\{(\w+)\}/g, (_, k) => args[k]) : value
}

function songTitle(track) {
  return isChinese() ? track.zh : track.name
}

function lyricText(t) {
  const key = 'ui.lyrics' + t.uid,
    text = languageAPI?.t(key)
  return isChinese() ? t.lyrics : text && text !== key && !missingEnglish(text, t.lyrics) ? text : lyricsEn[t.uid]
}

function label(id, key) {
  const el = document.getElementById(id)
  if (el.dataset.word !== key) {
    el.dataset.word = key
    el.textContent = word(key)
  }
}

function currentTitle() {
  return isChinese() ? 'Cindy 的夏天' : "Cindy's Summer"
}

function titleArt() {
  return asset(isChinese() ? 'cover.webp' : 'cover-en.webp')
}

function updateLyrics() {
  const track = tracks[song]
  $('lyricName').innerText = isChinese() ? track.name + ' / ' + track.zh : track.name
  $('lyricCopy').innerText = lyricText(track)
}

function translateStage() {
  document.documentElement.lang = languageAPI?.lang || (isChinese() ? 'zh-CN' : 'en')
  document.title = gameTitle = currentTitle()
  document.querySelectorAll('[data-word]').forEach((x) => (x.textContent = word(x.dataset.word)))
  document.querySelectorAll('[data-voice]').forEach((x) => x.setAttribute('aria-label', word(x.dataset.voice)))
  $('discLabel').hidden = isChinese()
  $('discLabel').textContent = gameTitle
  $('startTag').hidden = !isChinese()
  $('brand').firstChild.textContent = isChinese() ? 'Cindy ' : 'Cindy’s '
  document.querySelector('.albumName').textContent = gameTitle
  $('titleImage').alt = word('artAlt')
  $('print').alt = word('posterAlt')
  'cover' === currentScreen && ($('titleImage').src = titleArt())
  ;[...$('tracks').children].forEach((row, i) => {
    row.querySelector('span').firstChild.textContent = songTitle(tracks[i])
    row.querySelector('small').textContent = trackDetail(tracks[i])
  })
  $('filters').firstChild && ($('filters').firstChild.textContent = word('all'))
  'select' === currentScreen && selectSong(song)
  $('lyricBook').hidden || updateLyrics()
  $('dialog').hidden || setOptions()
  if ('playfield' === currentScreen) {
    $('playingName').textContent = songTitle(tracks[song])
    $('guidance').textContent = word('tap')
    $('credit').textContent =
      human && run.assisted ? word('personal') + ' ' + String(run.personal).padStart(7, '0') : gameTitle
    $('pace').dataset.word && ($('pace').textContent = word($('pace').dataset.word))
  }
  if ('result' === currentScreen) {
    resultLabels(tracks[song])
    $('exporter').hidden || renderPoster()
  }
}

function bindLanguage() {
  translateStage()
  languageAPI?.onLocaleChange(translateStage)
  languageAPI?.ready.then(translateStage, translateStage)
}
