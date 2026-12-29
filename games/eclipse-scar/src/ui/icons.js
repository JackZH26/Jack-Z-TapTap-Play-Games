const shapes = {
  map: '<path d="M3 5l6-2 6 2 6-2v15l-6 3-6-3-6 2zM9 3v6M9 14v4M15 5v4M15 14v7"/><path d="M11.7 6l1.1 4.1 3.8 1.5-3.8 1.2-1.1 4.1-1.2-4.1-3.7-1.2 3.7-1.5z" fill="currentColor"/>',
  bag: '<path d="M6 7c-1-5 13-5 12 0l2 2v10l-2 2H6l-2-2V9zm-2 2l6.6 3m2.8 0L20 9M9 4V2h6v2M7 15v4m10-4v4"/><path d="M12 9.5l2.2 2.5-2.2 3-2.2-3z" fill="currentColor"/>',
  pause: '<path fill="currentColor" d="M6 4l3 1v14l-3 1zm12 0l-3 1v14l3 1z"/>',
  close: '<path d="M5 5l14 14M19 5L5 19" stroke-width="2"/>',
  back: '<path d="M18 4L7 12l11 8M7 12h14"/>',
  dash: '<path d="M3 18l9-11 9-3-6 8-12 6zm1 3l12-6m-6-9l-7 8"/><path fill="currentColor" d="M10 14l4-6 5-3z"/>',
  release:
    '<path d="M16 4c12 9-4 23-12 12 7 5 15-4 12-12zM5 3l2 5 5 2-5 1-2 5-1-5-3-1 3-2z" fill="currentColor"/><path d="M12 4L5 17m16-8l-7 12"/>',
  swap: '<path d="M4 8c3-7 14-7 16 1l-4-2m4 9C16 23 6 23 4 15l4 2m4-10l3 5-3 5-3-5z"/>',
  lock: '<path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v10H5zM12 14v3"/>',
  gate: '<path d="M4 20V11q0-4 8-9 8 5 8 9v9M7 20v-9q0-3 5-6 5 3 5 6v9M2 21h20M12 6v14m-2-5v1m4-1v1"/>',
  sound: '<path d="M3 9h4l6-5v16l-6-5H3zm13-1q4 4 0 8m3-11q6 7 0 14"/>',
  mute: '<path d="M3 9h4l6-5v16l-6-5H3zm13-1l6 8m0-8l-6 8"/>',
  rank: '<path d="M7 4h10v4q-.5 6-5 7-4.5-1-5-7zm0 2H3q0 5 5 5m9-5h4q0 5-5 5M12 15v5m-5 1h10"/>',
  seal: '<path d="M12 1l3 7 6 4-6 4-3 7-3-7-6-4 6-4z"/><path d="M12 6l2 6-2 6-2-6z" fill="currentColor"/>',
}
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
  shapes[k] +
  '</svg>'
export const tile = (n, alt = false) =>
  '<span aria-hidden="true" class="tile' +
  (alt ? ' old' : '') +
  '" style="background-position:' +
  ((n % 4) * 100) / 3 +
  '% ' +
  ((n >> 2) * 100) / 3 +
  '%"></span>'
export const by = (id) => document.getElementById(id)
export function content(el, text) {
  if (el.textContent !== String(text)) el.textContent = text
}
export const clicker = (k, label, css = '', attr = '') =>
  '<button class="' + css + '" data-key="' + k + '" ' + attr + '>' + label + '</button>'
