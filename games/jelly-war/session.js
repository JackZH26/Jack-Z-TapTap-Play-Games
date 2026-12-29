export class BrowserSession {
  mode = 'human'
  muted = !1
  store = {}
  constructor(callbacks) {
    try {
      this.store = JSON.parse(localStorage.getItem('pets-spin.v04') || '{}') || {}
    } catch {}
    document.addEventListener('visibilitychange', () => callbacks.change('visibility'))
    addEventListener('pagehide', () => callbacks.flush())
  }
  get active() {
    return !document.hidden
  }
  write(data) {
    Object.assign(this.store, data)
    try {
      localStorage.setItem('pets-spin.v04', JSON.stringify(this.store))
      return !0
    } catch {
      return !1
    }
  }
  haptic(name) {
    this.active && navigator.vibrate?.('error' === name ? 20 : 10)
  }
}
