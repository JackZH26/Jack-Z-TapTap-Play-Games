addEventListener(
  'error',
  (event) => {
    if ('entry' !== event.target.id) {
      return
    }
    const url = new URL(location.href)
    if (!url.searchParams.has('bootRetry')) {
      url.searchParams.set('bootRetry', '1')
      location.replace(url.href)
      return
    }
    document.getElementById('panel').dataset.state = 'title'
    document.getElementById('panel').hidden = !1
    document.getElementById('title').textContent = '海上列车'
    document.getElementById('message').textContent = '线路加载失败，请检查网络后重试。'
    const go = document.getElementById('go')
    go.textContent = '重新加载'
    go.onclick = () => location.reload()
  },
  !0,
)
