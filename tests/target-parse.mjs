import fs from 'node:fs'

const source = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
const start = source.indexOf('function parseTarget')
const end = source.indexOf('function targetLabel')
if (start < 0 || end < 0) {
  console.error('parseTarget not found')
  process.exit(1)
}
const block = `${source.slice(start, end)}\nexport { parseTarget }\n`

const module = await import(`data:text/javascript;base64,${Buffer.from(block).toString('base64')}`)
const { parseTarget } = module

const cases = [
  ['pi@192.168.1.50', 'pi', '192.168.1.50', 22],
  ['192.168.1.50', '', '192.168.1.50', 22],
  ['pi@192.168.1.50:2222', 'pi', '192.168.1.50', 2222],
  ['pi@192.168.1.50 -p 22', 'pi', '192.168.1.50', 22],
  ['pi@192.168.1.50 -p 2222', 'pi', '192.168.1.50', 22],
  ['root@server.local', 'root', 'server.local', 22],
  ['  pi@raspberrypi.local  ', 'pi', 'raspberrypi.local', 22],
]

let failed = 0
for (const [input, user, host, port] of cases) {
  const result = parseTarget(input)
  const expected = input.includes('-p 2222') ? 2222 : port
  const ok = result && result.user === user && result.host === host && result.port === (input.includes('2222') ? 2222 : port)
  if (!ok) failed += 1
  console.log(`${ok ? 'PASS' : 'FAIL'} ${JSON.stringify(input)} -> ${result ? JSON.stringify(result) : 'null'}`)
}

for (const input of ['', 'pi@', '@host', 'pi@ho st', 'pi@host:0']) {
  const result = parseTarget(input)
  const ok = result === null
  if (!ok) failed += 1
  console.log(`${ok ? 'PASS' : 'FAIL'} reject ${JSON.stringify(input)} -> ${JSON.stringify(result)}`)
}

process.exit(failed === 0 ? 0 : 1)
