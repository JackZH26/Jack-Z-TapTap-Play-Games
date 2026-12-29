// Compact icons are drawn in the light palette with a charcoal keyline.
const shapes = {
  storm:
    '<path fill="#62d0ff" d="M8 25C-1 21 2 12 10 12C13 0 29 1 30 13C40 13 40 26 31 26Z"/><path fill="#edff40" d="M18 16L11 29H18L17 38L30 22H23L27 16Z"/>',
  snow: '<g stroke="#2288aa" stroke-width="3.6" fill="none"><path d="M20 3V37M5 11L35 29M5 29L35 11M14 7L20 12L26 7M14 33L20 28L26 33M5 17L13 16L11 9M5 23L13 24L11 31M35 17L27 16L29 9M35 23L27 24L29 31"/></g>',
  rain: '<path fill="#ace5ff" d="M8 24C-1 21 2 12 10 12C13 0 29 1 30 13C40 13 40 24 31 24Z"/><path stroke="#258fba" stroke-width="4" d="M13 28L9 34M22 28L18 36M31 28L28 33"/>',
  wind: '<path fill="none" stroke="#338c80" stroke-width="4" d="M5 13H20C28 13 24 2 18 6M3 20H31C38 20 37 12 32 11M9 27H24C32 27 29 37 24 35"/>',
  oil: '<path fill="#5bcffe" d="M20 2Q25 9 31 17A14 14 0 1 1 9 17Z"/><path stroke="#fbf9e8" stroke-width="4" d="M14 21Q11 27 16 29" fill="none"/>',

  pack: '<path fill="#b37834" d="M12 12V8Q20 1 28 8V13H24V10Q20 7 16 10V13Z"/><rect fill="#e19c46" x="6" y="12" width="28" height="24" rx="7"/><path fill="#ffcd65" d="M6 21V14Q6 9 12 9H28Q34 9 34 15V21Q20 27 6 21Z"/><rect fill="#ddff26" x="17" y="19" width="6" height="8" rx="2"/><path stroke="#fff1b3" d="M12 29H28"/>',
  pause: '<rect x="9" y="7" width="8" height="26" rx="3"/><rect x="23" y="7" width="8" height="26" rx="3"/>',
  hp: '<path fill="#ff6497" d="M20 35C-12 14 11 -2 20 12C31 -2 52 15 20 35Z"/><path stroke="#fff5d6" fill="none" d="M10 17Q10 13 14 13"/>',
  flame:
    '<path fill="#ff8031" d="M11 34Q1 27 11 14L14 19Q20 15 18 3Q30 10 28 21L32 17Q40 37 20 37Z"/><path fill="#fff1a2" stroke="none" d="M20 35Q10 32 19 23L21 16Q34 30 20 35"/>',
  paw: '<g fill="#73dfc1"><ellipse cx="7" cy="18" rx="4" ry="5"/><ellipse cx="15" cy="10" rx="4" ry="6"/><ellipse cx="26" cy="10" rx="4" ry="6"/><ellipse cx="34" cy="18" rx="4" ry="5"/><path d="M8 30Q20 7 32 30Q34 37 24 35L19 34Q5 39 8 30Z"/></g>',
  open: '<path d="M20 4V31Q18 40 12 32" fill="none" stroke="var(--ink)" stroke-width="3"/><path fill="#d8ff18" d="M2 21Q20 -9 38 21Q32 17 29 22Q20 17 12 22Q7 18 2 21Z"/><path fill="none" d="M12 22Q13 12 20 7Q27 12 29 22"/>',
  closed:
    '<g transform="rotate(32 20 20)"><path d="M20 3V32Q19 39 13 34" stroke="var(--ink)" stroke-width="3" fill="none"/><path fill="#d8ff18" d="M20 4L26 28H14Z"/><path d="M16 19H24" stroke="#ff70ac" stroke-width="3"/></g>',
  book: '<path fill="#fef4db" d="M7 6H32V34H10Q5 33 5 29V9Z"/><path fill="#8fd694" d="M7 4H32V29H8L5 31V8Z"/><path d="M11 4V29M14 24L25 12"/><path fill="#ddff3b" d="M16 21Q13 13 27 10Q26 22 16 21Z"/>',
  moon: '<path fill="#e2ff40" d="M26 4A16 16 0 1 0 36 25A14 14 0 0 1 26 4Z"/><path d="M30 7L32 12L37 14L32 16L30 21L28 16L23 14L28 12Z" fill="#fff9d6"/>',
  shield:
    '<path d="M5 10L20 4L35 10Q35 28 20 36Q5 28 5 10Z" fill="#3cc5ff"/><path d="M20 8V31Q30 25 30 13Z" fill="#ffeb91"/>',
  leaf: '<path fill="#deb54b" d="M5 32Q3 10 35 5Q36 33 5 32Z"/><path d="M3 35L26 14M15 24L15 16M15 24L24 24" fill="none"/>',
}
export const icon = (name) =>
  '<svg class="ico" aria-hidden="true" viewBox="0 0 40 40" fill="#fff4cd" stroke="var(--ink)" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.25">' +
  shapes[name] +
  '</svg>'
export const token = (n) =>
  '<b aria-hidden="true" class="item" style="background-position:' +
  (((n - 1) % 8) * 100) / 7 +
  '% ' +
  Math.floor((n - 1) / 8) * 12.5 +
  '%"></b>'
export const badge = (v) =>
  v.kind === 'mob'
    ? icon('closed')
    : v.kind === 'friend'
      ? token(49 + v.face)
      : v.kind === 'fire'
        ? icon('flame')
        : v.kind === 'post'
          ? token(40)
          : token(v.kind === 'bell' ? 48 : v.id === 45 ? 37 : v.id === 46 ? 38 : v.id)
export function dress() {
  for (const [n, i] of [
    ['pause', 'pause'],
    ['pack', 'pack'],
    ['stick', 'paw'],
  ]) {
    const el = document.getElementById(n)
    if (n !== 'stick') el.setAttribute('aria-label', el.textContent)
    if (n === 'stick') document.getElementById('thumb').innerHTML = icon(i)
    else el.innerHTML = icon(i)
  }
  const seeds = document.getElementById('sparks')
  for (let i = 0; i < 23; i++) {
    const el = document.createElement('i')
    el.style.cssText =
      'left:' +
      (7 + ((27 * i) % 87)) +
      '%;animation-delay:-' +
      i * 0.77 +
      's;animation-duration:' +
      (5 + (i % 6)) +
      's'
    seeds.append(el)
  }
}
