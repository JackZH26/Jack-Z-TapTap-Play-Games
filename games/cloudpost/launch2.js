!(function () {
  var skin = 0
  try {
    var raw,
      k = 'solo.cloudpost.v1'
    raw = localStorage.getItem(k) || localStorage.getItem(k + '.backup')
    var x = raw && JSON.parse(raw)
    x &&
      1 === x.version &&
      Array.isArray(x.owned) &&
      x.owned.indexOf(x.skin) >= 0 &&
      x.skin >= 0 &&
      x.skin < 6 &&
      (skin = x.skin)
  } catch (e) {}
  ;['rail', 'edge', 'ground' + skin].forEach(function (n) {
    var l = document.createElement('link')
    l.rel = 'preload'
    l.as = 'image'
    l.href = 'img/' + n + '.webp'
    document.head.appendChild(l)
  })
})()
