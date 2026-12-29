export class BrowserSession {
  muted = !1
  loaded = !1
  read(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  write(key, value) {
    try {
      localStorage.setItem(key, value)
    } catch {}
  }
  ready() {
    this.loaded = !0
  }
}
