/**
 * Pi Lab — Client half.
 *
 * A launcher at the sidebar foot opens a full-screen workbench: connection,
 * live board status, the 40-pin header with GPIO/I2C actions, toolchain packs,
 * project scaffold/deploy/run, a circuit review, and an AI brief builder.
 *
 * All data comes from the plugin's same-origin JSON endpoint; the Host owns the
 * SSH transport, the filesystem, and every mutation. Visible text goes through
 * the Client locale service, colours through the host theme tokens.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-pi-lab',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'piLab'
    const API_PATH = '/dsh-pi-lab/api'
    const API_HEADER = 'x-dsh-pi-lab'
    const LAUNCHER_ID = 'pi-lab-launcher'
    const DOCK_ID = 'pi-lab-dock'
    const OVERLAY_ID = 'pi-lab-workbench'

    // ── locale dictionaries ─────────────────────────────────────────────────

    const zh = {
      'app.title': 'Pi Lab · 树莓派 5 实验平台',
      'app.subtitle': '直接对话下达目标，SSH 连接开发板：检测、写代码、部署、运行',
      'app.launcher': 'Pi Lab',
      'app.launcherHint': '打开树莓派 5 AI 实验平台',
      'app.close': '关闭实验平台',
      'app.connectedTo': '已连接 {host}',
      'app.notConnected': '未连接',
      'app.backToHarness': '返回对话',
      'nav.chat': '对话',
      'dock.open': '在 Pi Lab 里对话',
      'dock.hint': '在 Pi Lab 全屏实验平台里继续这个对话，并直接操作树莓派',
      'chat.hero': '直接说你要做什么',
      'chat.heroHint': '这里是同一个对话：你提要求，Agent 调 pi_lab 检查开发板、写代码、部署并运行。',
      'chat.placeholder': '描述目标，例如：让 LED 在温度超过 30°C 时变红',
      'chat.send': '发送',
      'chat.stop': '停止',
      'chat.stopped': '已请求停止',
      'chat.thinking': 'Agent 正在处理…',
      'chat.you': '你',
      'chat.agent': 'Agent',
      'chat.session': '当前会话',
      'chat.workspace': '工作区',
      'chat.status': '状态',
      'chat.model': '模型',
      'chat.working': '运行中',
      'chat.idle': '空闲',
      'chat.modelSwitched': '已切换模型',
      'chat.noModels': '没有可用的模型，请先在设置里配置',
      'chat.toolCalls': '工具调用',
      'chat.tipTitle': '提示',
      'chat.tipBody': '这里和主界面的对话是同一个会话，模型、历史和工具都一致。点击「返回对话」可随时回到原界面，Esc 也可以。',
      'chat.qStatus': '检查状态',
      'chat.qRun': '部署运行',
      'chat.promptStatus': '先检查开发板状态，告诉我需要注意的地方，并提出下一步建议。',
      'chat.promptRun': '把当前项目部署到开发板并运行，然后读取日志告诉我真实结果。',
      'nav.overview': '概览',
      'nav.connection': '连接',
      'nav.hardware': '硬件',
      'nav.toolchain': '环境',
      'nav.projects': '项目',
      'nav.review': '电路体检',
      'nav.assistant': 'AI 协作',
      'common.refresh': '刷新',
      'common.save': '保存',
      'common.cancel': '取消',
      'common.delete': '删除',
      'common.create': '创建',
      'common.copy': '复制',
      'common.copied': '已复制',
      'common.run': '运行',
      'common.stop': '停止',
      'common.retry': '重试',
      'common.loading': '加载中…',
      'common.working': '处理中…',
      'common.none': '无',
      'common.unknown': '未知',
      'common.online': '在线',
      'common.offline': '离线',
      'common.confirm': '确认',
      'common.details': '详情',
      'common.output': '输出',
      'common.actions': '操作',
      'common.name': '名称',
      'common.optional': '可选',
      'common.clear': '清空',
      'common.empty': '还没有数据',
      'common.required': '必填',
      'common.notRead': '未读取',
      'state.ok': '正常',
      'state.warn': '警告',
      'state.fail': '失败',
      'state.info': '提示',
      'console.title': '运行日志',
      'console.empty': '这里会显示每次操作的结果',
      'console.clear': '清空日志',
      'console.show': '展开日志',
      'console.hide': '收起日志',
      'toast.error': '操作失败',
      'toast.copied': '已复制到剪贴板',
      'toast.copyFailed': '复制失败，请手动选择文本',
      'toast.confirmRequired': '危险命令需要二次确认',
      'toast.canceled': '已取消',
      'overview.title': '开发板概览',
      'overview.subtitle': '先连接，再查看温度、内存、接口与依赖状态',
      'overview.noProfile': '还没有连接配置',
      'overview.noProfileHint': '在「连接」页填写树莓派的 IP、用户名和密钥；也可以先生成一把本机密钥。',
      'overview.connectNow': '去连接',
      'overview.statusTitle': '实时状态',
      'overview.refreshHint': '读取一次完整状态（含摄像头、服务与 USB 设备）',
      'overview.temp': '核心温度',
      'overview.memory': '可用内存',
      'overview.disk': '磁盘剩余',
      'overview.load': '负载',
      'overview.uptime': '运行时长',
      'overview.model': '型号',
      'overview.os': '系统',
      'overview.addr': '地址',
      'overview.throttle': '电源/降频',
      'overview.healthy': '状态正常',
      'overview.attention': '{n} 项需要关注',
      'overview.checks': '逐项检查',
      'overview.quick': '快捷操作',
      'overview.qStatus': '检测状态',
      'overview.qDeep': '深度检测',
      'overview.qI2c': '扫描 I2C',
      'overview.qHw': '打开引脚图',
      'overview.qEnv': '检查依赖',
      'overview.start': '开始实验',
      'overview.startHint': '三步做出第一个可运行的上板项目。',
      'overview.step1': '连接开发板并保存配置',
      'overview.step2': '安装基础环境与 GPIO 依赖',
      'overview.step3': '从「LED 闪烁」配方创建项目并运行',
      'overview.recent': '最近操作',
      'overview.noRecent': '还没有实验记录。每次执行、部署、运行都会记录在这里。',
      'overview.metrics': '关键指标',
      'connection.title': '连接配置',
      'connection.subtitle': '只需一个“用户名@IP”：先探测端口，再复用本机已有的免密登录直接连上',
      'connection.quickTitle': '连接树莓派',
      'connection.quickHint': '输入 用户名@IP，例如 pi@192.168.1.50；也可以填 ~/.ssh/config 里的别名',
      'connection.targetPlaceholder': 'pi@192.168.1.50',
      'connection.connect': '测试并连接',
      'connection.onlyTest': '只测试',
      'connection.probing': '测试中…',
      'connection.needTarget': '请输入 用户名@IP，例如 pi@192.168.1.50',
      'connection.localHint': '直接使用本机 {ssh} 与已有的密钥、ssh-agent、~/.ssh/config，不需要在这里重复填写端口和密钥。',
      'connection.passwordHint': '如果仍然要求输入密码，说明本机还没配免密：先在 PowerShell 里 ssh 一次确认主机指纹，或执行 ssh-copy-id，之后这里就能免密直连。',
      'connection.advanced': '高级设置（远程目录）',
      'connection.hideAdvanced': '收起高级设置',
      'connection.advancedBody': '端口、密钥与别名都可以写在 ~/.ssh/config 里；这里只需要目标地址。',
      'connection.tcp': 'SSH 端口',
      'connection.tcpOk': '可达',
      'connection.tcpBad': '不可达（{reason}）',
      'connection.currentTarget': '当前连接：{target}',
      'connection.detected': '本机已发现的候选',
      'connection.detectedHint': '来自 ~/.ssh/config 与 known_hosts 中端口可达的主机，点一下即可测试。',
      'connection.fromKnownHosts': 'known_hosts',
      'connection.fromSshConfig': 'ssh config',
      'connection.profiles': '已保存的配置',
      'connection.empty': '还没有配置。填好右侧表单后保存，再点「连接测试」。',
      'connection.add': '新建配置',
      'connection.edit': '编辑',
      'connection.name': '名称',
      'connection.mode': '连接方式',
      'connection.modeSsh': 'IP 地址（推荐）',
      'connection.modeAlias': 'SSH config 别名',
      'connection.host': '主机 / IP',
      'connection.hostHint': '例如 192.168.1.50 或 raspberrypi.local',
      'connection.port': '端口',
      'connection.user': '用户名',
      'connection.userHint': ' Raspberry Pi OS 默认是 pi 或你创建的用户',
      'connection.key': '私钥路径',
      'connection.keyHint': '留空使用默认密钥或 ssh-agent；Windows 路径例如 C:\\Users\\you\\.ssh\\id_ed25519',
      'connection.password': '密码（可选）',
      'connection.clearPassword': '清除已保存的密码',
      'connection.remoteRoot': '远程实验目录',
      'connection.remoteRootHint': '留空使用 ~/pilab',
      'connection.test': '连接测试',
      'connection.saveFirst': '表单已修改，请先保存再测试',
      'connection.testing': '正在连接…',
      'connection.activate': '设为当前',
      'connection.active': '当前配置',
      'connection.saved': '配置已保存',
      'connection.deleted': '配置已删除',
      'connection.removeConfirm': '删除这个连接配置？',
      'connection.keygen': '生成密钥',
      'connection.keygenHint': '生成或复用本机 ed25519 密钥，用于免密登录',
      'connection.publicKey': '公钥',
      'connection.remoteCmd': '在树莓派上执行（一次性）',
      'connection.keyReady': '密钥已就绪',
      'connection.help': '连接排查',
      'connection.helpBody': '确认树莓派已开启 SSH（sudo raspi-config → Interface → SSH），并且与电脑在同一网络。首次连接会记录主机指纹。密钥登录失败时，检查私钥权限与用户名。',
      'hardware.title': '引脚与接口',
      'hardware.subtitle': '40Pin 物理布局、GPIO 电平控制与 I2C 扫描',
      'hardware.pinout': '40Pin 引脚图',
      'hardware.pinoutHint': '点击引脚查看功能，并直接读取或设置电平',
      'hardware.selectPin': '先选择一个引脚',
      'hardware.selectPinHint': '左侧是物理引脚号，颜色区分电源、地、GPIO、I2C、SPI、UART 与 PWM。',
      'hardware.pin': '物理引脚',
      'hardware.bcm': 'BCM',
      'hardware.function': '功能',
      'hardware.type': '类型',
      'hardware.note': '说明',
      'hardware.level': '当前电平',
      'hardware.mode': '当前模式',
      'hardware.setHigh': '输出高',
      'hardware.setLow': '输出低',
      'hardware.setInput': '设为输入',
      'hardware.read': '读取',
      'hardware.notGpio': '电源、地与保留引脚不能当 GPIO 控制',
      'hardware.i2c': 'I2C 扫描',
      'hardware.scan': '扫描总线',
      'hardware.i2cEmpty': '总线上没有设备响应',
      'hardware.peripherals': '外设识别',
      'hardware.camera': '摄像头',
      'hardware.spi': 'SPI',
      'hardware.serial': '串口',
      'hardware.pins': '引脚状态',
      'hardware.terminal': '命令行',
      'hardware.terminalHint': '在开发板上执行一条命令，例如 vcgencmd measure_temp',
      'hardware.execute': '执行',
      'hardware.danger': '危险命令，再次点击确认执行',
      'toolchain.title': '开发环境',
      'toolchain.subtitle': '按需安装工具链，全部通过 apt 与你自己的 venv 完成',
      'toolchain.packs': '依赖包',
      'toolchain.install': '安装',
      'toolchain.installing': '安装中，可能需要几分钟…',
      'toolchain.installed': '已安装',
      'toolchain.tier': '层级 {n}',
      'toolchain.versions': '已检测版本',
      'toolchain.libs': 'Python 库',
      'toolchain.venv': '实验虚拟环境',
      'toolchain.venvMissing': '尚未创建 ~/pilab/venv，安装「基础环境」即可',
      'toolchain.sudo': '需要免密 sudo',
      'toolchain.sudoHint': '安装依赖需要 sudo。请先在树莓派上配置免密 sudo，或手动执行下面这些命令：',
      'toolchain.select': '至少选择一个包',
      'toolchain.result': '安装结果',
      'projects.title': '项目',
      'projects.subtitle': '从配方或空白项目开始，部署到开发板并查看实时日志',
      'projects.new': '新建项目',
      'projects.empty': '还没有项目。选一个配方，几秒钟就能得到一个可运行的工程。',
      'projects.recipe': '配方',
      'projects.name': '项目名',
      'projects.nameHint': '小写字母、数字、点、横线或下划线，例如 my-blink',
      'projects.params': '参数',
      'projects.files': '文件',
      'projects.editor': '编辑文件',
      'projects.save': '保存文件',
      'projects.deploy': '部署到开发板',
      'projects.run': '部署并运行',
      'projects.stop': '停止',
      'projects.log': '运行日志',
      'projects.running': '运行中',
      'projects.stopped': '已停止',
      'projects.noLog': '还没有日志输出',
      'projects.refreshLog': '刷新日志',
      'projects.notRunning': '没有运行中的进程',
      'projects.remote': '远程目录',
      'projects.deleteConfirm': '删除项目 {name}？会先停止开发板上的进程，本地的文件也会被删除。',
      'projects.created': '项目已创建',
      'projects.deployed': '已部署到开发板',
      'projects.started': '已在开发板上启动',
      'projects.saved': '文件已保存',
      'projects.wiring': '接线',
      'projects.expect': '验收标准',
      'projects.select': '选择左侧项目，或新建一个',
      'projects.polling': '每 2 秒自动刷新日志',
      'projects.autoDeploy': '运行时会先自动部署',
      'review.title': '电路体检',
      'review.subtitle': '选好模块与引脚，先让规则引擎挑出电平、供电、地址与总线冲突',
      'review.goal': '目标描述',
      'review.goalHint': '例如：用 Pi 5 做一个摄像头 + 舵机的自动追踪云台',
      'review.modules': '使用的模块',
      'review.pins': '占用的引脚',
      'review.power': '供电方式',
      'review.logic': '逻辑电平',
      'review.powerOfficial': '官方 27W（5V/5A）',
      'review.powerUsbc': '普通 USB-C（约 3A）',
      'review.powerGpio': '从 5V 引脚反送电',
      'review.powerExternal': '外接电源 + 共地',
      'review.run': '开始体检',
      'review.score': '体检得分',
      'review.findings': '发现',
      'review.optimizations': '更优做法',
      'review.noFindings': '没有发现明显问题',
      'review.error': '错误',
      'review.warn': '警告',
      'review.info': '提示',
      'review.all': '全部',
      'review.tip': '规则只是第一道闸门：实际接线前仍要用万用表确认，并按模块说明核对电压与电流。',
      'assistant.title': 'AI 协作',
      'assistant.subtitle': '把目标、当前硬件状态和约束整理成任务书，交给对话里的 Agent 直接执行',
      'assistant.goal': '我想要实现',
      'assistant.goalHint': '用一句话描述目标，例如：让 LED 随温度变色，超过 30°C 变红',
      'assistant.context': '附加上下文',
      'assistant.includeStatus': '附上最近一次硬件状态',
      'assistant.includeWiring': '附上电路体检结论',
      'assistant.includeRules': '附上平台约定（推荐）',
      'assistant.brief': '任务书预览',
      'assistant.copyBrief': '复制任务书',
      'assistant.copyPrompt': '复制给 Agent 的一句话',
      'assistant.emptyGoal': '先写下你的目标，任务书会自动生成',
      'assistant.flow': 'Agent 会怎么做',
      'assistant.flow1': '调用 pi_lab status 读取开发板状态与依赖',
      'assistant.flow2': '用 review 检查电平、供电与地址冲突',
      'assistant.flow3': '生成代码、创建项目、部署并运行',
      'assistant.flow4': '读取日志验证结果，失败则修代码重跑',
      'assistant.experiments': '实验记录',
      'assistant.noExperiments': '还没有记录。执行命令、装依赖、部署或运行后会自动写入。',
      'assistant.howTo': '复制任务书后，回到对话直接发送即可；Agent 已内置 pi_lab 工具，不需要再解释平台怎么用。',
    }

    const en = {
      'app.title': 'Pi Lab · Raspberry Pi 5 workbench',
      'app.subtitle': 'Talk to the agent, connect over SSH, then inspect, build, deploy, and run',
      'app.launcher': 'Pi Lab',
      'app.launcherHint': 'Open the Raspberry Pi 5 AI lab',
      'app.close': 'Close the lab',
      'app.connectedTo': 'Connected to {host}',
      'app.notConnected': 'Not connected',
      'app.backToHarness': 'Back to chat',
      'nav.chat': 'Chat',
      'dock.open': 'Chat inside Pi Lab',
      'dock.hint': 'Continue this conversation inside the full-screen lab and act on the Pi directly',
      'chat.hero': 'Just say what you want',
      'chat.heroHint': 'This is the same conversation: you ask, the agent calls pi_lab to inspect the board, write code, deploy, and run.',
      'chat.placeholder': 'Describe the goal, e.g. turn the LED red above 30°C',
      'chat.send': 'Send',
      'chat.stop': 'Stop',
      'chat.stopped': 'Stop requested',
      'chat.thinking': 'The agent is working…',
      'chat.you': 'You',
      'chat.agent': 'Agent',
      'chat.session': 'Current session',
      'chat.workspace': 'Workspace',
      'chat.status': 'Status',
      'chat.model': 'Model',
      'chat.working': 'Running',
      'chat.idle': 'Idle',
      'chat.modelSwitched': 'Model switched',
      'chat.noModels': 'No models available; configure one in Settings first',
      'chat.toolCalls': 'Tool calls',
      'chat.tipTitle': 'Tip',
      'chat.tipBody': 'This is the same session as the main chat, with the same model, history, and tools. Use "Back to chat" or Esc to return.',
      'chat.qStatus': 'Check board',
      'chat.qRun': 'Deploy and run',
      'chat.promptStatus': 'Check the board status first, tell me what needs attention, and suggest the next step.',
      'chat.promptRun': 'Deploy the current project to the board, run it, then read the log and tell me what really happened.',
      'nav.overview': 'Overview',
      'nav.connection': 'Connection',
      'nav.hardware': 'Hardware',
      'nav.toolchain': 'Toolchain',
      'nav.projects': 'Projects',
      'nav.review': 'Circuit review',
      'nav.assistant': 'AI copilot',
      'common.refresh': 'Refresh',
      'common.save': 'Save',
      'common.cancel': 'Cancel',
      'common.delete': 'Delete',
      'common.create': 'Create',
      'common.copy': 'Copy',
      'common.copied': 'Copied',
      'common.run': 'Run',
      'common.stop': 'Stop',
      'common.retry': 'Retry',
      'common.loading': 'Loading…',
      'common.working': 'Working…',
      'common.none': 'None',
      'common.unknown': 'Unknown',
      'common.online': 'Online',
      'common.offline': 'Offline',
      'common.confirm': 'Confirm',
      'common.details': 'Details',
      'common.output': 'Output',
      'common.actions': 'Actions',
      'common.name': 'Name',
      'common.optional': 'optional',
      'common.clear': 'Clear',
      'common.empty': 'Nothing here yet',
      'common.required': 'required',
      'common.notRead': 'Not read',
      'state.ok': 'OK',
      'state.warn': 'Warning',
      'state.fail': 'Failed',
      'state.info': 'Note',
      'console.title': 'Activity log',
      'console.empty': 'Results of each operation appear here',
      'console.clear': 'Clear log',
      'console.show': 'Show log',
      'console.hide': 'Hide log',
      'toast.error': 'Operation failed',
      'toast.copied': 'Copied to clipboard',
      'toast.copyFailed': 'Copy failed; select the text manually',
      'toast.confirmRequired': 'Dangerous command needs confirmation',
      'toast.canceled': 'Canceled',
      'overview.title': 'Board overview',
      'overview.subtitle': 'Connect first, then read thermal, memory, interfaces, and dependencies',
      'overview.noProfile': 'No connection profile yet',
      'overview.noProfileHint': 'Add the Pi address, user, and key on the Connection tab, or generate a local key first.',
      'overview.connectNow': 'Open connection',
      'overview.statusTitle': 'Live status',
      'overview.refreshHint': 'Read a full snapshot including camera, services, and USB',
      'overview.temp': 'Core temperature',
      'overview.memory': 'Available memory',
      'overview.disk': 'Disk free',
      'overview.load': 'Load',
      'overview.uptime': 'Uptime',
      'overview.model': 'Model',
      'overview.os': 'OS',
      'overview.addr': 'Address',
      'overview.throttle': 'Power/throttle',
      'overview.healthy': 'All checks pass',
      'overview.attention': '{n} need attention',
      'overview.checks': 'Checks',
      'overview.quick': 'Quick actions',
      'overview.qStatus': 'Check status',
      'overview.qDeep': 'Deep check',
      'overview.qI2c': 'Scan I2C',
      'overview.qHw': 'Open pinout',
      'overview.qEnv': 'Check toolchain',
      'overview.start': 'Start an experiment',
      'overview.startHint': 'Three steps to the first project running on the board.',
      'overview.step1': 'Connect the board and save a profile',
      'overview.step2': 'Install the base and GPIO packs',
      'overview.step3': 'Create the Blink recipe and run it',
      'overview.recent': 'Recent activity',
      'overview.noRecent': 'No experiments yet. Every exec, deploy, and run is recorded here.',
      'overview.metrics': 'Key metrics',
      'connection.title': 'Connection',
      'connection.subtitle': 'One "user@host" is enough: probe the port, then reuse the passwordless login this machine already has',
      'connection.quickTitle': 'Connect to your board',
      'connection.quickHint': 'Enter user@IP, e.g. pi@192.168.1.50; a ~/.ssh/config alias also works',
      'connection.targetPlaceholder': 'pi@192.168.1.50',
      'connection.connect': 'Test and connect',
      'connection.onlyTest': 'Test only',
      'connection.probing': 'Testing…',
      'connection.needTarget': 'Enter user@IP, e.g. pi@192.168.1.50',
      'connection.localHint': 'Uses this machine\'s {ssh} with your existing keys, ssh-agent, and ~/.ssh/config; no port or key to retype here.',
      'connection.passwordHint': 'If it still asks for a password, passwordless login is not set up yet: run ssh once in a terminal to accept the host key, or run ssh-copy-id; after that this connects without a prompt.',
      'connection.advanced': 'Advanced (remote directory)',
      'connection.hideAdvanced': 'Hide advanced',
      'connection.advancedBody': 'Put ports, keys, and aliases in ~/.ssh/config; only the target address is needed here.',
      'connection.tcp': 'SSH port',
      'connection.tcpOk': 'reachable',
      'connection.tcpBad': 'unreachable ({reason})',
      'connection.currentTarget': 'Current target: {target}',
      'connection.detected': 'Found on this machine',
      'connection.detectedHint': 'From ~/.ssh/config and known_hosts hosts that answer on port 22; click one to test it.',
      'connection.fromKnownHosts': 'known_hosts',
      'connection.fromSshConfig': 'ssh config',
      'connection.profiles': 'Saved profiles',
      'connection.empty': 'No profiles yet. Fill the form, save, then run the connection test.',
      'connection.add': 'New profile',
      'connection.edit': 'Edit',
      'connection.name': 'Name',
      'connection.mode': 'Mode',
      'connection.modeSsh': 'IP address (recommended)',
      'connection.modeAlias': 'SSH config alias',
      'connection.host': 'Host / IP',
      'connection.hostHint': 'e.g. 192.168.1.50 or raspberrypi.local',
      'connection.port': 'Port',
      'connection.user': 'User',
      'connection.userHint': 'Raspberry Pi OS defaults to pi or the user you created',
      'connection.key': 'Private key path',
      'connection.keyHint': 'Empty uses the default key or ssh-agent. Windows example: C:\\Users\\you\\.ssh\\id_ed25519',
      'connection.password': 'Password (optional)',
      'connection.clearPassword': 'Clear the saved password',
      'connection.remoteRoot': 'Remote lab directory',
      'connection.remoteRootHint': 'Empty uses ~/pilab',
      'connection.test': 'Test connection',
      'connection.saveFirst': 'The form changed; save it before testing',
      'connection.testing': 'Connecting…',
      'connection.activate': 'Set current',
      'connection.active': 'Current',
      'connection.saved': 'Profile saved',
      'connection.deleted': 'Profile deleted',
      'connection.removeConfirm': 'Delete this connection profile?',
      'connection.keygen': 'Generate key',
      'connection.keygenHint': 'Create or reuse this machine ed25519 key for passwordless login',
      'connection.publicKey': 'Public key',
      'connection.remoteCmd': 'Run once on the Pi',
      'connection.keyReady': 'Key ready',
      'connection.help': 'Troubleshooting',
      'connection.helpBody': 'Make sure SSH is enabled on the Pi (sudo raspi-config → Interface → SSH) and both machines share a network. The first connection records the host fingerprint. If key login fails, check the private key permissions and the user name.',
      'hardware.title': 'Pins and interfaces',
      'hardware.subtitle': '40-pin layout, GPIO level control, and I2C scanning',
      'hardware.pinout': '40-pin header',
      'hardware.pinoutHint': 'Pick a pin to see its function, then read or drive the level',
      'hardware.selectPin': 'Select a pin first',
      'hardware.selectPinHint': 'Physical numbers sit outside; colours separate power, ground, GPIO, I2C, SPI, UART, and PWM.',
      'hardware.pin': 'Physical pin',
      'hardware.bcm': 'BCM',
      'hardware.function': 'Function',
      'hardware.type': 'Type',
      'hardware.note': 'Notes',
      'hardware.level': 'Level',
      'hardware.mode': 'Mode',
      'hardware.setHigh': 'Drive high',
      'hardware.setLow': 'Drive low',
      'hardware.setInput': 'Input',
      'hardware.read': 'Read',
      'hardware.notGpio': 'Power, ground, and reserved pins cannot be driven as GPIO',
      'hardware.i2c': 'I2C scan',
      'hardware.scan': 'Scan bus',
      'hardware.i2cEmpty': 'No device answered on the bus',
      'hardware.peripherals': 'Peripherals',
      'hardware.camera': 'Camera',
      'hardware.spi': 'SPI',
      'hardware.serial': 'Serial',
      'hardware.pins': 'Pin states',
      'hardware.terminal': 'Shell',
      'hardware.terminalHint': 'Run one command on the board, e.g. vcgencmd measure_temp',
      'hardware.execute': 'Execute',
      'hardware.danger': 'Dangerous command — click again to confirm',
      'toolchain.title': 'Toolchain',
      'toolchain.subtitle': 'Install packs on demand, all through apt and your own venv',
      'toolchain.packs': 'Packs',
      'toolchain.install': 'Install',
      'toolchain.installing': 'Installing; this can take minutes…',
      'toolchain.installed': 'Installed',
      'toolchain.tier': 'Tier {n}',
      'toolchain.versions': 'Detected versions',
      'toolchain.libs': 'Python libraries',
      'toolchain.venv': 'Lab virtualenv',
      'toolchain.venvMissing': '~/pilab/venv does not exist yet; install the base pack',
      'toolchain.sudo': 'Passwordless sudo needed',
      'toolchain.sudoHint': 'Installing needs sudo. Configure passwordless sudo on the Pi, or run these commands by hand:',
      'toolchain.select': 'Select at least one pack',
      'toolchain.result': 'Install results',
      'projects.title': 'Projects',
      'projects.subtitle': 'Start from a recipe or an empty project, deploy it, and watch the live log',
      'projects.new': 'New project',
      'projects.empty': 'No projects yet. Pick a recipe and you have a runnable project in seconds.',
      'projects.recipe': 'Recipe',
      'projects.name': 'Project name',
      'projects.nameHint': 'Lower-case letters, digits, dot, dash, or underscore, e.g. my-blink',
      'projects.params': 'Parameters',
      'projects.files': 'Files',
      'projects.editor': 'Edit file',
      'projects.save': 'Save files',
      'projects.deploy': 'Deploy',
      'projects.run': 'Deploy and run',
      'projects.stop': 'Stop',
      'projects.log': 'Run log',
      'projects.running': 'Running',
      'projects.stopped': 'Stopped',
      'projects.noLog': 'No output yet',
      'projects.refreshLog': 'Refresh log',
      'projects.notRunning': 'No running process',
      'projects.remote': 'Remote directory',
      'projects.deleteConfirm': 'Delete project {name}? Its process on the board is stopped first, and local files are removed.',
      'projects.created': 'Project created',
      'projects.deployed': 'Deployed to the board',
      'projects.started': 'Started on the board',
      'projects.saved': 'Files saved',
      'projects.wiring': 'Wiring',
      'projects.expect': 'Acceptance',
      'projects.select': 'Select a project on the left, or create one',
      'projects.polling': 'Log refreshes every 2 seconds',
      'projects.autoDeploy': 'Run deploys first',
      'review.title': 'Circuit review',
      'review.subtitle': 'Pick modules and pins; rules check levels, power, addresses, and bus conflicts',
      'review.goal': 'Goal',
      'review.goalHint': 'e.g. a camera and servo tracking gimbal on a Pi 5',
      'review.modules': 'Modules',
      'review.pins': 'Pins in use',
      'review.power': 'Power source',
      'review.logic': 'Logic level',
      'review.powerOfficial': 'Official 27W (5V/5A)',
      'review.powerUsbc': 'Regular USB-C (about 3A)',
      'review.powerGpio': 'Back-feed through the 5V pin',
      'review.powerExternal': 'External supply + common ground',
      'review.run': 'Run review',
      'review.score': 'Score',
      'review.findings': 'Findings',
      'review.optimizations': 'Better options',
      'review.noFindings': 'No obvious problems found',
      'review.error': 'Error',
      'review.warn': 'Warning',
      'review.info': 'Note',
      'review.all': 'All',
      'review.tip': 'Rules are only the first gate: still verify with a multimeter and check each module voltage and current.',
      'assistant.title': 'AI copilot',
      'assistant.subtitle': 'Turn the goal, live hardware state, and constraints into a brief the agent can execute',
      'assistant.goal': 'I want to build',
      'assistant.goalHint': 'One sentence, e.g. an LED that turns red above 30°C',
      'assistant.context': 'Attach context',
      'assistant.includeStatus': 'Attach the latest hardware status',
      'assistant.includeWiring': 'Attach the circuit review result',
      'assistant.includeRules': 'Attach platform conventions (recommended)',
      'assistant.brief': 'Brief preview',
      'assistant.copyBrief': 'Copy brief',
      'assistant.copyPrompt': 'Copy one-line prompt',
      'assistant.emptyGoal': 'Write a goal and the brief appears here',
      'assistant.flow': 'What the agent will do',
      'assistant.flow1': 'Call pi_lab status for board state and dependencies',
      'assistant.flow2': 'Run review for levels, power, and address conflicts',
      'assistant.flow3': 'Write code, create the project, deploy, and run',
      'assistant.flow4': 'Read the log, fix failures, and rerun',
      'assistant.experiments': 'Experiment log',
      'assistant.noExperiments': 'No records yet. Exec, install, deploy, and run write here automatically.',
      'assistant.howTo': 'Copy the brief and paste it into the chat; the agent already has the pi_lab tool, so no extra explanation is needed.',
    }

    // ── wire helpers ────────────────────────────────────────────────────────

    class ApiError extends Error {
      constructor(message, code, status, extra) {
        super(message)
        this.name = 'ApiError'
        this.code = code
        this.status = status
        this.extra = extra || {}
      }
    }

    async function request(op, payload, options) {
      const settings = options || {}
      const init = {
        method: op === '__bootstrap' ? 'GET' : 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { [API_HEADER]: '1' },
        signal: settings.signal,
      }
      if (init.method === 'POST') {
        init.headers['content-type'] = 'application/json'
        init.body = JSON.stringify({ op, ...(payload || {}) })
      }
      let response
      try {
        response = await fetch(API_PATH, init)
      } catch (error) {
        if (error && error.name === 'AbortError') throw error
        throw new ApiError('无法连接 Harness 主机', 'NETWORK', 0)
      }
      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }
      if (!response.ok || !data || data.ok !== true) {
        throw new ApiError(
          (data && typeof data.message === 'string' && data.message) || `HTTP ${response.status}`,
          data && data.code,
          response.status,
          data,
        )
      }
      return data
    }

    function formatBytes(value) {
      const number = Number(value) || 0
      if (number < 1024) return `${number} B`
      if (number < 1024 ** 2) return `${(number / 1024).toFixed(0)} KB`
      if (number < 1024 ** 3) return `${(number / 1024 ** 2).toFixed(1)} MB`
      return `${(number / 1024 ** 3).toFixed(1)} GB`
    }

    function formatUptime(seconds) {
      const total = Math.max(0, Math.floor(Number(seconds) || 0))
      const days = Math.floor(total / 86400)
      const hours = Math.floor((total % 86400) / 3600)
      const minutes = Math.floor((total % 3600) / 60)
      if (days > 0) return `${days}d ${hours}h`
      if (hours > 0) return `${hours}h ${minutes}m`
      return `${minutes}m`
    }

    async function copyText(text) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text)
          return true
        }
      } catch {}
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        area.remove()
        return ok
      } catch {
        return false
      }
    }

    // ── shared overlay state (one module instance) ──────────────────────────

    let labOpen = false
    let labTab = 'chat'
    let labStamp = 0
    let labSessionId = ''
    let chatDraft = ''
    const openListeners = new Set()

    function setLabOpen(next, tab) {
      if (typeof tab === 'string') labTab = tab
      labOpen = next
      labStamp += 1
      for (const listener of openListeners) listener()
    }

    function useLabOpen() {
      const [state, setState] = React.useState({ open: labOpen, tab: labTab, stamp: labStamp })
      React.useEffect(() => {
        const listener = () => setState({ open: labOpen, tab: labTab, stamp: labStamp })
        openListeners.add(listener)
        setState({ open: labOpen, tab: labTab, stamp: labStamp })
        return () => openListeners.delete(listener)
      }, [])
      return state
    }

    // ── context ─────────────────────────────────────────────────────────────

    const LabContext = React.createContext(null)
    const LangContext = React.createContext({ lang: 'zh', tr: (key) => key, pick: (value) => (value ? value.zh : '') })

    function useLab() {
      const value = React.useContext(LabContext)
      if (!value) throw new Error('Pi Lab context is missing')
      return value
    }

    function useLang() {
      return React.useContext(LangContext)
    }

    // ── UI primitives ───────────────────────────────────────────────────────

    function Icon(props) {
      const size = Number(props && props.size) || 16
      const name = props && props.name
      const paths = {
        chip: 'M6 6h4v4H6zM2 4h2M2 8h2M2 12h2M14 4h-2M14 8h-2M14 12h-2M4 2v2M8 2v2M12 2v2M4 14v-2M8 14v-2M12 14v-2',
        plug: 'M6 2v4M10 2v4M4 6h8v2a4 4 0 0 1-4 4 4 4 0 0 1-4-4zM8 12v2',
        pins: 'M2 4h4M2 8h4M2 12h4M8 2v12M12 4h2M12 8h2M12 12h2',
        cube: 'M8 2l5 3v6l-5 3-5-3V5zM8 8l5-3M8 8L3 5M8 8v6',
        code: 'M6 4L2 8l4 4M10 4l4 4-4 4',
        spark: 'M8 2l1.6 4.4L14 8l-4.4 1.6L8 14l-1.6-4.4L2 8l4.4-1.6z',
        play: 'M4 3l9 5-9 5z',
        stop: 'M4 4h8v8H4z',
        refresh: 'M13 8a5 5 0 1 1-1.5-3.5M13 2v3h-3',
        close: 'M4 4l8 8M12 4l-8 8',
        check: 'M3 8l3 3 7-7',
        alert: 'M8 2l6 11H2zM8 6v4M8 12v.5',
        copy: 'M5 3h6v9H5zM3 5v8h6',
        trash: 'M3 4h10M6 4V2h4v2M4 4l1 10h6l1-10',
        plus: 'M8 3v10M3 8h10',
        terminal: 'M2 3h12v10H2zM4 6l2 2-2 2M8 10h4',
        save: 'M3 2h8l2 2v10H3zM5 2v4h6V2M5 9h6v5',
        power: 'M8 2v6M4.5 4.5a5 5 0 1 0 7 0',
        search: 'M7 2a5 5 0 1 1 0 10A5 5 0 0 1 7 2zM11 11l3 3',
        arrow: 'M3 8h10M9 4l4 4-4 4',
        external: 'M9 3h4v4M13 3L7 9M11 11v2H3V5h2',
        grid: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z',
      }
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
          className: 'pl-icon',
        },
        ...(paths[name] || paths.chip).split('M').filter(Boolean).map((segment, index) =>
          h('path', { key: index, d: `M${segment}` }),
        ),
      )
    }

    function Btn(props) {
      const { children, onClick, kind, size, disabled, title, type, className } = props || {}
      const classes = ['pl-btn', kind ? `pl-btn-${kind}` : '', size ? `pl-btn-${size}` : '', className || '']
        .filter(Boolean)
        .join(' ')
      return h(
        'button',
        { type: type || 'button', className: classes, onClick, disabled: Boolean(disabled), title },
        children,
      )
    }

    function Spinner() {
      return h('span', { className: 'pl-spinner', 'aria-hidden': 'true' })
    }

    function Field(props) {
      const { label, hint, children, htmlFor, inline } = props || {}
      return h(
        'div',
        { className: inline ? 'pl-field pl-field-inline' : 'pl-field' },
        label ? h('span', { className: 'pl-field-label', id: htmlFor }, label) : null,
        children,
        hint ? h('span', { className: 'pl-field-hint' }, hint) : null,
      )
    }

    function TextInput(props) {
      const { value, onChange, placeholder, type, disabled, min, max } = props || {}
      return h('input', {
        className: 'pl-input',
        type: type || 'text',
        value: value === undefined ? '' : value,
        placeholder,
        disabled,
        min,
        max,
        onChange: (event) => onChange && onChange(event.target.value),
      })
    }

    function TextArea(props) {
      const { value, onChange, placeholder, rows, spellCheck } = props || {}
      return h('textarea', {
        className: 'pl-textarea',
        value: value === undefined ? '' : value,
        placeholder,
        rows: rows || 5,
        spellCheck: Boolean(spellCheck),
        onChange: (event) => onChange && onChange(event.target.value),
      })
    }

    function Card(props) {
      const { title, description, actions, children, tone, className, footer } = props || {}
      return h(
        'section',
        { className: ['pl-card', tone ? `pl-card-${tone}` : '', className || ''].filter(Boolean).join(' ') },
        title || actions
          ? h(
              'header',
              { className: 'pl-card-head' },
              h('div', { className: 'pl-card-heading' },
                title ? h('h3', { className: 'pl-card-title' }, title) : null,
                description ? h('p', { className: 'pl-card-desc' }, description) : null,
              ),
              actions ? h('div', { className: 'pl-card-actions' }, actions) : null,
            )
          : null,
        h('div', { className: 'pl-card-body' }, children),
        footer ? h('footer', { className: 'pl-card-foot' }, footer) : null,
      )
    }

    function Pill(props) {
      const { tone, children, title } = props || {}
      return h('span', { className: `pl-pill${tone ? ` pl-pill-${tone}` : ''}`, title }, children)
    }

    function Dot(props) {
      const tone = (props && props.tone) || 'idle'
      return h('span', { className: `pl-dot pl-dot-${tone}`, 'aria-hidden': 'true' })
    }

    function Empty(props) {
      const { text, action } = props || {}
      return h('div', { className: 'pl-empty' }, h('span', null, text), action || null)
    }

    function CopyButton(props) {
      const { text, label } = props || {}
      const { tr, toast } = useLab()
      const [done, setDone] = React.useState(false)
      const handle = async () => {
        const ok = await copyText(text || '')
        if (ok) {
          setDone(true)
          toast(tr('toast.copied'), 'success')
          setTimeout(() => setDone(false), 1600)
        } else {
          toast(tr('toast.copyFailed'), 'error')
        }
      }
      return h(
        Btn,
        { size: 'sm', kind: 'ghost', onClick: handle, title: label },
        h(Icon, { name: done ? 'check' : 'copy', size: 14 }),
        h('span', null, done ? tr('common.copied') : label || tr('common.copy')),
      )
    }

    function Metric(props) {
      const { label, value, hint, tone } = props || {}
      return h(
        'div',
        { className: 'pl-metric' },
        h('span', { className: 'pl-metric-label' }, label),
        h('span', { className: `pl-metric-value${tone ? ` pl-tone-${tone}` : ''}` }, value),
        hint ? h('span', { className: 'pl-metric-hint' }, hint) : null,
      )
    }

    function SectionTitle(props) {
      const { title, description, actions } = props || {}
      return h(
        'div',
        { className: 'pl-section-title' },
        h('div', null,
          h('h2', null, title),
          description ? h('p', null, description) : null,
        ),
        actions || null,
      )
    }

    // ── chat (drives the real Session from inside the lab) ──────────────────

    const CHAT_SUGGESTIONS = [
      { zh: '检查开发板状态，告诉我哪里需要注意', en: 'Check the board and tell me what needs attention' },
      { zh: '把 LED 接到 GPIO17 并让它每 0.5 秒闪烁，跑起来给我看日志', en: 'Blink an LED on GPIO17 every 0.5s and show me the log' },
      { zh: '接一个 BME280，读温湿度并在网页面板显示', en: 'Wire a BME280 and show temperature and humidity on a web panel' },
      { zh: '帮我检查这套接线：舵机 + 超声波 + 土壤湿度，有没有问题', en: 'Review my wiring: servo + ultrasonic + soil moisture, any problems?' },
    ]

    function messageGroup(messages) {
      const groups = []
      for (const message of messages) {
        if (message.role === 'tool' || message.role === 'tool-result') {
          const last = groups[groups.length - 1]
          if (last && last.role === 'tool') last.items.push(message)
          else groups.push({ role: 'tool', items: [message] })
        } else {
          groups.push(message)
        }
      }
      return groups
    }

    function ChatTab() {
      const { api, tr, boot, toast, setTab } = useLab()
      const { lang, pick } = useLang()
      const [chat, setChat] = React.useState(null)
      const [text, setText] = React.useState(chatDraft)
      const [busy, setBusy] = React.useState(false)
      const [sending, setSending] = React.useState(false)
      const [error, setError] = React.useState(null)
      const [catalog, setCatalog] = React.useState(boot && boot.models ? boot.models : null)
      const [modelOpen, setModelOpen] = React.useState(false)
      const scrollRef = React.useRef(null)
      const inputRef = React.useRef(null)
      const modelBtnRef = React.useRef(null)
      const stickRef = React.useRef(true)
      const sessionRef = React.useRef(labSessionId)

      const selection = chat && chat.model
      const currentKey = selection ? `${selection.provider}/${selection.model}` : ''

      const loadChat = React.useCallback(async () => {
        setBusy(true)
        try {
          const data = await api('chat.state', { sessionId: sessionRef.current || undefined })
          setChat(data.chat)
          if (data.chat && data.chat.sessionId) sessionRef.current = data.chat.sessionId
          setError(null)
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy(false)
        }
      }, [api])

      React.useEffect(() => {
        loadChat()
      }, [loadChat])

      React.useEffect(() => {
        if (!chat || (!chat.busy && !sending)) return undefined
        const timer = setInterval(() => {
          api('chat.state', { sessionId: sessionRef.current || undefined })
            .then((data) => {
              setChat(data.chat)
              if (data.chat && data.chat.sessionId) sessionRef.current = data.chat.sessionId
              if (!data.chat.busy) setSending(false)
            })
            .catch(() => {})
        }, 1500)
        return () => clearInterval(timer)
      }, [chat, sending, api])

      React.useEffect(() => {
        if (!catalog) {
          api('chat.models', { sessionId: sessionRef.current || undefined }).then(setCatalog).catch(() => {})
        }
      }, [catalog, api])

      React.useEffect(() => {
        const node = scrollRef.current
        if (node && stickRef.current) node.scrollTop = node.scrollHeight
      }, [chat])

      React.useEffect(() => {
        if (text === '' && inputRef.current) inputRef.current.style.height = ''
      }, [text])

      React.useEffect(() => {
        if (!modelOpen) return undefined
        const onDown = (event) => {
          const target = event.target
          if (target && typeof target.closest === 'function' && target.closest('.pl-model-picker')) return
          setModelOpen(false)
        }
        const onKey = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          setModelOpen(false)
          if (modelBtnRef.current) modelBtnRef.current.focus()
        }
        document.addEventListener('mousedown', onDown)
        window.addEventListener('keydown', onKey, true)
        return () => {
          document.removeEventListener('mousedown', onDown)
          window.removeEventListener('keydown', onKey, true)
        }
      }, [modelOpen])

      const send = async (preset) => {
        const content = String(preset === undefined ? text : preset).trim()
        if (content === '' || sending) return
        setSending(true)
        setError(null)
        setText('')
        chatDraft = ''
        setChat((current) => (current
          ? { ...current, busy: true, messages: [...current.messages, { role: 'user', text: content, at: Date.now() }] }
          : current))
        try {
          await api('chat.send', { text: content, sessionId: sessionRef.current || undefined })
        } catch (failure) {
          setError(failure.message)
          setSending(false)
          setText(content)
          chatDraft = content
        }
      }

      const stop = async () => {
        try {
          await api('chat.cancel', { sessionId: sessionRef.current || undefined })
          toast(tr('chat.stopped'), 'warn')
          setSending(false)
          loadChat()
        } catch (failure) {
          setError(failure.message)
        }
      }

      const chooseModel = async (provider, model) => {
        setModelOpen(false)
        try {
          await api('chat.model', {
            provider,
            model,
            sessionId: sessionRef.current || undefined,
          })
          setChat((current) => (current ? { ...current, model: { provider, model } } : current))
          toast(`${tr('chat.modelSwitched')}: ${model}`, 'success')
        } catch (failure) {
          setError(failure.message)
        } finally {
          if (modelBtnRef.current) modelBtnRef.current.focus()
        }
      }

      if (!boot) return null

      const messages = chat ? messageGroup(chat.messages || []) : []
      const providers = ((catalog && catalog.providers) || []).filter((provider) => provider.models.length > 0)
      const currentLabel = selection ? (selection.model || selection.provider) : ((catalog && catalog.defaults) ? `${catalog.defaults.provider}/${catalog.defaults.model}` : tr('common.unknown'))

      return h(
        'div',
        { className: 'pl-chat' },
        h(
          'section',
          { className: 'pl-chat-main' },
          h(
            'div',
            {
              className: 'pl-chat-scroll',
              ref: scrollRef,
              onScroll: (event) => {
                const node = event.currentTarget
                stickRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 80
              },
            },
            !chat && !error
              ? h('div', { className: 'pl-loading pl-chat-loading' }, h(Spinner), h('span', null, tr('common.loading')))
              : messages.length === 0
              ? h(
                  'div',
                  { className: 'pl-chat-hero' },
                  h('span', { className: 'pl-chat-hero-mark' }, h(Icon, { name: 'chip', size: 26 })),
                  h('h2', null, tr('chat.hero')),
                  h('p', null, tr('chat.heroHint')),
                  h(
                    'div',
                    { className: 'pl-chat-suggestions' },
                    ...CHAT_SUGGESTIONS.map((item, index) =>
                      h('button', {
                        key: index,
                        type: 'button',
                        className: 'pl-suggestion',
                        onClick: () => send(pick(item)),
                      }, pick(item)),
                    ),
                  ),
                )
              : h(
                  'div',
                  { className: 'pl-messages' },
                  ...messages.map((group, index) => {
                    if (group.role === 'tool') {
                      return h(
                        'details',
                        { key: `tool-${index}`, className: 'pl-msg-tools' },
                        h('summary', null,
                          h(Icon, { name: 'terminal', size: 13 }),
                          h('span', null, `${tr('chat.toolCalls')} · ${group.items.filter((item) => item.role === 'tool').map((item) => item.text).join(', ')}`),
                        ),
                        ...group.items.map((item, sub) =>
                          h('div', { key: sub, className: 'pl-msg-tool-line' },
                            h('code', null, item.text),
                          ),
                        ),
                      )
                    }
                    const mine = group.role === 'user'
                    return h(
                      'article',
                      { key: `${index}-${group.at}`, className: `pl-msg ${mine ? 'pl-msg-user' : 'pl-msg-assistant'}` },
                      h('header', null,
                        h('strong', null, mine ? tr('chat.you') : tr('chat.agent')),
                        group.model ? h('span', null, group.model) : null,
                        h('time', null, group.at ? new Date(group.at).toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-US') : ''),
                      ),
                      h(Pre, { text: group.text }),
                    )
                  }),
                  chat && chat.busy
                    ? h('div', { className: 'pl-msg pl-msg-assistant pl-msg-typing' },
                        h(Spinner), h('span', null, tr('chat.thinking')))
                    : null,
                ),
          ),
          error
            ? h('div', { className: 'pl-banner pl-banner-error' },
                h(Icon, { name: 'alert', size: 15 }),
                h('span', null, error),
                h(Btn, { size: 'sm', onClick: loadChat }, tr('common.retry')),
              )
            : null,
          h(
            'div',
            { className: 'pl-composer' },
            h('textarea', {
              ref: inputRef,
              className: 'pl-composer-input',
              rows: 2,
              value: text,
              placeholder: tr('chat.placeholder'),
              'aria-label': tr('chat.placeholder'),
              onChange: (event) => {
                setText(event.target.value)
                chatDraft = event.target.value
                event.target.style.height = 'auto'
                event.target.style.height = `${Math.min(160, event.target.scrollHeight)}px`
              },
              onKeyDown: (event) => {
                if (event.isComposing || event.keyCode === 229) return
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  send()
                }
              },
            }),
            h(
              'div',
              { className: 'pl-composer-bar' },
              h(
                'div',
                { className: 'pl-model-picker' },
                h('button', {
                  ref: modelBtnRef,
                  type: 'button',
                  className: 'pl-model-btn',
                  onClick: () => setModelOpen(!modelOpen),
                  title: tr('chat.model'),
                  'aria-haspopup': 'menu',
                  'aria-expanded': modelOpen ? 'true' : 'false',
                },
                  h(Icon, { name: 'cube', size: 13 }),
                  h('span', null, currentLabel),
                ),
                modelOpen
                  ? h(
                      'div',
                      { className: 'pl-model-menu', role: 'menu' },
                      h('div', { className: 'pl-model-menu-head' }, tr('chat.model')),
                      ...providers.map((provider) =>
                        h(
                          'div',
                          { key: provider.provider, className: 'pl-model-group' },
                          h('span', { className: 'pl-model-group-name' }, provider.providerName),
                          provider.error
                            ? h('span', { className: 'pl-model-error' }, provider.error)
                            : null,
                          ...provider.models.map((model) =>
                            h('button', {
                              key: `${provider.provider}/${model.id}`,
                              type: 'button',
                              role: 'menuitemradio',
                              'aria-checked': currentKey === `${provider.provider}/${model.id}` ? 'true' : 'false',
                              className: `pl-model-item${currentKey === `${provider.provider}/${model.id}` ? ' is-selected' : ''}`,
                              onClick: () => chooseModel(provider.provider, model.id),
                            },
                              h('span', null, model.name),
                              currentKey === `${provider.provider}/${model.id}` ? h(Icon, { name: 'check', size: 13 }) : null,
                            ),
                          ),
                        ),
                      ),
                      providers.length === 0 ? h('span', { className: 'pl-model-error' }, tr('chat.noModels')) : null,
                    )
                  : null,
              ),
              h('span', { className: 'pl-spacer' }),
              sending || (chat && chat.busy)
                ? h(Btn, { size: 'sm', kind: 'danger', onClick: stop }, h(Icon, { name: 'stop', size: 13 }), tr('chat.stop'))
                : h(Btn, { size: 'sm', kind: 'primary', onClick: () => send(), disabled: !text.trim() },
                    h(Icon, { name: 'arrow', size: 13 }), tr('chat.send')),
            ),
          ),
        ),
        h(
          'aside',
          { className: 'pl-chat-side' },
          h(
            Card,
            { title: tr('chat.session') },
            h('div', { className: 'pl-kv' },
              h('div', null, h('span', null, tr('chat.workspace')), h('strong', null, chat && chat.cwd ? chat.cwd.split(/[\\/]/).pop() : '—')),
              h('div', null, h('span', null, tr('chat.status')), h('strong', null, chat && chat.busy ? tr('chat.working') : tr('chat.idle'))),
              h('div', null, h('span', null, tr('chat.model')), h('strong', null, currentLabel)),
            ),
            h('div', { className: 'pl-chat-side-actions' },
              h(Btn, { size: 'sm', onClick: () => send(tr('chat.promptStatus')) }, tr('chat.qStatus')),
              h(Btn, { size: 'sm', onClick: () => send(tr('chat.promptRun')) }, tr('chat.qRun')),
              h(Btn, { size: 'sm', onClick: () => setTab('hardware') }, tr('overview.qHw')),
              h(Btn, { size: 'sm', onClick: () => setTab('review') }, tr('nav.review')),
            ),
          ),
          h(
            Card,
            { title: tr('chat.tipTitle') },
            h('p', { className: 'pl-muted' }, tr('chat.tipBody')),
          ),
        ),
      )
    }

    function Pre(props) {
      return h('div', { className: 'pl-msg-body' }, ...renderRichText(String(props.text || '')))
    }

    function renderRichText(text) {
      const parts = []
      const segments = text.split(/```/)
      segments.forEach((segment, index) => {
        if (index % 2 === 1) {
          const lines = segment.replace(/^[a-zA-Z0-9+-]*\n/, '')
          parts.push(h('pre', { key: `code-${index}`, className: 'pl-md-code' }, lines.replace(/\n$/, '')))
        } else if (segment.trim() !== '') {
          parts.push(h('p', { key: `text-${index}` }, segment.replace(/\*\*(.+?)\*\*/g, '$1').trim()))
        }
      })
      return parts
    }



    function OverviewTab() {
      const { api, tr, pick, boot, activeProfile, snapshot, setSnapshot, setBoot, toast, setTab } = useLab()
      const { lang } = useLang()
      const [loading, setLoading] = React.useState(false)
      const [error, setError] = React.useState(null)
      const [experiments, setExperiments] = React.useState((boot && boot.experiments) || [])
      const [quickBusy, setQuickBusy] = React.useState(false)
      const profileId = activeProfile ? activeProfile.id : ''
      const loadedRef = React.useRef('')

      const load = React.useCallback(
        async (deep) => {
          if (!profileId) return
          setLoading(true)
          setError(null)
          try {
            const data = await api('status', { profileId, deep: Boolean(deep) })
            setSnapshot(data)
            if (data.connection) {
              setBoot((current) => (current
                ? { ...current, connection: { ...(current.connection || {}), [profileId]: data.connection } }
                : current))
            }
            const recent = await api('experiments.list', { limit: 8 })
            setExperiments(recent.experiments || [])
          } catch (failure) {
            setError(failure.message || String(failure))
          } finally {
            setLoading(false)
          }
        },
        [api, profileId, setSnapshot],
      )

      React.useEffect(() => {
        if (!profileId || loadedRef.current === profileId) return
        loadedRef.current = profileId
        if (snapshot && snapshot.profile && snapshot.profile.id === profileId) return
        load(false)
      }, [profileId, snapshot, load])

      if (!boot) return null

      if (!activeProfile) {
        return h(
          'div',
          { className: 'pl-stack' },
          h(SectionTitle, { title: tr('overview.title'), description: tr('overview.subtitle') }),
          h(
            Card,
            null,
            h(
              'div',
              { className: 'pl-callout' },
              h(Icon, { name: 'plug', size: 20 }),
              h('div', null,
                h('strong', null, tr('overview.noProfile')),
                h('p', null, tr('overview.noProfileHint')),
              ),
              h(Btn, { kind: 'primary', onClick: () => setTab('connection') }, tr('overview.connectNow')),
            ),
          ),
        )
      }

      const state = snapshot && snapshot.profile && snapshot.profile.id === profileId ? snapshot.snapshot : null
      const diagnosis = snapshot && snapshot.profile && snapshot.profile.id === profileId ? snapshot.diagnosis : null
      const counts = (diagnosis && diagnosis.counts) || {}
      const attention = (counts.warn || 0) + (counts.fail || 0)
      const mem = (state && state.mem) || {}
      const disk = (state && state.disk) || {}
      const throttleBits = (state && state.throttled && state.throttled.bits) || []

      const metrics = state
        ? [
            { label: tr('overview.temp'), value: `${state.tempC}°C`, tone: Number(state.tempC) >= 80 ? 'error' : Number(state.tempC) >= 70 ? 'warn' : 'success' },
            { label: tr('overview.memory'), value: formatBytes(mem.MemAvailable), hint: `/ ${formatBytes(mem.MemTotal)}` },
            { label: tr('overview.disk'), value: formatBytes(disk.free), hint: `/ ${formatBytes(disk.total)}` },
            { label: tr('overview.load'), value: (state.load || []).join(' / ') },
            { label: tr('overview.uptime'), value: formatUptime(state.uptime) },
          ]
        : []

      const scanI2c = async () => {
        setQuickBusy(true)
        try {
          const data = await api('i2c.scan', { bus: 1, profileId })
          const addresses = (data.scan && data.scan.addresses) || []
          toast(addresses.length
            ? `I2C: ${addresses.map((address) => `0x${address.toString(16).toUpperCase()}`).join(' ')}`
            : tr('hardware.i2cEmpty'), addresses.length ? 'success' : 'warn')
        } catch (failure) {
          toast(failure.message, 'error')
        } finally {
          setQuickBusy(false)
        }
      }

      return h(
        'div',
        { className: 'pl-stack' },
        h(SectionTitle, {
          title: tr('overview.title'),
          description: tr('overview.subtitle'),
          actions: h('div', { className: 'pl-row' },
            h(Btn, { kind: 'primary', onClick: () => load(false), disabled: loading, title: tr('overview.refreshHint') },
              loading ? h(Spinner) : h(Icon, { name: 'refresh', size: 15 }),
              h('span', null, tr('overview.qStatus')),
            ),
            h(Btn, { onClick: () => load(true), disabled: loading }, tr('overview.qDeep')),
          ),
        }),

        error
          ? h(
              'div',
              { className: 'pl-banner pl-banner-error' },
              h(Icon, { name: 'alert', size: 16 }),
              h('span', null, error),
              h(Btn, { size: 'sm', onClick: () => load(false) }, tr('common.retry')),
            )
          : null,

        h(
          'div',
          { className: 'pl-metrics' },
          ...metrics.map((metric) =>
            h(Metric, { key: metric.label, label: metric.label, value: metric.value, hint: metric.hint, tone: metric.tone }),
          ),
        ),

        h(
          'div',
          { className: 'pl-grid-2' },
          h(
            Card,
            { title: tr('overview.statusTitle'), description: tr('overview.refreshHint') },
            state
              ? h(
                  'div',
                  { className: 'pl-kv' },
                  h('div', null, h('span', null, tr('overview.model')), h('strong', null, state.model || tr('common.unknown'))),
                  h('div', null, h('span', null, tr('overview.os')), h('strong', null, `${state.os || '?'} · ${state.kernel || '?'}`)),
                  h('div', null, h('span', null, tr('overview.addr')), h('strong', null, (state.ips || []).join(', ') || tr('common.none'))),
                  h('div', null, h('span', null, tr('overview.throttle')),
                    h('strong', { className: throttleBits.length ? 'pl-tone-warn' : 'pl-tone-success' },
                      (state.throttled && state.throttled.raw) || '0x0',
                      throttleBits.length ? ` · ${throttleBits.map((item) => pick({ zh: item.text, en: item.code })).join(', ')}` : '',
                    ),
                  ),
                )
              : h(Empty, { text: loading ? tr('common.loading') : tr('common.empty') }),
          ),
          h(
            Card,
            {
              title: h('span', { className: 'pl-inline' },
                h(Icon, { name: attention ? 'alert' : 'check', size: 15 }),
                tr('overview.checks'),
              ),
              actions: state
                ? h(Pill, { tone: attention ? 'warn' : 'success' },
                    attention ? tr('overview.attention', { n: attention }) : tr('overview.healthy'),
                  )
                : null,
            },
            diagnosis && diagnosis.checks.length
              ? h(
                  'ul',
                  { className: 'pl-checks' },
                  ...diagnosis.checks
                    .filter((check) => check.status !== 'ok')
                    .map((check) =>
                      h(
                        'li',
                        { key: check.id, className: `pl-check pl-check-${check.status}` },
                        h(Dot, { tone: check.status === 'fail' ? 'error' : check.status === 'warn' ? 'warn' : 'idle' }),
                        h('div', null,
                          h('strong', null, pick(check.label), h('span', { className: `pl-sev pl-sev-${check.status}` }, tr(`state.${check.status}`))),
                          h('span', null, pick(check.detail)),
                          check.fix ? h('em', null, pick(check.fix)) : null,
                        ),
                      ),
                    ),
                  diagnosis.checks.filter((check) => check.status === 'ok').length
                    ? h('li', { className: 'pl-check pl-check-ok' }, h(Dot, { tone: 'success' }),
                        h('div', null, h('span', null, `${diagnosis.checks.filter((check) => check.status === 'ok').length} ${tr('common.online')}`)),
                      )
                    : null,
                )
              : h(Empty, { text: loading ? tr('common.loading') : tr('common.empty') }),
          ),
        ),

        h(
          Card,
          { title: tr('overview.quick') },
          h(
            'div',
            { className: 'pl-quick' },
            h(Btn, { onClick: () => load(true) }, h(Icon, { name: 'search', size: 15 }), tr('overview.qDeep')),
            h(Btn, { onClick: () => setTab('hardware') }, h(Icon, { name: 'pins', size: 15 }), tr('overview.qHw')),
            h(Btn, { onClick: () => setTab('toolchain') }, h(Icon, { name: 'cube', size: 15 }), tr('overview.qEnv')),
            h(Btn, { onClick: scanI2c, disabled: quickBusy, title: tr('hardware.i2c') }, h(Icon, { name: 'search', size: 15 }), tr('overview.qI2c')),
          ),
        ),

        h(
          'div',
          { className: 'pl-grid-2' },
          h(
            Card,
            { title: tr('overview.start'), description: tr('overview.startHint') },
            h(
              'ol',
              { className: 'pl-steps' },
              h('li', null, tr('overview.step1')),
              h('li', null, tr('overview.step2')),
              h('li', null, tr('overview.step3')),
            ),
          ),
          h(
            Card,
            {
              title: tr('overview.recent'),
              actions: h(Btn, { size: 'sm', kind: 'ghost', onClick: () => setTab('assistant') }, tr('nav.assistant')),
            },
            experiments.length
              ? h(
                  'ul',
                  { className: 'pl-activity' },
                  ...experiments.map((item, index) =>
                    h(
                      'li',
                      { key: `${item.ts}-${index}` },
                      h(Dot, { tone: item.ok === false ? 'error' : 'success' }),
                      h('div', null,
                        h('strong', null, item.op || 'op', h('span', { className: `pl-sev pl-sev-${item.ok === false ? 'fail' : 'ok'}` }, tr(item.ok === false ? 'state.fail' : 'state.ok'))),
                        h('span', null, item.command || ''),
                      ),
                      h('time', null, new Date(item.ts).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')),
                    ),
                  ),
                )
              : h(Empty, { text: tr('overview.noRecent') }),
          ),
        ),
      )
    }

    // ── connection ──────────────────────────────────────────────────────────

    function ConnectionTab() {
      const { api, tr, toast, boot, reloadBoot, setBoot, activeProfile } = useLab()
      const [target, setTarget] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [probe, setProbe] = React.useState(null)
      const [suggestions, setSuggestions] = React.useState(null)
      const [advanced, setAdvanced] = React.useState(false)
      const [remoteRoot, setRemoteRoot] = React.useState('')
      const [error, setError] = React.useState(null)
      const [keyInfo, setKeyInfo] = React.useState(null)

      if (!boot) return null

      const profiles = boot.profiles || []
      const active = activeProfile

      React.useEffect(() => {
        let cancelled = false
        api('connection.suggest')
          .then((data) => {
            if (!cancelled) setSuggestions(data)
          })
          .catch(() => {})
        return () => {
          cancelled = true
        }
      }, [api])

      const connect = async (rawValue) => {
        const value = String(rawValue === undefined ? target : rawValue).trim()
        if (value === '') {
          setError(tr('connection.needTarget'))
          return
        }
        setBusy('probe')
        setError(null)
        setProbe(null)
        try {
          const data = await api('connection.quickAdd', { target: value, remoteRoot: remoteRoot.trim() || undefined })
          setProbe(data.probe)
          if (data.probe.ok) {
            setTarget(data.probe.target)
            toast(`${tr('common.online')}: ${(data.probe.login && data.probe.login.model) || ''}`, 'success')
            await reloadBoot()
          } else {
            setError(data.probe.message)
          }
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const onlyProbe = async () => {
        const value = String(target).trim()
        if (value === '') {
          setError(tr('connection.needTarget'))
          return
        }
        setBusy('test')
        setError(null)
        setProbe(null)
        try {
          const data = await api('connection.probe', { target: value })
          setProbe(data.probe)
          if (!data.probe.ok) setError(data.probe.message)
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const useProfile = async (profile) => {
        setBusy(`use:${profile.id}`)
        try {
          await api('profile.activate', { id: profile.id })
          await reloadBoot()
          toast(`${tr('connection.active')}: ${profile.name}`, 'success')
        } catch (failure) {
          toast(failure.message, 'error')
        } finally {
          setBusy('')
        }
      }

      const remove = async (id) => {
        if (!window.confirm(tr('connection.removeConfirm'))) return
        setBusy(`remove:${id}`)
        try {
          const data = await api('profile.delete', { id })
          setBoot((current) => (current ? { ...current, profiles: data.profiles, activeId: data.activeId } : current))
          toast(tr('connection.deleted'), 'success')
        } catch (failure) {
          toast(failure.message, 'error')
        } finally {
          setBusy('')
        }
      }

      const keygen = async () => {
        setBusy('keygen')
        try {
          const data = await api('keygen')
          setKeyInfo(data)
        } catch (failure) {
          toast(failure.message, 'error')
        } finally {
          setBusy('')
        }
      }

      const candidateLabel = (item) => (typeof item === 'string' ? item : item.alias)

      return h(
        'div',
        { className: 'pl-stack' },
        h(SectionTitle, { title: tr('connection.title'), description: tr('connection.subtitle') }),

        h(
          Card,
          { title: tr('connection.quickTitle'), description: tr('connection.quickHint') },
          h(
            'form',
            {
              className: 'pl-connect',
              onSubmit: (event) => {
                event.preventDefault()
                connect()
              },
            },
            h('input', {
              className: 'pl-connect-input',
              value: target,
              placeholder: tr('connection.targetPlaceholder'),
              spellCheck: false,
              autoComplete: 'off',
              'aria-label': tr('connection.quickTitle'),
              onChange: (event) => setTarget(event.target.value),
            }),
            h(Btn, { kind: 'primary', type: 'submit', disabled: busy === 'probe' || target.trim() === '' },
              busy === 'probe' ? h(Spinner) : h(Icon, { name: 'plug', size: 15 }),
              busy === 'probe' ? tr('connection.probing') : tr('connection.connect'),
            ),
            h(Btn, { onClick: onlyProbe, disabled: Boolean(busy) || target.trim() === '' },
              busy === 'test' ? h(Spinner) : h(Icon, { name: 'search', size: 15 }),
              tr('connection.onlyTest'),
            ),
          ),
          h('p', { className: 'pl-muted' }, tr('connection.localHint', { ssh: (boot.local && boot.local.transport) || 'OpenSSH' })),
          h('p', { className: 'pl-muted' }, tr('connection.passwordHint')),
          h(
            'div',
            { className: 'pl-connect-advanced' },
            h('button', {
              type: 'button',
              className: 'pl-link',
              onClick: () => setAdvanced(!advanced),
              'aria-expanded': advanced ? 'true' : 'false',
            }, advanced ? tr('connection.hideAdvanced') : tr('connection.advanced')),
          ),
          advanced
            ? h('div', { className: 'pl-form' },
                h(Field, { label: tr('connection.remoteRoot'), hint: tr('connection.remoteRootHint') },
                  h(TextInput, { value: remoteRoot, onChange: setRemoteRoot, placeholder: '~/pilab' }),
                ),
                h('p', { className: 'pl-muted' }, tr('connection.advancedBody')),
              )
            : null,
        ),

        error
          ? h('div', { className: 'pl-banner pl-banner-error' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, error))
          : null,

        probe
          ? h(
              'div',
              { className: `pl-probe pl-probe-${probe.ok ? 'ok' : 'bad'}` },
              h(Dot, { tone: probe.ok ? 'success' : 'error' }),
              h('div', null,
                h('strong', null, probe.target),
                h('span', null, `${tr('connection.tcp')}: ${probe.tcp ? tr('connection.tcpOk') : tr('connection.tcpBad', { reason: probe.tcpReason || '' })}`),
                probe.ok && probe.login
                  ? h('span', null, `${probe.login.model || probe.login.system} · ${probe.login.hostname || ''} · ${probe.ms}ms`)
                  : h('span', null, probe.message || ''),
              ),
            )
          : null,

        h(
          Card,
          { title: tr('connection.profiles') },
          profiles.length === 0
            ? h(Empty, { text: tr('connection.empty') })
            : h(
                'ul',
                { className: 'pl-profiles' },
                ...profiles.map((profile) =>
                  h(
                    'li',
                    { key: profile.id, className: profile.id === boot.activeId ? 'is-selected' : '' },
                    h(Dot, { tone: boot.connection && boot.connection[profile.id] && boot.connection[profile.id].ok ? 'success' : 'idle' }),
                    h('div', { className: 'pl-profile-main' },
                      h('strong', null, profile.name),
                      h('span', null, profile.mode === 'alias' ? profile.host : `${profile.user || 'pi'}@${profile.host}${Number(profile.port) !== 22 ? `:${profile.port}` : ''}`),
                    ),
                    profile.id === boot.activeId
                      ? h(Pill, { tone: 'success' }, tr('connection.active'))
                      : h(Btn, { size: 'sm', onClick: () => useProfile(profile), disabled: Boolean(busy) }, tr('connection.activate')),
                    h(Btn, { size: 'sm', kind: 'ghost', title: tr('common.delete'), onClick: () => remove(profile.id), disabled: Boolean(busy) },
                      h(Icon, { name: 'trash', size: 13 })),
                  ),
                ),
              ),
          active
            ? h('p', { className: 'pl-muted' }, tr('connection.currentTarget', { target: active.mode === 'alias' ? active.host : `${active.user ? `${active.user}@` : ''}${active.host}` }))
            : null,
        ),

        suggestions && (suggestions.sshConfig || []).length + (suggestions.knownHosts || []).length > 0
          ? h(
              Card,
              { title: tr('connection.detected') },
              h('div', { className: 'pl-chips' },
                ...(suggestions.sshConfig || []).map((item, index) =>
                  h('button', { key: `cfg-${index}`, type: 'button', className: 'pl-chip', title: tr('connection.fromSshConfig'), onClick: () => connect(candidateLabel(item)) },
                    candidateLabel(item)),
                ),
                ...(suggestions.knownHosts || []).map((item, index) =>
                  h('button', { key: `kh-${index}`, type: 'button', className: 'pl-chip', title: tr('connection.fromKnownHosts'), onClick: () => connect(item) }, item),
                ),
              ),
              h('p', { className: 'pl-muted' }, tr('connection.detectedHint')),
            )
          : null,

        h(
          Card,
          { title: tr('connection.keygen'), description: tr('connection.keygenHint') },
          h(Btn, { onClick: keygen, disabled: busy === 'keygen' },
            busy === 'keygen' ? h(Spinner) : h(Icon, { name: 'power', size: 15 }), tr('connection.keygen')),
          keyInfo
            ? h('div', { className: 'pl-stack-tight' },
                h('div', { className: 'pl-code-head' }, h('span', null, tr('connection.publicKey')), h(CopyButton, { text: keyInfo.publicKey, label: tr('common.copy') })),
                h('pre', { className: 'pl-code' }, keyInfo.publicKey),
                h('div', { className: 'pl-code-head' }, h('span', null, tr('connection.remoteCmd')), h(CopyButton, { text: keyInfo.remoteCommand, label: tr('common.copy') })),
                h('pre', { className: 'pl-code' }, keyInfo.remoteCommand),
              )
            : null,
        ),
        h(Card, { title: tr('connection.help') }, h('p', { className: 'pl-muted' }, tr('connection.helpBody'))),
      )
    }

    // ── hardware ────────────────────────────────────────────────────────────

    function HardwareTab() {
      const { api, tr, pick, boot, snapshot, activeProfile, toast } = useLab()
      const { lang } = useLang()
      const [selected, setSelected] = React.useState(null)
      const [gpio, setGpio] = React.useState(null)
      const [i2c, setI2c] = React.useState(null)
      const [busy, setBusy] = React.useState('')
      const [command, setCommand] = React.useState('vcgencmd measure_temp')
      const [output, setOutput] = React.useState('')
      const [pending, setPending] = React.useState(null)

      if (!boot) return null

      const state = snapshot && snapshot.profile && snapshot.profile.id === (activeProfile ? activeProfile.id : '')
        ? snapshot.snapshot
        : null
      const pins = boot.pinout || []
      const rows = []
      for (let index = 0; index < 20; index += 1) {
        rows.push([pins[index * 2], pins[index * 2 + 1]])
      }

      const selectPin = async (pin) => {
        setSelected(pin)
        setGpio(null)
        if (pin && pin.bcm !== null && activeProfile) {
          try {
            const data = await api('gpio.get', { pin: pin.bcm })
            setGpio(data.pin)
          } catch (failure) {
            setGpio(null)
            toast(failure.message, 'error')
          }
        }
      }

      const drive = async (value) => {
        if (!selected || selected.bcm === null) return
        setBusy(value)
        try {
          const data = value === 'read'
            ? await api('gpio.get', { pin: selected.bcm })
            : await api('gpio.set', { pin: selected.bcm, value })
          setGpio(data.pin)
        } catch (failure) {
          toast(failure.message, 'error')
        } finally {
          setBusy('')
        }
      }

      const scan = async () => {
        setBusy('i2c')
        try {
          const data = await api('i2c.scan', { bus: 1 })
          setI2c(data.scan)
        } catch (failure) {
          toast(failure.message, 'error')
        } finally {
          setBusy('')
        }
      }

      const execute = async (confirm) => {
        const commandToRun = confirm && pending ? pending.command : command
        setBusy('exec')
        setOutput('')
        try {
          const data = await api('exec', { command: commandToRun, ...(confirm ? { confirm: true } : {}) })
          setOutput(`$ ${commandToRun}\n${data.stdout || ''}${data.stderr ? `\n[stderr]\n${data.stderr}` : ''}\n[exit ${data.code} · ${data.durationMs}ms]`)
          setPending(null)
        } catch (failure) {
          setOutput(`${failure.code ? `[${failure.code}] ` : ''}${failure.message}`)
          if (failure.code === 'CONFIRM_REQUIRED') {
            setPending({ command: commandToRun, why: failure.extra && failure.extra.why })
          } else {
            setPending(null)
          }
        } finally {
          setBusy('')
        }
      }

      const gpioReady = selected && selected.bcm !== null && selected.type !== 'id'

      return h(
        'div',
        { className: 'pl-stack' },
        h(SectionTitle, { title: tr('hardware.title'), description: tr('hardware.subtitle') }),

        h(
          'div',
          { className: 'pl-split pl-split-wide' },
          h(
            Card,
            { title: tr('hardware.pinout'), description: tr('hardware.pinoutHint') },
            h(
              'div',
              { className: 'pl-pinout' },
              ...rows.map((pair, index) =>
                h(
                  'div',
                  { className: 'pl-pin-row', key: index },
                  ...[pair[0], pair[1]].map((pin, side) =>
                    pin
                      ? h(
                          'button',
                          {
                            type: 'button',
                            key: `${pin.physical}-${side}`,
                            className: `pl-pin pl-pin-${pin.type}${selected && selected.physical === pin.physical ? ' is-selected' : ''}${side === 0 ? ' pl-pin-left' : ' pl-pin-right'}`,
                            onClick: () => selectPin(pin),
                            title: `${pin.name} · ${pin.type}${pin.note ? ` · ${pick(pin.note)}` : ''}`,
                          },
                          h('span', { className: 'pl-pin-no' }, pin.physical),
                          h('span', { className: 'pl-pin-name' }, pin.name),
                        )
                      : null,
                  ),
                ),
              ),
            ),
            h('div', { className: 'pl-legend' },
              ...['power', 'gnd', 'gpio', 'i2c', 'spi', 'uart', 'pwm', 'id'].map((type) =>
                h('span', { key: type, className: `pl-legend-item pl-pin-${type}` }, h('i', null), type),
              ),
            ),
          ),
          h(
            'div',
            { className: 'pl-stack' },
            h(
              Card,
              { title: tr('hardware.selectPin') },
              selected
                ? h(
                    'div',
                    { className: 'pl-stack-tight' },
                    h('div', { className: 'pl-pin-detail' },
                      h('span', { className: 'pl-pin-badge' }, `#${selected.physical}`),
                      h('div', null,
                        h('strong', null, selected.name),
                        h('span', null, `BCM ${selected.bcm === null ? '—' : selected.bcm} · ${selected.type}${selected.alt && selected.alt.length ? ` · ${selected.alt.join(' / ')}` : ''}`),
                      ),
                    ),
                    selected.note ? h('p', { className: 'pl-muted' }, pick(selected.note)) : null,
                    gpioReady
                      ? h('div', { className: 'pl-stack-tight' },
                          h('div', { className: 'pl-kv pl-kv-inline' },
                            h('div', null, h('span', null, tr('hardware.level')), h('strong', null, gpio ? (gpio.level === 'high' ? 'HIGH' : gpio.level === 'low' ? 'LOW' : '—') : '—')),
                            h('div', null, h('span', null, tr('hardware.mode')), h('strong', null, gpio ? gpio.mode || '—' : '—')),
                          ),
                          h('div', { className: 'pl-row pl-wrap' },
                            h(Btn, { size: 'sm', onClick: () => drive('read'), disabled: Boolean(busy) }, tr('hardware.read')),
                            h(Btn, { size: 'sm', onClick: () => drive('high'), disabled: Boolean(busy) }, tr('hardware.setHigh')),
                            h(Btn, { size: 'sm', onClick: () => drive('low'), disabled: Boolean(busy) }, tr('hardware.setLow')),
                            h(Btn, { size: 'sm', onClick: () => drive('input'), disabled: Boolean(busy) }, tr('hardware.setInput')),
                          ),
                        )
                      : h('p', { className: 'pl-muted' }, tr('hardware.notGpio')),
                  )
                : h(Empty, { text: tr('hardware.selectPinHint') }),
            ),
            h(
              Card,
              {
                title: tr('hardware.i2c'),
                actions: h(Btn, { size: 'sm', onClick: scan, disabled: busy === 'i2c' },
                  busy === 'i2c' ? h(Spinner) : h(Icon, { name: 'search', size: 14 }), tr('hardware.scan')),
              },
              i2c
                ? (i2c.addresses.length
                    ? h('div', { className: 'pl-chips' }, ...i2c.addresses.map((address) => h(Pill, { key: address, tone: 'success' }, `0x${address.toString(16).toUpperCase()}`)))
                    : h(Empty, { text: tr('hardware.i2cEmpty') }))
                : h(Empty, { text: state ? (state.i2cScan || []).map((address) => `0x${address.toString(16).toUpperCase()}`).join(' ') || tr('common.empty') : tr('common.empty') }),
            ),
            h(
              Card,
              { title: tr('hardware.peripherals') },
              h('div', { className: 'pl-kv' },
                h('div', null, h('span', null, tr('hardware.camera')), h('strong', null, state && state.camera ? String(state.camera).split('\n')[0].slice(0, 60) : tr('common.notRead'))),
                h('div', null, h('span', null, tr('hardware.spi')), h('strong', null, state ? (state.spiDevices || []).join(', ') || '—' : tr('common.notRead'))),
                h('div', null, h('span', null, tr('hardware.serial')), h('strong', null, state ? (state.serial || []).join(', ') || '—' : tr('common.notRead'))),
              ),
            ),
          ),
        ),

        h(
          Card,
          {
            title: tr('hardware.terminal'),
            description: tr('hardware.terminalHint'),
            actions: h(Btn, { size: 'sm', kind: 'ghost', onClick: () => { setOutput(''); setPending(null) } }, tr('common.clear')),
          },
          h('div', { className: 'pl-row' },
            h(TextInput, {
              value: command,
              onChange: (value) => {
                setCommand(value)
                if (pending && value !== pending.command) setPending(null)
              },
            }),
            h(Btn, { kind: 'primary', onClick: () => execute(false), disabled: busy === 'exec' || !command.trim() },
              busy === 'exec' ? h(Spinner) : h(Icon, { name: 'play', size: 14 }), tr('hardware.execute')),
          ),
          pending
            ? h('div', { className: 'pl-banner pl-banner-warn' },
                h(Icon, { name: 'alert', size: 16 }),
                h('span', null, `${pending.why || tr('toast.confirmRequired')}：${pending.command}`),
                h(Btn, { kind: 'danger', size: 'sm', onClick: () => execute(true) }, tr('common.confirm')),
              )
            : null,
          output ? h('pre', { className: 'pl-terminal' }, output) : null,
        ),
      )
    }

    // ── toolchain ───────────────────────────────────────────────────────────

    function ToolchainTab() {
      const { api, tr, pick, boot, snapshot, setSnapshot, activeProfile, toast } = useLab()
      const [selected, setSelected] = React.useState([])
      const [busy, setBusy] = React.useState(false)
      const [results, setResults] = React.useState(null)
      const [needsSudo, setNeedsSudo] = React.useState([])
      const [error, setError] = React.useState(null)

      if (!boot) return null

      const profileId = activeProfile ? activeProfile.id : ''
      const state = snapshot && snapshot.profile && snapshot.profile.id === profileId ? snapshot.snapshot : null

      const installedOf = (id) => {
        if (!state) return null
        switch (id) {
          case 'base': return Boolean(state.versions && state.versions.python && state.versions.git)
          case 'gpio': return Boolean(state.pinTool)
          case 'i2c': return (state.i2cBuses || []).length > 0
          case 'spi': return (state.spiDevices || []).length > 0
          case 'serial': return (state.serial || []).length > 0
          case 'camera': return Boolean(state.camera)
          case 'vision': return (state.pyModules || []).includes('numpy')
          case 'node': return Boolean(state.versions && state.versions.node)
          case 'docker': return Boolean(state.versions && state.versions.docker)
          case 'mqtt': return (state.pyModules || []).includes('paho')
          case 'blinka': return (state.pyModules || []).includes('board')
          default: return null
        }
      }

      const toggle = (id) => {
        setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
      }

      const install = async () => {
        if (selected.length === 0) {
          toast(tr('toolchain.select'), 'error')
          return
        }
        setBusy(true)
        setResults(null)
        setError(null)
        setNeedsSudo([])
        try {
          const data = await api('packs.install', { ids: selected })
          setResults(data.results || [])
          setNeedsSudo(data.needsSudo || [])
          if (data.ok) {
            toast(tr('toolchain.installed'), 'success')
            try {
              const refreshed = await api('status', { profileId })
              setSnapshot(refreshed)
            } catch {}
          }
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy(false)
        }
      }

      const versions = state ? Object.entries(state.versions || {}).filter(([, value]) => value) : []
      const libs = (state && (state.venv && state.venv.exists ? state.venv.modules : state.pyModules)) || []

      return h(
        'div',
        { className: 'pl-stack' },
        h(SectionTitle, {
          title: tr('toolchain.title'),
          description: tr('toolchain.subtitle'),
          actions: h(Btn, { kind: 'primary', onClick: install, disabled: busy || selected.length === 0 },
            busy ? h(Spinner) : h(Icon, { name: 'cube', size: 15 }),
            busy ? tr('toolchain.installing') : `${tr('toolchain.install')} (${selected.length})`,
          ),
        }),

        error ? h('div', { className: 'pl-banner pl-banner-error' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, error)) : null,

        h(
          'div',
          { className: 'pl-packs' },
          ...(boot.packs || []).map((pack) => {
            const installed = installedOf(pack.id)
            const active = selected.includes(pack.id)
            return h(
              'label',
              { key: pack.id, className: `pl-pack${active ? ' is-selected' : ''}` },
              h('div', { className: 'pl-pack-head' },
                h('input', { type: 'checkbox', checked: active, disabled: busy, onChange: () => toggle(pack.id) }),
                h('div', null,
                  h('strong', null, pick(pack.title)),
                  h('span', null, `tier ${pack.tier} · ${pack.id}`),
                ),
                installed === true
                  ? h(Pill, { tone: 'success' }, tr('toolchain.installed'))
                  : installed === false
                    ? h(Pill, { tone: 'idle' }, '—')
                    : null,
              ),
              h('p', null, pick(pack.summary)),
              h('ul', { className: 'pl-pack-steps' }, ...pack.steps.map((step, index) => h('li', { key: index }, pick(step.label)))),
            )
          }),
        ),

        needsSudo.length
          ? h(
              Card,
              { title: tr('toolchain.sudo'), tone: 'warn' },
              h('p', { className: 'pl-muted' }, tr('toolchain.sudoHint')),
              h('pre', { className: 'pl-code' }, needsSudo.join('\n')),
              h(CopyButton, { text: needsSudo.join('\n'), label: tr('common.copy') }),
            )
          : null,

        results
          ? h(
              Card,
              { title: tr('toolchain.result') },
              h(
                'ul',
                { className: 'pl-results' },
                ...results.map((item, index) =>
                  h(
                    'li',
                    { key: index, className: item.status === 'failed' ? 'is-error' : item.status === 'needs-sudo' ? 'is-warn' : '' },
                    h(Dot, { tone: item.status === 'ok' ? 'success' : item.status === 'failed' ? 'error' : 'warn' }),
                    h('div', null,
                      h('strong', null, `${item.pack} · ${(item.label && pick(item.label)) || ''}`),
                      h('span', null, item.status),
                      item.command ? h('code', { className: 'pl-result-cmd' }, item.command) : null,
                      item.output ? h('pre', { className: 'pl-result-out' }, String(item.output).slice(0, 600)) : null,
                    ),
                  ),
                ),
              ),
            )
          : null,

        h(
          'div',
          { className: 'pl-grid-2' },
          h(
            Card,
            { title: tr('toolchain.versions') },
            versions.length
              ? h('div', { className: 'pl-kv' },
                  ...versions.map(([key, value]) => h('div', { key }, h('span', null, key), h('strong', null, String(value).slice(0, 80)))),
                )
              : h(Empty, { text: state ? tr('common.empty') : tr('common.notRead') }),
          ),
          h(
            Card,
            { title: tr('toolchain.libs') },
            h('div', { className: 'pl-stack-tight' },
              h('div', { className: 'pl-kv' },
                h('div', null, h('span', null, tr('toolchain.venv')),
                  h('strong', null, state && state.venv && state.venv.exists ? state.venv.path : tr('toolchain.venvMissing'))),
              ),
              h('div', { className: 'pl-chips' },
                ...(libs.length ? libs.map((lib) => h(Pill, { key: lib, tone: 'success' }, lib)) : [h('span', { key: 'none', className: 'pl-muted' }, state ? tr('common.none') : tr('common.notRead'))]),
              ),
            ),
          ),
        ),
      )
    }


    // ── projects ────────────────────────────────────────────────────────────

    let lastReview = null

    function ProjectsTab() {
      const { api, tr, pick, boot, activeProfile, toast } = useLab()
      const { lang } = useLang()
      const [projects, setProjects] = React.useState([])
      const [selected, setSelected] = React.useState('')
      const [project, setProject] = React.useState(null)
      const [activeFile, setActiveFile] = React.useState('')
      const [draft, setDraft] = React.useState('')
      const [form, setForm] = React.useState({ name: '', recipeId: 'blink', params: {} })
      const [busy, setBusy] = React.useState('')
      const [log, setLog] = React.useState('')
      const [logInfo, setLogInfo] = React.useState(null)
      const [running, setRunning] = React.useState(false)
      const [error, setError] = React.useState(null)
      const [newFile, setNewFile] = React.useState('')
      const offsetRef = React.useRef(0)

      const refresh = React.useCallback(async () => {
        try {
          const data = await api('project.list')
          setProjects(data.projects || [])
        } catch (failure) {
          setError(failure.message)
        }
      }, [api])

      React.useEffect(() => {
        refresh()
      }, [refresh])

      const recipes = boot ? boot.recipes || [] : []
      const recipe = recipes.find((item) => item.id === form.recipeId)

      const openProject = async (name) => {
        setSelected(name)
        setBusy('open')
        setError(null)
        setLog('')
        setLogInfo(null)
        setRunning(false)
        try {
          const data = await api('project.read', { name })
          setProject(data)
          const first = (data.files || [])[0]
          setActiveFile(first ? first.path : '')
          setDraft(first ? first.content : '')
          try {
            const logData = await api('project.log', { name, offset: 0 })
            setLog(logData.text || '')
            setLogInfo({ pid: logData.pid, alive: logData.alive, size: logData.size })
            setRunning(Boolean(logData.alive))
            offsetRef.current = logData.offset || 0
          } catch {
            setLog('')
            setLogInfo(null)
            setRunning(false)
            offsetRef.current = 0
          }
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const create = async () => {
        if (!form.name.trim()) {
          setError(tr('projects.nameHint'))
          return
        }
        setBusy('create')
        setError(null)
        try {
          const data = await api('project.create', { name: form.name.trim(), recipeId: form.recipeId, params: form.params })
          toast(tr('projects.created'), 'success')
          await refresh()
          await openProject(data.meta.name)
          setForm((current) => ({ ...current, name: '' }))
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const saveFile = async () => {
        if (!project || !activeFile) return
        setBusy('save')
        try {
          const data = await api('project.save', { name: project.meta.name, files: { [activeFile]: draft } })
          setProject((current) => (current ? { ...current, files: mergeFiles(current.files, data.written, draft) } : current))
          toast(tr('projects.saved'), 'success')
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const addFile = async () => {
        const name = newFile.trim()
        if (!project || !name) return
        setBusy('save')
        try {
          await api('project.save', { name: project.meta.name, files: { [name]: '' } })
          const data = await api('project.read', { name: project.meta.name })
          setProject(data)
          setActiveFile(name)
          setDraft('')
          setNewFile('')
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const deploy = async () => {
        if (!project) return
        setBusy('deploy')
        setError(null)
        try {
          const data = await api('project.deploy', { name: project.meta.name })
          setProject((current) => (current ? { ...current, meta: { ...current.meta, remoteDir: data.remoteDir } } : current))
          toast(tr('projects.deployed'), 'success')
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const run = async () => {
        if (!project) return
        setBusy('run')
        setError(null)
        setLog('')
        offsetRef.current = 0
        try {
          await api('project.run', { name: project.meta.name })
          setRunning(true)
          toast(tr('projects.started'), 'success')
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const stop = async () => {
        if (!project) return
        setBusy('stop')
        try {
          const data = await api('project.stop', { name: project.meta.name })
          setRunning(false)
          toast(data.stopped ? tr('projects.stopped') : tr('projects.notRunning'), data.stopped ? 'success' : 'warn')
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      const refreshLog = async () => {
        if (!project) return
        try {
          const data = await api('project.log', { name: project.meta.name, offset: 0 })
          setLog(data.text || '')
          offsetRef.current = data.offset || 0
          setLogInfo({ pid: data.pid, alive: data.alive, size: data.size })
          setRunning(Boolean(data.alive))
        } catch (failure) {
          setError(failure.message)
        }
      }

      const remove = async () => {
        if (!project) return
        if (!window.confirm(tr('projects.deleteConfirm', { name: project.meta.name }))) return
        setBusy('delete')
        try {
          await api('project.delete', { name: project.meta.name })
          setProject(null)
          setSelected('')
          await refresh()
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy('')
        }
      }

      React.useEffect(() => {
        if (!running || !project) return undefined
        let cancelled = false
        const tick = async () => {
          try {
            const data = await api('project.log', { name: project.meta.name, offset: offsetRef.current })
            if (cancelled) return
            if (data.text) setLog((current) => current + data.text)
            offsetRef.current = data.offset || offsetRef.current
            setLogInfo({ pid: data.pid, alive: data.alive, size: data.size })
            if (!data.alive) setRunning(false)
          } catch (failure) {
            if (!cancelled) {
              setError(failure.message)
              setRunning(false)
            }
          }
        }
        tick()
        const timer = setInterval(tick, 2000)
        return () => {
          cancelled = true
          clearInterval(timer)
        }
      }, [running, project, api])

      if (!boot) return null

      const recipeWiring = recipe ? ((recipe.rendered && recipe.rendered.wiring) || recipe.wiring) : []

      return h(
        'div',
        { className: 'pl-stack' },
        h(SectionTitle, { title: tr('projects.title'), description: tr('projects.subtitle') }),

        h(
          Card,
          { title: tr('projects.new') },
          h(
            'div',
            { className: 'pl-create' },
            h(Field, { label: tr('projects.name'), hint: tr('projects.nameHint') },
              h(TextInput, { value: form.name, onChange: (value) => setForm((current) => ({ ...current, name: value })), placeholder: 'my-blink' }),
            ),
            h(Field, { label: tr('projects.recipe') },
              h('select', {
                className: 'pl-input',
                value: form.recipeId,
                onChange: (event) => setForm((current) => ({ ...current, recipeId: event.target.value, params: {} })),
              }, ...recipes.map((item) => h('option', { key: item.id, value: item.id }, `${pick(item.title)} · ${item.id}`))),
            ),
            recipe && recipe.params
              ? h('div', { className: 'pl-form-row' },
                  ...Object.entries(recipe.params).map(([key, fallback]) =>
                    h(Field, { key, label: `${tr('projects.params')} ${key}` },
                      h(TextInput, {
                        value: form.params[key] === undefined ? fallback : form.params[key],
                        onChange: (value) => setForm((current) => ({ ...current, params: { ...current.params, [key]: value } })),
                      }),
                    ),
                  ),
                )
              : null,
            h(Btn, { kind: 'primary', onClick: create, disabled: busy === 'create' },
              busy === 'create' ? h(Spinner) : h(Icon, { name: 'plus', size: 15 }), tr('common.create')),
          ),
          recipe
            ? h('div', { className: 'pl-recipe-note' },
                h('strong', null, pick(recipe.title)),
                h('span', null, pick(recipe.summary)),
                recipeWiring.length
                  ? h('span', null, `${tr('projects.wiring')}: ${recipeWiring.map((item) => `${item.pi} → ${pick(item.target)}`).join('；')}`)
                  : null,
                h('span', null, `${tr('projects.expect')}: ${pick(recipe.expect)}`),
              )
            : null,
        ),

        error ? h('div', { className: 'pl-banner pl-banner-error' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, error)) : null,

        h(
          'div',
          { className: 'pl-split pl-split-wide' },
          h(
            Card,
            { title: tr('projects.files'), actions: h(Btn, { size: 'sm', kind: 'ghost', title: tr('common.refresh'), onClick: refresh }, h(Icon, { name: 'refresh', size: 14 })) },
            projects.length === 0
              ? h(Empty, { text: tr('projects.empty') })
              : h(
                  'ul',
                  { className: 'pl-projects' },
                  ...projects.map((item) =>
                    h(
                      'li',
                      { key: item.name, className: item.name === selected ? 'is-selected' : '', role: 'button', tabIndex: 0, onClick: () => openProject(item.name), onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProject(item.name) } } },
                      h(Icon, { name: 'code', size: 14 }),
                      h('div', null,
                        h('strong', null, item.name),
                        h('span', null, `${item.recipeId} · ${new Date(item.updatedAt).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US')}`),
                      ),
                    ),
                  ),
                ),
          ),
          project
            ? h(
                'div',
                { className: 'pl-stack' },
                h(
                  Card,
                  {
                    title: `${project.meta.name}`,
                    description: project.meta.remoteDir ? `${tr('projects.remote')}: ${project.meta.remoteDir}` : tr('projects.autoDeploy'),
                    actions: h('div', { className: 'pl-row' },
                      h(Btn, { size: 'sm', onClick: deploy, disabled: Boolean(busy) }, h(Icon, { name: 'cube', size: 14 }), tr('projects.deploy')),
                      h(Btn, { size: 'sm', kind: 'primary', onClick: run, disabled: Boolean(busy) },
                        busy === 'run' ? h(Spinner) : h(Icon, { name: 'play', size: 14 }), tr('projects.run')),
                      h(Btn, { size: 'sm', kind: 'danger', onClick: stop, disabled: Boolean(busy) }, h(Icon, { name: 'stop', size: 14 }), tr('projects.stop')),
                      h(Btn, { size: 'sm', kind: 'ghost', title: tr('common.delete'), onClick: remove, disabled: Boolean(busy) }, h(Icon, { name: 'trash', size: 14 })),
                    ),
                  },
                  h(
                    'div',
                    { className: 'pl-filebar' },
                    ...(project.files || []).map((file) =>
                      h(
                        'button',
                        {
                          key: file.path,
                          type: 'button',
                          className: `pl-file${file.path === activeFile ? ' is-active' : ''}`,
                          onClick: () => {
                            setActiveFile(file.path)
                            setDraft(file.content)
                          },
                        },
                        file.path,
                      ),
                    ),
                    h('span', { className: 'pl-spacer' }),
                    h(TextInput, { value: newFile, onChange: setNewFile, placeholder: 'new_file.py' }),
                    h(Btn, { size: 'sm', title: tr('common.create'), onClick: addFile, disabled: !newFile.trim() }, h(Icon, { name: 'plus', size: 13 })),
                  ),
                  activeFile
                    ? h(TextArea, { value: draft, onChange: setDraft, rows: 18, spellCheck: false })
                    : h(Empty, { text: tr('common.empty') }),
                  h('div', { className: 'pl-form-actions' },
                    h(Btn, { kind: 'primary', size: 'sm', onClick: saveFile, disabled: busy === 'save' },
                      busy === 'save' ? h(Spinner) : h(Icon, { name: 'save', size: 14 }), tr('projects.save')),
                    h('span', { className: 'pl-muted' }, activeFile),
                  ),
                ),
                h(
                  Card,
                  {
                    title: tr('projects.log'),
                    description: running ? tr('projects.polling') : (logInfo && logInfo.alive ? tr('projects.running') : tr('projects.stopped')),
                    actions: h('div', { className: 'pl-row' },
                      logInfo
                        ? h(Pill, { tone: logInfo.alive ? 'success' : 'idle' }, `pid ${logInfo.pid || '—'} · ${formatBytes(logInfo.size || 0)}`)
                        : null,
                      h(Btn, { size: 'sm', kind: 'ghost', title: tr('projects.refreshLog'), onClick: refreshLog },
                        h(Icon, { name: 'refresh', size: 14 }), tr('projects.refreshLog')),
                    ),
                  },
                  h('pre', { className: 'pl-terminal pl-terminal-tall' }, log || tr('projects.noLog')),
                ),
              )
            : h(Card, null, h(Empty, { text: tr('projects.select') })),
        ),
      )
    }

    function mergeFiles(files, written, content) {
      const list = Array.isArray(files) ? files.slice() : []
      for (const path of written || []) {
        const existing = list.find((file) => file.path === path)
        if (existing) existing.content = content
        else list.push({ path, content, size: content.length })
      }
      return list
    }

    // ── circuit review ──────────────────────────────────────────────────────

    function ReviewTab() {
      const { api, tr, pick, boot, toast } = useLab()
      const { lang } = useLang()
      const [goal, setGoal] = React.useState('')
      const [moduleIds, setModuleIds] = React.useState([])
      const [pins, setPins] = React.useState([])
      const [power, setPower] = React.useState('official5a')
      const [logic, setLogic] = React.useState('3.3')
      const [result, setResult] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState(null)

      if (!boot) return null

      const gpioPins = (boot.pinout || []).filter((pin) => pin.bcm !== null)

      const toggleModule = (id) => {
        setModuleIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
      }
      const togglePin = (bcm) => {
        setPins((current) => (current.includes(bcm) ? current.filter((item) => item !== bcm) : [...current, bcm]))
      }

      const run = async () => {
        setBusy(true)
        setError(null)
        try {
          const usesI2c = moduleIds.some((id) => (boot.modules || []).some((module) => module.id === id && module.bus === 'i2c'))
          const data = await api('review', {
            goal,
            moduleIds,
            pins: pins.map((bcm) => ({ bcm, usage: usesI2c && (bcm === 2 || bcm === 3) ? 'i2c' : 'gpio' })),
            power,
            logic,
          })
          setResult(data.review)
          lastReview = { goal, moduleIds, pins, power, logic, review: data.review }
          toast(`${tr('review.score')}: ${data.review.score}/100`, data.review.score >= 80 ? 'success' : data.review.score >= 50 ? 'warn' : 'error')
        } catch (failure) {
          setError(failure.message)
        } finally {
          setBusy(false)
        }
      }

      const toneOf = (severity) => (severity === 'error' ? 'error' : severity === 'warn' ? 'warn' : 'idle')

      return h(
        'div',
        { className: 'pl-stack' },
        h(SectionTitle, {
          title: tr('review.title'),
          description: tr('review.subtitle'),
          actions: h(Btn, { kind: 'primary', onClick: run, disabled: busy },
            busy ? h(Spinner) : h(Icon, { name: 'alert', size: 15 }), tr('review.run')),
        }),

        error ? h('div', { className: 'pl-banner pl-banner-error' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, error)) : null,

        h(
          'div',
          { className: 'pl-split' },
          h(
            'div',
            { className: 'pl-stack' },
            h(
              Card,
              { title: tr('review.goal') },
              h(TextArea, { value: goal, onChange: setGoal, rows: 3, placeholder: tr('review.goalHint') }),
              h('div', { className: 'pl-form-row' },
                h(Field, { label: tr('review.power') },
                  h('select', { className: 'pl-input', value: power, onChange: (event) => setPower(event.target.value) },
                    h('option', { value: 'official5a' }, tr('review.powerOfficial')),
                    h('option', { value: 'usbc' }, tr('review.powerUsbc')),
                    h('option', { value: 'gpio5v' }, tr('review.powerGpio')),
                    h('option', { value: 'external' }, tr('review.powerExternal')),
                  ),
                ),
                h(Field, { label: tr('review.logic') },
                  h('select', { className: 'pl-input', value: logic, onChange: (event) => setLogic(event.target.value) },
                    h('option', { value: '3.3' }, '3.3V'),
                    h('option', { value: '5' }, '5V'),
                  ),
                ),
              ),
            ),
            h(
              Card,
              { title: `${tr('review.modules')} (${moduleIds.length})` },
              h(
                'div',
                { className: 'pl-modules' },
                ...(boot.modules || []).map((module) =>
                  h(
                    'label',
                    { key: module.id, className: `pl-module${moduleIds.includes(module.id) ? ' is-selected' : ''}` },
                    h('input', { type: 'checkbox', checked: moduleIds.includes(module.id), onChange: () => toggleModule(module.id) }),
                    h('div', null,
                      h('strong', null, pick(module.name)),
                      h('span', null, `${module.bus} · ${pick(module.summary)}`),
                    ),
                  ),
                ),
              ),
            ),
            h(
              Card,
              { title: `${tr('review.pins')} (${pins.length})` },
              h(
                'div',
                { className: 'pl-chips' },
                ...gpioPins.map((pin) =>
                  h(
                    'button',
                    {
                      key: pin.physical,
                      type: 'button',
                      className: `pl-chip${pins.includes(pin.bcm) ? ' is-selected' : ''}`,
                      onClick: () => togglePin(pin.bcm),
                      title: `${pin.name} · ${pin.type}`,
                    },
                    `GPIO${pin.bcm}`,
                  ),
                ),
              ),
            ),
          ),

          h(
            'div',
            { className: 'pl-stack' },
            result
              ? h(
                  'div',
                  { className: 'pl-stack' },
                  h(
                    Card,
                    null,
                    h(
                      'div',
                      { className: 'pl-score' },
                      h('div', { className: `pl-score-ring pl-score-${result.score >= 80 ? 'good' : result.score >= 50 ? 'warn' : 'bad'}` },
                        h('strong', null, result.score),
                        h('span', null, '/ 100'),
                      ),
                      h('div', null,
                        h('strong', null, tr('review.score')),
                        h('span', null, pick(result.summary)),
                        h('div', { className: 'pl-chips' },
                          h(Pill, { tone: 'error' }, `${result.counts.error} ${tr('review.error')}`),
                          h(Pill, { tone: 'warn' }, `${result.counts.warn} ${tr('review.warn')}`),
                          h(Pill, { tone: 'idle' }, `${result.counts.info} ${tr('review.info')}`),
                        ),
                      ),
                    ),
                  ),
                  h(
                    Card,
                    { title: tr('review.findings') },
                    result.findings.filter((finding) => finding.severity !== 'info').length === 0
                      ? h(Empty, { text: tr('review.noFindings') })
                      : null,
                    h(
                          'ul',
                          { className: 'pl-findings' },
                          ...result.findings.map((finding) =>
                            h(
                              'li',
                              { key: finding.code, className: `pl-finding pl-finding-${finding.severity}` },
                              h(Pill, { tone: toneOf(finding.severity) }, tr(`review.${finding.severity}`)),
                              h('div', null,
                                h('strong', null, pick(finding.title)),
                                h('p', null, pick(finding.detail)),
                                finding.fix ? h('em', null, pick(finding.fix)) : null,
                              ),
                            ),
                          ),
                        ),
                  ),
                  h(
                    Card,
                    { title: tr('review.optimizations') },
                    h(
                      'ul',
                      { className: 'pl-optimizations' },
                      ...result.optimizations.map((item, index) =>
                        h('li', { key: index }, h('strong', null, item.module), h('span', null, pick(item.text))),
                      ),
                    ),
                  ),
                )
              : h(
                  Card,
                  null,
                  h(Empty, { text: lang === 'zh' ? '选择模块与引脚后点击「开始体检」' : 'Pick modules and pins, then run the review' }),
                ),
            h('p', { className: 'pl-muted' }, tr('review.tip')),
          ),
        ),
      )
    }

    // ── AI copilot ──────────────────────────────────────────────────────────

    function AssistantTab() {
      const { api, tr, pick, boot, snapshot, activeProfile, toast } = useLab()
      const { lang } = useLang()
      const [goal, setGoal] = React.useState('')
      const [includeStatus, setIncludeStatus] = React.useState(true)
      const [includeWiring, setIncludeWiring] = React.useState(true)
      const [includeRules, setIncludeRules] = React.useState(true)
      const [experiments, setExperiments] = React.useState([])

      React.useEffect(() => {
        let cancelled = false
        api('experiments.list', { limit: 30 }).then((data) => {
          if (!cancelled) setExperiments(data.experiments || [])
        }).catch(() => {})
        return () => {
          cancelled = true
        }
      }, [api])

      const state = snapshot && snapshot.profile && snapshot.profile.id === (activeProfile ? activeProfile.id : '')
        ? snapshot.snapshot
        : null

      const brief = React.useMemo(() => {
        const lines = []
        const heading = lang === 'zh' ? '任务：' : 'Task: '
        lines.push(`${heading}${goal.trim() || (lang === 'zh' ? '（尚未填写）' : '(empty)')}`)
        lines.push('')
        lines.push(lang === 'zh' ? '目标板：Raspberry Pi 5（由 Pi Lab 平台管理）' : 'Board: Raspberry Pi 5 (managed by the Pi Lab platform)')
        if (includeStatus) {
          lines.push('')
          lines.push(lang === 'zh' ? '当前硬件状态：' : 'Current hardware state:')
          if (state) {
            lines.push(`- ${state.model || 'Pi'} · ${state.os || ''} · ${state.tempC}°C · ${(state.ips || []).join(', ')}`)
            lines.push(`- I2C ${(state.i2cBuses || []).join(',') || '-'} / SPI ${(state.spiDevices || []).join(',') || '-'} / 串口 ${(state.serial || []).join(',') || '-'}`)
            lines.push(`- 降频 ${(state.throttled && state.throttled.raw) || '0x0'} · Python 库 ${(state.pyModules || []).slice(0, 12).join(' ') || '-'}`)
            const checks = (snapshot.diagnosis && snapshot.diagnosis.checks || []).filter((check) => check.status !== 'ok')
            if (checks.length) {
              lines.push(`- ${lang === 'zh' ? '待处理检查' : 'Open checks'}：${checks.map((check) => `${pick(check.label)}（${check.status}）`).join('；')}`)
            }
          } else {
            lines.push(lang === 'zh' ? '- 还没有读取状态，请先调用 pi_lab status' : '- No state read yet; call pi_lab status first')
          }
        }
        if (includeWiring && lastReview) {
          lines.push('')
          lines.push(lang === 'zh' ? '电路体检结论：' : 'Circuit review:')
          lines.push(`- 得分 ${lastReview.review.score}/100`)
          for (const finding of lastReview.review.findings.filter((item) => item.severity !== 'info')) {
            lines.push(`- [${finding.severity}] ${pick(finding.title)}：${pick(finding.fix)}`)
          }
        }
        if (includeRules) {
          lines.push('')
          lines.push(lang === 'zh' ? '平台约定：' : 'Platform conventions:')
          if (lang === 'zh') {
            lines.push('- 用 pi_lab status 读状态，用 review 查电平/供电/地址，再写代码')
            lines.push('- 优先 I2C/SPI 数字模块、驱动板与 systemd；接线一律断电')
            lines.push('- 生成项目后部署并运行，读取日志确认真实结果；不要臆测成功')
          } else {
            lines.push('- Call pi_lab status, then review for levels/power/addresses, then write code')
            lines.push('- Prefer I2C/SPI modules, driver boards, and systemd; wire unpowered')
            lines.push('- Deploy and run the project, then read the log instead of assuming success')
          }
        }
        return lines.join('\n')
      }, [goal, includeStatus, includeWiring, includeRules, state, snapshot, lang, pick])

      const oneLine = lang === 'zh'
        ? `请用 pi_lab 工具完成这个目标：${goal.trim() || '（填写目标）'}。先 status 检查开发板，再 review 检查接线，然后生成项目、部署运行并读取日志确认真实结果。`
        : `Use the pi_lab tool to build: ${goal.trim() || '(goal)'} . Call status first, run review for the wiring, then create the project, deploy, run, and read the log to confirm the real result.`

      if (!boot) return null

      return h(
        'div',
        { className: 'pl-stack' },
        h(SectionTitle, { title: tr('assistant.title'), description: tr('assistant.subtitle') }),

        h(
          'div',
          { className: 'pl-split' },
          h(
            'div',
            { className: 'pl-stack' },
            h(
              Card,
              { title: tr('assistant.goal') },
              h(TextArea, { value: goal, onChange: setGoal, rows: 3, placeholder: tr('assistant.goalHint') }),
              h('div', { className: 'pl-checks-inline' },
                h('label', { className: 'pl-checkbox' },
                  h('input', { type: 'checkbox', checked: includeStatus, onChange: (event) => setIncludeStatus(event.target.checked) }),
                  h('span', null, tr('assistant.includeStatus')),
                ),
                h('label', { className: 'pl-checkbox' },
                  h('input', { type: 'checkbox', checked: includeWiring, onChange: (event) => setIncludeWiring(event.target.checked) }),
                  h('span', null, tr('assistant.includeWiring')),
                ),
                h('label', { className: 'pl-checkbox' },
                  h('input', { type: 'checkbox', checked: includeRules, onChange: (event) => setIncludeRules(event.target.checked) }),
                  h('span', null, tr('assistant.includeRules')),
                ),
              ),
              h('div', { className: 'pl-form-actions' },
                h(CopyButton, { text: brief, label: tr('assistant.copyBrief') }),
                h(CopyButton, { text: oneLine, label: tr('assistant.copyPrompt') }),
              ),
              h('p', { className: 'pl-muted' }, tr('assistant.howTo')),
            ),
            h(
              Card,
              { title: tr('assistant.brief') },
              goal.trim()
                ? h('pre', { className: 'pl-code pl-code-tall' }, brief)
                : h(Empty, { text: tr('assistant.emptyGoal') }),
            ),
          ),
          h(
            'div',
            { className: 'pl-stack' },
            h(
              Card,
              { title: tr('assistant.flow') },
              h(
                'ol',
                { className: 'pl-steps pl-steps-numbered' },
                h('li', null, tr('assistant.flow1')),
                h('li', null, tr('assistant.flow2')),
                h('li', null, tr('assistant.flow3')),
                h('li', null, tr('assistant.flow4')),
              ),
            ),
            h(
              Card,
              { title: tr('assistant.experiments') },
              experiments.length
                ? h(
                    'ul',
                    { className: 'pl-activity' },
                    ...experiments.map((item, index) =>
                      h(
                        'li',
                        { key: `${item.ts}-${index}` },
                        h(Dot, { tone: item.ok === false ? 'error' : 'success' }),
                        h('div', null,
                          h('strong', null, item.op || 'op', h('span', { className: `pl-sev pl-sev-${item.ok === false ? 'fail' : 'ok'}` }, tr(item.ok === false ? 'state.fail' : 'state.ok'))),
                          h('span', null, item.command || ''),
                        ),
                        h('time', null, new Date(item.ts).toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-US')),
                      ),
                    ),
                  )
                : h(Empty, { text: tr('assistant.noExperiments') }),
            ),
          ),
        ),
      )
    }



    // ── styles ──────────────────────────────────────────────────────────────

    const CSS = `.pl-launcher{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.pl-launcher:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary)}
.pl-launcher[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary)}
.pl-launcher.is-wide{width:auto;justify-content:flex-start;gap:7px;padding:0 9px}
.pl-launcher-label{font-size:12px;font-weight:600;white-space:nowrap}
.pl-chip-btn{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}
.pl-chip-btn:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.pl-chip-btn.is-active{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}

.pl-back{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 12px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.pl-back:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.pl-back kbd{margin-left:2px;padding:1px 5px;border-radius:5px;border:1px solid var(--dsw-alias-border-l1);font:11px ui-monospace,Consolas,monospace;color:var(--dsw-alias-label-secondary)}
.pl-nav-spacer{flex:1 1 auto;min-height:8px}
.pl-nav-exit{margin-top:4px;border-top:1px solid var(--dsw-alias-border-l1);border-radius:0 0 9px 9px;padding-top:10px}

.pl-chat{display:grid;grid-template-columns:minmax(0,1fr) 268px;gap:16px;height:100%;min-height:0}
.pl-chat-loading{height:100%;min-height:220px}
.pl-tab-chat{display:flex;min-height:0;height:100%}
.pl-tab-chat.is-hidden{display:none}
.pl-chat-main{display:flex;flex-direction:column;min-height:0;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.pl-chat-scroll{flex:1 1 auto;min-height:0;overflow:auto;padding:20px 22px 12px}
.pl-chat-hero{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;height:100%;min-height:280px;text-align:center}
.pl-chat-hero-mark{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:16px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-brand-primary)}
.pl-chat-hero h2{margin:4px 0 0;font-size:20px;font-weight:650;letter-spacing:-.01em}
.pl-chat-hero p{margin:0;max-width:520px;color:var(--dsw-alias-label-secondary);font-size:13px}
.pl-chat-suggestions{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;width:100%;max-width:720px;margin-top:10px}
.pl-suggestion{padding:10px 12px;border-radius:11px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:1.45;text-align:left;cursor:pointer}
.pl-suggestion:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}

.pl-messages{display:flex;flex-direction:column;gap:14px;max-width:860px;margin:0 auto}
.pl-msg{display:flex;flex-direction:column;gap:5px;padding:11px 14px;border-radius:13px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);min-width:0}
.pl-msg-user{background:var(--dsw-alias-bg-overlay);border-color:var(--dsw-alias-border-l2)}
.pl-msg header{display:flex;align-items:baseline;gap:8px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.pl-msg header strong{font-size:12px;color:var(--dsw-alias-label-primary)}
.pl-msg header time{margin-left:auto;opacity:.7}
.pl-msg-body{display:flex;flex-direction:column;gap:8px;font-size:13.5px;line-height:1.62;overflow-wrap:anywhere}
.pl-msg-body p{margin:0;white-space:pre-wrap}
.pl-md-code{margin:0;padding:9px 11px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;overflow:auto;max-height:320px}
.pl-msg-typing{flex-direction:row;align-items:center;gap:8px;color:var(--dsw-alias-label-secondary);font-size:12.5px}
.pl-msg-tools{border:1px dashed var(--dsw-alias-border-l1);border-radius:10px;padding:7px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.pl-msg-tools summary{display:flex;align-items:center;gap:6px;cursor:pointer;list-style:none}
.pl-msg-tools summary::-webkit-details-marker{display:none}
.pl-msg-tool-line code{display:block;margin-top:5px;font:11.5px/1.5 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}

.pl-composer{border-top:1px solid var(--dsw-alias-border-l1);padding:10px 12px 12px;background:var(--dsw-alias-bg-layer-1)}
.pl-composer-input{width:100%;min-height:52px;max-height:160px;padding:10px 12px;border-radius:11px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13.5px;line-height:1.55;resize:none;outline:none}
.pl-composer-input:focus{border-color:var(--dsw-alias-brand-primary)}
.pl-composer-bar{display:flex;align-items:center;gap:8px;margin-top:8px}
.pl-model-picker{position:relative}
.pl-model-btn{display:inline-flex;align-items:center;gap:6px;height:27px;padding:0 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pl-model-btn:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.pl-model-menu{position:absolute;left:0;bottom:34px;z-index:6;width:min(300px,calc(100vw - 90px));max-height:min(360px,50vh);overflow:auto;padding:8px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);box-shadow:0 14px 34px var(--dsw-alias-border-l2)}
.pl-model-menu-head{padding:2px 6px 6px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.pl-model-group{display:flex;flex-direction:column;gap:1px;padding:4px 0}
.pl-model-group-name{padding:2px 6px;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--dsw-alias-label-secondary)}
.pl-model-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;text-align:left;cursor:pointer}
.pl-model-item:hover{background:var(--dsw-alias-bg-layer-2)}
.pl-model-item.is-selected{color:var(--dsw-alias-brand-primary);font-weight:600}
.pl-model-error{padding:2px 6px;font-size:11px;color:var(--dsw-alias-state-warn-primary)}

.pl-chat-side{display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto}
.pl-chat-side-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}

.pl-overlay{position:fixed;inset:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",system-ui,sans-serif;pointer-events:auto;z-index:40;isolation:isolate}
.pl-overlay *{box-sizing:border-box}
.pl-icon{display:block;flex:none}

.pl-header{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 18px;background:var(--dsw-alias-bg-layer-1);border-bottom:1px solid var(--dsw-alias-border-l1)}
.pl-brand{display:flex;align-items:center;gap:12px;min-width:0}
.pl-brand-mark{display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,var(--dsw-alias-bg-layer-2),var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary);border:1px solid var(--dsw-alias-border-l1);box-shadow:inset 0 1px 0 var(--dsw-alias-border-l1)}
.pl-brand-text{display:flex;flex-direction:column;min-width:0}
.pl-brand-text strong{font-size:15px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl-brand-text span{font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl-header-right{display:flex;align-items:center;gap:8px;flex:none}

.pl-body{flex:1 1 auto;display:flex;min-height:0}
.pl-nav{flex:0 0 190px;display:flex;flex-direction:column;gap:2px;padding:12px 8px;border-right:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);overflow:auto}
.pl-nav-item{display:flex;align-items:center;gap:10px;padding:8px 10px;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;text-align:left;cursor:pointer;white-space:nowrap}
.pl-nav-item:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.pl-nav-item.is-active{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary);font-weight:600}
.pl-main{flex:1 1 auto;min-width:0;overflow:auto;padding:18px 22px 28px;display:flex;flex-direction:column;min-height:0}
.pl-main > *{flex:0 0 auto}
.pl-main > .pl-tab-chat:not(.is-hidden){flex:1 1 auto;min-height:0}

.pl-loading{display:flex;align-items:center;justify-content:center;gap:10px;height:220px;color:var(--dsw-alias-label-secondary)}

.pl-console{flex:0 0 auto;display:flex;flex-direction:column;height:186px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.pl-console.is-closed{height:34px}
.pl-console-bar{flex:0 0 34px;display:flex;align-items:center;justify-content:space-between;padding:0 12px}
.pl-console-toggle{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;cursor:pointer}
.pl-console-toggle:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.pl-console-count{padding:0 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);font-size:10px}
.pl-console-title{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.pl-console-actions{display:flex;align-items:center;gap:4px}
.pl-console-body{flex:1 1 auto;overflow:auto;padding:0 12px 10px;font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,"Cascadia Mono",monospace}
.pl-console-empty{color:var(--dsw-alias-label-secondary)}
.pl-console-line{display:flex;gap:10px;padding:1px 0;color:var(--dsw-alias-label-secondary)}
.pl-console-line.is-error{color:var(--dsw-alias-state-error-primary)}
.pl-console-time{flex:none;opacity:.65}

.pl-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:min(560px,90vw);padding:9px 16px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:0 8px 30px var(--dsw-alias-border-l2);font-size:13px;z-index:5;overflow-wrap:anywhere}
.pl-toast-success{border-color:var(--dsw-alias-state-success-primary)}
.pl-toast-error{border-color:var(--dsw-alias-state-error-primary)}
.pl-toast-warn{border-color:var(--dsw-alias-state-warn-primary)}

.pl-stack{display:flex;flex-direction:column;gap:16px}
.pl-tab.is-hidden{display:none}
.pl-tab{display:block}
.pl-tab-chat{display:flex}
.pl-sev{margin-left:6px;padding:0 6px;border-radius:6px;font-size:10.5px;font-weight:600;vertical-align:1px;border:1px solid currentColor;opacity:.85}
.pl-sev-ok{color:var(--dsw-alias-state-success-primary)}
.pl-sev-warn{color:var(--dsw-alias-state-warn-primary)}
.pl-sev-fail{color:var(--dsw-alias-state-error-primary)}
.pl-sev-info{color:var(--dsw-alias-label-secondary)}
.pl-stack-tight{display:flex;flex-direction:column;gap:8px}
.pl-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px}
.pl-split{display:grid;grid-template-columns:minmax(260px,380px) minmax(0,1fr);gap:16px;align-items:start}
.pl-split-wide{grid-template-columns:minmax(240px,300px) minmax(0,1fr)}
.pl-row{display:flex;align-items:center;gap:8px}
.pl-wrap{flex-wrap:wrap}
.pl-spacer{flex:1 1 auto}

.pl-section-title{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:2px}
.pl-section-title h2{margin:0;font-size:20px;font-weight:650;letter-spacing:-.01em}
.pl-section-title p{margin:4px 0 0;color:var(--dsw-alias-label-secondary);font-size:13px}

.pl-card{display:flex;flex-direction:column;min-width:0;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1)}
.pl-card-warn{border-color:var(--dsw-alias-state-warn-primary)}
.pl-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 16px 0}
.pl-card-heading{min-width:0}
.pl-card-title{margin:0;font-size:14px;font-weight:650}
.pl-card-desc{margin:4px 0 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.pl-card-actions{display:flex;align-items:center;gap:6px;flex:none}
.pl-card-body{padding:12px 16px 16px;min-width:0}
.pl-card-foot{padding:0 16px 14px}

.pl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.pl-btn:hover:not(:disabled){border-color:var(--dsw-alias-border-l2)}
.pl-btn:disabled{opacity:.55;cursor:not-allowed}
.pl-btn-primary{background:var(--dsw-alias-brand-primary);border-color:transparent;color:var(--dsw-alias-bg-base)}
.pl-btn-danger{color:var(--dsw-alias-state-error-primary)}
.pl-btn-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary)}
.pl-btn-ghost:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.pl-btn-sm{height:27px;padding:0 9px;font-size:12px;border-radius:8px}
.pl-btn-icon{width:32px;padding:0}

.pl-spinner{width:13px;height:13px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;display:inline-block;animation:pl-spin .7s linear infinite;opacity:.8}
@keyframes pl-spin{to{transform:rotate(360deg)}}

.pl-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.pl-field-label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.pl-field-hint{font-size:11px;color:var(--dsw-alias-label-secondary);opacity:.85}
.pl-input{width:100%;height:34px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px}
.pl-input:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}
.pl-textarea{width:100%;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:12.5px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace;resize:vertical}
.pl-textarea:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}
.pl-form{display:flex;flex-direction:column;gap:12px}
.pl-form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pl-form-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px}
.pl-checkbox{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--dsw-alias-label-secondary);cursor:pointer}
.pl-checks-inline{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px}

.pl-pill{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.pl-pill-success{color:var(--dsw-alias-state-success-primary);border-color:var(--dsw-alias-state-success-primary)}
.pl-pill-warn{color:var(--dsw-alias-state-warn-primary);border-color:var(--dsw-alias-state-warn-primary)}
.pl-pill-error{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.pl-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:none}
.pl-dot-success{background:var(--dsw-alias-state-success-primary)}
.pl-dot-warn{background:var(--dsw-alias-state-warn-primary)}
.pl-dot-error{background:var(--dsw-alias-state-error-primary)}

.pl-empty{display:flex;align-items:center;gap:10px;justify-content:center;min-height:64px;padding:14px;color:var(--dsw-alias-label-secondary);font-size:12.5px;text-align:center;border:1px dashed var(--dsw-alias-border-l1);border-radius:10px}
.pl-muted{margin:0;color:var(--dsw-alias-label-secondary);font-size:12.5px}
.pl-inline{display:inline-flex;align-items:center;gap:6px}
.pl-tone-success{color:var(--dsw-alias-state-success-primary)}
.pl-tone-warn{color:var(--dsw-alias-state-warn-primary)}
.pl-tone-error{color:var(--dsw-alias-state-error-primary)}

.pl-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
.pl-metric{display:flex;flex-direction:column;gap:1px;padding:11px 13px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.pl-metric-label{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.pl-metric-value{font-size:18px;font-weight:650;font-variant-numeric:tabular-nums}
.pl-metric-hint{font-size:11px;color:var(--dsw-alias-label-secondary)}

.pl-kv{display:flex;flex-direction:column;gap:7px}
.pl-kv>div{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:12.5px}
.pl-kv>div>span{color:var(--dsw-alias-label-secondary);flex:none}
.pl-kv>div>strong{font-weight:600;text-align:right;word-break:break-word}
.pl-kv-inline{flex-direction:row;gap:24px;flex-wrap:wrap}
.pl-kv-inline>div{flex-direction:column;align-items:flex-start;gap:2px}

.pl-checks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:9px}
.pl-check{display:flex;gap:9px;align-items:flex-start;font-size:12.5px}
.pl-check>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.pl-check strong{font-weight:600}
.pl-check span{color:var(--dsw-alias-label-secondary)}
.pl-check em{font-style:normal;font-size:11.5px;color:var(--dsw-alias-brand-primary)}
.pl-check-ok{opacity:.7}

.pl-quick{display:flex;flex-wrap:wrap;gap:8px}
.pl-steps{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--dsw-alias-label-secondary)}
.pl-steps-numbered{padding-left:20px}
.pl-activity{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}
.pl-activity li{display:flex;align-items:center;gap:9px;font-size:12.5px;min-width:0}
.pl-activity li>div{display:flex;flex-direction:column;min-width:0;flex:1}
.pl-activity li strong{font-weight:600}
.pl-activity li span{color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl-activity time{flex:none;font-size:11px;color:var(--dsw-alias-label-secondary);opacity:.8}

.pl-banner{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:12.5px;margin:8px 0;overflow-wrap:anywhere}
.pl-banner-error{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.pl-banner-warn{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.pl-banner-success{border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}
.pl-callout{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.pl-callout>div:first-of-type{flex:1 1 240px;display:flex;flex-direction:column;gap:3px}
.pl-callout p{margin:0;font-size:12.5px;color:var(--dsw-alias-label-secondary)}

.pl-profiles{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.pl-connect{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.pl-connect-input{flex:1 1 220px;min-width:0;height:44px;padding:0 14px;border-radius:11px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:15px/1.4 ui-monospace,SFMono-Regular,Consolas,monospace;outline:none}
.pl-connect-input:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent)}
.pl-connect-advanced{display:flex;justify-content:flex-start;margin-top:6px}
.pl-link{border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:12.5px;cursor:pointer;padding:4px 0}
.pl-link:hover{text-decoration:underline}
.pl-probe{display:flex;align-items:flex-start;gap:10px;padding:12px 14px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.pl-probe-ok{border-color:var(--dsw-alias-state-success-primary)}
.pl-probe-bad{border-color:var(--dsw-alias-state-error-primary)}
.pl-probe>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.pl-probe strong{font-size:13px}
.pl-probe span{font-size:12px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.pl-chip-sub{margin-left:6px;font-size:10.5px;color:var(--dsw-alias-label-secondary);opacity:.8}
.pl-profiles li{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:9px;cursor:pointer;border:1px solid transparent}
.pl-profiles li:hover{background:var(--dsw-alias-bg-layer-2)}
.pl-profiles li.is-selected{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.pl-profile-main{display:flex;flex-direction:column;min-width:0;flex:1}
.pl-profile-main strong{font-size:13px;font-weight:600}
.pl-profile-main span{font-size:11.5px;color:var(--dsw-alias-label-secondary)}

.pl-code{position:relative;margin:0;padding:10px 12px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;word-break:break-word;max-height:220px;overflow:auto}
.pl-code-tall{max-height:340px}
.pl-code-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-bottom:5px}
.pl-terminal{margin:10px 0 0;padding:10px 12px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font:12px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;word-break:break-word;max-height:220px;overflow:auto}
.pl-terminal-tall{max-height:320px;min-height:110px}
.pl-chips{display:flex;flex-wrap:wrap;gap:6px}
.pl-chip{padding:4px 9px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;cursor:pointer}
.pl-chip.is-selected{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);font-weight:600}

.pl-pinout{display:flex;flex-direction:column;gap:4px}
.pl-pin-row{display:flex;align-items:stretch;gap:6px}
.pl-pin{flex:1 1 0;display:flex;align-items:center;gap:7px;min-width:0;padding:5px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:11.5px;cursor:pointer}
.pl-pin:hover{border-color:var(--dsw-alias-border-l2)}
.pl-pin.is-selected{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary)}
.pl-pin-left{flex-direction:row-reverse}
.pl-pin-no{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;font-size:11px}
.pl-pin-name{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl-pin-left{box-shadow:inset 3px 0 0 var(--pl-pin,transparent)}
.pl-pin-right{box-shadow:inset -3px 0 0 var(--pl-pin,transparent)}
.pl-pin.is-selected{border-color:var(--dsw-alias-brand-primary)}
.pl-pin-left.is-selected{box-shadow:inset 3px 0 0 var(--pl-pin,transparent),0 0 0 1px var(--dsw-alias-brand-primary)}
.pl-pin-right.is-selected{box-shadow:inset -3px 0 0 var(--pl-pin,transparent),0 0 0 1px var(--dsw-alias-brand-primary)}
.pl-pin-power{--pl-pin:#e05d44}
.pl-pin-gnd{--pl-pin:#6b7280}
.pl-pin-gpio{--pl-pin:#2f7dd1}
.pl-pin-i2c{--pl-pin:#2bb38a}
.pl-pin-spi{--pl-pin:#7c5cd6}
.pl-pin-uart{--pl-pin:#d99a2b}
.pl-pin-pwm{--pl-pin:#16a3b8}
.pl-pin-id{--pl-pin:#b23b52}
.pl-legend{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.pl-legend-item{display:inline-flex;align-items:center;gap:5px}
.pl-legend-item i{width:8px;height:8px;border-radius:2px;background:var(--pl-pin)}
.pl-pin-detail{display:flex;align-items:center;gap:10px}
.pl-pin-detail>div{display:flex;flex-direction:column}
.pl-pin-detail span{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.pl-pin-badge{display:flex;align-items:center;justify-content:center;min-width:38px;height:32px;border-radius:9px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);font-size:12px;font-weight:650}

.pl-packs{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px}
.pl-pack{display:flex;flex-direction:column;gap:6px;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);cursor:pointer}
.pl-pack.is-selected{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}
.pl-pack-head{display:flex;align-items:center;gap:9px}
.pl-pack-head>div{display:flex;flex-direction:column;flex:1;min-width:0}
.pl-pack-head strong{font-size:13px}
.pl-pack-head span{font-size:11px;color:var(--dsw-alias-label-secondary)}
.pl-pack p{margin:0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.pl-pack-steps{list-style:none;margin:2px 0 0;padding:0;display:flex;flex-direction:column;gap:2px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.pl-pack-steps li::before{content:"· ";opacity:.6}

.pl-results{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:12px}
.pl-results li{display:flex;align-items:flex-start;gap:8px}
.pl-results li>div{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;min-width:0}
.pl-result-cmd{flex-basis:100%;font:11px ui-monospace,SFMono-Regular,Consolas,monospace;padding:1px 5px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.pl-result-out{flex-basis:100%;margin:2px 0 0;padding:6px 8px;border-radius:7px;background:var(--dsw-alias-bg-layer-2);font:11px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;word-break:break-word;max-height:120px;overflow:auto}
.pl-results li.is-error strong{color:var(--dsw-alias-state-error-primary)}
.pl-results li.is-warn strong{color:var(--dsw-alias-state-warn-primary)}

.pl-create{display:grid;grid-template-columns:minmax(160px,1fr) minmax(180px,1.2fr) auto;gap:12px;align-items:end}
.pl-recipe-note{display:flex;flex-direction:column;gap:3px;margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--dsw-alias-bg-layer-2);font-size:12px;color:var(--dsw-alias-label-secondary)}
.pl-recipe-note strong{color:var(--dsw-alias-label-primary)}
.pl-projects{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}
.pl-projects li{display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:8px;cursor:pointer;border:1px solid transparent}
.pl-projects li:hover{background:var(--dsw-alias-bg-layer-2)}
.pl-projects li.is-selected{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.pl-projects li>div{display:flex;flex-direction:column;min-width:0}
.pl-projects strong{font-size:12.5px}
.pl-projects span{font-size:11px;color:var(--dsw-alias-label-secondary)}
.pl-filebar{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:8px}
.pl-file{padding:3px 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;cursor:pointer}
.pl-file.is-active{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);font-weight:600}

.pl-score{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.pl-score>div:last-child{display:flex;flex-direction:column;gap:6px}
.pl-score-ring{display:flex;flex-direction:column;align-items:center;justify-content:center;width:82px;height:82px;border-radius:50%;border:3px solid var(--dsw-alias-border-l2);flex:none}
.pl-score-ring strong{font-size:24px;line-height:1}
.pl-score-ring span{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.pl-score-good{border-color:var(--dsw-alias-state-success-primary)}
.pl-score-warn{border-color:var(--dsw-alias-state-warn-primary)}
.pl-score-bad{border-color:var(--dsw-alias-state-error-primary)}
.pl-score-bad strong{color:var(--dsw-alias-state-error-primary)}

.pl-findings{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.pl-finding{display:flex;align-items:flex-start;gap:9px}
.pl-finding>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.pl-finding strong{font-size:13px}
.pl-finding p{margin:0;font-size:12.5px;color:var(--dsw-alias-label-secondary)}
.pl-finding em{font-style:normal;font-size:12px;color:var(--dsw-alias-brand-primary)}
.pl-optimizations{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;font-size:12.5px}
.pl-optimizations li{display:flex;flex-direction:column;gap:1px}
.pl-optimizations strong{font-size:11.5px;color:var(--dsw-alias-brand-primary)}
.pl-optimizations span{color:var(--dsw-alias-label-secondary)}

.pl-modules{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;max-height:320px;overflow:auto}
.pl-module{display:flex;align-items:flex-start;gap:8px;padding:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;cursor:pointer}
.pl-module.is-selected{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}
.pl-module>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.pl-module strong{font-size:12.5px}
.pl-module span{font-size:11px;color:var(--dsw-alias-label-secondary)}

@media (max-width: 1080px){
  .pl-split,.pl-split-wide{grid-template-columns:minmax(0,1fr)}
  .pl-create{grid-template-columns:1fr 1fr}
  .pl-chat{grid-template-columns:minmax(0,1fr)}
  .pl-chat-side{display:none}
}
@media (max-width: 820px){
  .pl-nav{flex-basis:150px;padding:10px 6px}
  .pl-main{padding:14px}
  .pl-form-row{grid-template-columns:1fr}
  .pl-create{grid-template-columns:1fr}
  .pl-back-label{display:none}
  .pl-chat-scroll{padding:14px}
}
@media (max-width: 640px){
  .pl-nav{flex-basis:58px}
  .pl-nav-label{display:none}
  .pl-nav-item{justify-content:center;padding:9px 0}
  .pl-header-right .pl-pill{display:none}
}
`

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'pi-lab: dictionaries')
        ctx.effect(() => {
          const tag = document.createElement('style')
          tag.dataset.plugin = '@local/dsh-pi-lab'
          tag.textContent = CSS
          document.head.appendChild(tag)
          return () => tag.remove()
        }, 'pi-lab: styles')

        const tr = (key, params) => {
          let value = ctx.locale.bind(NS)(key)
          if (value === undefined || value === key) value = (zh[key] ?? key)
          if (params) {
            for (const [name, replacement] of Object.entries(params)) {
              value = value.split(`{${name}}`).join(String(replacement))
            }
          }
          return value
        }

        const useLangState = () => {
          const [snapshot, setSnapshot] = React.useState(() => ctx.locale.getLocale())
          React.useEffect(() => ctx.locale.subscribe(() => setSnapshot(ctx.locale.getLocale())), [])
          return snapshot
        }

        const Launcher = (props) => {
          const { open } = useLabOpen()
          const wide = Boolean(props && props.wide)
          return h(
            'button',
            {
              type: 'button',
              className: `pl-launcher${wide ? ' is-wide' : ''}`,
              title: tr('app.launcherHint'),
              'aria-label': tr('app.launcherHint'),
              'aria-pressed': open ? 'true' : 'false',
              onClick: () => setLabOpen(!open, 'chat'),
            },
            h(Icon, { name: 'chip', size: 18 }),
            wide ? h('span', { className: 'pl-launcher-label' }, tr('app.launcher')) : null,
          )
        }

        const Overlay = () => {
          const { open, tab: requestedTab, stamp } = useLabOpen()
          const snapshot = useLangState()
          const lang = String((snapshot && snapshot.active) || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'
          const pick = (value) => (value ? value[lang] || value.zh || '' : '')
          const [boot, setBoot] = React.useState(null)
          const [bootError, setBootError] = React.useState(null)
          const [logs, setLogs] = React.useState([])
          const [consoleOpen, setConsoleOpen] = React.useState(false)
          const [toastState, setToastState] = React.useState(null)
          const [snapshotState, setSnapshotState] = React.useState(null)
          const [tab, setTab] = React.useState('chat')
          const overlayRef = React.useRef(null)

          React.useEffect(() => {
            if (open && requestedTab) setTab(requestedTab)
          }, [requestedTab, open, stamp])

          const pushLog = React.useCallback((entry) => {
            setLogs((current) => [...current.slice(-199), { ...entry, at: Date.now() }])
          }, [])

          const toast = React.useCallback((message, tone) => {
            setToastState({ message, tone: tone || 'info', id: Date.now() })
          }, [])

          const api = React.useCallback(
            async (op, payload) => {
              const started = Date.now()
              try {
                const result = await request(op, payload)
                pushLog({ ok: true, text: `${op} · ${Date.now() - started}ms` })
                return result
              } catch (error) {
                pushLog({ ok: false, text: `${op} · ${error.code || 'ERROR'}: ${error.message}` })
                throw error
              }
            },
            [pushLog],
          )

          const loadBoot = React.useCallback(async () => {
            try {
              const data = await request('__bootstrap')
              setBoot(data)
              setBootError(null)
              return data
            } catch (error) {
              setBootError(error.message || String(error))
              return null
            }
          }, [])

          React.useEffect(() => {
            if (open && !boot && !bootError) loadBoot()
          }, [open, boot, bootError, loadBoot])

          React.useEffect(() => {
            if (!toastState) return undefined
            const timer = setTimeout(() => setToastState(null), 4200)
            return () => clearTimeout(timer)
          }, [toastState])

          React.useEffect(() => {
            if (!open) return undefined
            const previous = typeof document !== 'undefined' ? document.activeElement : null
            const onKey = (event) => {
              if (event.isComposing || event.keyCode === 229) return
              if (event.key === 'Escape') {
                if (event.defaultPrevented) return
                setLabOpen(false)
                return
              }
              if (event.key !== 'Tab') return
              const root = overlayRef.current
              if (!root) return
              const focusable = root.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])')
              if (focusable.length === 0) return
              const first = focusable[0]
              const last = focusable[focusable.length - 1]
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
              }
            }
            window.addEventListener('keydown', onKey)
            const focusTimer = setTimeout(() => {
              const root = overlayRef.current
              if (!root) return
              const target = root.querySelector('.pl-composer-input') || root.querySelector('.pl-back')
              if (target && typeof target.focus === 'function') target.focus()
            }, 30)
            return () => {
              clearTimeout(focusTimer)
              window.removeEventListener('keydown', onKey)
              try {
                if (previous && typeof previous.focus === 'function') previous.focus()
              } catch {}
            }
          }, [open])

          if (!open) return null

          const activeProfile = boot
            ? (boot.profiles || []).find((item) => item.id === boot.activeId) || (boot.profiles || [])[0] || null
            : null

          const contextValue = {
            api,
            tr,
            pick,
            lang,
            boot,
            setBoot,
            reloadBoot: loadBoot,
            bootError,
            activeProfile,
            snapshot: snapshotState,
            setSnapshot: setSnapshotState,
            toast,
            logs,
            pushLog,
            consoleOpen,
            setConsoleOpen,
            tab,
            setTab,
          }

          const navItems = [
            { id: 'chat', label: 'nav.chat', icon: 'spark' },
            { id: 'overview', label: 'nav.overview', icon: 'grid' },
            { id: 'connection', label: 'nav.connection', icon: 'plug' },
            { id: 'hardware', label: 'nav.hardware', icon: 'pins' },
            { id: 'toolchain', label: 'nav.toolchain', icon: 'cube' },
            { id: 'projects', label: 'nav.projects', icon: 'code' },
            { id: 'review', label: 'nav.review', icon: 'alert' },
            { id: 'assistant', label: 'nav.assistant', icon: 'external' },
          ]

          const connection = activeProfile ? boot.connection?.[activeProfile.id] : null
          const connected = Boolean(connection && connection.ok)
          const closeLab = () => setLabOpen(false)

          return h(
            LangContext.Provider,
            { value: { lang, tr, pick } },
            h(
              LabContext.Provider,
              { value: contextValue },
              h(
                'div',
                { className: 'pl-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('app.title'), ref: overlayRef },
                h(
                  'header',
                  { className: 'pl-header' },
                  h('div', { className: 'pl-brand' },
                    h('span', { className: 'pl-brand-mark' }, h(Icon, { name: 'chip', size: 20 })),
                    h('div', { className: 'pl-brand-text' },
                      h('strong', null, tr('app.title')),
                      h('span', null, tr('app.subtitle')),
                    ),
                  ),
                  h('div', { className: 'pl-header-right' },
                    h(Pill, { tone: connected ? 'success' : 'idle' },
                      h(Dot, { tone: connected ? 'success' : 'idle' }),
                      connected
                        ? tr('app.connectedTo', { host: activeProfile.user ? `${activeProfile.user}@${activeProfile.host}` : activeProfile.host })
                        : tr('app.notConnected'),
                    ),
                    h(Btn, { kind: 'ghost', size: 'icon', title: tr('common.refresh'), onClick: () => loadBoot() },
                      h(Icon, { name: 'refresh', size: 16 }),
                    ),
                    h('button', {
                      type: 'button',
                      className: 'pl-back',
                      onClick: closeLab,
                      title: tr('app.backToHarness'),
                    },
                      h(Icon, { name: 'arrow', size: 16 }),
                      h('span', { className: 'pl-back-label' }, tr('app.backToHarness')),
                      h('kbd', null, 'Esc'),
                    ),
                  ),
                ),
                h(
                  'div',
                  { className: 'pl-body' },
                  h(
                    'nav',
                    { className: 'pl-nav' },
                    ...navItems.map((item) =>
                      h(
                        'button',
                        {
                          key: item.id,
                          type: 'button',
                          className: `pl-nav-item${tab === item.id ? ' is-active' : ''}`,
                          onClick: () => setTab(item.id),
                          title: tr(item.label),
                        },
                        h(Icon, { name: item.icon, size: 16 }),
                        h('span', { className: 'pl-nav-label' }, tr(item.label)),
                      ),
                    ),
                    h('div', { className: 'pl-nav-spacer' }),
                    h('button', {
                      type: 'button',
                      className: 'pl-nav-item pl-nav-exit',
                      onClick: closeLab,
                      title: tr('app.backToHarness'),
                    },
                      h(Icon, { name: 'arrow', size: 16 }),
                      h('span', { className: 'pl-nav-label' }, tr('app.backToHarness')),
                    ),
                  ),
                  h(
                    'main',
                    { className: 'pl-main' },
                    bootError
                      ? h(
                          'div',
                          { className: 'pl-banner pl-banner-error' },
                          h(Icon, { name: 'alert', size: 16 }),
                          h('span', null, bootError),
                          h(Btn, { size: 'sm', onClick: () => loadBoot() }, tr('common.retry')),
                        )
                      : null,
                    !boot
                      ? h('div', { className: 'pl-loading' }, h(Spinner), h('span', null, tr('common.loading')))
                      : h(TabPanels),
                  ),
                ),
                h(
                  'footer',
                  { className: `pl-console${consoleOpen ? '' : ' is-closed'}` },
                  h(
                    'div',
                    { className: 'pl-console-bar' },
                    h('button', {
                      type: 'button',
                      className: 'pl-console-toggle',
                      onClick: () => setConsoleOpen(!consoleOpen),
                      'aria-expanded': consoleOpen ? 'true' : 'false',
                    },
                      h(Icon, { name: consoleOpen ? 'close' : 'terminal', size: 13 }),
                      h('span', null, tr('console.title')),
                      logs.length ? h('span', { className: 'pl-console-count' }, String(logs.length)) : null,
                    ),
                    h('div', { className: 'pl-console-actions' },
                      h(Btn, { size: 'sm', kind: 'ghost', onClick: () => setLogs([]) }, tr('console.clear')),
                    ),
                  ),
                  consoleOpen
                    ? h(
                        'div',
                        { className: 'pl-console-body' },
                        logs.length === 0
                          ? h('div', { className: 'pl-console-empty' }, tr('console.empty'))
                          : logs.slice().reverse().map((entry) =>
                              h(
                                'div',
                                { key: `${entry.at}-${entry.text}`, className: `pl-console-line${entry.ok ? '' : ' is-error'}` },
                                h('span', { className: 'pl-console-time' }, new Date(entry.at).toLocaleTimeString()),
                                h('span', null, entry.text),
                              ),
                            ),
                      )
                    : null,
                ),
                toastState
                  ? h('div', { className: `pl-toast pl-toast-${toastState.tone}` }, toastState.message)
                  : null,
              ),
            ),
          )
        }

        function TabPanels() {
          const { tab } = useLab()
          const panels = [
            ['chat', ChatTab],
            ['overview', OverviewTab],
            ['connection', ConnectionTab],
            ['hardware', HardwareTab],
            ['toolchain', ToolchainTab],
            ['projects', ProjectsTab],
            ['review', ReviewTab],
            ['assistant', AssistantTab],
          ]
          return h(
            React.Fragment,
            null,
            ...panels.map(([id, Component]) =>
              h(
                'div',
                {
                  key: id,
                  className: `pl-tab pl-tab-${id}${id === tab ? '' : ' is-hidden'}`,
                  'aria-hidden': id === tab ? undefined : 'true',
                },
                h(Component),
              ),
            ),
          )
        }

        const ComposerButton = (props) => {
          const { open } = useLabOpen()
          if (props && props.sessionId) labSessionId = String(props.sessionId)
          return h(
            'button',
            {
              type: 'button',
              className: `pl-chip-btn${open ? ' is-active' : ''}`,
              title: tr('dock.hint'),
              'aria-label': tr('dock.open'),
              onClick: () => setLabOpen(true, 'chat'),
            },
            h(Icon, { name: 'chip', size: 14 }),
            h('span', null, tr('app.launcher')),
          )
        }

        ctx.slots.inject('sidebar.footer.action', () =>
          ctx.slots.register({ name: 'sidebar.footer.action', id: LAUNCHER_ID, order: 5, label: () => tr('app.launcher') }, Launcher),
        )
        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register({ name: 'conversation.composer.dock', id: DOCK_ID, order: 4 }, ComposerButton),
        )
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register({ name: 'shell.overlay', id: OVERLAY_ID, order: -100 }, Overlay),
        )
      },
    }
  },
})
