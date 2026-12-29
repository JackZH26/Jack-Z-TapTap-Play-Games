const gameText = (() => {
  const api = window.localText
  const base = {
    'zh-CN': {
      title: '山野狂飙',
      finish: '骑行结束',
      intro: '小行星巡骑 · {meters} 米',
      area0: '红土林场',
      area1: '灰岩采石场',
      area2: '云海山脊',
      area3: '积雪山口',
      unit: '米',
      result: '本局 {score} 星　·　最高 {best} 星',
      titleRide: '山野狂飙　·　MOTO',
      tips: '左右换线　上滑跳跃　下滑侧滑',
      again: '再骑一次',
      pause: '暂停',
      resume: '继续骑行',
      paused: '已暂停',
    },
    en: {
      title: 'Ridge Rush',
      finish: 'Ride over',
      intro: 'Asteroid ride · {meters} m',
      area0: 'Red Earth Forest',
      area1: 'Limestone Quarry',
      area2: 'Cloud Ridge',
      area3: 'Snow Pass',
      unit: 'm',
      result: 'Score {score} · Best {best}',
      titleRide: 'RIDGE RUSH  ·  MOTO',
      tips: 'Swipe to steer · Up to jump · Down to slide',
      again: 'Ride again',
      pause: 'Pause',
      resume: 'Resume',
      paused: 'Paused',
    },
  }
  const initial = new URLSearchParams(location.search).get('lang') || navigator.language
  function text(name, values = {}) {
    const lang = api?.lang || initial
    const locale = /^zh(?:-CN|-Hans)?$/i.test(lang) ? 'zh-CN' : 'en'
    const key = 'title' === name ? '_meta.title' : 'ui.' + name
    let line = api?.t(key)
    ;(!line ||
      line === key ||
      ('en' === lang && line === base['zh-CN'][name]) ||
      ('zh-CN' === lang && line === base.en[name])) &&
      (line = base[locale][name])
    return line.replace(/\{([a-zA-Z0-9_.-]+)\}/g, (all, k) => values[k] ?? all)
  }
  function labels() {
    document.title = text('title')
    for (const el of document.querySelectorAll('[data-text]')) {
      el.textContent = text(el.dataset.text)
    }
    for (const el of document.querySelectorAll('[data-aria]')) {
      el.setAttribute('aria-label', text(el.dataset.aria))
    }
  }
  labels()
  document.getElementById('area').textContent = text('intro', {
    meters: 0,
  })
  document.getElementById('tips').textContent = text('titleRide')
  return {
    text,
    listen: function listen(refresh) {
      function render() {
        labels()
        refresh()
      }
      render()
      api?.onLocaleChange(render)
      api?.ready.then(render, render)
    },
  }
})()
