const gameText = (() => {
  const api = window.localText
  const base = {
    'zh-CN': {
      title: '我在手机玩欧卡',
      start: '轻触启程',
      how: '左滑超车 · 右滑并回 · 下拉刹车',
      pause: '暂停',
      radio: '切换电台',
      weather: '切换天气',
      paused: '旅途暂停',
      volume: '电台音量',
      resume: '继续驾驶',
      directions: '左滑借道 · 右滑并回 · 上推加速 · 下拉刹车',
      instruments: '点底栏换台或换天气。安全并回，收集货物和天象印章。',
      retry: '点击重试',
      lost: '画面中断，已暂停',
      unavailable: '需要支持 WebGL 2 的浏览器',
      loadFailed: '道路加载失败',
      passed: '超车 {count}',
      best: '最佳连续超车 {count} 辆',
      stats: '{km} km  ·  超车 {count} 辆  ·  碰撞 {hits} 次',
      automatic: '自动',
      rain: '雨天',
      clear: '晴天',
      danger: '注意 · 对向来车',
      stay: '旁车未过，稍后并回',
      forecast0: '天气自动变化',
      forecast1: '切换至雨天',
      forecast2: '正在放晴',
      guide: '左滑借道，超越后右滑返回',
      collision: '擦碰 · 减速恢复',
      pass: '超车 +1',
      returnRight: '超车 +1  ·  右滑并回',
      station0: '海岸爵士 · 换台',
      station1: '夜行电子 · 换台',
      station2: '公路摇滚 · 换台',
      station3: '关闭 · 换台',
      tuned0: 'Riviera  ·  海岸爵士',
      tuned1: 'Nuit  ·  夜行电子',
      tuned2: 'Sud  ·  公路摇滚',
      tuned3: '电台已关闭',
      audioFailed: '音频加载失败，请重新打开',
      noRadio: '电台暂未载入，点按换台重试',
      aurora: '极光',
      meteors: '流星雨',
      twister: '龙卷风',
      embers: '翡翠天火',
      rainbow: '双彩虹',
      eclipse: '日全食',
      snow: '初雪',
      dusk: '晚霞',
      loading: '99% 货车',
      egg: '一枚蛋',
      air: '南法空气',
      lavender: '薰衣草',
      gpu: '显卡货车',
      loaf: '超长法棍',
      ice: '冰川专送',
      orbit: '月球快递',
      complete: '全套集齐',
      next: '安全并回点亮印章',
      journal: '手账 {count}/16',
      stamp: '{name} · 手账 {count}/16',
      robot: 'Why not FSD?',
    },
    en: {
      title: 'Euro Truck Drive',
      start: 'Tap to drive',
      how: 'Swipe left to pass, right to merge, down to brake.',
      pause: 'Pause',
      radio: 'Change station',
      weather: 'Change weather',
      paused: 'Drive paused',
      volume: 'Radio volume',
      resume: 'Resume driving',
      directions: 'Swipe left to pass and right to merge back. Push up to speed up or pull down to brake.',
      instruments: 'Tune in or change the weather below. Merge back safely to stamp your logbook.',
      retry: 'Tap to retry',
      lost: 'Graphics interrupted. Drive paused.',
      unavailable: 'This game needs a WebGL 2 browser.',
      loadFailed: 'Road failed to load.',
      passed: 'Passed {count}',
      best: 'Best streak · {count}',
      stats: '{km} km  ·  Passed {count}  ·  Collisions {hits}',
      automatic: 'Auto',
      rain: 'Rain',
      clear: 'Clear',
      danger: 'Watch out · Oncoming traffic',
      stay: 'Wait until the truck is clear to merge back.',
      forecast0: 'Automatic weather',
      forecast1: 'Rain on',
      forecast2: 'Clearing up',
      guide: 'Swipe left to pass, then right to merge back.',
      collision: 'Collision · Slowing down',
      pass: 'Passed +1',
      returnRight: 'Passed +1  ·  Swipe right to merge',
      station0: 'Coastal Jazz',
      station1: 'Night Drive',
      station2: 'Road Rock',
      station3: 'Radio off',
      tuned0: 'Riviera · Coastal Jazz',
      tuned1: 'Nuit · Night Drive',
      tuned2: 'Sud · Road Rock',
      tuned3: 'Radio off',
      audioFailed: 'Audio unavailable. Reopen to retry.',
      noRadio: 'Radio unavailable. Tap to change stations and retry.',
      aurora: 'Aurora',
      meteors: 'Meteors',
      twister: 'Twister',
      embers: 'Embers',
      rainbow: 'Rainbow',
      eclipse: 'Eclipse',
      snow: 'Snow',
      dusk: 'Dusk',
      loading: '99% truck',
      egg: 'One egg',
      air: 'Provence air',
      lavender: 'Lavender',
      gpu: 'GPU truck',
      loaf: 'Baguette',
      ice: 'Ice express',
      orbit: 'Moon mail',
      complete: 'All collected',
      next: 'Merge safely to collect',
      journal: 'Stamps {count}/16',
      stamp: '{name} · {count}/16',
      robot: 'Why not FSD?',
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
  return {
    text,
    listen: function listen(refresh) {
      function render() {
        document.title = text('title')
        for (const el of document.querySelectorAll('[data-text]')) {
          el.textContent = text(el.dataset.text)
        }
        for (const el of document.querySelectorAll('[data-aria]')) {
          el.setAttribute('aria-label', text(el.dataset.aria))
        }
        refresh()
      }
      render()
      api?.onLocaleChange(render)
      api?.ready.then(render, render)
    },
  }
})()
