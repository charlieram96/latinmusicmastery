// Local stand-in for the canvas runtime, used only for screenshots while iterating.
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {} }
    setState(patch) { Object.assign(this.state, typeof patch === 'function' ? patch(this.state) : patch); this.__render() }
    forceUpdate() { this.__render() }
  }
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g
  function lookup(path, scopes) {
    if (path === 'true') return true
    if (path === 'false') return false
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path)
    const parts = path.split('.')
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (parts[0] in scopes[i]) { let v = scopes[i]; for (const k of parts) v = v == null ? undefined : v[k]; return v }
    }
    return undefined
  }
  function render(node, scopes, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(node.nodeValue.replace(HOLE, (_, p) => { const v = lookup(p, scopes); return v == null ? '' : v }))); return }
    if (node.nodeType !== 1) return
    const tag = node.tagName.toLowerCase()
    if (tag === 'sc-for') {
      const list = lookup(node.getAttribute('list').replace(HOLE, '$1').trim(), scopes) || []
      const as = node.getAttribute('as') || 'item'
      list.forEach((item, i) => node.childNodes.forEach((c) => render(c, scopes.concat([{ [as]: item, $index: i }]), out)))
      return
    }
    if (tag === 'sc-if') {
      if (lookup(node.getAttribute('value').replace(HOLE, '$1').trim(), scopes)) node.childNodes.forEach((c) => render(c, scopes, out))
      return
    }
    const el = node.cloneNode(false)
    for (const a of Array.from(node.attributes)) {
      const whole = a.value.match(/^\{\{\s*([^}]+?)\s*\}\}$/)
      if (whole) {
        const v = lookup(whole[1], scopes)
        el.removeAttribute(a.name)
        if (typeof v === 'function') el.addEventListener(a.name.slice(2).toLowerCase(), v)
        else if (v === true) el.setAttribute(a.name, '')
        else if (v != null && v !== false) el.setAttribute(a.name, v)
      } else if (HOLE.test(a.value)) { HOLE.lastIndex = 0; el.setAttribute(a.name, a.value.replace(HOLE, (_, p) => { const v = lookup(p, scopes); return v == null ? '' : v })) }
    }
    node.childNodes.forEach((c) => render(c, scopes, el))
    out.appendChild(el)
  }
  document.addEventListener('DOMContentLoaded', () => {
    const xdc = document.querySelector('x-dc'), script = document.querySelector('script[data-dc-script]')
    const helmet = xdc.querySelector('helmet')
    if (helmet) { Array.from(helmet.children).forEach((c) => document.head.appendChild(c)); helmet.remove() }
    const tpl = xdc.cloneNode(true)
    const Component = new Function('DCLogic', script.textContent + '\nreturn Component')(DCLogic)
    const props = {}
    new URLSearchParams(location.search).forEach((v, k) => { props[k] = v === 'true' ? true : v === 'false' ? false : v })
    const inst = new Component(props)
    inst.props = props
    inst.__render = () => { const f = document.createDocumentFragment(); tpl.childNodes.forEach((c) => render(c, [inst.renderVals()], f)); xdc.replaceChildren(f) }
    inst.__render()
    if (inst.componentDidMount) inst.componentDidMount()
    window.__dc = inst
  })
})()
