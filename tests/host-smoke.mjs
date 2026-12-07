import { apply } from '../index.js'
import { RECIPES, renderRecipe } from '../knowledge.js'

const captured = { tool: null, route: null, prompt: null }

const tools = { register: (definition) => { captured.tool = definition; return () => {} } }
const webServer = {
  getOrigin: () => 'http://127.0.0.1:50533',
  register: (route) => { captured.route = route; return () => {} },
}
const systemPrompt = { section: (section) => { captured.prompt = section; return () => {} } }
const logger = { warn: () => {} }

const fakeCtx = {
  inject(deps, callback) {
    const services = { tools, webServer, systemPrompt }
    const context = { effect: (fn) => { fn(); return () => {} }, get: () => undefined, ...services }
    for (const dep of deps) {
      if (!services[dep]) throw new Error(`unknown dependency ${dep}`)
      context[dep] = services[dep]
    }
    callback(context)
  },
  get: () => undefined,
  logger,
}

apply(fakeCtx)

const checks = [
  ['tool registered', captured.tool?.name === 'pi_lab'],
  ['tool has execute', typeof captured.tool?.execute === 'function'],
  ['tool action enum', Array.isArray(captured.tool?.parameters?.properties?.action?.enum)],
  ['chat actions excluded from tool', !captured.tool?.parameters?.properties?.action?.enum.includes('chat.send')],
  ['route path', captured.route?.path === '/dsh-pi-lab/api'],
  ['route exact', captured.route?.kind === 'exact'],
  ['route handler', typeof captured.route?.handler === 'function'],
  ['prompt section', captured.prompt?.name === 'pi-lab' && typeof captured.prompt?.text === 'string'],
  ['recipes render without wiring', RECIPES.every((recipe) => Array.isArray(renderRecipe(recipe).wiring))],
  ['recipes render files', RECIPES.every((recipe) => Object.keys(renderRecipe(recipe).files).length > 0)],
  ['placeholders substituted', renderRecipe(RECIPES.find((recipe) => recipe.id === 'blink')).files['main.py'].includes('LED(17)')],
]

let failed = 0
for (const [label, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`)
  if (!ok) failed += 1
}
process.exit(failed === 0 ? 0 : 1)
