/**
 * Pi Lab — Host half.
 *
 * One operation surface for two callers: the `pi_lab` agent tool and the
 * same-origin JSON endpoint behind the full-screen Pi Lab panel. Both reach the
 * user's Raspberry Pi 5 through the local OpenSSH client (or plink/sshpass when
 * a password profile asks for it), so no extra port is opened on the Pi.
 *
 * Nothing here trusts the network: the HTTP route checks a plugin header, the
 * Host/site headers, and the page origin exactly like the other local plugins.
 * Dangerous shell commands return CONFIRM_REQUIRED until the caller confirms.
 */
import { promises as fsp } from 'node:fs'
import { spawn } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'
import os from 'node:os'
import { randomUUID } from 'node:crypto'
import {
  PINOUT,
  PACKS,
  MODULES,
  MODULE_MAP,
  RECIPES,
  RECIPE_MAP,
  renderTemplate,
  renderRecipe,
  reviewDesign,
} from './knowledge.js'

const API_PATH = '/dsh-pi-lab/api'
const API_HEADER = 'x-dsh-pi-lab'
const TOOL_NAME = 'pi_lab'
const MAX_BODY_BYTES = 2 * 1024 * 1024
const MAX_OUTPUT_BYTES = 256 * 1024
const MAX_FILE_BYTES = 512 * 1024
const MAX_PROJECT_FILES = 60
const MAX_EXPERIMENTS = 400

const PROJECT_NAME = /^[a-z0-9][a-z0-9._-]{0,40}$/
const SAFE_RELATIVE = /^[A-Za-z0-9._/-]{1,120}$/

const DANGER_PATTERNS = [
  { re: /\brm\s+(-[a-z]*[rf][a-z]*\s+)+(?:\/|\$HOME|~)(?:\s|$)/i, why: '递归删除根目录或主目录' },
  { re: /\bmkfs(?:\.[a-z0-9]+)?\b/i, why: '格式化文件系统' },
  { re: /\bdd\b[^\n]*\bof=\/dev\//i, why: '直接写块设备' },
  { re: /\b(?:shutdown|poweroff|halt)\b/i, why: '关机' },
  { re: /\breboot\b/i, why: '重启开发板' },
  { re: />\s*\/boot\/firmware\/config\.txt/i, why: '覆盖引导配置' },
  { re: /\bchmod\s+-R\s+777\s+\//i, why: '修改根目录权限' },
  { re: /\b(?:curl|wget)\b[^\n]*\|\s*(?:sudo\s+)?(?:ba)?sh\b/i, why: '把网络脚本直接交给 shell' },
]

class LabError extends Error {
  constructor(code, message, status = 400, extra = null) {
    super(message)
    this.name = 'LabError'
    this.code = code
    this.status = status
    this.extra = extra
  }
}

// ── small utilities ─────────────────────────────────────────────────────────

const bi = (zh, en) => ({ zh, en })

function expandHome(value) {
  if (typeof value !== 'string') return ''
  if (value === '~') return os.homedir()
  if (value.startsWith('~/') || value.startsWith('~\\')) return path.join(os.homedir(), value.slice(2))
  return value
}

function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`
}

function truncate(text, limit) {
  const value = String(text ?? '')
  return value.length > limit ? `${value.slice(0, limit)}\n…（输出已截断）` : value
}

function stateDir() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'pi-lab')
}

async function pathExists(target) {
  try {
    await fsp.stat(target)
    return true
  } catch {
    return false
  }
}

async function readJson(file, fallback) {
  try {
    const raw = await fsp.readFile(file, 'utf8')
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

async function writeJsonAtomic(file, value) {
  await fsp.mkdir(path.dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`
  await fsp.writeFile(temp, JSON.stringify(value, null, 2), 'utf8')
  await fsp.rename(temp, file)
  if (process.platform !== 'win32') {
    await fsp.chmod(file, 0o600).catch(() => {})
  }
}

function sendJson(res, status, payload) {
  if (res.headersSent) return
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(body)
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new LabError('TOO_LARGE', '请求体超过 2MB 限制', 413))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        resolve(text.trim() === '' ? {} : JSON.parse(text))
      } catch {
        reject(new LabError('BAD_JSON', '请求体不是合法的 JSON'))
      }
    })
    req.on('error', (error) => reject(error))
  })
}

function hostAndPort(value) {
  if (typeof value !== 'string' || value === '') return null
  if (value.startsWith('[')) {
    const end = value.indexOf(']')
    if (end < 0) return null
    return { hostname: value.slice(1, end), port: value.slice(end + 1).replace(/^:/, '') }
  }
  const index = value.lastIndexOf(':')
  if (index > 0 && /^\d+$/.test(value.slice(index + 1))) {
    return { hostname: value.slice(0, index), port: value.slice(index + 1) }
  }
  return { hostname: value, port: '' }
}

function isLoopbackHostname(name) {
  return name === 'localhost' || name === '127.0.0.1' || name === '::1' || name.endsWith('.localhost')
}

function createAuthorizer(expectedOrigin) {
  let expected = null
  try {
    if (typeof expectedOrigin === 'string' && expectedOrigin !== '') expected = new URL(expectedOrigin)
  } catch {
    expected = null
  }
  return function authorize(req) {
    if (req.headers[API_HEADER] !== '1') return false
    const host = hostAndPort(req.headers.host)
    if (host !== null) {
      const trustedHost = expected !== null && host.hostname === expected.hostname
        && (host.port === '' || expected.port === '' || host.port === expected.port)
      if (!isLoopbackHostname(host.hostname) && !trustedHost) return false
    }
    const origin = req.headers.origin
    if (typeof origin === 'string' && origin !== '') {
      if (origin.trim().toLowerCase() !== 'null') {
        let parsed
        try {
          parsed = new URL(origin)
        } catch {
          return false
        }
        const sameAsPage = expected !== null && parsed.origin === expected.origin
        const shell = parsed.protocol === 'dsh-app:' || parsed.protocol === 'file:'
        if (!sameAsPage && !shell && !isLoopbackHostname(parsed.hostname)) return false
      }
    }
    const site = req.headers['sec-fetch-site']
    if (typeof site === 'string' && site !== '' && site !== 'same-origin' && site !== 'none') return false
    return true
  }
}

// ── profiles ────────────────────────────────────────────────────────────────

function profilesFile() {
  return path.join(stateDir(), 'profiles.json')
}

async function loadStore() {
  const data = await readJson(profilesFile(), null)
  return {
    activeId: data && typeof data.activeId === 'string' ? data.activeId : null,
    profiles: data && Array.isArray(data.profiles) ? data.profiles.filter((item) => item && typeof item.id === 'string') : [],
  }
}

async function saveStore(store) {
  await writeJsonAtomic(profilesFile(), {
    activeId: store.activeId ?? null,
    profiles: store.profiles,
  })
}

function publicProfile(profile) {
  if (!profile) return null
  const { password, ...rest } = profile
  return { ...rest, hasPassword: typeof password === 'string' && password !== '' }
}

/**
 * Parse what the user actually has: `user@192.168.1.50`, `192.168.1.50`,
 * `user@host:2222`, a plain `~/.ssh/config` alias, or `user@host -p 2222`.
 * Everything else (port, key, identity) is left to the local OpenSSH client.
 */
function parseTarget(raw) {
  let text = String(raw ?? '').trim()
  if (text === '') return null
  const sshPrefixed = /^ssh\s+/i.test(text)
  text = text.replace(/^ssh\s+/i, '').replace(/^"|"$/g, '').trim()
  let flagPort = 0
  const flagPortMatch = /\s-p\s+(\d{1,5})\s*$/.exec(text)
  if (flagPortMatch) {
    flagPort = Number(flagPortMatch[1])
    text = text.slice(0, flagPortMatch.index).trim()
  }
  if (sshPrefixed || /\s/.test(text)) {
    const trimmed = text.replace(/\s+-(?:i|l|o)\s+\S+\s*$/, '').trim()
    const only = /^(?:\d{1,3}\.){3}\d{1,3}$|^[A-Za-z0-9._\-]+@[A-Za-z0-9._\-]+(?::\d+)?$|^[A-Za-z0-9._\-]+$/.test(trimmed)
    if (!only) return null
  }
  const beforeSpace = text.split(/\s+/)[0] || ''
  if (beforeSpace !== '') text = beforeSpace
  let user = ''
  let rest = text
  const at = text.lastIndexOf('@')
  if (at > 0) {
    user = text.slice(0, at)
    rest = text.slice(at + 1)
  }
  let host = rest
  let port = 22
  const bracketed = /^\[(.+)\](?::(\d+))?$/.exec(rest)
  if (bracketed) {
    host = bracketed[1]
    if (bracketed[2]) port = Number(bracketed[2])
  } else if (rest.split(':').length === 2 && /^\d+$/.test(rest.split(':')[1])) {
    const [name, value] = rest.split(':')
    host = name
    port = Number(value)
  }
  if (flagPort > 0) port = flagPort
  host = host.replace(/\/+$/, '')
  if (host === '' || !/^[A-Za-z0-9._:\-[\]]+$/.test(host)) return null
  if (user !== '' && !/^[A-Za-z0-9._\-]+$/.test(user)) return null
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null
  return { user, host, port }
}

function targetLabel(profile) {
  if (!profile) return ''
  if (profile.mode === 'alias') return profile.host
  const base = profile.user ? `${profile.user}@${profile.host}` : profile.host
  return Number(profile.port) && Number(profile.port) !== 22 ? `${base}:${profile.port}` : base
}

function normalizeProfileInput(input) {
  const value = input && typeof input === 'object' ? input : {}
  const rawTarget = String(value.target ?? '').trim()
  const parsed = rawTarget === '' ? null : parseTarget(rawTarget)
  const looksLikeAlias = parsed !== null
    && rawTarget.indexOf('@') < 0
    && !rawTarget.includes(':')
    && !/^(?:\d{1,3}\.){3}\d{1,3}$/.test(parsed.host)
    && !value.user
    && !value.port
  const mode = value.mode === 'alias' || looksLikeAlias ? 'alias' : (value.mode === 'ssh' ? 'ssh' : 'ssh')
  let host = parsed ? parsed.host : String(value.host ?? '').trim()
  const user = parsed ? parsed.user : String(value.user ?? '').trim()
  const port = parsed ? parsed.port : Number(value.port ?? 22)
  if (host === '' && rawTarget !== '') host = rawTarget
  if (host === '') throw new LabError('PROFILE_TARGET', '请输入连接目标，例如 pi@192.168.1.50')
  if (host.length > 255) throw new LabError('PROFILE_TARGET', '主机名过长')
  const name = String(value.name ?? '').trim() || (user ? `${user}@${host}` : host)
  if (name.length > 80) throw new LabError('PROFILE_NAME', '名称过长')
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new LabError('PROFILE_PORT', '端口必须在 1–65535 之间')
  if (user.length > 64) throw new LabError('PROFILE_USER', '用户名过长')
  const keyPath = String(value.keyPath ?? '').trim()
  if (keyPath.length > 500) throw new LabError('PROFILE_KEY', '密钥路径过长')
  const remoteRoot = String(value.remoteRoot ?? '').trim()
  if (remoteRoot.length > 300) throw new LabError('PROFILE_ROOT', '远程目录过长')
  return { mode, host, name, port, user, keyPath, remoteRoot }
}

/** Build a profile from user@host without saving it, for a one-shot test. */
function transientProfile(rawTarget) {
  const parsed = parseTarget(rawTarget)
  if (!parsed) throw new LabError('PROFILE_TARGET', '无法识别连接目标，请用 用户名@IP 的形式，例如 pi@192.168.1.50')
  return {
    id: `transient-${parsed.host}-${parsed.port}`,
    mode: 'ssh',
    host: parsed.host,
    user: parsed.user,
    port: parsed.port,
    name: parsed.user ? `${parsed.user}@${parsed.host}` : parsed.host,
    keyPath: '',
    remoteRoot: '',
    password: '',
    transient: true,
  }
}

async function saveProfile(input) {
  const clean = normalizeProfileInput(input)
  const store = await loadStore()
  const requestedId = input && typeof input.id === 'string' ? input.id : ''
  const existing = requestedId === '' ? null : store.profiles.find((item) => item.id === requestedId)
  const id = existing ? existing.id : randomUUID()
  let password = existing && typeof existing.password === 'string' ? existing.password : ''
  if (input && input.clearPassword === true) password = ''
  else if (input && typeof input.password === 'string' && input.password !== '') password = input.password
  if (clean.mode === 'alias' && password !== '') {
    throw new LabError('PROFILE_ALIAS_PASSWORD', 'SSH 配置别名模式不支持保存密码：请改用密钥登录，或切换为 IP 模式')
  }
  const profile = {
    id,
    ...clean,
    password,
    createdAt: existing ? existing.createdAt : Date.now(),
    updatedAt: Date.now(),
  }
  const profiles = existing
    ? store.profiles.map((item) => (item.id === id ? profile : item))
    : [...store.profiles, profile]
  await saveStore({ activeId: store.activeId ?? id, profiles })
  remoteHomeCache.clear()
  return publicProfile(profile)
}

async function deleteProfile(id) {
  const store = await loadStore()
  const profiles = store.profiles.filter((item) => item.id !== id)
  const activeId = store.activeId === id ? (profiles[0]?.id ?? null) : store.activeId
  await saveStore({ activeId, profiles })
  connections.delete(id)
  return { activeId, profiles: profiles.map(publicProfile) }
}

async function activateProfile(id) {
  const store = await loadStore()
  if (!store.profiles.some((item) => item.id === id)) throw new LabError('PROFILE_UNKNOWN', '找不到这个连接配置')
  await saveStore({ ...store, activeId: id })
  return { activeId: id }
}

async function activeProfile() {
  const store = await loadStore()
  const profile = store.profiles.find((item) => item.id === store.activeId) ?? store.profiles[0]
  if (!profile) {
    throw new LabError('NO_PROFILE', '还没有连接目标：在 Pi Lab 的「连接」页输入 用户名@IP 并点「测试并连接」即可，测通后会自动保存', 409)
  }
  return profile
}

/** Every entry in ~/.ssh/config: Host aliases plus the HostName/User/Port hints. */
async function readSshConfigHosts() {
  const configPath = path.join(os.homedir(), '.ssh', 'config')
  let text = ''
  try {
    text = await fsp.readFile(configPath, 'utf8')
  } catch {
    return []
  }
  const hosts = []
  let current = null
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line === '' || line.startsWith('#')) continue
    const match = /^(\S+)\s+(.+)$/.exec(line)
    if (!match) continue
    const key = match[1].toLowerCase()
    const value = match[2].trim()
    if (key === 'host') {
      const alias = value.split(/\s+/)[0]
      if (alias === '' || alias.includes('*') || alias.includes('?')) {
        current = null
        continue
      }
      current = { alias, hostName: '', user: '', port: 22 }
      hosts.push(current)
    } else if (current) {
      if (key === 'hostname') current.hostName = value
      else if (key === 'user') current.user = value
      else if (key === 'port') current.port = Number(value) || 22
    }
  }
  return hosts.slice(0, 40)
}

/** Hosts already in known_hosts that answer on the SSH port — likely candidates. */
async function suggestLocalTargets() {
  const knownPath = path.join(os.homedir(), '.ssh', 'known_hosts')
  const hosts = new Set()
  try {
    const text = await fsp.readFile(knownPath, 'utf8')
    for (const line of text.split(/\r?\n/)) {
      if (line.trim() === '' || line.startsWith('#') || line.startsWith('|')) continue
      const first = line.split(/\s+/)[0] || ''
      for (const candidate of first.split(',')) {
        const host = candidate.replace(/^\[|\](?::\d+)?$/g, '').split(':')[0]
        if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) || host.endsWith('.local')) hosts.add(host)
      }
      if (hosts.size >= 24) break
    }
  } catch {
    return []
  }
  const results = await Promise.all([...hosts].map(async (host) => {
    const probe = await probePort(host, 22, 1200)
    return probe.ok ? host : null
  }))
  return results.filter(Boolean).slice(0, 12)
}

const connections = new Map()

function markConnection(profile, ok, message) {
  connections.set(profile.id, { ok, at: Date.now(), message: message ?? '' })
  return connections.get(profile.id)
}

function connectionView() {
  return Object.fromEntries([...connections.entries()])
}

// ── SSH transport ───────────────────────────────────────────────────────────

const probeCache = new Map()

function probeBinary(bin) {
  if (probeCache.has(bin)) return probeCache.get(bin)
  const promise = new Promise((resolve) => {
    let child
    try {
      child = spawn(bin, ['-V'], { windowsHide: true, stdio: 'ignore' })
    } catch {
      resolve(null)
      return
    }
    child.on('error', () => resolve(null))
    child.on('exit', () => resolve(bin))
  })
  probeCache.set(bin, promise)
  return promise
}

function sshOptions(profile) {
  const args = []
  if (profile.mode !== 'alias') {
    args.push('-p', String(profile.port || 22))
    if (profile.keyPath) args.push('-i', expandHome(profile.keyPath))
    args.push(
      '-o', 'BatchMode=yes',
      '-o', 'ConnectTimeout=8',
      '-o', 'StrictHostKeyChecking=accept-new',
      '-o', 'ServerAliveInterval=15',
      '-o', 'ServerAliveCountMax=2',
    )
  }
  return args
}

function targetOf(profile) {
  if (profile.mode === 'alias') return profile.host
  return profile.user ? `${profile.user}@${profile.host}` : profile.host
}

async function buildRunner(profile) {
  if (profile.mode !== 'alias' && typeof profile.password === 'string' && profile.password !== '') {
    if (await probeBinary('plink')) {
      return {
        bin: 'plink',
        args: ['-ssh', '-batch', '-P', String(profile.port || 22), '-pw', profile.password, targetOf(profile)],
        separator: '',
        label: 'plink',
      }
    }
    if (await probeBinary('sshpass')) {
      return {
        bin: 'sshpass',
        args: ['-p', profile.password, 'ssh', ...sshOptions(profile), targetOf(profile)],
        separator: '--',
        label: 'sshpass',
      }
    }
    throw new LabError(
      'PASSWORD_UNSUPPORTED',
      '密码登录需要本机有 plink（PuTTY）或 sshpass；更推荐在这台电脑上配一次免密登录（ssh 一次确认指纹、或 ssh-copy-id），之后就不必再输入密码。',
      409,
    )
  }
  return { bin: 'ssh', args: [...sshOptions(profile), targetOf(profile)], separator: null, label: 'ssh' }
}

function runCapture(bin, args, options = {}) {
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 30_000
  const maxBytes = Number.isFinite(options.maxBytes) ? options.maxBytes : MAX_OUTPUT_BYTES
  return new Promise((resolve, reject) => {
    let child
    try {
      child = spawn(bin, args, { windowsHide: true, env: { ...process.env, ...(options.env || {}) } })
    } catch (error) {
      reject(new LabError('SPAWN_FAILED', `无法启动 ${bin}：${error.message}`, 500))
      return
    }
    let stdout = ''
    let stderr = ''
    let size = 0
    let truncated = false
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      try { child.kill() } catch {}
    }, Math.max(1000, timeoutMs))
    child.stdout.on('data', (chunk) => {
      size += chunk.length
      if (stdout.length < maxBytes) stdout += chunk.toString('utf8')
      if (size > maxBytes) truncated = true
    })
    child.stderr.on('data', (chunk) => {
      if (stderr.length < maxBytes) stderr += chunk.toString('utf8')
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(new LabError('SPAWN_FAILED', `无法启动 ${bin}：${error.message}`, 500))
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      resolve({ code: code ?? -1, stdout, stderr, timedOut, truncated })
    })
    if (options.input !== undefined) child.stdin.end(options.input)
    else child.stdin.end()
  })
}

async function sshRun(profile, command, options = {}) {
  const runner = await buildRunner(profile)
  const args = [...runner.args]
  if (runner.separator === '--' && process.platform !== 'win32') args.push('--')
  args.push(command)
  const result = await runCapture(runner.bin, args, options)
  if (result.code === 255) {
    const detail = (result.stderr || result.stdout || '').trim().split('\n').slice(-3).join(' ').trim()
    markConnection(profile, false, detail || 'SSH 连接失败')
    throw new LabError(
      'SSH_FAILED',
      `SSH 连接失败：${detail || '请检查 IP、用户名、密钥与网络'}`,
      502,
      { command, transport: runner.label },
    )
  }
  markConnection(profile, true)
  return result
}

async function sshOk(profile, command, options = {}) {
  const result = await sshRun(profile, command, options)
  return result.code === 0
}

const remoteHomeCache = new Map()

async function remoteHome(profile) {
  if (remoteHomeCache.has(profile.id)) return remoteHomeCache.get(profile.id)
  const result = await sshRun(profile, 'printf %s "$HOME"', { timeoutMs: 15_000 })
  const home = (result.stdout || '').trim()
  if (result.code !== 0 || home === '') throw new LabError('REMOTE_HOME', '无法读取树莓派的 $HOME')
  remoteHomeCache.set(profile.id, home)
  return home
}

async function remoteRootDir(profile) {
  const home = await remoteHome(profile)
  const configured = (profile.remoteRoot || '').trim()
  if (configured === '') return path.posix.join(home, 'pilab')
  if (configured === '~') return home
  if (configured.startsWith('~/')) return path.posix.join(home, configured.slice(2))
  return configured
}

async function uploadText(profile, remotePath, content) {
  const dir = path.posix.dirname(remotePath)
  const mkdir = await sshRun(profile, `mkdir -p ${shellQuote(dir)}`, { timeoutMs: 15_000 })
  if (mkdir.code !== 0) throw new LabError('UPLOAD_FAILED', `无法创建远程目录 ${dir}：${mkdir.stderr.trim()}`, 502)
  const runner = await buildRunner(profile)
  const args = [...runner.args]
  if (runner.separator === '--' && process.platform !== 'win32') args.push('--')
  args.push(`cat > ${shellQuote(remotePath)}`)
  const result = await runCapture(runner.bin, args, {
    timeoutMs: 45_000,
    input: Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8'),
  })
  if (result.code !== 0) {
    throw new LabError('UPLOAD_FAILED', `上传 ${remotePath} 失败：${result.stderr.trim() || result.code}`, 502)
  }
}

// ── remote status ───────────────────────────────────────────────────────────

function statusScript(deep) {
  return `python3 - ${deep ? 'deep' : 'light'} <<'PILAB_PY'
import json, os, subprocess, glob, shutil, socket, importlib.util

DEEP = len(os.sys.argv) > 1 and os.sys.argv[1] == 'deep'

def sh(cmd, limit=8):
    try:
        done = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=limit)
        return (done.stdout or '').strip()
    except Exception:
        return ''

def rd(target, default=''):
    try:
        with open(target, encoding='utf-8', errors='replace') as handle:
            return handle.read().strip().replace(chr(0), '')
    except Exception:
        return default

def num(target, default=0.0):
    try:
        return float(rd(target, '') or default)
    except Exception:
        return default

out = {}
out['model'] = rd('/proc/device-tree/model') or sh('uname -m')
out['hostname'] = socket.gethostname()
out['kernel'] = rd('/proc/sys/kernel/osrelease')
out['arch'] = sh('uname -m')
out['uptime'] = round(num('/proc/uptime'), 1)
out['now'] = sh('date -Iseconds')

raw_os = rd('/etc/os-release')
for line in raw_os.splitlines():
    if line.startswith('PRETTY_NAME='):
        out['os'] = line.split('=', 1)[1].strip().strip('"')
out.setdefault('os', '')

parts = rd('/proc/loadavg').split()
out['load'] = parts[:3]

mem = {}
for line in rd('/proc/meminfo').splitlines():
    if ':' in line:
        key, value = line.split(':', 1)
        if key in ('MemTotal', 'MemAvailable', 'MemFree'):
            mem[key] = int(value.strip().split()[0]) * 1024
out['mem'] = mem

usage = shutil.disk_usage('/')
out['disk'] = {'total': usage.total, 'used': usage.used, 'free': usage.free}

out['tempC'] = round(num('/sys/class/thermal/thermal_zone0/temp') / 1000.0, 1)
out['cpuCount'] = os.cpu_count() or 0
out['freqMhz'] = round(num('/sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq') / 1000.0, 0)
out['governor'] = rd('/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor')

flags = 0
raw_flags = rd('/sys/devices/platform/soc/soc:firmware/get_throttled', '')
if not raw_flags:
    raw_flags = sh('vcgencmd get_throttled 2>/dev/null').split('=')[-1]
try:
    flags = int(raw_flags.strip(), 16)
except Exception:
    flags = 0
BITS = [
    (0, 'under-voltage-now', '正在欠压'),
    (1, 'freq-capped-now', '正在降频'),
    (2, 'throttled-now', '正在限流'),
    (3, 'soft-temp-limit-now', '正在触达温度上限'),
    (16, 'under-voltage', '曾发生欠压'),
    (17, 'freq-capped', '曾发生降频'),
    (18, 'throttled', '曾发生限流'),
    (19, 'soft-temp-limit', '曾触达温度上限'),
]
out['throttled'] = {'raw': '0x%X' % flags, 'bits': []}
for bit, code, text in BITS:
    if flags & (1 << bit):
        out['throttled']['bits'].append({'code': code, 'text': text})

out['ips'] = sh('hostname -I').split()
out['network'] = sh('ip -br addr 2>/dev/null | head -n 12').splitlines()
out['wifi'] = sh('iwgetid -r 2>/dev/null')

out['i2cBuses'] = sorted(glob.glob('/dev/i2c-*'))
out['spiDevices'] = sorted(glob.glob('/dev/spidev*'))
out['serial'] = [p for p in ['/dev/serial0', '/dev/ttyAMA0', '/dev/ttyS0'] if os.path.exists(p)]
out['i2cScan'] = []
if out['i2cBuses'] and shutil.which('i2cdetect'):
    bus = out['i2cBuses'][0].replace('/dev/i2c-', '')
    table = sh('i2cdetect -y ' + bus, 10)
    for token in table.replace('--', ' ').split():
        token = token.strip()
        if len(token) == 2:
            try:
                out['i2cScan'].append(int(token, 16))
            except Exception:
                pass
    out['i2cScan'] = sorted(set(out['i2cScan']))

pinctrl = sh('pinctrl get 2>/dev/null', 10).splitlines()
out['pinTool'] = 'pinctrl'
if not pinctrl:
    pinctrl = sh('raspi-gpio get 2>/dev/null', 10).splitlines()
    out['pinTool'] = 'raspi-gpio'
out['pins'] = pinctrl[:50]

config_lines = sh("grep -E '^(dtparam|dtoverlay|enable_uart|console)' /boot/firmware/config.txt /boot/config.txt 2>/dev/null | head -n 40").splitlines()
out['bootConfig'] = config_lines
out['serialConsole'] = 1 if sh("grep -c console=serial0 /boot/firmware/cmdline.txt 2>/dev/null || true") not in ('', '0') else 0

def ver(cmd):
    value = sh(cmd, 10)
    return value.splitlines()[0] if value else ''

out['versions'] = {
    'python': ver('python3 --version'),
    'pip': ver('python3 -m pip --version'),
    'node': ver('node --version'),
    'gcc': ver('gcc --version'),
    'git': ver('git --version'),
    'docker': ver('docker --version'),
    'pinctrl': ver('pinctrl --version 2>&1'),
    'i2c': ver('i2cdetect -V 2>&1'),
    'systemd': ver('systemctl --version'),
}

mods = ['gpiozero', 'lgpio', 'smbus2', 'spidev', 'serial', 'numpy', 'cv2', 'PIL', 'board', 'adafruit_bme280', 'flask', 'paho', 'requests']
probe = "import importlib.util as u;mods=%r;print(' '.join(m for m in mods if u.find_spec(m)))" % (mods,)
out['pyModules'] = sh("python3 -c " + json.dumps(probe), 15).split()
venv_python = os.path.expanduser('~/pilab/venv/bin/python')
out['venv'] = {'path': venv_python, 'exists': os.path.exists(venv_python), 'modules': []}
if out['venv']['exists']:
    out['venv']['modules'] = sh(json.dumps(venv_python) + ' -c ' + json.dumps(probe), 20).split()

if DEEP:
    out['camera'] = sh('rpicam-hello --list-cameras 2>/dev/null | head -n 24 || libcamera-hello --list-cameras 2>/dev/null | head -n 24', 15)
    out['usb'] = sh('lsusb 2>/dev/null', 8).splitlines()
    out['services'] = sh('systemctl list-units --type=service --state=running --no-legend --no-pager 2>/dev/null | head -n 30', 10).splitlines()
else:
    out['camera'] = ''
    out['usb'] = []
    out['services'] = []

print(json.dumps(out))
PILAB_PY`
}

function parseJsonOutput(text) {
  const value = String(text || '')
  const start = value.indexOf('{')
  const end = value.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    return JSON.parse(value.slice(start, end + 1))
  } catch {
    return null
  }
}

async function collectStatus(profile, options = {}) {
  const result = await sshRun(profile, statusScript(Boolean(options.deep)), {
    timeoutMs: options.deep ? 120_000 : 75_000,
    maxBytes: 1024 * 1024,
  })
  const parsed = parseJsonOutput(result.stdout)
  if (!parsed) {
    throw new LabError('STATUS_FAILED', `无法解析树莓派状态输出：${truncate(result.stderr || result.stdout, 400)}`, 502)
  }
  return parsed
}

// ── diagnosis ───────────────────────────────────────────────────────────────

function diagnoseStatus(snapshot) {
  const checks = []
  const add = (id, label, status, detail, fix) => checks.push({ id, label, status, detail, fix })

  const temp = Number(snapshot.tempC || 0)
  if (temp >= 80) {
    add('temp', bi('核心温度', 'Core temperature'), 'fail', bi(`${temp}°C，已经触发降频区间`, `${temp}°C, in the throttling range`), bi('加装主动散热器，清理风道，避免封闭外壳', 'Fit an active cooler, clear the airflow, avoid sealed cases'))
  } else if (temp >= 70) {
    add('temp', bi('核心温度', 'Core temperature'), 'warn', bi(`${temp}°C，接近降频阈值`, `${temp}°C, close to throttling`), bi('建议加装散热片或风扇；长时间满载会继续升温', 'Add a heatsink or fan before long full-load runs'))
  } else {
    add('temp', bi('核心温度', 'Core temperature'), 'ok', bi(`${temp}°C`, `${temp}°C`), null)
  }

  const bits = Array.isArray(snapshot.throttled?.bits) ? snapshot.throttled.bits : []
  const now = bits.filter((item) => item.code.endsWith('-now'))
  if (now.length > 0) {
    add('throttle', bi('电源与降频', 'Power and throttling'), 'fail', bi(`当前：${now.map((item) => item.text).join('、')}`, `Active: ${now.map((item) => item.code).join(', ')}`), bi('换官方 5V/5A 电源，检查线缆与供电，降低负载后复测', 'Use the official 5V/5A PSU, check cables, then retest after lowering load'))
  } else if (bits.length > 0) {
    add('throttle', bi('电源与降频', 'Power and throttling'), 'warn', bi(`历史记录：${bits.map((item) => item.text).join('、')}`, `Recorded: ${bits.map((item) => item.code).join(', ')}`), bi('曾经欠压或降频：优先检查电源和散热，再跑长时间任务', 'Past undervoltage or throttling: fix power and cooling before long runs'))
  } else {
    add('throttle', bi('电源与降频', 'Power and throttling'), 'ok', bi('没有欠压或降频记录', 'No undervoltage or throttling recorded'), null)
  }

  const disk = snapshot.disk || {}
  const freeRatio = disk.total ? disk.free / disk.total : 0
  if (freeRatio < 0.1) {
    add('disk', bi('磁盘空间', 'Disk space'), 'fail', bi(`剩余 ${Math.round(freeRatio * 100)}%`, `${Math.round(freeRatio * 100)}% free`), bi('清理日志或镜像，至少留出 1GB', 'Clean logs or images and keep at least 1GB free'))
  } else if (freeRatio < 0.2) {
    add('disk', bi('磁盘空间', 'Disk space'), 'warn', bi(`剩余 ${Math.round(freeRatio * 100)}%`, `${Math.round(freeRatio * 100)}% free`), bi('实验前清理缓存，或用外接存储放大工程', 'Clean caches before experiments or move projects to external storage'))
  } else {
    add('disk', bi('磁盘空间', 'Disk space'), 'ok', bi(`剩余 ${(disk.free / 1024 ** 3).toFixed(1)} GB`, `${(disk.free / 1024 ** 3).toFixed(1)} GB free`), null)
  }

  const mem = snapshot.mem || {}
  const availableMb = (mem.MemAvailable || 0) / 1024 / 1024
  add('memory', bi('可用内存', 'Available memory'), availableMb < 150 ? 'warn' : 'ok', bi(`${Math.round(availableMb)} MB 可用`, `${Math.round(availableMb)} MB available`), availableMb < 150 ? bi('关闭不用的服务，或增加交换空间', 'Stop unused services or add swap') : null)

  const versions = snapshot.versions || {}
  if (versions.python) add('python', bi('Python', 'Python'), 'ok', bi(versions.python, versions.python), null)
  else add('python', bi('Python', 'Python'), 'fail', bi('没有 python3', 'python3 is missing'), bi('安装基础环境包，或在系统里装 python3', 'Install the base pack or the system python3'))

  if (snapshot.venv?.exists) add('venv', bi('实验虚拟环境', 'Lab virtualenv'), 'ok', bi(snapshot.venv.path, snapshot.venv.path), null)
  else add('venv', bi('实验虚拟环境', 'Lab virtualenv'), 'info', bi('还没有创建 ~/pilab/venv', '~/pilab/venv does not exist yet'), bi('在「环境」页安装基础环境包', 'Install the base pack from the Toolchain tab'))

  if (snapshot.pinTool) add('gpio', bi('GPIO 工具', 'GPIO tool'), 'ok', bi(snapshot.pinTool, snapshot.pinTool), null)
  else add('gpio', bi('GPIO 工具', 'GPIO tool'), 'warn', bi('没有 pinctrl 或 raspi-gpio', 'Neither pinctrl nor raspi-gpio found'), bi('安装 GPIO 包，或升级到最新的 Raspberry Pi OS', 'Install the GPIO pack or update Raspberry Pi OS'))

  const i2cBuses = Array.isArray(snapshot.i2cBuses) ? snapshot.i2cBuses : []
  if (i2cBuses.length > 0) {
    const found = Array.isArray(snapshot.i2cScan) ? snapshot.i2cScan : []
    add('i2c', bi('I2C 总线', 'I2C bus'), 'ok', bi(`${i2cBuses.join(', ')}；扫描到 ${found.length} 个设备${found.length ? `：${found.map((a) => `0x${a.toString(16).toUpperCase()}`).join(' ')}` : ''}`, `${i2cBuses.join(', ')}; ${found.length} device(s) found`), null)
  } else {
    add('i2c', bi('I2C 总线', 'I2C bus'), 'info', bi('没有 /dev/i2c-*，I2C 未启用', 'No /dev/i2c-*; I2C is disabled'), bi('安装 I2C 包会自动启用，或在 raspi-config 里打开', 'The I2C pack enables it, or use raspi-config'))
  }

  if (snapshot.serialConsole) {
    add('serial', bi('串口控制台', 'Serial console'), 'warn', bi('串口控制台仍占用 GPIO14/15', 'The serial console still uses GPIO14/15'), bi('装串口包会自动关闭；否则用 raspi-config 关闭', 'The serial pack disables it, or use raspi-config'))
  }

  const ips = Array.isArray(snapshot.ips) ? snapshot.ips.filter(Boolean) : []
  add('network', bi('网络地址', 'Network address'), ips.length > 0 ? 'ok' : 'warn', bi(ips.join(', ') || '没有拿到 IPv4 地址', ips.join(', ') || 'No IPv4 address'), ips.length ? null : bi('检查 Wi-Fi 或网线，用 nmcli/iwgetid 排查', 'Check Wi-Fi or Ethernet with nmcli/iwgetid'))

  if (String(snapshot.model || '').includes('Raspberry Pi 5')) {
    add('board', bi('开发板型号', 'Board model'), 'ok', bi(snapshot.model, snapshot.model), null)
  } else {
    add('board', bi('开发板型号', 'Board model'), 'warn', bi(snapshot.model || '未知', snapshot.model || 'unknown'), bi('这个平台针对 Pi 5 的引脚与接口给出建议，其它型号请自行核对', 'This platform targets Pi 5 pinout and interfaces; verify other models'))
  }

  const counts = { ok: 0, warn: 0, fail: 0, info: 0 }
  for (const check of checks) counts[check.status] = (counts[check.status] || 0) + 1
  return { checks, counts }
}

// ── GPIO and buses ──────────────────────────────────────────────────────────

const GPIO_RANGE = /^\d{1,2}$/

function assertPin(pin) {
  const value = Number(pin)
  if (!Number.isInteger(value) || value < 0 || value > 27) {
    throw new LabError('GPIO_PIN', 'GPIO 编号必须在 0–27 之间（BCM 编号）')
  }
  return value
}

async function detectPinTool(profile) {
  if (await sshOk(profile, 'command -v pinctrl >/dev/null 2>&1')) return 'pinctrl'
  if (await sshOk(profile, 'command -v raspi-gpio >/dev/null 2>&1')) return 'raspi-gpio'
  return null
}

/** Retry a pin/bus command once through passwordless sudo when the kernel denied it. */
async function runWithSudoFallback(profile, command, options) {
  const result = await sshRun(profile, command, options)
  if (result.code === 0) return result
  if (!/permission|denied|not permitted/i.test(`${result.stderr} ${result.stdout}`)) return result
  const retry = await sshRun(profile, `sudo -n ${command}`, options)
  return retry.code === 0 ? retry : result
}

async function gpioGet(profile, pin) {
  const bcm = assertPin(pin)
  const tool = await detectPinTool(profile)
  if (!tool) throw new LabError('GPIO_TOOL', '树莓派上没有 pinctrl 或 raspi-gpio，请先安装 GPIO 包', 409)
  const result = await runWithSudoFallback(profile, `${tool} get ${bcm}`, { timeoutMs: 15_000 })
  const raw = result.stdout.trim()
  const level = /\|\s*(hi|lo)/.exec(raw)?.[1] ?? ''
  const mode = /\b(op|ip|a0|a1|a2|a3|a4|a5|no)\b/.exec(raw)?.[1] ?? ''
  return { pin: bcm, level: level === 'hi' ? 'high' : level === 'lo' ? 'low' : 'unknown', mode, raw, code: result.code }
}

async function gpioSet(profile, pin, action) {
  const bcm = assertPin(pin)
  const value = String(action || '').toLowerCase()
  const tool = await detectPinTool(profile)
  if (!tool) throw new LabError('GPIO_TOOL', '树莓派上没有 pinctrl 或 raspi-gpio，请先安装 GPIO 包', 409)
  const command = tool === 'pinctrl'
    ? value === 'high' ? `pinctrl set ${bcm} op dh`
      : value === 'low' ? `pinctrl set ${bcm} op dl`
        : value === 'input' ? `pinctrl set ${bcm} ip`
          : null
    : value === 'high' ? `raspi-gpio set ${bcm} op dh`
      : value === 'low' ? `raspi-gpio set ${bcm} op dl`
        : value === 'input' ? `raspi-gpio set ${bcm} ip`
          : null
  if (!command) throw new LabError('GPIO_ACTION', 'gpio 操作只支持 high、low、input 或 read')
  const result = await runWithSudoFallback(profile, command, { timeoutMs: 15_000 })
  if (result.code !== 0) throw new LabError('GPIO_SET', result.stderr.trim() || `设置 GPIO${bcm} 失败`, 502)
  return gpioGet(profile, bcm)
}

async function i2cScan(profile, bus = 1) {
  const busId = Number(bus)
  if (!Number.isInteger(busId) || busId < 0 || busId > 9) throw new LabError('I2C_BUS', 'I2C 总线号必须在 0–9 之间')
  const result = await runWithSudoFallback(profile, `i2cdetect -y ${busId}`, { timeoutMs: 25_000 })
  if (result.code !== 0) throw new LabError('I2C_SCAN', result.stderr.trim() || 'i2cdetect 执行失败，可能没有安装 i2c-tools', 502)
  const found = []
  for (const token of result.stdout.replace(/--/g, ' ').split(/\s+/)) {
    if (/^[0-9a-fA-F]{2}$/.test(token)) {
      const value = Number.parseInt(token, 16)
      if (!found.includes(value)) found.push(value)
    }
  }
  return { bus: busId, addresses: found.sort((a, b) => a - b), raw: result.stdout }
}

// ── toolchain packs ─────────────────────────────────────────────────────────

async function installPacks(profile, ids) {
  const requested = Array.isArray(ids) ? ids.filter((id) => PACKS.some((pack) => pack.id === id)) : []
  if (requested.length === 0) throw new LabError('PACK_UNKNOWN', '没有可安装的包')
  const sudoOk = await sshOk(profile, 'sudo -n true', { timeoutMs: 10_000 })
  const results = []
  const needsSudo = []
  for (const id of requested) {
    const pack = PACKS.find((item) => item.id === id)
    for (const step of pack.steps) {
      if (step.sudo && !sudoOk) {
        needsSudo.push(`sudo ${step.cmd}`)
        results.push({ pack: id, label: step.label, status: 'needs-sudo', command: `sudo ${step.cmd}`, output: '' })
        continue
      }
      const command = step.sudo ? `sudo -n ${step.cmd}` : step.cmd
      const started = Date.now()
      try {
        const result = await sshRun(profile, command, { timeoutMs: 240_000, maxBytes: 512 * 1024 })
        results.push({
          pack: id,
          label: step.label,
          status: result.code === 0 ? 'ok' : 'failed',
          code: result.code,
          ms: Date.now() - started,
          command,
          output: truncate(`${result.stdout}${result.stderr ? `\n${result.stderr}` : ''}`.trim(), 2000),
        })
      } catch (error) {
        results.push({
          pack: id,
          label: step.label,
          status: 'failed',
          code: null,
          ms: Date.now() - started,
          command,
          output: error instanceof Error ? error.message : String(error),
        })
      }
    }
  }
  const failed = results.filter((item) => item.status === 'failed')
  return { results, needsSudo, sudoAvailable: sudoOk, ok: failed.length === 0 && needsSudo.length === 0 }
}

// ── local projects ──────────────────────────────────────────────────────────

function projectsRoot() {
  return path.join(stateDir(), 'projects')
}

function projectDir(name) {
  if (!PROJECT_NAME.test(String(name || ''))) throw new LabError('PROJECT_NAME', '项目名只能用 a-z、0-9、点、横线和下划线，最长 41 字符')
  return path.join(projectsRoot(), name)
}

async function readProjectMeta(name) {
  const meta = await readJson(path.join(projectDir(name), 'meta.json'), null)
  if (!meta) throw new LabError('PROJECT_MISSING', `找不到项目 ${name}`, 404)
  return meta
}

function sanitizeParam(value) {
  const text = String(value ?? '').trim()
  if (text.length > 60) throw new LabError('PROJECT_PARAM', '参数过长')
  return text.replace(/[^A-Za-z0-9._:#-]/g, '')
}

async function listProjects() {
  let entries = []
  try {
    entries = await fsp.readdir(projectsRoot(), { withFileTypes: true })
  } catch {
    return []
  }
  const out = []
  for (const entry of entries.filter((item) => item.isDirectory()).slice(0, 200)) {
    const meta = await readJson(path.join(projectsRoot(), entry.name, 'meta.json'), null)
    if (meta) out.push({ ...meta, name: entry.name })
  }
  return out.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
}

async function collectProjectFiles(dir, prefix = '', out = []) {
  const entries = await fsp.readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (out.length >= MAX_PROJECT_FILES) break
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.name === 'meta.json' || entry.name === 'run.pid' || entry.name === 'run.log') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await collectProjectFiles(full, relative, out)
    } else if (entry.isFile()) {
      const stat = await fsp.stat(full)
      if (stat.size > MAX_FILE_BYTES) continue
      out.push({ path: relative, content: await fsp.readFile(full, 'utf8'), size: stat.size })
    }
  }
  return out
}

async function readProject(name) {
  const meta = await readProjectMeta(name)
  const files = await collectProjectFiles(projectDir(name))
  return { meta, files }
}

function safeRemoteRelative(relative) {
  if (!SAFE_RELATIVE.test(relative) || relative.includes('..')) {
    throw new LabError('PROJECT_PATH', `不安全的文件路径：${relative}`)
  }
  return relative
}

async function writeProjectFiles(name, files, replace) {
  const dir = projectDir(name)
  await fsp.mkdir(dir, { recursive: true })
  if (replace) {
    const existing = await collectProjectFiles(dir)
    for (const file of existing) {
      await fsp.rm(path.join(dir, file.path), { force: true })
    }
  }
  const written = []
  for (const [relative, content] of Object.entries(files || {})) {
    const safe = safeRemoteRelative(relative)
    if (Buffer.byteLength(String(content), 'utf8') > MAX_FILE_BYTES) {
      throw new LabError('PROJECT_FILE', `${relative} 超过 512KB`)
    }
    const target = path.join(dir, safe)
    await fsp.mkdir(path.dirname(target), { recursive: true })
    await fsp.writeFile(target, String(content), 'utf8')
    written.push(safe)
  }
  return written
}

async function createProject(input) {
  const name = String(input?.name || '').trim()
  const recipe = RECIPE_MAP.get(String(input?.recipeId || ''))
  if (!recipe) throw new LabError('PROJECT_RECIPE', '请选择一个可用的项目配方')
  const dir = projectDir(name)
  if (await pathExists(dir)) throw new LabError('PROJECT_EXISTS', `项目 ${name} 已存在`, 409)
  const params = {}
  for (const [key, fallback] of Object.entries(recipe.params || {})) {
    params[key] = sanitizeParam(input?.params?.[key] ?? fallback)
  }
  const files = {}
  for (const [relative, content] of Object.entries(recipe.files || {})) {
    files[relative] = renderTemplate(content, params)
  }
  await writeProjectFiles(name, files, false)
  const meta = {
    name,
    recipeId: recipe.id,
    params,
    runCommand: recipe.run,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    remoteDir: null,
  }
  await writeJsonAtomic(path.join(dir, 'meta.json'), meta)
  return { meta, files: await collectProjectFiles(dir) }
}

async function saveProject(name, files) {
  const meta = await readProjectMeta(name)
  const written = await writeProjectFiles(name, files || {}, false)
  const next = { ...meta, updatedAt: Date.now() }
  await writeJsonAtomic(path.join(projectDir(name), 'meta.json'), next)
  return { meta: next, written }
}

async function deleteProject(name, profile) {
  if (profile) {
    try {
      await stopProject(profile, name)
    } catch {
      // The remote may already be gone; local cleanup still matters.
    }
  }
  await fsp.rm(projectDir(name), { recursive: true, force: true })
  return { name }
}

function runScript(meta) {
  return [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'cd "$(dirname "$0")"',
    'export PATH="$HOME/pilab/venv/bin:$PATH"',
    'export PYTHONUNBUFFERED=1',
    String(meta.runCommand || 'python3 main.py'),
    '',
  ].join('\n')
}

async function deployProject(profile, name) {
  const meta = await readProjectMeta(name)
  const files = await collectProjectFiles(projectDir(name))
  if (files.length === 0) throw new LabError('PROJECT_EMPTY', '项目里没有可部署的文件')
  const root = await remoteRootDir(profile)
  const remoteDir = path.posix.join(root, 'projects', name)
  for (const file of files) {
    await uploadText(profile, path.posix.join(remoteDir, file.path), file.content)
  }
  await uploadText(profile, path.posix.join(remoteDir, 'run.sh'), runScript(meta))
  const next = { ...meta, remoteDir, deployedAt: Date.now(), updatedAt: Date.now() }
  await writeJsonAtomic(path.join(projectDir(name), 'meta.json'), next)
  return { name, remoteDir, files: files.map((file) => file.path) }
}

async function runProject(profile, name) {
  const deployed = await deployProject(profile, name)
  const command = [
    `cd ${shellQuote(deployed.remoteDir)}`,
    'rm -f run.log run.pid',
    '(setsid bash run.sh > run.log 2>&1 < /dev/null & echo $! > run.pid)',
    'sleep 0.5',
    'cat run.pid',
  ].join(' && ')
  const result = await sshRun(profile, command, { timeoutMs: 30_000 })
  if (result.code !== 0) throw new LabError('PROJECT_RUN', result.stderr.trim() || '启动失败', 502)
  const pid = Number.parseInt(result.stdout.trim().split('\n').pop() || '', 10)
  return { ...deployed, pid: Number.isInteger(pid) ? pid : null }
}

async function projectLog(profile, name, offset = 0) {
  const meta = await readProjectMeta(name)
  if (!meta.remoteDir) throw new LabError('PROJECT_DEPLOY', '项目还没部署到树莓派', 409)
  const start = Math.max(0, Number(offset) || 0)
  const script = [
    `cd ${shellQuote(meta.remoteDir)}`,
    'size=$(stat -c %s run.log 2>/dev/null || echo 0)',
    'pid=$(cat run.pid 2>/dev/null || echo "")',
    'alive=no',
    'if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then alive=yes; fi',
    'echo "@@SIZE=$size"',
    'echo "@@PID=$pid"',
    'echo "@@ALIVE=$alive"',
    `tail -c +${start + 1} run.log 2>/dev/null | tail -c 131072 || true`,
  ].join('; ')
  const result = await sshRun(profile, script, { timeoutMs: 25_000, maxBytes: 256 * 1024 })
  const lines = result.stdout.split('\n')
  const header = { size: 0, pid: null, alive: false }
  const body = []
  for (const line of lines) {
    const size = /^@@SIZE=(\d+)/.exec(line)
    const pid = /^@@PID=(.*)$/.exec(line)
    const alive = /^@@ALIVE=(yes|no)/.exec(line)
    if (size) header.size = Number(size[1])
    else if (pid) header.pid = pid[1].trim() === '' ? null : Number.parseInt(pid[1], 10)
    else if (alive) header.alive = alive[1] === 'yes'
    else body.push(line)
  }
  return { ...header, text: body.join('\n'), offset: header.size }
}

async function stopProject(profile, name) {
  const meta = await readProjectMeta(name)
  if (!meta.remoteDir) return { name, stopped: false }
  const script = [
    `cd ${shellQuote(meta.remoteDir)}`,
    'if [ -f run.pid ]; then pid=$(cat run.pid); kill -TERM -"$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null; echo stopped; else echo "no-pid"; fi',
    'rm -f run.pid',
  ].join('; ')
  const result = await sshRun(profile, script, { timeoutMs: 20_000 })
  return { name, stopped: result.stdout.includes('stopped'), output: result.stdout.trim() }
}

// ── experiments ─────────────────────────────────────────────────────────────

function experimentsFile() {
  return path.join(stateDir(), 'experiments.json')
}

async function listExperiments(limit = 40) {
  const data = await readJson(experimentsFile(), [])
  return (Array.isArray(data) ? data : []).slice(-Math.max(1, Math.min(limit, MAX_EXPERIMENTS))).reverse()
}

async function appendExperiment(entry) {
  const data = await readJson(experimentsFile(), [])
  const list = Array.isArray(data) ? data : []
  list.push({ ts: Date.now(), ...entry })
  const trimmed = list.slice(-MAX_EXPERIMENTS)
  await writeJsonAtomic(experimentsFile(), trimmed)
  return trimmed.length
}

// ── keys and connection ─────────────────────────────────────────────────────

async function ensureKeyPair() {
  const dir = path.join(stateDir(), 'keys')
  const keyPath = path.join(dir, 'id_ed25519')
  await fsp.mkdir(dir, { recursive: true })
  if (!(await pathExists(keyPath))) {
    const result = await runCapture('ssh-keygen', ['-t', 'ed25519', '-f', keyPath, '-N', '', '-C', 'dsh-pi-lab'], { timeoutMs: 30_000 })
    if (result.code !== 0) throw new LabError('KEYGEN', result.stderr.trim() || 'ssh-keygen 执行失败', 500)
  }
  const publicKey = (await fsp.readFile(`${keyPath}.pub`, 'utf8')).trim()
  const remoteCommand = `mkdir -p ~/.ssh && chmod 700 ~/.ssh && printf '%s\\n' '${publicKey}' >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys`
  return { keyPath, publicKey, remoteCommand }
}

async function testConnection(profile) {
  const command = "echo PILAB_OK; uname -srm; tr -d '\\0' < /proc/device-tree/model 2>/dev/null; echo; hostname"
  const started = Date.now()
  const result = await sshRun(profile, command, { timeoutMs: 30_000 })
  const lines = result.stdout.split('\n').map((line) => line.trim()).filter(Boolean)
  if (!lines.includes('PILAB_OK')) {
    throw new LabError('SSH_BANNER', `登录成功但没有拿到预期输出，返回：${truncate(result.stdout || result.stderr, 300)}`, 502)
  }
  markConnection(profile, true)
  return {
    ok: true,
    ms: Date.now() - started,
    system: lines[1] || '',
    model: lines[2] || '',
    hostname: lines[3] || '',
    transport: (await buildRunner(profile)).label,
  }
}

/** Cheap TCP check on the SSH port so the panel can say "host reachable" first. */
function probePort(host, port, timeoutMs = 4000) {
  return new Promise((resolve) => {
    const socket = new net.Socket()
    const finish = (ok, reason) => {
      try {
        socket.destroy()
      } catch {}
      resolve({ ok, reason: reason || '' })
    }
    socket.setTimeout(timeoutMs)
    socket.once('connect', () => finish(true, 'connected'))
    socket.once('timeout', () => finish(false, 'timeout'))
    socket.once('error', (error) => finish(false, error && error.code ? error.code : String(error)))
    try {
      socket.connect(port, host)
    } catch (error) {
      finish(false, error instanceof Error ? error.message : String(error))
    }
  })
}

/**
 * Resolve a connection target without requiring a saved profile, then run the
 * cheapest useful check: port reachability first, a real SSH login second.
 */
async function quickProbe(rawTarget) {
  const profile = transientProfile(rawTarget)
  const started = Date.now()
  const tcp = await probePort(profile.host, profile.port, 4500)
  const base = {
    target: targetLabel(profile),
    host: profile.host,
    port: profile.port,
    tcp: tcp.ok,
    tcpReason: tcp.reason,
    ms: 0,
  }
  if (!tcp.ok) {
    return {
      ...base,
      ok: false,
      stage: 'network',
      message: `连不上 ${profile.host}:${profile.port}（${tcp.reason}）：检查 IP、是否同一网络、树莓派是否开机并开启 SSH`,
      ms: Date.now() - started,
    }
  }
  try {
    const login = await testConnection(profile)
    return { ...base, ok: true, stage: 'login', login, needsApproval: false, profile: publicProfile(profile), ms: Date.now() - started }
  } catch (error) {
    const message = error instanceof LabError ? error.message : String(error)
    const blocked = /host key|known_hosts|Permission denied|BatchMode|publickey|password|authenticity/i.test(message)
    return {
      ...base,
      ok: false,
      stage: blocked ? 'login' : 'ssh',
      needsApproval: blocked,
      message: blocked
        ? `端口已通，但本机还没有对 ${profile.host} 的免密登录：${truncate(message, 200)}。先在 PowerShell 里 ssh 一次确认指纹，或执行 ssh-copy-id，之后这里就能免密直连。`
        : `端口已通，SSH 握手失败：${truncate(message, 200)}`,
      ms: Date.now() - started,
    }
  }
}

async function resolveProfile(id) {
  if (typeof id === 'string' && id !== '') {
    const store = await loadStore()
    const found = store.profiles.find((item) => item.id === id)
    if (!found) throw new LabError('PROFILE_UNKNOWN', '找不到这个连接配置', 404)
    return found
  }
  return activeProfile()
}

function clamp(value, min, max, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, number))
}

// ── formatting for the agent ────────────────────────────────────────────────

function formatStatus(snapshot, diagnosis) {
  const lines = []
  lines.push(`型号：${snapshot.model || '未知'}`)
  lines.push(`系统：${snapshot.os || '未知'} / 内核 ${snapshot.kernel || '?'} / ${snapshot.arch || '?'}`)
  lines.push(`地址：${(snapshot.ips || []).join(', ') || '无'}    主机名：${snapshot.hostname || '?'}`)
  lines.push(`温度：${snapshot.tempC}°C    负载：${(snapshot.load || []).join(' / ')}    频率：${Math.round(snapshot.freqMhz || 0)}MHz`)
  const mem = snapshot.mem || {}
  lines.push(`内存：可用 ${Math.round((mem.MemAvailable || 0) / 1024 / 1024)}MB / 共 ${Math.round((mem.MemTotal || 0) / 1024 / 1024)}MB`)
  const disk = snapshot.disk || {}
  lines.push(`磁盘：剩余 ${(Number(disk.free || 0) / 1024 ** 3).toFixed(1)}GB / 共 ${(Number(disk.total || 0) / 1024 ** 3).toFixed(1)}GB`)
  lines.push(`降频：${snapshot.throttled?.raw || '0x0'} ${(snapshot.throttled?.bits || []).map((item) => item.text).join('、') || '正常'}`)
  lines.push(`接口：I2C ${(snapshot.i2cBuses || []).join(',') || '未启用'}；SPI ${(snapshot.spiDevices || []).join(',') || '未启用'}；串口 ${(snapshot.serial || []).join(',') || '未启用'}`)
  const scan = snapshot.i2cScan || []
  lines.push(`I2C 扫描：${scan.length ? scan.map((a) => `0x${a.toString(16).toUpperCase()}`).join(' ') : '无设备'}`)
  const modules = snapshot.pyModules || []
  lines.push(`系统 Python 库：${modules.length ? modules.join(' ') : '无'}`)
  lines.push(`实验 venv：${snapshot.venv?.exists ? `已创建（${(snapshot.venv.modules || []).join(' ') || '无额外库'}）` : '未创建'}`)
  const versions = Object.entries(snapshot.versions || {}).filter(([, value]) => value)
  lines.push(`工具链：${versions.map(([key, value]) => `${key}=${String(value).slice(0, 40)}`).join('；') || '无'}`)
  if (snapshot.camera) lines.push(`摄像头：${String(snapshot.camera).split('\n').slice(0, 4).join(' | ')}`)
  lines.push('')
  lines.push(`诊断：${diagnosis.counts.ok || 0} 正常 / ${diagnosis.counts.warn || 0} 警告 / ${diagnosis.counts.fail || 0} 失败 / ${diagnosis.counts.info || 0} 提示`)
  for (const check of diagnosis.checks.filter((item) => item.status === 'fail' || item.status === 'warn')) {
    lines.push(`- [${check.status}] ${check.label.zh}：${check.detail.zh}${check.fix ? ` → 建议：${check.fix.zh}` : ''}`)
  }
  return lines.join('\n')
}

function formatReview(result) {
  const lines = []
  lines.push(`电路体检得分：${result.score}/100（${result.summary.zh}）`)
  for (const finding of result.findings) {
    lines.push(`- [${finding.severity}] ${finding.title.zh}：${finding.detail.zh}${finding.fix ? ` → ${finding.fix.zh}` : ''}`)
  }
  if (result.optimizations.length > 0) {
    lines.push('优化建议：')
    for (const item of result.optimizations) lines.push(`- ${item.module}：${item.text.zh}`)
  }
  return lines.join('\n')
}

function formatPinout() {
  const lines = ['物理  BCM   名称      类型    说明']
  for (const pin of PINOUT) {
    lines.push(`${String(pin.physical).padStart(2)}   ${String(pin.bcm ?? '-').padStart(2)}   ${pin.name.padEnd(8)} ${pin.type.padEnd(7)} ${pin.note ? pin.note.zh : ''}`)
  }
  return lines.join('\n')
}

function recipeText(recipe) {
  const rendered = renderRecipe(recipe)
  const lines = [
    `${recipe.title.zh}（${recipe.id}）：${recipe.summary.zh}`,
    `依赖包：${(recipe.packs || []).length ? recipe.packs.join(', ') : '无'}`,
  ]
  if (rendered.wiring.length > 0) {
    lines.push('接线：', ...rendered.wiring.map((item) => `- ${item.pi} → ${item.target.zh}`))
  }
  lines.push(`运行：${recipe.run}`, `验收：${recipe.expect.zh}`, '文件（默认参数已代入）：')
  for (const [name, content] of Object.entries(rendered.files)) {
    lines.push(`--- ${name} ---`, String(content).trimEnd())
  }
  return lines.join('\n')
}

// ── the agent tool ──────────────────────────────────────────────────────────

const TOOL_DEFINITION = {
  name: TOOL_NAME,
  description:
    'Raspberry Pi 5 workbench over SSH: inspect board status and dependencies, run commands, drive GPIO/I2C, install toolchain packs, scaffold/deploy/run projects, and review a wiring plan. Start with action "status" when a Pi 5 profile exists; action "setup" explains how to create one. Dangerous shell commands return CONFIRM_REQUIRED until the user explicitly agrees and you retry with confirm:true.',
  parameters: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['connect', 'status', 'diagnose', 'exec', 'gpio', 'i2c', 'packs', 'install', 'profiles', 'projects', 'create', 'deploy', 'run', 'log', 'stop', 'recipe', 'review', 'knowledge', 'setup'],
        description: 'connect = test and save a user@host target; status = board snapshot plus checks; diagnose = checks only; exec = shell command; gpio = read/write one pin; i2c = scan; packs/install = toolchains; projects/create/deploy/run/log/stop = project lifecycle; recipe = wiring and code for a template; review = circuit rules; knowledge = pinout or module guide; setup = key/connection help.',
      },
      target: { type: 'string', description: 'Connection target for action "connect", e.g. "pi@192.168.1.50" or a ~/.ssh/config alias.' },
      save: { type: 'boolean', description: 'For action "connect": save the target as the active profile when it works (default true).' },
      profileId: { type: 'string', description: 'Connection profile id; omit to use the active one.' },
      command: { type: 'string', description: 'Shell command for action "exec". Runs on the Pi over SSH.' },
      confirm: { type: 'boolean', description: 'Set true only after the user explicitly approved a command that returned CONFIRM_REQUIRED.' },
      pin: { type: 'integer', description: 'BCM GPIO number (0-27) for action "gpio".' },
      value: { type: 'string', enum: ['read', 'high', 'low', 'input'], description: 'GPIO action.' },
      bus: { type: 'integer', description: 'I2C bus number for action "i2c" (default 1).' },
      packs: { type: 'array', items: { type: 'string' }, description: 'Pack ids for action "install", e.g. ["base","gpio"].' },
      name: { type: 'string', description: 'Project name for create/deploy/run/log/stop.' },
      recipeId: { type: 'string', description: 'Recipe id for action "create".' },
      params: { type: 'object', description: 'Template parameters such as PIN or INTERVAL.' },
      offset: { type: 'integer', description: 'Log offset for action "log" (0 for the whole log).' },
      topic: { type: 'string', description: 'For action "knowledge": "pinout", "modules", or a module id such as "bme280". For "recipe": a recipe id.' },
      goal: { type: 'string', description: 'What the user wants to build, for action "review".' },
      moduleIds: { type: 'array', items: { type: 'string' }, description: 'Module ids used by the design, for action "review".' },
      pins: {
        type: 'array',
        description: 'Pins used by the design, for action "review", as BCM numbers or { bcm, usage } objects.',
        items: { type: 'object', properties: { bcm: { type: 'integer' }, usage: { type: 'string' } } },
      },
      power: { type: 'string', enum: ['official5a', 'usbc', 'gpio5v', 'external'], description: 'Power source for action "review".' },
      logic: { type: 'string', enum: ['3.3', '5'], description: 'Intended logic level for action "review".' },
    },
    required: ['action'],
    additionalProperties: false,
  },
  output: {
    schema: {
      type: 'object',
      properties: { text: { type: 'string', description: 'Human-readable outcome.' } },
      required: ['text'],
      additionalProperties: false,
    },
    render(args, value) {
      const text = value && typeof value.text === 'string' ? value.text : JSON.stringify(value)
      return [{ type: 'text', text }]
    },
  },
  isConcurrencySafe() {
    return false
  },
}

async function runTool(args) {
  const action = String(args?.action || '')
  try {
    if (action === 'setup') {
      const key = await ensureKeyPair()
      const store = await loadStore()
      return {
        text: [
          '最快的做法：调用 action "connect" 并传 target，例如 target: "pi@192.168.1.50"；',
          '平台会先探测 22 端口，再尝试本机已有的免密登录，成功后自动保存为该连接。',
          '',
          `如果仍提示免密登录失败，本机已生成/复用密钥：${key.keyPath}`,
          '在树莓派上执行下面这行（首次可先密码登录再粘贴）：',
          key.remoteCommand,
          '',
          `公钥内容：${key.publicKey}`,
          '',
          store.profiles.length
            ? `已保存配置：${store.profiles.map((item) => `${item.name}（${targetLabel(item)}）`).join('；')}`
            : '还没有连接配置。',
        ].join('\n'),
      }
    }

    if (action === 'knowledge') {
      const topic = String(args?.topic || 'pinout').trim()
      if (topic === 'pinout' || topic === '') return { text: formatPinout() }
      if (topic === 'modules') {
        return { text: MODULES.map((item) => `- ${item.id}：${item.name.zh}（${item.bus}）${item.summary.zh}`).join('\n') }
      }
      const module = MODULE_MAP.get(topic)
      if (!module) throw new LabError('KNOWLEDGE_TOPIC', `没有 ${topic} 这个模块；可用：${MODULES.map((item) => item.id).join(', ')}`)
      return {
        text: [
          `${module.name.zh}（${module.id}，${module.bus}）`,
          module.summary.zh,
          '接线：',
          ...module.wiring.map((item) => `- ${item.pi} → ${item.target.zh}`),
          `安全：${module.safety.zh}`,
          `更优做法：${module.alt.zh}`,
          `示例：\n${module.code}`,
        ].join('\n'),
      }
    }

    if (action === 'recipe') {
      const recipe = RECIPE_MAP.get(String(args?.topic || args?.recipeId || ''))
      if (!recipe) throw new LabError('RECIPE_UNKNOWN', `没有这个配方；可用：${RECIPES.map((item) => item.id).join(', ')}`)
      return { text: recipeText(recipe) }
    }

    if (action === 'review') {
      const result = reviewDesign({
        goal: args?.goal,
        moduleIds: args?.moduleIds,
        pins: args?.pins,
        power: args?.power,
        logic: args?.logic,
      })
      return { text: formatReview(result) }
    }

    if (action === 'packs') {
      return { text: PACKS.map((pack) => `- ${pack.id}（tier ${pack.tier}）：${pack.title.zh} — ${pack.summary.zh}`).join('\n') }
    }

    if (action === 'profiles') {
      const store = await loadStore()
      if (store.profiles.length === 0) return { text: '还没有连接配置。请让用户在 Pi Lab 面板的「连接」页添加，或用 action "setup" 生成密钥。' }
      return {
        text: store.profiles.map((item) => `${item.id === store.activeId ? '* ' : '  '}${item.name}：${item.mode === 'alias' ? item.host : `${item.user || 'pi'}@${item.host}:${item.port}`}${item.keyPath ? `（密钥 ${item.keyPath}）` : ''}`).join('\n'),
      }
    }

    if (action === 'projects') {
      const projects = await listProjects()
      return {
        text: projects.length
          ? projects.map((item) => `- ${item.name}：${item.recipeId}，更新于 ${new Date(item.updatedAt).toLocaleString('zh-CN')}${item.remoteDir ? `，远程 ${item.remoteDir}` : ''}`).join('\n')
          : '还没有项目。可以用 action "create" 从配方创建。',
      }
    }

    if (action === 'create') {
      const created = await createProject({ name: args?.name, recipeId: args?.recipeId, params: args?.params })
      await appendExperiment({ profile: 'local', op: 'create', command: args?.name, ok: true })
      return { text: `已创建项目 ${created.meta.name}（配方 ${created.meta.recipeId}），文件：${created.files.map((file) => file.path).join(', ')}。连接开发板后可用 action "deploy" 或 "run"。` }
    }

    if (action === 'connect') {
      const target = String(args?.target || '').trim()
      if (target === '') throw new LabError('PROFILE_TARGET', '请提供 用户名@IP，例如 pi@192.168.1.50')
      const probe = await quickProbe(target)
      if (probe.ok && args?.save !== false) {
        const saved = await saveProfile({ target })
        await activateProfile(saved.id)
        await appendExperiment({ profile: 'local', op: 'connect', command: target, ok: true })
        return {
          text: [
            `已连通并保存为当前连接：${probe.target}`,
            `系统：${probe.login.system}    型号：${probe.login.model || '未知'}    主机名：${probe.login.hostname}`,
            `耗时 ${probe.ms}ms，传输方式 ${probe.login.transport}`,
            '下一步可以调用 status 读取开发板状态。',
          ].join('\n'),
        }
      }
      return {
        text: [
          probe.ok ? `连通但未保存：${probe.target}` : `连接失败（阶段：${probe.stage}）：${probe.message}`,
          probe.tcp ? 'TCP 22 端口可达。' : 'TCP 22 端口不可达。',
        ].join('\n'),
      }
    }

    const profile = await resolveProfile(args?.profileId)

    if (action === 'status' || action === 'diagnose') {
      const snapshot = await collectStatus(profile, { deep: true })
      const diagnosis = diagnoseStatus(snapshot)
      return { text: action === 'status' ? formatStatus(snapshot, diagnosis) : formatStatus(snapshot, diagnosis).split('\n').slice(-30).join('\n') }
    }

    if (action === 'exec') {
      const command = String(args?.command || '').trim()
      if (command === '') throw new LabError('EXEC_EMPTY', '请提供要执行的命令')
      if (command.length > 4000) throw new LabError('EXEC_LONG', '命令过长')
      const danger = DANGER_PATTERNS.find((item) => item.re.test(command))
      if (danger && args?.confirm !== true) {
        return {
          text: `这条命令被判定为危险操作（${danger.why}）：\n${command}\n\n如果用户明确要求执行，请先向他确认，然后带 confirm:true 再调用。`,
        }
      }
      const started = Date.now()
      const result = await sshRun(profile, command, { timeoutMs: 300_000, maxBytes: 512 * 1024 })
      await appendExperiment({ profile: profile.name, op: 'exec', command, code: result.code, ok: result.code === 0 })
      return {
        text: [
          `$ ${command}`,
          `exit=${result.code}${result.timedOut ? ' (超时被终止)' : ''}  ${Date.now() - started}ms`,
          result.stdout ? `--- stdout ---\n${truncate(result.stdout, 20000)}` : '',
          result.stderr ? `--- stderr ---\n${truncate(result.stderr, 8000)}` : '',
        ].filter(Boolean).join('\n'),
      }
    }

    if (action === 'gpio') {
      const pin = Number(args?.pin)
      const value = String(args?.value || 'read')
      const next = value === 'read' ? await gpioGet(profile, pin) : await gpioSet(profile, pin, value)
      await appendExperiment({ profile: profile.name, op: 'gpio', command: `GPIO${pin} ${value}`, ok: true })
      return { text: `GPIO${next.pin}：模式 ${next.mode || '?'}，电平 ${next.level}。原始输出：${next.raw}` }
    }

    if (action === 'i2c') {
      const scan = await i2cScan(profile, args?.bus ?? 1)
      return {
        text: `I2C${scan.bus}：${scan.addresses.length ? scan.addresses.map((a) => `0x${a.toString(16).toUpperCase()}`).join(' ') : '没有设备响应'}\n${scan.raw}`,
      }
    }

    if (action === 'install') {
      const ids = Array.isArray(args?.packs) ? args.packs : String(args?.packs || '').split(/[,\s]+/).filter(Boolean)
      const result = await installPacks(profile, ids)
      await appendExperiment({ profile: profile.name, op: 'install', command: ids.join(','), ok: result.ok })
      const lines = result.results.map((item) => `- [${item.status}] ${item.pack} / ${item.label.zh}${item.output ? `：${truncate(item.output, 400)}` : ''}`)
      if (result.needsSudo.length) {
        lines.push('', '需要免密 sudo 或手动执行：', ...result.needsSudo.map((command) => `  ${command}`))
      }
      return { text: [`安装结果（sudo ${result.sudoAvailable ? '可用' : '不可用'}）：`, ...lines].join('\n') }
    }

    if (action === 'deploy') {
      const deployed = await deployProject(profile, String(args?.name || ''))
      await appendExperiment({ profile: profile.name, op: 'deploy', command: deployed.name, ok: true })
      return { text: `已部署 ${deployed.name} 到 ${deployed.remoteDir}（${deployed.files.length} 个文件）。` }
    }

    if (action === 'run') {
      const started = await runProject(profile, String(args?.name || ''))
      await appendExperiment({ profile: profile.name, op: 'run', command: started.name, ok: true })
      return { text: `已启动 ${started.name}，远程目录 ${started.remoteDir}，pid ${started.pid ?? '未知'}。用 action "log" 读取输出，action "stop" 结束。` }
    }

    if (action === 'log') {
      const log = await projectLog(profile, String(args?.name || ''), args?.offset ?? 0)
      return {
        text: `pid=${log.pid ?? '-'} 运行中=${log.alive ? '是' : '否'} 日志大小=${log.size}B\n${truncate(log.text, 20000) || '（还没有输出）'}`,
      }
    }

    if (action === 'stop') {
      const stopped = await stopProject(profile, String(args?.name || ''))
      await appendExperiment({ profile: profile.name, op: 'stop', command: stopped.name, ok: true })
      return { text: stopped.stopped ? `已停止 ${stopped.name}。` : `${stopped.name} 没有运行中的进程。` }
    }

    throw new LabError('ACTION_UNKNOWN', `未知 action：${action}`)
  } catch (error) {
    if (error instanceof LabError) return { text: `错误 ${error.code}：${error.message}` }
    return { text: `错误 INTERNAL：${error instanceof Error ? error.message : String(error)}` }
  }
}

// ── agent chat (the panel writes into the live Session) ─────────────────────

let messageSequence = 0

function nextMessageId() {
  messageSequence += 1
  return `pilab-${Date.now().toString(36)}-${messageSequence.toString(36)}`
}

function asText(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content
    .map((block) => {
      if (!block || typeof block !== 'object') return ''
      if (block.type === 'text') return block.text || ''
      if (block.type === 'tool-call') return ''
      if (block.type === 'reasoning') return ''
      return ''
    })
    .filter(Boolean)
    .join('\n')
}

function sessionMessages(session, limit) {
  const out = []
  let events = []
  try {
    events = session.snapshotEvents(0, session.seq)
  } catch {
    return out
  }
  for (const event of events) {
    if (event.type === 'user/message') {
      out.push({ role: 'user', text: asText(event.data.content), at: event.time, id: event.data.id })
    } else if (event.type === 'assistant/message') {
      const text = asText(event.data.message.content)
      if (text.trim() !== '') out.push({ role: 'assistant', text, at: event.time, model: event.data.message.source?.model, provider: event.data.message.source?.provider })
    } else if (event.type === 'tool/call') {
      out.push({ role: 'tool', text: event.data.name, at: event.time })
    } else if (event.type === 'tool/result') {
      out.push({ role: 'tool-result', text: asText(event.data.message.content).slice(0, 400), at: event.time })
    }
  }
  return out.slice(-Math.max(1, Math.min(limit, 200)))
}

async function listAgentModels(ctx) {
  const llm = ctx.get('llm')
  if (!llm) return { providers: [], defaults: null }
  let defaults = null
  try {
    const owner = ctx.get('agentDefaultModel')
    if (owner && typeof owner.currentSelection === 'function') defaults = owner.currentSelection()
  } catch {
    defaults = null
  }
  const catalog = []
  let providers = []
  try {
    const listed = llm.listProviders()
    providers = Array.isArray(listed) ? listed : []
  } catch {
    return { providers: [], defaults }
  }
  for (const provider of providers) {
    const providerId = String(provider?.id || provider?.provider || '')
    if (providerId === '') continue
    try {
      const listed = await llm.listModels(providerId)
      const models = Array.isArray(listed) ? listed : []
      catalog.push({
        provider: providerId,
        providerName: String(provider.name || providerId),
        models: models
          .filter((model) => model && typeof model.id === 'string')
          .map((model) => ({
            id: model.id,
            name: String(model.name || model.id),
            description: String(model.description || ''),
            inputModalities: Array.isArray(model.inputModalities) ? model.inputModalities : ['text'],
          })),
      })
    } catch (error) {
      catalog.push({ provider: providerId, providerName: String(provider.name || providerId), models: [], error: error instanceof Error ? error.message : String(error) })
    }
  }
  return { providers: catalog, defaults }
}

function chatAgent(agent) {
  if (!agent) throw new LabError('CHAT_NO_SESSION', '没有可用的对话会话，请从对话里打开 Pi Lab', 409)
  const session = agent.session
  const current = (() => {
    try {
      const model = agent.model && typeof agent.model.current === 'function' ? agent.model.current() : null
      if (model && model.provider && model.model) return model
    } catch {}
    const options = agent.options || {}
    return options.provider && options.model ? { provider: options.provider, model: options.model } : null
  })()
  return {
    sessionId: String(agent.id),
    cwd: session?.header?.cwd || '',
    busy: agent.status === 'running',
    model: current,
    messages: session ? sessionMessages(session, 60) : [],
  }
}

/** Resolve the live agent of one Session so the panel always writes to the session it shows. */
function resolveSessionAgent(ctx, sessionId) {
  if (typeof sessionId !== 'string' || sessionId === '') return null
  try {
    const agents = ctx.get('agents')
    return agents && typeof agents.get === 'function' ? agents.get(sessionId) || null : null
  } catch {
    return null
  }
}

/** Switch one agent's model through the Session-recorded selection. */
async function applySelection(ctx, agent, selection) {
  const provider = String(selection.provider || '')
  const model = String(selection.model || '')
  if (provider === '' || model === '') throw new LabError('CHAT_MODEL', '请选择提供方和模型')
  const llm = ctx.get('llm')
  if (llm) {
    try {
      await llm.resolveModelInfo(provider, model)
    } catch (error) {
      throw new LabError('CHAT_MODEL', `模型不可用：${provider}/${model}（${error instanceof Error ? error.message : String(error)}）`, 400)
    }
  }
  const next = { provider, model }
  if (typeof selection.reasoningEffort === 'string' && selection.reasoningEffort !== '') {
    next.reasoningEffort = selection.reasoningEffort
  }
  agent.model.select(next)
  return next
}

// ── HTTP surface ────────────────────────────────────────────────────────────

async function bootstrap(ctx) {
  const store = await loadStore()
  let models = { providers: [], defaults: null }
  try {
    models = await listAgentModels(ctx)
  } catch (error) {
    models = { providers: [], defaults: null, error: error instanceof Error ? error.message : String(error) }
  }
  return {
    profiles: store.profiles.map(publicProfile),
    activeId: store.activeId,
    connection: connectionView(),
    pinout: PINOUT,
    packs: PACKS,
    modules: MODULES,
    recipes: RECIPES.map((recipe) => ({ ...recipe, rendered: renderRecipe(recipe) })),
    experiments: await listExperiments(20),
    stateDir: stateDir(),
    runtime: { platform: process.platform, node: process.version },
    models,
    local: {
      hasKey: (await pathExists(path.join(os.homedir(), '.ssh', 'id_ed25519'))) || (await pathExists(path.join(os.homedir(), '.ssh', 'id_rsa'))),
      hasConfig: await pathExists(path.join(os.homedir(), '.ssh', 'config')),
      transport: process.platform === 'win32' ? 'OpenSSH for Windows' : 'OpenSSH',
    },
  }
}

async function runOperation(ctx, op, body, agent) {
  switch (op) {
    case 'profile.save':
      return { profile: await saveProfile(body.profile ?? body) }
    case 'profile.delete':
      return await deleteProfile(String(body.id || ''))
    case 'profile.activate':
      return await activateProfile(String(body.id || ''))
    case 'connection.probe':
      return { probe: await quickProbe(body.target) }
    case 'connection.quickAdd': {
      const probe = await quickProbe(body.target)
      if (!probe.ok) return { probe, saved: null }
      const profile = await saveProfile({
        target: body.target,
        name: body.name,
        remoteRoot: body.remoteRoot,
        keyPath: body.keyPath,
      })
      await activateProfile(profile.id)
      return { probe: { ...probe, profile }, saved: publicProfile(profile) }
    }
    case 'connection.suggest': {
      const [sshConfig, known] = await Promise.all([readSshConfigHosts(), suggestLocalTargets()])
      return { sshConfig, knownHosts: known }
    }
    case 'connection.test': {
      const profile = await resolveProfile(body.profileId)
      const result = await testConnection(profile)
      return { profile: publicProfile(profile), ...result }
    }
    case 'status': {
      const profile = await resolveProfile(body.profileId)
      const snapshot = await collectStatus(profile, { deep: Boolean(body.deep) })
      const diagnosis = diagnoseStatus(snapshot)
      return { profile: publicProfile(profile), snapshot, diagnosis, connection: connections.get(profile.id) || null }
    }
    case 'exec': {
      const profile = await resolveProfile(body.profileId)
      const command = String(body.command || '').trim()
      if (command === '') throw new LabError('EXEC_EMPTY', '请提供要执行的命令')
      if (command.length > 4000) throw new LabError('EXEC_LONG', '命令过长（最多 4000 字符）')
      const danger = DANGER_PATTERNS.find((item) => item.re.test(command))
      if (danger && body.confirm !== true) {
        throw new LabError('CONFIRM_REQUIRED', `危险操作：${danger.why}。确认后才会执行。`, 409, { command, why: danger.why })
      }
      const started = Date.now()
      const result = await sshRun(profile, command, {
        timeoutMs: clamp(body.timeoutMs, 3000, 600_000, 60_000),
        maxBytes: 512 * 1024,
      })
      await appendExperiment({ profile: profile.name, op: danger ? 'exec-confirmed' : 'exec', command, code: result.code, ok: result.code === 0 })
      return { ...result, durationMs: Date.now() - started, dangerous: Boolean(danger) }
    }
    case 'gpio.get': {
      const profile = await resolveProfile(body.profileId)
      return { pin: await gpioGet(profile, body.pin) }
    }
    case 'gpio.set': {
      const profile = await resolveProfile(body.profileId)
      const pin = await gpioSet(profile, body.pin, body.value)
      await appendExperiment({ profile: profile.name, op: 'gpio.set', command: `GPIO${pin.pin}=${body.value}`, ok: true })
      return { pin }
    }
    case 'i2c.scan': {
      const profile = await resolveProfile(body.profileId)
      return { scan: await i2cScan(profile, body.bus ?? 1) }
    }
    case 'packs.install': {
      const profile = await resolveProfile(body.profileId)
      const result = await installPacks(profile, body.ids)
      await appendExperiment({ profile: profile.name, op: 'packs.install', command: (body.ids || []).join(','), ok: result.ok })
      return result
    }
    case 'project.list':
      return { projects: await listProjects() }
    case 'project.create':
      return await createProject(body)
    case 'project.read':
      return await readProject(String(body.name || ''))
    case 'project.save':
      return await saveProject(String(body.name || ''), body.files)
    case 'project.delete': {
      let profile = null
      try {
        profile = await resolveProfile(body.profileId)
      } catch {
        profile = null
      }
      return await deleteProject(String(body.name || ''), profile)
    }
    case 'project.deploy': {
      const profile = await resolveProfile(body.profileId)
      const deployed = await deployProject(profile, String(body.name || ''))
      await appendExperiment({ profile: profile.name, op: 'project.deploy', command: deployed.name, ok: true })
      return deployed
    }
    case 'project.run': {
      const profile = await resolveProfile(body.profileId)
      const started = await runProject(profile, String(body.name || ''))
      await appendExperiment({ profile: profile.name, op: 'project.run', command: started.name, ok: true })
      return started
    }
    case 'project.log': {
      const profile = await resolveProfile(body.profileId)
      return await projectLog(profile, String(body.name || ''), body.offset ?? 0)
    }
    case 'project.stop': {
      const profile = await resolveProfile(body.profileId)
      const stopped = await stopProject(profile, String(body.name || ''))
      await appendExperiment({ profile: profile.name, op: 'project.stop', command: stopped.name, ok: true })
      return stopped
    }
    case 'review':
      return { review: reviewDesign(body) }
    case 'experiments.list':
      return { experiments: await listExperiments(Number(body.limit) || 40) }
    case 'chat.state':
      return { chat: chatAgent(resolveSessionAgent(ctx, body.sessionId) || agent) }
    case 'chat.models': {
      const catalog = await listAgentModels(ctx)
      const target = resolveSessionAgent(ctx, body.sessionId) || agent
      let current = null
      if (target) {
        try {
          current = target.model && typeof target.model.current === 'function' ? target.model.current() : null
        } catch {
          current = null
        }
        if (!current) {
          const options = target.options || {}
          current = options.provider && options.model ? { provider: options.provider, model: options.model } : null
        }
      }
      return { ...catalog, current }
    }
    case 'chat.send': {
      const target = resolveSessionAgent(ctx, body.sessionId) || agent
      if (!target) throw new LabError('CHAT_NO_SESSION', '没有可用的对话会话', 409)
      const text = String(body.text || '').trim()
      if (text === '') throw new LabError('CHAT_EMPTY', '请先输入内容')
      if (text.length > 20000) throw new LabError('CHAT_LONG', '单条消息最多 20000 字符')
      if (body.model && typeof body.model.provider === 'string' && typeof body.model.model === 'string') {
        await applySelection(ctx, target, {
          provider: body.model.provider,
          model: body.model.model,
          reasoningEffort: body.model.reasoningEffort || undefined,
        })
      }
      const message = {
        id: nextMessageId(),
        role: 'user',
        content: [{ type: 'text', text }],
        source: { kind: 'user' },
      }
      target.followup(message)
      await appendExperiment({ profile: 'chat', op: 'chat.send', command: text.slice(0, 120), ok: true })
      return { sent: true, sessionId: String(target.id) }
    }
    case 'chat.cancel': {
      const target = resolveSessionAgent(ctx, body.sessionId) || agent
      if (!target) throw new LabError('CHAT_NO_SESSION', '没有可用的对话会话', 409)
      target.cancel({ kind: 'user' })
      return { canceled: true }
    }
    case 'chat.model': {
      const target = resolveSessionAgent(ctx, body.sessionId) || agent
      if (!target) throw new LabError('CHAT_NO_SESSION', '没有可用的对话会话', 409)
      const selection = await applySelection(ctx, target, {
        provider: String(body.provider || ''),
        model: String(body.model || ''),
        reasoningEffort: body.reasoningEffort || undefined,
      })
      return { selection }
    }
    case 'keygen':
      return await ensureKeyPair()
    default:
      throw new LabError('OP_UNKNOWN', `未知操作：${op}`)
  }
}

/** Which agent a browser request speaks for: an explicit session, else the active one. */
function requestAgent(ctx) {
  try {
    const agents = ctx.get('agents')
    if (!agents || typeof agents.list !== 'function') return null
    const live = agents.list()
    if (live.length === 0) return null
    const running = live.filter((item) => item.status === 'running')
    return running.length > 0 ? running[running.length - 1] : live[live.length - 1]
  } catch {
    return null
  }
}

function createHandler(ctx, authorize) {
  return async function handler(req, res) {
    try {
      if (!authorize(req)) {
        return sendJson(res, 403, { ok: false, code: 'FORBIDDEN', message: '这个请求不允许访问 Pi Lab。' })
      }
      if (req.method === 'GET') {
        return sendJson(res, 200, { ok: true, ...(await bootstrap(ctx)) })
      }
      if (req.method !== 'POST') {
        res.setHeader('allow', 'GET, POST')
        return sendJson(res, 405, { ok: false, code: 'METHOD_NOT_ALLOWED', message: '请使用 GET 或 POST。' })
      }
      const contentType = String(req.headers['content-type'] || '').toLowerCase()
      if (!contentType.includes('application/json')) {
        throw new LabError('BAD_CONTENT_TYPE', '请发送 application/json。')
      }
      const body = await readJsonBody(req)
      const result = await runOperation(ctx, String(body.op || ''), body, requestAgent(ctx))
      return sendJson(res, 200, { ok: true, ...(result && typeof result === 'object' ? result : { value: result }) })
    } catch (error) {
      if (error instanceof LabError) {
        return sendJson(res, error.status, { ok: false, code: error.code, message: error.message, ...(error.extra || {}) })
      }
      try {
        ctx.logger?.warn?.(`pi-lab: 请求失败 ${error instanceof Error ? error.stack : String(error)}`)
      } catch {}
      return sendJson(res, 500, { ok: false, code: 'INTERNAL', message: error instanceof Error ? error.message : String(error) })
    }
  }
}

// ── plugin entry ────────────────────────────────────────────────────────────

const PROMPT_TEXT = [
  'Pi Lab (Raspberry Pi 5 workbench) is installed. It reaches the user\'s own board over SSH through the local OpenSSH client; it opens no port on the Pi.',
  'For any hardware request, call `pi_lab` with action "status" first (or "setup" when there is no profile). For a wiring plan, call action "review" before writing code. Then create/deploy/run a project and read its log; report what the log actually shows instead of assuming success.',
  'Prefer I2C/SPI digital modules over analog sensors, driver boards (PCA9685, TMC2209, MOSFET modules) over raw pins, and systemd services over nohup. Never pass confirm:true for a dangerous command unless the user explicitly approved that exact command.',
].join(' ')

export function apply(ctx) {
  ctx.inject(['tools'], (toolCtx) => {
    toolCtx.effect(
      () => toolCtx.tools.register({ ...TOOL_DEFINITION, execute: (args) => runTool(args) }),
      'pi-lab: agent tool',
    )
  })

  ctx.inject(['webServer'], (webCtx) => {
    let origin = null
    try {
      origin = webCtx.webServer.getOrigin()
    } catch {
      origin = null
    }
    const handler = createHandler(ctx, createAuthorizer(origin))
    webCtx.effect(() => webCtx.webServer.register({ kind: 'exact', path: API_PATH, handler }), 'pi-lab: api route')
  })

  ctx.inject(['systemPrompt'], (promptCtx) => {
    promptCtx.effect(
      () => promptCtx.systemPrompt.section({ name: 'pi-lab', order: 1200, text: PROMPT_TEXT }),
      'pi-lab: prompt section',
    )
  })
}


