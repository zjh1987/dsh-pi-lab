import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('..', import.meta.url))
const read = (name) => fs.readFileSync(path.join(dir, name), 'utf8')
const exists = (name) => fs.existsSync(path.join(dir, name))

const manifest = JSON.parse(read('package.json'))
const zh = JSON.parse(read('locale/zh.json'))
const en = JSON.parse(read('locale/en.json'))

const checks = []
const check = (label, ok, detail) => checks.push({ label, ok: Boolean(ok), detail: detail || '' })

check('manifest name/version', manifest.name === '@local/dsh-pi-lab' && manifest.version === '1.0.0')
check('manifest license', manifest.license === 'MIT')
check('manifest repository', String(manifest.repository?.url || '').includes('github.com/zjh1987/dsh-pi-lab'))
check('bundle patch declared', manifest.dsh?.bundle?.patch === './cordis.patch.yml')
check('client platform web', manifest.dsh?.client?.platform === 'web')
check('exports client', manifest.exports?.['./client'] === './client.js')
check('exports icon', manifest.exports?.['./icon'] === './icon.svg')
check('files lists knowledge', (manifest.files || []).includes('knowledge.js'))
check('zh title', typeof zh.meta?.title === 'string' && zh.meta.title.length > 0)
check('en title', typeof en.meta?.title === 'string' && en.meta.title.length > 0)
check('zh detail declared', zh.meta?.detail === 'docs/DETAIL.zh.md')
check('en detail declared', en.meta?.detail === 'docs/DETAIL.md')
check('zh detail exists', exists(zh.meta.detail))
check('en detail exists', exists(en.meta.detail))
check('zh detail one image', (read(zh.meta.detail).match(/!\[/g) || []).length === 1)
check('en detail one image', (read(en.meta.detail).match(/!\[/g) || []).length === 1)

const icon = read('icon.svg')
check('icon svg', icon.trimStart().startsWith('<svg') && icon.trimEnd().endsWith('</svg>'))
check('icon size', fs.statSync(path.join(dir, 'icon.svg')).size < 256 * 1024)
check('icon no script', !/<script|onload=|onclick=/i.test(icon))
const preview = read('docs/preview.svg')
check('preview viewBox 640x300', /width="640"\s+height="300"\s+viewBox="0 0 640 300"/.test(preview))
check('preview no text element', !/<text|<foreignObject|<script/i.test(preview))
check('preview size < 1MiB', fs.statSync(path.join(dir, 'docs/preview.svg')).size < 1024 * 1024)

check('patch row', read('cordis.patch.yml').includes("name: '@local/dsh-pi-lab'"))
check('no harness client imports', !/require\('@deepseek-ai\/dsh-client/.test(read('client.js')))
check('no jsx', !/<[A-Z][A-Za-z]+[\s/>]/.test(read('client.js')))
check('no document.body append', !/document\.body\.appendChild\((?!area)/.test(read('client.js')))

for (const file of ['LICENSE', 'README.md', 'README.zh.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'SECURITY.md', 'docs/ARCHITECTURE.md', '.github/workflows/ci.yml']) {
  check(`docs file ${file}`, exists(file))
}

let failed = 0
for (const item of checks) {
  if (!item.ok) failed += 1
  console.log(`${item.ok ? 'PASS' : 'FAIL'} ${item.label}${item.detail ? ` — ${item.detail}` : ''}`)
}
console.log(`\n${checks.length - failed}/${checks.length} passed`)
process.exit(failed === 0 ? 0 : 1)
