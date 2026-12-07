import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('..', import.meta.url))
const source = fs.readFileSync(path.join(dir, 'client.js'), 'utf8')

function dictKeys(startMarker, endMarker) {
  const start = source.indexOf(startMarker)
  const end = source.indexOf(endMarker, start)
  const block = source.slice(start, end)
  const keys = []
  for (const match of block.matchAll(/^\s*'([a-zA-Z0-9_.-]+)':/gm)) keys.push(match[1])
  return keys
}

const zhKeys = dictKeys('const zh = {', 'const en = {')
const enKeys = dictKeys('const en = {', '// ── wire helpers')
const used = new Set()
for (const match of source.matchAll(/\btr\('([^']+)'/g)) used.add(match[1])
for (const match of source.matchAll(/\btr\(`([a-zA-Z0-9_.-]+)\$\{/g)) {
  const prefix = match[1]
  for (const key of zhKeys) if (key.startsWith(prefix)) used.add(key)
}
for (const key of ['review.error', 'review.warn', 'review.info']) used.add(key)
for (const key of ['nav.overview', 'nav.connection', 'nav.hardware', 'nav.toolchain', 'nav.projects', 'nav.review', 'nav.assistant', 'nav.chat']) used.add(key)

const missingZh = [...used].filter((key) => !zhKeys.includes(key))
const missingEn = [...used].filter((key) => !enKeys.includes(key))
const dupZh = zhKeys.filter((key, index) => zhKeys.indexOf(key) !== index)
const dupEn = enKeys.filter((key, index) => enKeys.indexOf(key) !== index)
const onlyInZh = zhKeys.filter((key) => !enKeys.includes(key))
const onlyInEn = enKeys.filter((key) => !zhKeys.includes(key))

console.log(`dictionary keys: zh=${zhKeys.length} en=${enKeys.length} used=${used.size}`)
console.log(`missing zh: ${missingZh.length ? missingZh.join(', ') : 'none'}`)
console.log(`missing en: ${missingEn.length ? missingEn.join(', ') : 'none'}`)
console.log(`duplicates zh: ${dupZh.join(', ') || 'none'} | en: ${dupEn.join(', ') || 'none'}`)
console.log(`imbalanced: only-zh=${onlyInZh.join(', ') || 'none'} | only-en=${onlyInEn.join(', ') || 'none'}`)

let loaded = null
const styleTags = []
globalThis.window = { __ModuleLoader__: { load: (definition) => { loaded = definition } } }
globalThis.document = {
  createElement: () => ({
    dataset: {},
    textContent: '',
    style: {},
    setAttribute() {},
    appendChild() {},
    remove() { styleTags.pop() },
    select() {},
    addEventListener() {},
    removeEventListener() {},
    focus() {},
  }),
  head: { appendChild: (tag) => styleTags.push(tag) },
  body: { appendChild() {}, removeChild() {}, style: {} },
  activeElement: null,
  addEventListener() {},
  removeEventListener() {},
}

const noop = () => {}
const fakeReact = {
  createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
  useState: (value) => [typeof value === 'function' ? value() : value, noop],
  useEffect: noop,
  useCallback: (fn) => fn,
  useRef: (value) => ({ current: value }),
  useMemo: (fn) => fn(),
  createContext: (value) => ({ value }),
  useContext: (context) => context.value,
  Fragment: 'fragment',
}

await import(new URL('../client.js', import.meta.url).href)

const checks = []
checks.push(['bundle id', loaded?.id === '@local/dsh-pi-lab'])

const registrations = []
const dictionaries = []
const ctx = {
  effect: (factory) => { const dispose = factory(); return dispose || noop },
  get: () => undefined,
  locale: {
    register: (ns, dicts) => { dictionaries.push({ ns, dicts }); return noop },
    bind: (ns) => (key) => (ns === 'piLab' ? key : key),
    getLocale: () => ({ active: 'zh', locales: [], revision: 1 }),
    subscribe: () => noop,
  },
  slots: {
    inject: (key, callback) => { callback(); return noop },
    register: (options, component) => {
      registrations.push({ options, component })
      return noop
    },
  },
}

loaded.factory((name) => {
  if (name === 'react') return fakeReact
  throw new Error(`unexpected require(${name})`)
}).apply(ctx)

const launcher = registrations.find((item) => item.options.id === 'pi-lab-launcher')
const dock = registrations.find((item) => item.options.id === 'pi-lab-dock')
const overlay = registrations.find((item) => item.options.id === 'pi-lab-workbench')

checks.push(['launcher slot', launcher?.options.name === 'sidebar.footer.action'])
checks.push(['launcher component', typeof launcher?.component === 'function'])
checks.push(['dock slot', dock?.options.name === 'conversation.composer.dock'])
checks.push(['dock component', typeof dock?.component === 'function'])
checks.push(['overlay slot', overlay?.options.name === 'shell.overlay'])
checks.push(['overlay component', typeof overlay?.component === 'function'])
checks.push(['overlay paint order', overlay?.options.order < 0])
checks.push(['dictionary registered', dictionaries.length === 1 && dictionaries[0].ns === 'piLab'])
checks.push(['dictionary balanced', zhKeys.length === enKeys.length])
checks.push(['no missing zh keys', missingZh.length === 0])
checks.push(['no missing en keys', missingEn.length === 0])
checks.push(['no duplicate keys', dupZh.length === 0 && dupEn.length === 0])
checks.push(['style tag injected', styleTags.length === 1])
checks.push(['no JSX in bundle', !/<[A-Z][A-Za-z]+[\s/>]/.test(source.replace(/<!--[\s\S]*?-->/g, ''))])

let failed = 0
for (const [label, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`)
  if (!ok) failed += 1
}
process.exit(failed === 0 ? 0 : 1)
