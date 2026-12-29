// Tiny vocabulary shared by the game's illustrated buttons and folios.
// Emit nodes directly. Links, event handlers, external sources, stylesheets
// and arbitrary attributes are not part of the vocabulary.
const tags = new Set(
  'article b br button div h2 i input kbd label nav output p section small span strong'.split(' '),
)
const vector = new Set(['svg', 'line', 'path', 'polyline'])
const svgNS = 'http://www.w3.org/2000/svg'
const properties = new Set(
  'aria-hidden aria-label aria-pressed class role aria-live data-key data-level data-magnify data-strike disabled id min max value tabindex title'.split(
    ' ',
  ),
)
const drawing = new Set(
  'x1 x2 y1 y2 d points viewBox preserveAspectRatio stroke-linecap stroke-linejoin stroke-width'.split(' '),
)
function property(el, k, v) {
  if (k === 'style') {
    for (const field of v.split(';')) {
      const [key, value] = field.split(':')
      if (!value) continue
      if (
        (/^(?:color|--tier)$/.test(key) && /^#[a-f0-9]{3,8}$/i.test(value)) ||
        (/^(?:background-position|width|--sprite)$/.test(key) && /^[0-9. %+-]+$/.test(value))
      )
        el.style.setProperty(key, value)
    }
  } else if (k === 'type' && v === 'range') el.type = 'range'
  else if (properties.has(k) || drawing.has(k)) el.setAttribute(k, v)
  else if ((k === 'fill' || k === 'stroke') && /^(?:none|currentColor|#[a-f0-9]{3,8})$/i.test(v))
    el.setAttribute(k, v)
}
export function panel(host, layout) {
  const root = document.createDocumentFragment(),
    stack = [root]
  for (const piece of layout.matchAll(/<\/?([a-z][a-z0-9]*)([^<>]*)>|[^<]+|</g)) {
    const [token, tag, attrs] = piece
    const parent = stack.at(-1)
    if (!tag) {
      parent.append(document.createTextNode(token))
      continue
    }
    if (token.startsWith('</')) {
      if (stack.length > 1 && parent.localName === tag) stack.pop()
      continue
    }
    if (!tags.has(tag) && !vector.has(tag)) continue
    const element = vector.has(tag) ? document.createElementNS(svgNS, tag) : document.createElement(tag)
    for (const match of attrs.matchAll(/\s([a-zA-Z][\w-]*)(?:="([^"]*)")?/g))
      property(element, match[1], match[2] || '')
    parent.append(element)
    if (tag !== 'br' && tag !== 'input' && !attrs.endsWith('/')) stack.push(element)
  }
  host.replaceChildren(root)
}
export function retryButton(label, key) {
  const b = document.createElement('button')
  b.className = 'plaque'
  b.textContent = label
  b.dataset.key = key
  return b
}
