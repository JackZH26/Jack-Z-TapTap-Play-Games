const tags = new Set('button small span div h2 h3 p b i em hr strong br'.split(' '))

export function display(target, layout) {
  const frag = document.createDocumentFragment(),
    stack = [frag]
  for (const token of layout.split(/(<\/?[a-z][a-z0-9]*(?: [^<>]*)?>)/g)) {
    if (!token) {
      continue
    }
    const parent = stack.at(-1)
    const m = token.match(/^<(\/?)([a-z][a-z0-9]*)(?: [^<>]*)?>$/)
    if (!m || !tags.has(m[2])) {
      parent.append(document.createTextNode(token))
      continue
    }
    const tag = m[2]
    if (m[1]) {
      parent.localName === tag && stack.pop()
      continue
    }
    const el = document.createElement(tag)
    for (const [, key, value] of token.matchAll(/ (class|data-act|id)="([a-zA-Z0-9 _-]*)"/g)) {
      el.setAttribute(key, value)
    }
    parent.append(el)
    'br' !== tag && 'hr' !== tag && stack.push(el)
  }
  const actions = frag.lastElementChild
  if ('panel' === target.id && actions?.classList.contains('actions')) {
    const content = document.createElement('div')
    content.className = 'instruments'
    actions.remove()
    content.append(frag)
    target.replaceChildren(content, actions)
  } else {
    target.replaceChildren(frag)
  }
}
