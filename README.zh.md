# Pi Lab · 树莓派 5 AI 实验平台

[English](README.md) | **简体中文**

[![CI](https://github.com/zjh1987/dsh-pi-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/zjh1987/dsh-pi-lab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![Pi Lab 功能示意](docs/preview.svg)

一个 [DeepSeek Harness](https://github.com/deepseek-ai) 插件：从侧边栏底部打开全屏实验平台，**在平台里直接对话**（同一个会话、同一套模型），通过本机 SSH 连接树莓派 5，完成状态检测、依赖安装、引脚与总线操作、项目生成/部署/运行，以及电路接法的规则体检。随时点「返回对话」或按 `Esc` 回到原界面。

## 功能

- **平台内对话**：打开即是一个接在真实 Harness 会话上的对话框。输入目标，Agent 直接调用 `pi_lab` 检查开发板、写代码、部署并运行；历史、工具与模型和主界面完全一致。
- **模型选择**：输入框上方显示当前会话模型，点开可从已安装提供方的模型目录中切换，切换前会先校验。
- **连接**：一个 `用户名@IP` 输入框，先探测端口再真实登录，复用本机密钥、`ssh-agent` 与 `~/.ssh/config`；自动提示本机可达主机，测通即保存为当前连接。
- **状态检测**：型号、系统、内核、运行时长、负载、内存、磁盘、温度、欠压/降频标志、网络、I2C/SPI/UART、摄像头、运行服务、Python 包、venv、工具版本。逐项给出正常/警告/失败与修复建议。
- **硬件**：可点击的树莓派 5 40Pin 引脚图、GPIO 读/写/输入、I2C 扫描、外设识别，以及带危险命令二次确认的远程命令行。
- **环境**：11 个可安装的工具链包：基础、GPIO、I2C、SPI、串口、摄像头、视觉、Node.js、Docker、MQTT、Adafruit Blinka。
- **项目**：9 个可运行配方（LED 闪烁、按键、I2C 扫描、BME280、摄像头、Flask 面板、systemd 服务、上板自检、散热压测），支持文件编辑、逐文件部署、后台运行、实时日志与停止。
- **电路体检**：检查 5V 信号进 3.3V 引脚、3.3V/5V 供电预算、I2C 地址冲突、PWM 需求、电机负载、缺少 ADC、串口控制台冲突、HAT 保留引脚、散热与去耦，并给出替代器件建议。
- **AI 协作**：把目标、最近一次硬件状态和体检结论整理成任务书，复制到对话即可执行。

## 环境要求

- 支持插件的 DeepSeek Harness。已在 `0.2.2-rc.5` 上验证。
- 运行 DSH 的电脑上有 OpenSSH 客户端（Windows 10/11 默认自带）。
- 一台开启 SSH、与电脑同网络的树莓派 5。
- 推荐本机已配好免密登录：如果终端里 `ssh 用户名@IP` 已经不用输密码，插件会**直接复用**这把钥匙、`ssh-agent` 和 `~/.ssh/config`，插件里什么都不用再填。
- 安装依赖包需要树莓派的**免密 sudo**；否则平台会列出需要手动执行的命令。

## 安装

1. 把本仓库 clone 到一个固定目录。
2. 在 DSH 打开 **设置 → 插件 → 添加插件**，选择这个目录。
3. 如果 DSH 提示需要重启，重启后刷新页面。
4. 点击侧边栏底部的 **Pi Lab**（设置齿轮旁）。

没有构建步骤，不需要 `npm install`，也没有运行时依赖。

## 一个输入框完成连接

「连接」页只需要一个值：`用户名@IP`，例如 `pi@192.168.1.50`。也可以填 `~/.ssh/config` 里的别名，或写成 `IP:2222`、`用户名@IP -p 2222`。

1. 输入目标，点「测试并连接」。
2. 平台先探测 22 端口，再用本机 OpenSSH 真正登录一次——所以你已有的密钥、`ssh-agent`、`~/.ssh/config` 全部生效。
3. 成功就自动保存为当前连接；失败会明确告诉你是「网络阶段」还是「登录阶段」（本机还没配免密）。

`~/.ssh/config` 与 `known_hosts` 中端口可达的主机会作为候选一键测试，电脑上已经连过的主机通常点一下就通。端口、密钥、身份文件都放在 `~/.ssh/config` 里；插件里只有一个可选的「远程目录」高级设置。

如果还没有免密，先在终端 `ssh 用户名@IP` 一次（确认主机指纹并完成登录），或执行 `ssh-copy-id 用户名@IP`；插件不会通过弹窗收集密码。

## 快速开始

1. 点击侧边栏底部的 **Pi Lab**，或主输入框下方的 **Pi Lab** 小按钮；平台默认停在「对话」页。
2. 直接输入目标（例如「检查开发板状态，告诉我哪里需要注意」）回车，Agent 会在同一个会话里回答；点右上角「返回对话」或按 `Esc` 回到原界面。
3. **连接**：输入 `用户名@IP`，点「测试并连接」。
4. **概览**：检测一次状态，先把失败的项处理掉再接线。
5. **环境**：安装 `base` 和 `gpio`。
6. **项目**：用 `blink` 配方创建 `my-blink`，点「部署并运行」，看日志。
7. **电路体检**：选好模块与引脚，先体检再上电。

## 八个页面

| 页面 | 能做什么 |
| --- | --- |
| 对话 | 直接对 Agent 提要求、切换模型、点选推荐目标 |
| 概览 | 温度、内存、磁盘、负载、运行时长、欠压/降频，逐项 PASS/警告/失败 |
| 连接 | 多套配置、生成密钥、连接测试、排查说明 |
| 硬件 | 40Pin 引脚图、GPIO 控制、I2C 扫描、外设识别、远程命令行 |
| 环境 | 工具链包、版本、Python 库、venv、安装结果 |
| 项目 | 配方、编辑器、部署、运行、日志、停止、删除 |
| 电路体检 | 目标、模块、引脚、供电、发现、更优做法 |
| AI 协作 | 任务书、一句话提示、Agent 流程、实验记录 |

## 对话与模型

「对话」页不是另一个助手：它通过 Host 读写真实的 Harness 会话。

- `chat.state` 返回会话 id、工作区、模型、运行状态和最近消息；
- `chat.send` 用 `agent.followup()` 写入用户消息，因此在主界面也能看到这一轮；
- `chat.cancel` 取消当前轮次；
- `chat.model` 先用 `llm.resolveModelInfo()` 校验，再通过 `agent.model.select()` 记录选择。

模型菜单列出所有提供模型的提供方，并预选当前会话模型。主输入框下方的 **Pi Lab** 小按钮会直接打开这个页面。

## Agent 工具

插件注册 `pi_lab` 工具和一段系统提示约定，因此可以直接说「把 GPIO17 上的 LED 点亮并给我看日志」。动作：

`status`、`diagnose`、`exec`、`gpio`、`i2c`、`packs`、`install`、`profiles`、`projects`、`create`、`deploy`、`run`、`log`、`stop`、`recipe`、`review`、`knowledge`、`setup`。

Agent 被要求先调 `status`、写代码前先做 `review`，并且没有用户对**那条命令**的明确同意时不得带 `confirm: true`。

## 安全模型

- 插件**不在树莓派上开放任何端口**、不启动自己的监听；所有操作都经本机 `ssh` 进程。
- HTTP 路由 `/dsh-pi-lab/api` 要求插件请求头，并校验 Host、Origin、`Sec-Fetch-Site`，请求体上限 2MB。
- 已保存的密码不会返回浏览器，API 只暴露 `hasPassword`。
- 危险命令（递归删根、`mkfs`、写块设备、关机/重启、覆盖引导配置、`curl | sh`）返回 `CONFIRM_REQUIRED` 并说明原因；确认绑定到用户看过的那条命令原文。
- 删除项目会先停止开发板上的进程。

完整威胁模型见 [SECURITY.md](SECURITY.md)。Pi Lab 是开发工具，不是沙箱：一个连接配置实际上就是一个 shell 账号。

## 数据目录

```text
~/.dsh/pi-lab/
  profiles.json      连接配置（POSIX 权限 0600）
  experiments.json   最近的变更记录
  projects/<name>/   本地项目文件与 meta.json
  keys/id_ed25519    生成的密钥对
```

远程文件默认在 `~/pilab`，可按配置修改。仓库本身不写入任何运行数据。

## 状态与限制

- 已在 DSH `0.2.2-rc.5` 上验证：工具注册、两个 Client slot、HTTP API、项目创建/读取/保存/删除、危险命令门、SSH 失败路径。
- **真机验证需要手动完成**。CI 里没有树莓派；如果你的板子表现不同，欢迎开 issue 附上型号与系统版本。
- 面向树莓派 5 的引脚与接口，其它型号需要自行核对。
- 没有烧录流程：树莓派 5 运行 Linux，平台做的是部署与运行；Pico/ESP32 的烧录应作为独立 pack。
- 面包板照片与原理图由对话里的多模态模型识别，插件提供引脚、模块与规则数据做交叉校验。
- Host 侧错误信息目前是中文，界面是双语的；错误信息英文化是一个很好的首个贡献。

## 开发

```bash
npm test
node --check index.js && node --check knowledge.js && node --check client.js
```

测试覆盖 Host 注册、Client bundle 加载、slot 注册、双语字典完整性和清单/图标/详情元数据。CI 中没有 DOM 渲染和硬件。

见 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

## 变更记录

见 [CHANGELOG.md](CHANGELOG.md)。

## 许可证

[MIT](LICENSE) © 2026 zjh1987
