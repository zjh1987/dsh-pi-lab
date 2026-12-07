/**
 * Pi Lab knowledge base: the 40-pin header, toolchain packs, wiring guides,
 * circuit-review rules, and runnable project recipes.
 *
 * Everything here is plain data plus pure functions so the Host half can serve
 * it to both the agent tool and the Web UI without touching a Pi.
 */

/** Bilingual string. */
const t = (zh, en) => ({ zh, en })

// ── 40-pin header (Raspberry Pi 5, RP1) ──────────────────────────────────────

export const PINOUT = [
  { physical: 1, bcm: null, name: '3V3', type: 'power', alt: ['3V3'], note: t('3.3V 供电，外部负载建议不超过 500mA', '3.3V rail; keep external load under about 500mA') },
  { physical: 2, bcm: null, name: '5V', type: 'power', alt: ['5V'], note: t('5V 供电，与 USB 输入同源', '5V rail, same source as the USB-C input') },
  { physical: 3, bcm: 2, name: 'GPIO2', type: 'i2c', alt: ['SDA1', 'I2C1'], note: t('I2C1 SDA，板载 1.8kΩ 上拉', 'I2C1 SDA, onboard 1.8k pull-up') },
  { physical: 4, bcm: null, name: '5V', type: 'power', alt: ['5V'], note: t('5V 供电', '5V rail') },
  { physical: 5, bcm: 3, name: 'GPIO3', type: 'i2c', alt: ['SCL1', 'I2C1'], note: t('I2C1 SCL，板载 1.8kΩ 上拉', 'I2C1 SCL, onboard 1.8k pull-up') },
  { physical: 6, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 7, bcm: 4, name: 'GPIO4', type: 'gpio', alt: ['GPCLK0', '1-Wire'], note: t('1-Wire 默认引脚', 'Default 1-Wire pin') },
  { physical: 8, bcm: 14, name: 'GPIO14', type: 'uart', alt: ['TXD0', 'UART0'], note: t('默认被串口控制台占用，需关闭后才能当普通串口', 'Serial console uses this by default; disable it first') },
  { physical: 9, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 10, bcm: 15, name: 'GPIO15', type: 'uart', alt: ['RXD0', 'UART0'], note: t('默认被串口控制台占用', 'Serial console uses this by default') },
  { physical: 11, bcm: 17, name: 'GPIO17', type: 'gpio', alt: ['GPIO'] },
  { physical: 12, bcm: 18, name: 'GPIO18', type: 'pwm', alt: ['PWM0', 'PCM_CLK'], note: t('Pi 5 可用硬件 PWM0', 'Pi 5 hardware PWM0') },
  { physical: 13, bcm: 27, name: 'GPIO27', type: 'gpio', alt: ['GPIO'] },
  { physical: 14, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 15, bcm: 22, name: 'GPIO22', type: 'gpio', alt: ['GPIO'] },
  { physical: 16, bcm: 23, name: 'GPIO23', type: 'gpio', alt: ['GPIO'] },
  { physical: 17, bcm: null, name: '3V3', type: 'power', alt: ['3V3'] },
  { physical: 18, bcm: 24, name: 'GPIO24', type: 'gpio', alt: ['GPIO'] },
  { physical: 19, bcm: 10, name: 'GPIO10', type: 'spi', alt: ['MOSI0', 'SPI0'], note: t('SPI0 MOSI', 'SPI0 MOSI') },
  { physical: 20, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 21, bcm: 9, name: 'GPIO9', type: 'spi', alt: ['MISO0', 'SPI0'], note: t('SPI0 MISO', 'SPI0 MISO') },
  { physical: 22, bcm: 25, name: 'GPIO25', type: 'gpio', alt: ['GPIO'] },
  { physical: 23, bcm: 11, name: 'GPIO11', type: 'spi', alt: ['SCLK0', 'SPI0'], note: t('SPI0 SCLK', 'SPI0 SCLK') },
  { physical: 24, bcm: 8, name: 'GPIO8', type: 'spi', alt: ['CE0', 'SPI0'], note: t('SPI0 片选 0', 'SPI0 chip select 0') },
  { physical: 25, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 26, bcm: 7, name: 'GPIO7', type: 'spi', alt: ['CE1', 'SPI0'], note: t('SPI0 片选 1', 'SPI0 chip select 1') },
  { physical: 27, bcm: 0, name: 'GPIO0', type: 'id', alt: ['ID_SD'], note: t('HAT EEPROM 保留引脚，不要占用', 'Reserved for HAT EEPROM; do not use') },
  { physical: 28, bcm: 1, name: 'GPIO1', type: 'id', alt: ['ID_SC'], note: t('HAT EEPROM 保留引脚，不要占用', 'Reserved for HAT EEPROM; do not use') },
  { physical: 29, bcm: 5, name: 'GPIO5', type: 'gpio', alt: ['GPIO'] },
  { physical: 30, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 31, bcm: 6, name: 'GPIO6', type: 'gpio', alt: ['GPIO'] },
  { physical: 32, bcm: 12, name: 'GPIO12', type: 'pwm', alt: ['PWM0'], note: t('硬件 PWM0', 'Hardware PWM0') },
  { physical: 33, bcm: 13, name: 'GPIO13', type: 'pwm', alt: ['PWM1'], note: t('硬件 PWM1', 'Hardware PWM1') },
  { physical: 34, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 35, bcm: 19, name: 'GPIO19', type: 'pwm', alt: ['PWM1', 'PCM_FS'], note: t('Pi 5 可用硬件 PWM1', 'Pi 5 hardware PWM1') },
  { physical: 36, bcm: 16, name: 'GPIO16', type: 'gpio', alt: ['GPIO'] },
  { physical: 37, bcm: 26, name: 'GPIO26', type: 'gpio', alt: ['GPIO'] },
  { physical: 38, bcm: 20, name: 'GPIO20', type: 'gpio', alt: ['PCM_DIN'] },
  { physical: 39, bcm: null, name: 'GND', type: 'gnd', alt: ['GND'] },
  { physical: 40, bcm: 21, name: 'GPIO21', type: 'gpio', alt: ['PCM_DOUT'] },
]

export const PWM_PINS = [12, 13, 18, 19]
export const I2C_PINS = [2, 3]
export const SPI_PINS = [7, 8, 9, 10, 11]
export const UART_PINS = [14, 15]
export const RESERVED_PINS = [0, 1]

// ── toolchain packs ─────────────────────────────────────────────────────────

export const PACKS = [
  {
    id: 'base',
    tier: 0,
    title: t('基础环境', 'Base environment'),
    summary: t('apt 索引、编译工具、git/curl、Python venv 与 pip', 'apt index, build tools, git/curl, Python venv and pip'),
    steps: [
      { label: t('更新 apt 索引', 'Update apt index'), cmd: 'apt-get update', sudo: true },
      { label: t('安装基础工具', 'Install base tools'), cmd: 'apt-get install -y --no-install-recommends git curl ca-certificates build-essential python3-dev python3-pip python3-venv', sudo: true },
      { label: t('创建实验用 venv', 'Create the lab venv'), cmd: '[ -d "$HOME/pilab/venv" ] || python3 -m venv "$HOME/pilab/venv"' },
      { label: t('升级 pip/setuptools', 'Upgrade pip/setuptools'), cmd: '"$HOME/pilab/venv/bin/pip" install --upgrade pip setuptools wheel' },
    ],
    verify: t('python3 --version && git --version', 'python3 --version && git --version'),
  },
  {
    id: 'gpio',
    tier: 1,
    title: t('GPIO 与数字 IO', 'GPIO and digital IO'),
    summary: t('gpiozero、lgpio、libgpiod，Pi 5 用 pinctrl 操作引脚', 'gpiozero, lgpio, libgpiod; pinctrl drives pins on Pi 5'),
    steps: [
      { label: t('安装 GPIO 库', 'Install GPIO libraries'), cmd: 'apt-get install -y --no-install-recommends python3-gpiozero python3-lgpio gpiod libgpiod-dev', sudo: true },
      { label: t('安装控制台工具', 'Install console tooling'), cmd: 'apt-get install -y --no-install-recommends raspi-utils || true', sudo: true },
      { label: t('venv 安装 gpiozero', 'Install gpiozero in the venv'), cmd: '"$HOME/pilab/venv/bin/pip" install gpiozero lgpio' },
    ],
    verify: 'pinctrl --version 2>/dev/null || gpioinfo --version 2>/dev/null || true',
  },
  {
    id: 'i2c',
    tier: 1,
    title: t('I2C 总线', 'I2C bus'),
    summary: t('i2c-tools、smbus2，并启用 I2C 接口', 'i2c-tools, smbus2, and enables the I2C interface'),
    steps: [
      { label: t('安装 I2C 工具', 'Install I2C tooling'), cmd: 'apt-get install -y --no-install-recommends i2c-tools python3-smbus', sudo: true },
      { label: t('启用 I2C', 'Enable I2C'), cmd: 'raspi-config nonint do_i2c 0 || true', sudo: true },
      { label: t('venv 安装 smbus2', 'Install smbus2 in the venv'), cmd: '"$HOME/pilab/venv/bin/pip" install smbus2' },
    ],
    verify: 'i2cdetect -y 1',
  },
  {
    id: 'spi',
    tier: 1,
    title: t('SPI 总线', 'SPI bus'),
    summary: t('spidev 与 SPI 接口启用', 'spidev and enables the SPI interface'),
    steps: [
      { label: t('安装 spidev', 'Install spidev'), cmd: 'apt-get install -y --no-install-recommends python3-spidev', sudo: true },
      { label: t('启用 SPI', 'Enable SPI'), cmd: 'raspi-config nonint do_spi 0 || true', sudo: true },
      { label: t('venv 安装 spidev', 'Install spidev in the venv'), cmd: '"$HOME/pilab/venv/bin/pip" install spidev' },
    ],
    verify: 'ls -l /dev/spidev* 2>/dev/null || true',
  },
  {
    id: 'serial',
    tier: 1,
    title: t('串口 UART', 'UART serial'),
    summary: t('pyserial 与硬件串口，关闭串口控制台', 'pyserial and the hardware UART, with the serial console disabled'),
    steps: [
      { label: t('安装串口工具', 'Install serial tooling'), cmd: 'apt-get install -y --no-install-recommends python3-serial minicom', sudo: true },
      { label: t('启用硬件串口', 'Enable the hardware UART'), cmd: 'raspi-config nonint do_serial_hw 0 || true', sudo: true },
      { label: t('关闭串口控制台', 'Disable the serial console'), cmd: 'raspi-config nonint do_serial_cons 1 || true', sudo: true },
      { label: t('venv 安装 pyserial', 'Install pyserial in the venv'), cmd: '"$HOME/pilab/venv/bin/pip" install pyserial' },
    ],
    verify: 'ls -l /dev/serial0 2>/dev/null || true',
  },
  {
    id: 'camera',
    tier: 1,
    title: t('摄像头', 'Camera'),
    summary: t('rpicam-apps 与 picamera2，CSI 摄像头采集', 'rpicam-apps and picamera2 for CSI capture'),
    steps: [
      { label: t('安装相机应用', 'Install camera apps'), cmd: 'apt-get install -y --no-install-recommends rpicam-apps || apt-get install -y --no-install-recommends libcamera-apps || true', sudo: true },
      { label: t('安装 picamera2', 'Install picamera2'), cmd: 'apt-get install -y --no-install-recommends python3-picamera2', sudo: true },
    ],
    verify: 'rpicam-hello --list-cameras 2>/dev/null | head -n 20 || libcamera-hello --list-cameras 2>/dev/null | head -n 20 || true',
  },
  {
    id: 'vision',
    tier: 2,
    title: t('视觉与数据处理', 'Vision and data'),
    summary: t('numpy、OpenCV、Pillow、matplotlib', 'numpy, OpenCV, Pillow, matplotlib'),
    steps: [
      { label: t('安装系统包', 'Install system packages'), cmd: 'apt-get install -y --no-install-recommends python3-numpy python3-opencv python3-pil python3-matplotlib', sudo: true },
      { label: t('venv 安装核心库', 'Install core libraries in the venv'), cmd: '"$HOME/pilab/venv/bin/pip" install numpy pillow matplotlib' },
    ],
    verify: '"$HOME/pilab/venv/bin/python" -c "import numpy; print(numpy.__version__)" 2>/dev/null || true',
  },
  {
    id: 'node',
    tier: 1,
    title: t('Node.js', 'Node.js'),
    summary: t('Node.js 与 npm，用于 Web 与 MQTT 实验', 'Node.js and npm for web and MQTT experiments'),
    steps: [
      { label: t('安装 Node.js', 'Install Node.js'), cmd: 'apt-get install -y --no-install-recommends nodejs npm', sudo: true },
    ],
    verify: 'node --version && npm --version',
  },
  {
    id: 'docker',
    tier: 2,
    title: t('容器', 'Containers'),
    summary: t('Docker，用于隔离实验环境（需重新登录生效）', 'Docker for isolated experiments (re-login to apply the group)'),
    steps: [
      { label: t('安装 Docker', 'Install Docker'), cmd: 'apt-get install -y --no-install-recommends docker.io', sudo: true },
      { label: t('加入 docker 组', 'Add the user to the docker group'), cmd: 'usermod -aG docker "$USER"', sudo: true },
    ],
    verify: 'docker --version 2>/dev/null || true',
  },
  {
    id: 'mqtt',
    tier: 2,
    title: t('MQTT 与物联网', 'MQTT and IoT'),
    summary: t('mosquitto 客户端与 paho-mqtt，接入 Home Assistant 等', 'mosquitto clients and paho-mqtt for Home Assistant and friends'),
    steps: [
      { label: t('安装 MQTT 客户端', 'Install MQTT clients'), cmd: 'apt-get install -y --no-install-recommends mosquitto-clients', sudo: true },
      { label: t('venv 安装 paho-mqtt', 'Install paho-mqtt in the venv'), cmd: '"$HOME/pilab/venv/bin/pip" install paho-mqtt' },
    ],
    verify: 'mosquitto_pub --help >/dev/null 2>&1 && echo ok || true',
  },
  {
    id: 'blinka',
    tier: 2,
    title: t('Adafruit Blinka', 'Adafruit Blinka'),
    summary: t('CircuitPython 兼容层，用于 Adafruit 传感器库（Pi 5 需较新版本）', 'CircuitPython compatibility layer for Adafruit sensor libraries (needs a recent release on Pi 5)'),
    steps: [
      { label: t('venv 安装 Blinka', 'Install Blinka in the venv'), cmd: '"$HOME/pilab/venv/bin/pip" install --upgrade adafruit-blinka adafruit-platformdetect' },
    ],
    verify: '"$HOME/pilab/venv/bin/python" -c "import board; print(board.board_id)" 2>/dev/null || true',
  },
]

// ── wiring guides ───────────────────────────────────────────────────────────

export const MODULES = [
  {
    id: 'led',
    name: t('LED 指示灯', 'LED indicator'),
    category: 'basic',
    bus: 'gpio',
    level: 1,
    ma3v3: 8,
    logic: '3.3v',
    summary: t('最基础的输出验证：GPIO → 限流电阻 → LED → GND。', 'The first output test: GPIO, a series resistor, the LED, then GND.'),
    wiring: [
      { pi: 'GPIO17', target: t('LED 阳极（长脚）经 330Ω 电阻', 'LED anode (long leg) through a 330Ω resistor') },
      { pi: 'GND', target: t('LED 阴极（短脚）', 'LED cathode (short leg)') },
    ],
    safety: t('LED 必须串联电阻；红/黄约 330Ω，蓝/白约 150–220Ω。直接接 3.3V 会烧毁。', 'Always use a series resistor: about 330Ω for red/yellow, 150–220Ω for blue/white.'),
    alt: t('多颗 LED 用 74HC595 或 WS2812 扩展；只做状态提示可先用板载 ACT LED。', 'For many LEDs use a 74HC595 or WS2812 strip; for a status light the onboard ACT LED is enough.'),
    code: 'from gpiozero import LED\nled = LED(17)\nled.on()\nled.off()\nled.blink(0.5, 0.5)',
  },
  {
    id: 'button',
    name: t('按键 / 轻触开关', 'Push button'),
    category: 'basic',
    bus: 'gpio',
    level: 1,
    ma3v3: 2,
    logic: '3.3v',
    summary: t('使用内部上拉，按键另一端接 GND，按下读到低电平。', 'Use the internal pull-up and wire the other side to GND; pressed reads low.'),
    wiring: [
      { pi: 'GPIO17', target: t('按键一端', 'One side of the switch') },
      { pi: 'GND', target: t('按键另一端', 'The other side') },
    ],
    safety: t('不要用外部 5V 上拉，Pi 的 GPIO 不耐 5V。', 'Do not pull up to 5V: Pi GPIO is not 5V tolerant.'),
    alt: t('机械抖动大时加 100nF 到地或提高 bounce_time；多按键用矩阵扫描省引脚。', 'Add 100nF to ground or raise bounce_time for noisy switches; a matrix saves pins for many keys.'),
    code: 'from gpiozero import Button\nfrom signal import pause\nb = Button(17, pull_up=True, bounce_time=0.05)\nb.when_pressed = lambda: print("pressed")\npause()',
  },
  {
    id: 'buzzer',
    name: t('蜂鸣器', 'Buzzer'),
    category: 'actuator',
    bus: 'pwm',
    level: 1,
    ma3v3: 30,
    logic: '3.3v',
    needsPwm: true,
    summary: t('有源蜂鸣器给高电平即可响；无源蜂鸣器需要 PWM 方波。', 'An active buzzer sounds on a high level; a passive one needs a PWM square wave.'),
    wiring: [
      { pi: 'GPIO18', target: t('蜂鸣器正极', 'Buzzer positive') },
      { pi: 'GND', target: t('蜂鸣器负极', 'Buzzer negative') },
    ],
    safety: t('无源蜂鸣器不要用 gpiozero 的 PWM 与音频输出抢资源；优先用 GPIO12/13/18/19 的硬件 PWM。', 'Do not fight the audio output for software PWM; prefer hardware PWM on GPIO12/13/18/19.'),
    alt: t('响度不够时用 NPN 三极管或 MOSFET 驱动，不要直接从 GPIO 取大电流。', 'For louder output drive it through an NPN or MOSFET, never straight from the pin.'),
    code: 'from gpiozero import PWMOutputDevice\nb = PWMOutputDevice(18, frequency=2700)\nb.value = 0.5',
  },
  {
    id: 'dht22',
    name: t('DHT22 / AM2302 温湿度', 'DHT22 / AM2302 sensor'),
    category: 'sensor',
    bus: 'gpio',
    level: 2,
    ma3v3: 3,
    logic: '3.3v',
    summary: t('单总线温湿度模块，读数偶尔失败，需要重试。', 'Single-wire temperature/humidity; reads fail occasionally, so retry.'),
    wiring: [
      { pi: '3V3', target: t('VCC', 'VCC') },
      { pi: 'GPIO4', target: t('DATA，并接 4.7k–10kΩ 上拉到 3V3', 'DATA, with a 4.7k–10k pull-up to 3V3') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    safety: t('数据线必须上拉；供电 3.3V，不要接 5V。', 'DATA needs a pull-up; power it from 3.3V, not 5V.'),
    alt: t('追求稳定直接换 I2C 的 SHT31 或 BME280：免时序抖动、可多设备并联。', 'For reliability switch to an I2C SHT31 or BME280: no timing jitter and easy to share the bus.'),
    code: '# pip install adafruit-circuitpython-dht\nimport adafruit_dht, board\nd = adafruit_dht.DHT22(board.D4)\nprint(d.temperature, d.humidity)',
  },
  {
    id: 'bme280',
    name: t('BME280 温湿压（I2C）', 'BME280 temperature/humidity/pressure (I2C)'),
    category: 'sensor',
    bus: 'i2c',
    level: 2,
    ma3v3: 1,
    logic: '3.3v',
    address: 0x76,
    summary: t('推荐的入门环境传感器：I2C 两线，地址 0x76/0x77。', 'The recommended starter environment sensor: two I2C wires, address 0x76/0x77.'),
    wiring: [
      { pi: '3V3', target: t('VIN', 'VIN') },
      { pi: 'GPIO2', target: t('SDA', 'SDA') },
      { pi: 'GPIO3', target: t('SCL', 'SCL') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    safety: t('大多数模块自带电平转换与上拉，可直连 3.3V；裸芯片必须 3.3V 供电。', 'Most breakout boards include level shifting and pull-ups; a bare chip must run at 3.3V.'),
    alt: t('需要更高精度或防水时选 SHT45 / DS18B20；长线改 100kHz 并加屏蔽。', 'For higher accuracy or waterproofing choose SHT45 / DS18B20; on long cables drop to 100kHz.'),
    code: '# pip install adafruit-blinka adafruit-circuitpython-bme280\nimport board, busio, adafruit_bme280.basic as bme\ni2c = busio.I2C(board.SCL, board.SDA)\ns = bme.AdafruitBME280_I2C(i2c, address=0x76)\nprint(s.temperature, s.humidity, s.pressure)',
  },
  {
    id: 'mcp3008',
    name: t('MCP3008 8 通道 ADC（SPI）', 'MCP3008 8-channel ADC (SPI)'),
    category: 'interface',
    bus: 'spi',
    level: 2,
    ma3v3: 1,
    logic: '3.3v',
    summary: t('树莓派没有模拟输入，读取电位器、土壤湿度等模拟量必须加 ADC。', 'A Pi has no analog input; reading pots or soil moisture needs an ADC.'),
    wiring: [
      { pi: '3V3', target: t('VDD、VREF', 'VDD and VREF') },
      { pi: 'GND', target: t('AGND、DGND', 'AGND and DGND') },
      { pi: 'GPIO11', target: t('CLK', 'CLK') },
      { pi: 'GPIO10', target: t('DIN', 'DIN') },
      { pi: 'GPIO9', target: t('DOUT', 'DOUT') },
      { pi: 'GPIO8', target: t('CS/SHDN', 'CS/SHDN') },
    ],
    safety: t('模拟输入电压不得超过 VREF（3.3V）。', 'Analog input must never exceed VREF (3.3V).'),
    alt: t('通道少时 ADS1115（I2C、16 位、自带 PGA）更省引脚、精度更高。', 'For a few channels ADS1115 (I2C, 16-bit, PGA) saves pins and is more accurate.'),
    code: 'import spidev\nspi = spidev.SpiDev(); spi.open(0, 0); spi.max_speed_hz = 1_000_000\nr = spi.xfer2([1, (8 + 0) << 4, 0])\nprint(((r[1] & 3) << 8) | r[2])',
  },
  {
    id: 'ads1115',
    name: t('ADS1115 16 位 ADC（I2C）', 'ADS1115 16-bit ADC (I2C)'),
    category: 'interface',
    bus: 'i2c',
    level: 2,
    ma3v3: 1,
    logic: '3.3v',
    address: 0x48,
    summary: t('比 MCP3008 更准、更省引脚，适合小信号与多路模拟量。', 'More accurate and pin-friendly than MCP3008 for small signals.'),
    wiring: [
      { pi: '3V3', target: t('VDD', 'VDD') },
      { pi: 'GPIO2', target: t('SDA', 'SDA') },
      { pi: 'GPIO3', target: t('SCL', 'SCL') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    safety: t('输入共模范围受供电限制，测 5V 信号前先分压。', 'Input range is bounded by the supply; divide down 5V signals first.'),
    alt: t('需要隔离时选 ADS1115 模块的差分输入，或加 ISO1540 隔离 I2C。', 'Use the differential inputs, or isolate the bus with an ISO1540 for noisy plants.'),
    code: '# pip install adafruit-circuitpython-ads1x15\nimport board, busio, adafruit_ads1x15.ads1115 as ADS\nads = ADS.ADS1115(busio.I2C(board.SCL, board.SDA))\nprint(ads.read(0))',
  },
  {
    id: 'ultrasonic',
    name: t('HC-SR04 超声波测距', 'HC-SR04 ultrasonic rangefinder'),
    category: 'sensor',
    bus: 'gpio',
    level: 2,
    ma5v: 15,
    logic: '5v',
    summary: t('5V 模块：Trig 可直接用 3.3V 触发，Echo 输出 5V 必须分压。', 'A 5V module: Trig accepts 3.3V, but the 5V Echo must be divided down.'),
    wiring: [
      { pi: '5V', target: t('VCC', 'VCC') },
      { pi: 'GPIO23', target: t('Trig', 'Trig') },
      { pi: 'GPIO24', target: t('Echo 经 1kΩ/2kΩ 分压到约 3.3V', 'Echo through a 1k/2k divider to about 3.3V') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    safety: t('Echo 直连 GPIO 会长期过压并损坏芯片，必须分压或用电平转换。', 'Wiring Echo straight to a pin over-volts it; always divide or level-shift.'),
    alt: t('需要稳定测距可用 VL53L1X（I2C 激光），不受温湿度与回波影响。', 'For stable ranging use a VL53L1X I2C laser sensor, immune to temperature and echo issues.'),
    code: 'import time\nfrom gpiozero import DistanceSensor\ns = DistanceSensor(echo=24, trigger=23, max_distance=4)\nwhile True:\n    print(round(s.distance * 100, 1), "cm"); time.sleep(0.5)',
  },
  {
    id: 'servo',
    name: t('舵机', 'Servo'),
    category: 'actuator',
    bus: 'pwm',
    level: 3,
    ma5v: 700,
    logic: '3.3v',
    needsPwm: true,
    summary: t('舵机堵转电流可达 0.7–1A，必须独立 5V 供电并与 Pi 共地。', 'A servo can draw 0.7–1A stalled: give it a separate 5V supply and a common ground.'),
    wiring: [
      { pi: 'GPIO18', target: t('信号线（橙/白）', 'Signal wire (orange/white)') },
      { pi: '5V（外部电源）', target: t('电源正极（红）', 'Supply positive (red)') },
      { pi: 'GND（共地）', target: t('地线（棕/黑）并且与 Pi GND 相连', 'Ground (brown/black), tied to Pi GND') },
    ],
    safety: t('不要用 Pi 的 5V 引脚带舵机；启动瞬间的电流跌落会让 Pi 重启或 undervoltage。', 'Never power a servo from the Pi 5V pin; inrush will brown out the board.'),
    alt: t('多路舵机用 PCA9685（I2C 16 路 PWM）最稳，还能独立供电。Pi 5 上软件 PWM 抖动明显。', 'Use a PCA9685 (16-channel I2C PWM) for multiple servos; software PWM jitters badly on Pi 5.'),
    code: 'from gpiozero import Servo\nfrom gpiozero.pins.lgpio import LGPIOFactory\nfrom gpiozero import Device\nDevice.pin_factory = LGPIOFactory()\ns = Servo(18, min_pulse_width=0.5/1000, max_pulse_width=2.5/1000)\ns.value = 0',
  },
  {
    id: 'relay',
    name: t('继电器模块', 'Relay module'),
    category: 'actuator',
    bus: 'gpio',
    level: 3,
    ma5v: 70,
    logic: '3.3v',
    motorLoad: true,
    summary: t('控制 220V 负载必须用带光耦的继电器模块，并保持强电间距。', 'Switching mains requires an opto-isolated relay module and real isolation distances.'),
    wiring: [
      { pi: 'GPIO17', target: t('IN（低电平触发模块注意逻辑反相）', 'IN (note some modules are active-low)') },
      { pi: '5V', target: t('VCC', 'VCC') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    safety: t('强电危险：断电接线、加保险丝、负载侧走线远离 Pi；不确定时用成品智能插座。', 'Mains is dangerous: wire unpowered, fuse it, keep mains away from the Pi; a certified smart plug is safer.'),
    alt: t('直流负载优先用 MOSFET 模块而不是继电器：无触点抖动、寿命长、无反向电动势。', 'For DC loads prefer a MOSFET module over a relay: no contact bounce, longer life, no back-EMF.'),
    code: 'from gpiozero import OutputDevice\nr = OutputDevice(17, active_high=False)\nr.on()',
  },
  {
    id: 'oled',
    name: t('SSD1306 OLED 显示屏', 'SSD1306 OLED display'),
    category: 'display',
    bus: 'i2c',
    level: 2,
    ma3v3: 20,
    logic: '3.3v',
    address: 0x3c,
    summary: t('128×64 I2C 屏，地址多为 0x3C，适合做状态面板。', 'A 128×64 I2C panel, usually 0x3C, good for a status display.'),
    wiring: [
      { pi: '3V3', target: t('VCC', 'VCC') },
      { pi: 'GPIO2', target: t('SDA', 'SDA') },
      { pi: 'GPIO3', target: t('SCL', 'SCL') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    safety: t('3.3V 供电，不要接 5V；与其它 I2C 设备共用总线时地址不能冲突。', 'Power at 3.3V; make sure the address does not collide with other devices.'),
    alt: t('要显示中文或图表，用 luma.oled 或直接做 Web 面板（Flask + 浏览器）。', 'For Chinese text or charts use luma.oled, or skip the panel and serve a small web dashboard.'),
    code: '# pip install luma.oled\nfrom luma.core.interface.serial import i2c\nfrom luma.oled.device import ssd1306\nserial = i2c(port=1, address=0x3C)\ndevice = ssd1306(serial)',
  },
  {
    id: 'ws2812',
    name: t('WS2812 / NeoPixel 灯带', 'WS2812 / NeoPixel strip'),
    category: 'actuator',
    bus: 'pwm',
    level: 3,
    ma5v: 60,
    logic: '3.3v',
    summary: t('5V 供电、单线数据；数据线 3.3V 电平可能不稳定，需要电平转换。', '5V supply and a single data wire; the 3.3V data level is marginal, so level-shift it.'),
    wiring: [
      { pi: '5V（外部电源，按灯数留足电流）', target: t('VCC', 'VCC') },
      { pi: 'GND（共地）', target: t('GND', 'GND') },
      { pi: 'GPIO18', target: t('DIN，经 74AHCT125 电平转换', 'DIN through a 74AHCT125 level shifter') },
    ],
    safety: t('每颗灯全白约 60mA，30 颗满载接近 1.8A，必须独立供电并在首端并联 1000µF。', 'Each LED draws up to 60mA on white; 30 LEDs need about 1.8A, so use a separate supply plus 1000µF at the strip head.'),
    alt: t('长灯带用 SPI 驱动的 APA102 更稳，或把刷新逻辑放到独立 MCU（RP2040）上。', 'For long strips use SPI-driven APA102, or move refresh to a dedicated MCU (RP2040).'),
    code: '# pip install adafruit-circuitpython-neopixel-spi\nimport board, neopixel_spi\npixels = neopixel_spi.NeoPixel_SPI(board.SPI(), 8)\npixels.fill((255, 0, 0))',
  },
  {
    id: 'pir',
    name: t('HC-SR501 人体红外', 'HC-SR501 PIR motion'),
    category: 'sensor',
    bus: 'gpio',
    level: 1,
    ma5v: 1,
    logic: '3.3v',
    summary: t('5V 供电、3.3V 数字输出，可直接接 GPIO。', 'Runs on 5V and outputs a 3.3V digital signal, so it connects directly.'),
    wiring: [
      { pi: '5V', target: t('VCC', 'VCC') },
      { pi: 'GPIO17', target: t('OUT', 'OUT') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    safety: t('上电后需要约 30–60 秒稳定；输出脉宽和灵敏度用电位器调。', 'Allow 30–60s to settle after power-up; tune delay and sensitivity with the pots.'),
    alt: t('需要距离/存在检测用 LD2410 毫米波雷达（UART），可穿透亚克力且不受温度影响。', 'For presence sensing use an LD2410 mmWave radar over UART; it works through acrylic.'),
    code: 'from gpiozero import MotionSensor\np = MotionSensor(17)\np.when_motion = lambda: print("motion")\np.when_no_motion = lambda: print("clear")',
  },
  {
    id: 'soil',
    name: t('土壤湿度（模拟）', 'Soil moisture (analog)'),
    category: 'sensor',
    bus: 'adc',
    level: 2,
    ma3v3: 5,
    logic: '3.3v',
    needsAdc: true,
    summary: t('电阻式土壤探头输出模拟电压，Pi 必须经 ADC 才能读取。', 'A resistive soil probe outputs an analog voltage, so the Pi needs an ADC.'),
    wiring: [
      { pi: '3V3', target: t('VCC', 'VCC') },
      { pi: 'GND', target: t('GND', 'GND') },
      { pi: 'MCP3008 CH0', target: t('AO 接 ADC 输入', 'AO to the ADC input') },
    ],
    safety: t('普通电阻探头长期通电会电解腐蚀，建议只在测量时供电，或换电容式探头。', 'Resistive probes corrode when powered continuously; power them only while measuring, or use a capacitive probe.'),
    alt: t('电容式土壤探头 + ADS1115 更耐用；要自动化浇水用继电器/MOSFET 控制水泵并加独立电源。', 'A capacitive probe with ADS1115 lasts longer; for watering, switch the pump with a relay/MOSFET on its own supply.'),
    code: 'import spidev\nspi = spidev.SpiDev(); spi.open(0, 0)\nr = spi.xfer2([1, 8 << 4, 0])\nraw = ((r[1] & 3) << 8) | r[2]\nprint("raw", raw)',
  },
  {
    id: 'camera',
    name: t('CSI 摄像头', 'CSI camera'),
    category: 'sensor',
    bus: 'camera',
    level: 2,
    ma3v3: 200,
    logic: '3.3v',
    summary: t('Pi 5 有两个 CSI 接口，用 rpicam-apps / picamera2 采集。', 'The Pi 5 has two CSI ports; capture with rpicam-apps or picamera2.'),
    wiring: [
      { pi: 'CSI0 / CAM0', target: t('15 针 FPC 排线，金属触点朝向正确', '15-pin FPC; check the contact orientation') },
    ],
    safety: t('插拔排线必须断电；Pi 5 与 Zero 的排线针脚定义不同，不要混用。', 'Power off before inserting the FPC; Pi 5 and Zero cables are wired differently.'),
    alt: t('需要更高帧率或免驱兼容性用 USB 摄像头；AI 推理可用 Hailo AI HAT+（需厂商驱动栈）。', 'For higher frame rates or plug-and-play use a USB camera; for inference consider the Hailo AI HAT+ and its vendor stack.'),
    code: 'import subprocess\nsubprocess.run(["rpicam-still", "-n", "-t", "300", "-o", "shot.jpg"], check=False)',
  },
  {
    id: 'stepper',
    name: t('步进电机', 'Stepper motor'),
    category: 'actuator',
    bus: 'gpio',
    level: 3,
    ma5v: 1000,
    logic: '3.3v',
    motorLoad: true,
    summary: t('必须用 A4988/DRV8825 或 ULN2003 驱动板与独立电源，不能直连 GPIO。', 'A stepper needs an A4988/DRV8825 or ULN2003 driver and its own supply; never wire it to GPIO directly.'),
    wiring: [
      { pi: 'GPIO17/18/27/22', target: t('驱动板 STEP/DIR/EN', 'Driver STEP/DIR/EN') },
      { pi: '外部 12V/24V', target: t('驱动板 VMOT，并联 100µF 电解', 'Driver VMOT with a 100µF electrolytic') },
      { pi: 'GND（共地）', target: t('Pi GND 与驱动板 GND 相连', 'Tie driver GND to Pi GND') },
    ],
    safety: t('电机反电动势会击穿驱动与 Pi，务必共地并加去耦电容；通电时不要拔电机线。', 'Back-EMF kills drivers and Pis: share ground, add decoupling, never unplug the motor while powered.'),
    alt: t('需要静音与位置反馈用 TMC2209（UART 模式）；多轴用 RP2040 协处理器分担实时脉冲。', 'For quiet motion with feedback use TMC2209 in UART mode; offload real-time pulses to an RP2040 for multi-axis.'),
    code: 'from gpiozero import OutputDevice\nimport time\nstep = OutputDevice(17); direction = OutputDevice(18)\ndirection.value = 1\nfor _ in range(200):\n    step.on(); time.sleep(0.001); step.off(); time.sleep(0.001)',
  },
]

export const MODULE_MAP = new Map(MODULES.map((m) => [m.id, m]))

// ── runnable project recipes ────────────────────────────────────────────────

const PY = 'python3'

export const RECIPES = [
  {
    id: 'blink',
    title: t('LED 闪烁', 'Blink an LED'),
    summary: t('最小可跑工程：验证 SSH、部署、运行与 GPIO 输出整条链路。', 'The smallest end-to-end project: SSH, deploy, run, and GPIO output.'),
    packs: ['gpio'],
    wiring: [{ pi: 'GPIO{{PIN}}', target: t('330Ω 电阻 + LED 阳极；LED 阴极接 GND', '330Ω resistor + LED anode; cathode to GND') }],
    params: { PIN: '17', INTERVAL: '0.5' },
    files: {
      'main.py': `#!/usr/bin/env python3
"""Blink an LED. Wiring: GPIO{{PIN}} -> 330 ohm -> LED -> GND."""
import time
from gpiozero import LED

led = LED({{PIN}})
interval = float("{{INTERVAL}}")
print(f"blinking GPIO{{PIN}} every {interval}s (Ctrl+C to stop)")
try:
    while True:
        led.toggle()
        time.sleep(interval)
finally:
    led.close()
`,
    },
    run: `${PY} main.py`,
    expect: t('日志出现 blinking 且 LED 交替亮灭', 'The log prints "blinking" and the LED toggles'),
  },
  {
    id: 'button',
    title: t('按键事件', 'Button events'),
    summary: t('读取按键并打印按下/松开，验证输入与消抖。', 'Read a button and print press/release to verify input and debounce.'),
    packs: ['gpio'],
    wiring: [
      { pi: 'GPIO{{PIN}}', target: t('按键一端', 'One side of the switch') },
      { pi: 'GND', target: t('按键另一端', 'The other side') },
    ],
    params: { PIN: '17' },
    files: {
      'main.py': `#!/usr/bin/env python3
"""Button test: GPIO{{PIN}} to GND, internal pull-up."""
from gpiozero import Button
from signal import pause

button = Button({{PIN}}, pull_up=True, bounce_time=0.05)
button.when_pressed = lambda: print("pressed")
button.when_released = lambda: print("released")
print("waiting for GPIO{{PIN}} ...")
pause()
`,
    },
    run: `${PY} main.py`,
    expect: t('按下时打印 pressed，松开时打印 released', 'Prints pressed / released'),
  },
  {
    id: 'i2c-scan',
    title: t('I2C 总线扫描', 'I2C bus scan'),
    summary: t('扫描 /dev/i2c-1 上的地址，确认传感器接线是否正确。', 'Scan /dev/i2c-1 to confirm a sensor is wired correctly.'),
    packs: ['i2c'],
    wiring: [
      { pi: 'GPIO2 / GPIO3', target: t('SDA / SCL', 'SDA / SCL') },
      { pi: '3V3 + GND', target: t('传感器供电', 'Sensor power') },
    ],
    files: {
      'main.py': `#!/usr/bin/env python3
"""Scan I2C bus 1 and print every responding address."""
from smbus2 import SMBus

with SMBus(1) as bus:
    found = []
    for address in range(0x03, 0x78):
        try:
            bus.read_byte(address)
            found.append(address)
        except OSError:
            pass

print("found:", ", ".join(f"0x{a:02X}" for a in found) if found else "nothing")
for address in found:
    print(f"  0x{address:02X}")
`,
    },
    run: `${PY} main.py`,
    expect: t('打印 found: 0x76 之类的地址', 'Prints at least one address such as 0x76'),
  },
  {
    id: 'bme280',
    title: t('BME280 环境读数', 'BME280 environment readout'),
    summary: t('通过 Adafruit Blinka 读取温度、湿度和气压，每 2 秒打印一次。', 'Read temperature, humidity, and pressure through Adafruit Blinka every 2 seconds.'),
    packs: ['i2c', 'blinka'],
    wiring: [
      { pi: '3V3', target: t('VIN', 'VIN') },
      { pi: 'GPIO2', target: t('SDA', 'SDA') },
      { pi: 'GPIO3', target: t('SCL', 'SCL') },
      { pi: 'GND', target: t('GND', 'GND') },
    ],
    params: { ADDRESS: '0x76' },
    files: {
      'main.py': `#!/usr/bin/env python3
"""Read a BME280 over I2C. Requires adafruit-blinka and adafruit-circuitpython-bme280."""
import time
import board
import busio
import adafruit_bme280.basic as adafruit_bme280

i2c = busio.I2C(board.SCL, board.SDA)
sensor = adafruit_bme280.AdafruitBME280_I2C(i2c, address={{ADDRESS}})
print("BME280 ready (Ctrl+C to stop)")
while True:
    print(f"{sensor.temperature:6.2f} C  {sensor.humidity:6.2f} %  {sensor.pressure:8.2f} hPa")
    time.sleep(2)
`,
    },
    run: `${PY} main.py`,
    expect: t('每 2 秒输出一行温湿压数据', 'One temperature/humidity/pressure line every 2 seconds'),
  },
  {
    id: 'camera',
    title: t('摄像头定时抓拍', 'Timed camera capture'),
    summary: t('用 rpicam-still 每 3 秒抓一张图，保存到 ~/pilab/captures。', 'Capture a still every 3 seconds into ~/pilab/captures.'),
    packs: ['camera'],
    params: { INTERVAL: '3' },
    files: {
      'main.py': `#!/usr/bin/env python3
"""Capture a still every few seconds; falls back to libcamera-still."""
import os
import shutil
import subprocess
import time

tool = shutil.which("rpicam-still") or shutil.which("libcamera-still")
if tool is None:
    raise SystemExit("no rpicam-still/libcamera-still found; install the camera pack")

out = os.path.expanduser("~/pilab/captures")
os.makedirs(out, exist_ok=True)
interval = float("{{INTERVAL}}")
while True:
    name = os.path.join(out, time.strftime("shot-%Y%m%d-%H%M%S.jpg"))
    subprocess.run([tool, "-n", "-t", "300", "-o", name], check=False)
    print(name, flush=True)
    time.sleep(interval)
`,
    },
    run: `${PY} main.py`,
    expect: t('日志不断打印新图片路径，文件可在远程目录查看', 'New image paths keep appearing in the log'),
  },
  {
    id: 'web-dashboard',
    title: t('网页控制面板', 'Web control dashboard'),
    summary: t('Flask 提供开关灯页面，浏览器或 curl 都能控制 GPIO。', 'A Flask page that toggles a pin; browser or curl both work.'),
    packs: ['gpio'],
    wiring: [{ pi: 'GPIO{{PIN}}', target: t('330Ω + LED 到 GND', '330Ω + LED to GND') }],
    params: { PIN: '17', PORT: '8080' },
    files: {
      'main.py': `#!/usr/bin/env python3
"""Tiny web dashboard for one LED."""
from flask import Flask, jsonify, request
from gpiozero import LED

app = Flask(__name__)
led = LED({{PIN}})

PAGE = """<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">
<title>Pi Lab</title>
<style>body{font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0;background:#0f172a;color:#e2e8f0}
button{font-size:24px;padding:16px 32px;border-radius:12px;border:0;background:#22d3ee;color:#082f49;cursor:pointer}</style>
<button id=b>toggle</button><p id=s></p>
<script>
const b=document.getElementById('b'),s=document.getElementById('s');
b.onclick=async()=>{const r=await fetch('/api/toggle',{method:'POST'});const j=await r.json();s.textContent='LED '+(j.on?'ON':'OFF')}
</script>"""

@app.get("/")
def index():
    return PAGE

@app.post("/api/toggle")
def toggle():
    led.toggle()
    return jsonify(ok=True, on=bool(led.value))

if __name__ == "__main__":
    app.run(host="0.0.0.0", port={{PORT}})
`,
      'requirements.txt': 'flask\ngpiozero\n',
    },
    run: `"$HOME/pilab/venv/bin/pip" install -q flask && "$HOME/pilab/venv/bin/python" main.py`,
    expect: t('在浏览器打开 http://<树莓派IP>:8080 可切换 LED', 'Open http://<pi-ip>:8080 and toggle the LED'),
  },
  {
    id: 'systemd-service',
    title: t('开机自启服务', 'Boot-time service'),
    summary: t('把脚本装成 systemd 服务，重启后自动运行，用 journalctl 查日志。', 'Install a script as a systemd service that survives reboot, with journalctl logs.'),
    packs: ['base'],
    params: { NAME: 'pi-lab-app' },
    files: {
      'app.py': `#!/usr/bin/env python3
"""A long-running service skeleton: heartbeat plus one GPIO-ready hook."""
import time
import datetime
import os

LOG = os.path.expanduser("~/pilab/service.log")
print("service starting", flush=True)
while True:
    line = f"{datetime.datetime.now().isoformat(timespec='seconds')} heartbeat"
    print(line, flush=True)
    with open(LOG, "a", encoding="utf-8") as handle:
        handle.write(line + "\\n")
    time.sleep(10)
`,
      'pi-lab-app.service': `[Unit]
Description={{NAME}} (Pi Lab)
After=network-online.target

[Service]
Type=simple
User={{USER}}
WorkingDirectory={{REMOTE}}
ExecStart=/usr/bin/python3 {{REMOTE}}/app.py
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
`,
      'install.sh': `#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
sudo install -m 644 "$DIR/pi-lab-app.service" /etc/systemd/system/pi-lab-app.service
sudo systemctl daemon-reload
sudo systemctl enable --now pi-lab-app.service
sleep 1
systemctl --no-pager --lines=5 status pi-lab-app.service || true
`,
    },
    run: 'bash install.sh',
    expect: t('systemctl status 显示 active (running)，journalctl 能看到 heartbeat', 'systemctl shows active (running) and journalctl shows heartbeats'),
  },
  {
    id: 'hw-test',
    title: t('上板自检脚本', 'On-board self test'),
    summary: t('不依赖 pytest 的硬件自检：型号、温度、接口、I2C、降频标志逐项 PASS/FAIL。', 'A dependency-free hardware self test: model, thermal, interfaces, I2C, throttle flags.'),
    packs: ['gpio', 'i2c'],
    files: {
      'main.py': `#!/usr/bin/env python3
"""Hardware self test: prints PASS/FAIL lines and exits non-zero on failure."""
import json
import os
import subprocess
import sys

FAILED = []

def sh(cmd):
    return subprocess.run(cmd, shell=True, capture_output=True, text=True)

def check(name, fn):
    try:
        detail = fn() or ""
        print(f"PASS {name} {detail}")
    except Exception as error:
        FAILED.append(name)
        print(f"FAIL {name}: {error}")

def model():
    with open("/proc/device-tree/model", encoding="utf-8", errors="replace") as handle:
        return handle.read().replace("\\x00", "").strip()

def thermal():
    with open("/sys/class/thermal/thermal_zone0/temp", encoding="utf-8") as handle:
        return f"{int(handle.read().strip()) / 1000:.1f} C"

def i2c_bus():
    assert os.path.exists("/dev/i2c-1"), "/dev/i2c-1 missing (enable I2C)"
    return sh("i2cdetect -y 1 | tail -n +2 | head -n 1").stdout.strip()

def throttle():
    flags = 0
    path = "/sys/devices/platform/soc/soc:firmware/get_throttled"
    if os.path.exists(path):
        flags = int(open(path).read().strip(), 16)
    assert flags == 0, f"throttle flags 0x{flags:x} (0x50000/0x50005 = undervoltage)"
    return "0x0"

def main():
    check("model", model)
    check("thermal", thermal)
    check("i2c", i2c_bus)
    check("throttle", throttle)
    print(json.dumps({"failed": FAILED}))
    sys.exit(1 if FAILED else 0)

if __name__ == "__main__":
    main()
`,
    },
    run: `${PY} main.py`,
    expect: t('全部 PASS，退出码 0', 'All PASS and exit code 0'),
  },
  {
    id: 'thermal-bench',
    title: t('散热压测', 'Thermal stress test'),
    summary: t('多核满载 20 秒，记录最高温度与降频，判断是否需要散热器。', 'Load every core for 20 seconds and record peak temperature and throttling.'),
    packs: [],
    params: { SECONDS: '20' },
    files: {
      'main.py': `#!/usr/bin/env python3
"""Load all cores for a while and report thermal behaviour."""
import multiprocessing as mp
import time

SECONDS = float("{{SECONDS}}")
TEMP = "/sys/class/thermal/thermal_zone0/temp"

def burn(deadline):
    while time.time() < deadline:
        x = 0
        for i in range(200_000):
            x += i * i
        _ = x

def temp():
    with open(TEMP, encoding="utf-8") as handle:
        return int(handle.read().strip()) / 1000

def main():
    workers = mp.cpu_count()
    start = time.time()
    deadline = start + SECONDS
    pool = [mp.Process(target=burn, args=(deadline,)) for _ in range(workers)]
    for worker in pool:
        worker.start()
    peak = 0.0
    while time.time() < deadline:
        peak = max(peak, temp())
        time.sleep(0.5)
    for worker in pool:
        worker.join()
    print(f"cores={workers} idle={temp():.1f} C peak={peak:.1f} C")
    print("PASS" if peak < 80 else "WARN: peak >= 80 C, fit an active cooler")

if __name__ == "__main__":
    main()
`,
    },
    run: `${PY} main.py`,
    expect: t('输出 peak 温度；超过 80°C 会提示加装散热', 'Prints peak temperature; warns above 80 C'),
  },
]

export const RECIPE_MAP = new Map(RECIPES.map((r) => [r.id, r]))

/** Substitute `{{KEY}}` placeholders with validated parameters, leaving unknown keys intact. */
export function renderTemplate(content, params) {
  return String(content).replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
    if (!(key in (params || {}))) return match
    return String(params[key])
  })
}

/** Materialize a recipe with its default parameters, tolerating recipes without wiring. */
export function renderRecipe(recipe) {
  const params = recipe.params || {}
  const render = (value) => (typeof value === 'string' ? renderTemplate(value, params) : value)
  const wiring = Array.isArray(recipe.wiring) ? recipe.wiring : []
  const files = recipe.files && typeof recipe.files === 'object' ? recipe.files : {}
  return {
    wiring: wiring.map((item) => ({
      pi: render(item.pi),
      target: { zh: render(item.target.zh), en: render(item.target.en) },
    })),
    files: Object.fromEntries(Object.entries(files).map(([name, content]) => [name, render(content)])),
  }
}

// ── circuit review ──────────────────────────────────────────────────────────

const SEVERITY_SCORE = { error: 20, warn: 7, info: 1 }

function normalizePins(raw) {
  const list = Array.isArray(raw) ? raw : []
  const out = []
  for (const item of list) {
    const bcm = typeof item === 'number' ? item : Number(item && item.bcm)
    if (!Number.isInteger(bcm) || bcm < 0 || bcm > 27) continue
    out.push({ bcm, usage: String((item && item.usage) || 'gpio').trim() })
  }
  return out
}

export function reviewDesign(raw = {}) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const findings = []
  const seen = new Set()
  const add = (severity, code, title, detail, fix) => {
    if (seen.has(code)) return
    seen.add(code)
    findings.push({ code, severity, title, detail, fix })
  }

  const pins = normalizePins(input.pins)
  const moduleIds = Array.isArray(input.moduleIds)
    ? input.moduleIds.filter((id) => MODULE_MAP.has(id))
    : []
  const modules = moduleIds.map((id) => MODULE_MAP.get(id))
  const i2c = Array.isArray(input.i2c) ? input.i2c : []
  const goal = String(input.goal || '')
  const power = String(input.power || 'official5a')
  const logic = String(input.logic || '3.3')

  // Reserved pins.
  for (const pin of pins) {
    if (RESERVED_PINS.includes(pin.bcm)) {
      add('error', 'reserved-pin',
        t('占用了 HAT 保留引脚', 'Reserved HAT pins in use'),
        t(`GPIO${pin.bcm} 是 HAT EEPROM 的 ID_SD/ID_SC，外设占用会导致识别异常。`, `GPIO${pin.bcm} is the HAT EEPROM ID pin; using it breaks HAT detection.`),
        t('改用 GPIO5/6/16/17/22/23/24/25/26/27 等普通引脚。', 'Move to a plain pin such as GPIO5/6/16/17/22/23/24/25/26/27.'))
    }
  }

  // Duplicate pin assignments.
  const byPin = new Map()
  for (const pin of pins) {
    const list = byPin.get(pin.bcm) || []
    list.push(pin.usage)
    byPin.set(pin.bcm, list)
  }
  for (const [bcm, usages] of byPin) {
    if (usages.length > 1) {
      add('error', `pin-conflict-${bcm}`,
        t('同一引脚被重复分配', 'One pin assigned twice'),
        t(`GPIO${bcm} 同时用于：${usages.join('、')}。`, `GPIO${bcm} is used for: ${usages.join(', ')}.`),
        t('每个引脚只保留一个用途，或改用 I2C/SPI 扩展。', 'Keep one use per pin, or expand over I2C/SPI.'))
    }
  }

  // UART console.
  if (pins.some((pin) => UART_PINS.includes(pin.bcm)) || modules.some((m) => m.bus === 'uart')) {
    add('warn', 'uart-console',
      t('GPIO14/15 默认是串口控制台', 'GPIO14/15 is the serial console by default'),
      t('树莓派默认把 UART 控制台放在 GPIO14/15，直接用普通串口会与登录控制台冲突。', 'The default serial login console sits on GPIO14/15 and conflicts with normal UART use.'),
      t('用 raspi-config 关闭串口控制台并启用硬件串口，或在 /boot/firmware/cmdline.txt 去掉 console=serial0。', 'Disable the serial console in raspi-config, or drop console=serial0 from /boot/firmware/cmdline.txt.'))
  }

  // 5V logic into a 3.3V pin.
  const fiveVolt = modules.filter((m) => m.logic === '5v')
  for (const module of fiveVolt) {
    add('warn', `level-${module.id}`,
      t('5V 信号需要分压', '5V signals need a divider'),
      t(`${module.name.zh} 的输出是 5V 电平；如果没有分压或电平转换，直连 Pi 的 GPIO 会长期过压。`, `${module.name.en} drives 5V; without a divider or level shifter a Pi GPIO is over-volted.`),
      t('用 1kΩ/2kΩ 电阻分压，或 74LVC245、TXS0108E 之类的电平转换模块。', 'Use a 1k/2k divider or a level shifter such as 74LVC245 or TXS0108E.'))
  }
  if (logic === '5') {
    add('error', 'logic-5v',
      t('不要按 5V 逻辑设计', 'Do not design for 5V logic'),
      t('树莓派 GPIO 是 3.3V 逻辑，且不耐 5V。', 'Pi GPIO is 3.3V logic and is not 5V tolerant.'),
      t('所有输入输出按 3.3V 设计，5V 器件加电平转换。', 'Design everything for 3.3V and level-shift 5V parts.'))
  }

  // Analog inputs need an ADC.
  if (modules.some((m) => m.needsAdc) || pins.some((pin) => /analog|adc/i.test(pin.usage))) {
    if (!modules.some((m) => m.id === 'mcp3008' || m.id === 'ads1115')) {
      add('error', 'needs-adc',
        t('树莓派没有模拟输入', 'A Raspberry Pi has no analog input'),
        t('土壤湿度、电位器、光敏电阻等模拟量不能直接接 GPIO。', 'Analog sensors such as soil moisture, pots, or photoresistors cannot connect to a GPIO directly.'),
        t('加 MCP3008（SPI）或 ADS1115（I2C），并把模拟输入限制在 3.3V 以内。', 'Add an MCP3008 (SPI) or ADS1115 (I2C) and keep analog input below 3.3V.'))
    }
  }

  // PWM requirements.
  if (modules.some((m) => m.needsPwm)) {
    if (pwmPinCount(pins) === 0) {
      add('warn', 'needs-pwm',
        t('需要 PWM 但未分配可用引脚', 'PWM needed but no PWM-capable pin assigned'),
        t('Pi 5 的硬件 PWM 在 GPIO12/13/18/19；软件 PWM 抖动明显。', 'Pi 5 hardware PWM lives on GPIO12/13/18/19; software PWM jitters badly.'),
        t('把舵机/无源蜂鸣器移到这些引脚，或用 PCA9685 扩展多路 PWM。', 'Move servos or passive buzzers to those pins, or use a PCA9685 for many channels.'))
    }
  }

  // Power budget.
  const ma3v3 = modules.reduce((sum, m) => sum + (m.ma3v3 || 0), 0)
  const ma5v = modules.reduce((sum, m) => sum + (m.ma5v || 0), 0)
  if (ma3v3 > 500) {
    add(ma3v3 > 800 ? 'error' : 'warn', 'power-3v3',
      t('3.3V 供电可能不足', '3.3V rail may be overloaded'),
      t(`外设合计约 ${ma3v3}mA 取自 3.3V，而整条 3.3V 轨（含板载）预算通常在 600mA 量级。`, `Peripherals want about ${ma3v3}mA from the 3.3V rail, whose whole budget is around 600mA.`),
      t('高耗电外设改接独立 5V 电源并共地，或用 MOSFET/驱动板。', 'Power hungry parts from a separate 5V supply with a common ground, or through a driver.'))
  }
  if (ma5v > 1500 && power !== 'official5a' && power !== 'external') {
    add('warn', 'power-5v',
      t('5V 负载超过供电能力', '5V load exceeds the supply'),
      t(`外设 5V 合计约 ${ma5v}mA；非 5A 供电时 USB 与外设总电流会被限制。`, `Peripherals draw about ${ma5v}mA on 5V; a non-5A supply limits total USB current.`),
      t('用官方 27W（5V/5A）电源，或给大电流负载单独供电并共地。', 'Use the official 27W (5V/5A) PSU, or power big loads separately with a common ground.'))
  }
  if (power === 'gpio5v') {
    add('warn', 'power-backfeed',
      t('通过 5V 引脚反向供电', 'Back-feeding through the 5V pin'),
      t('经 GPIO 排针 5V 反送电会绕过输入保护，容易损坏板子。', 'Feeding 5V through the header bypasses input protection and can damage the board.'),
      t('改用 USB-C 正常供电；外部电源只给负载，且与 Pi 共地。', 'Power the Pi through USB-C and use external supplies only for loads.'))
  }
  if (power === 'usbc' && ma5v > 600) {
    add('warn', 'power-usbc',
      t('非 5A 电源会限制 USB 电流', 'A non-5A supply limits USB current'),
      t('Pi 5 在 3A 电源下会把 USB 总电流限制到约 600mA，摄像头/硬盘可能掉线。', 'On a 3A supply the Pi 5 limits total USB current to about 600mA, so cameras or drives may drop.'),
      t('换官方 5V/5A 电源，或给 USB 设备加有源 hub。', 'Switch to the official 5V/5A PSU or use a powered hub.'))
  }

  // Motor class loads.
  if (modules.some((m) => m.motorLoad)) {
    add('warn', 'motor-supply',
      t('电机类负载要独立供电', 'Motor loads need their own supply'),
      t('电机、继电器、灯带启动电流大，并会产生反向电动势。', 'Motors, relays, and LED strips have high inrush and generate back-EMF.'),
      t('独立电源 + 共地 + 续流二极管/去耦电容，信号侧用 MOSFET 或驱动板。', 'Separate supply, common ground, flyback diode or decoupling, and a MOSFET or driver on the signal side.'))
  }
  if (modules.filter((m) => m.id === 'servo').length > 1) {
    add('warn', 'servo-count',
      t('多路舵机不要直接从 Pi 取电', 'Do not power several servos from the Pi'),
      t('每个舵机堵转可达 1A，多个同时动作会拉垮 5V。', 'Each servo can draw 1A stalled; several moving together will collapse the 5V rail.'),
      t('用 PCA9685 + 独立 5V/3A 电源，信号共地即可。', 'Use a PCA9685 with a separate 5V/3A supply and a shared ground.'))
  }

  // I2C address conflicts and bus size.
  const addresses = new Map()
  for (const device of i2c) {
    const address = Number(device && device.address)
    if (!Number.isInteger(address)) continue
    const key = address & 0x7f
    const name = String((device && device.module) || 'device')
    addresses.set(key, [...(addresses.get(key) || []), name])
  }
  for (const module of modules) {
    if (module.bus !== 'i2c' || !module.address) continue
    const list = addresses.get(module.address) || []
    if (!list.includes(module.name.zh)) addresses.set(module.address, [...list, module.name.zh])
  }
  for (const [address, names] of addresses) {
    if (names.length > 1) {
      add('error', `i2c-conflict-${address}`,
        t('I2C 地址冲突', 'I2C address conflict'),
        t(`0x${address.toString(16).toUpperCase()} 被多个设备使用：${names.join('、')}。`, `0x${address.toString(16).toUpperCase()} is used by several devices: ${names.join(', ')}.`),
        t('改地址跳线，或换用地址可配置的模块，必要时加 TCA9548A 多路复用器。', 'Change an address jumper, pick a configurable module, or add a TCA9548A multiplexer.'))
    }
  }
  const i2cCount = Math.max(addresses.size, modules.filter((m) => m.bus === 'i2c').length)
  if (i2cCount >= 5) {
    add('warn', 'i2c-load',
      t('I2C 挂载设备偏多', 'Many devices on one I2C bus'),
      t(`${i2cCount} 个设备会增加总线电容，长线时容易通信失败。`, `${i2cCount} devices add bus capacitance and fail more often on long wires.`),
      t('降速到 100kHz、缩短走线、确认上拉在 1.8k–4.7k，或用 TCA9548A 分区。', 'Drop to 100kHz, shorten wires, keep pull-ups at 1.8k–4.7k, or split with a TCA9548A.'))
  }

  // I2C pins reused for GPIO.
  if (modules.some((m) => m.bus === 'i2c')) {
    const clash = pins.filter((pin) => I2C_PINS.includes(pin.bcm) && !/i2c|sda|scl/i.test(pin.usage))
    if (clash.length > 0) {
      add('warn', 'i2c-pin-clash',
        t('I2C 引脚被当作普通 IO', 'I2C pins used as plain IO'),
        t(`GPIO${clash.map((pin) => pin.bcm).join('/')} 已被 I2C 占用，同时当 GPIO 会互相干扰。`, `GPIO${clash.map((pin) => pin.bcm).join('/')} already carries I2C; using it as GPIO conflicts.`),
        t('I2C 设备保留 GPIO2/3，其他用途换引脚。', 'Keep GPIO2/3 for I2C and move other uses elsewhere.'))
    }
  }

  // Thermal guidance for heavy workloads.
  if (/(\bAI\b|模型|推理|视觉|摄像头|opencv|yolo|压力|压测|stress|benchmark|transcod)/i.test(goal)) {
    add('warn', 'thermal',
      t('重负载需要主动散热', 'Heavy workloads need active cooling'),
      t('Pi 5 在持续满载时很快到 80–85°C 并降频，跑模型或压测前先确认散热。', 'A Pi 5 reaches 80–85°C and throttles quickly under sustained load.'),
      t('加官方 Active Cooler 或等效风扇，并用本平台的「散热压测」验证峰值温度 < 80°C。', 'Fit the Active Cooler or equivalent and verify peak temperature under 80°C with the thermal test recipe.'))
  }

  // Camera note.
  if (modules.some((m) => m.bus === 'camera')) {
    add('info', 'camera-port',
      t('CSI 排线注意方向与断电插拔', 'Mind the CSI cable orientation and power state'),
      t('Pi 5 有 CAM0/CAM1 两个 15 针接口，排线触点方向装反会无法识别。', 'The Pi 5 has CAM0/CAM1 15-pin ports; a reversed cable will not be detected.'),
      t('断电插拔，用 rpicam-hello --list-cameras 确认识别后再写应用。', 'Insert unpowered and confirm detection with rpicam-hello --list-cameras first.'))
  }

  // Decoupling for multi-module builds.
  if (modules.length >= 2) {
    add('info', 'decoupling',
      t('多模块建议加去耦电容', 'Add decoupling for multi-module builds'),
      t('数字模块与电机共用电源时，电源纹波会导致随机重启或读数异常。', 'Shared supplies with motors cause ripple, random resets, and bad readings.'),
      t('每个模块电源脚旁加 0.1µF，电源入口加 100–470µF。', 'Add 0.1µF beside each module and 100–470µF at the supply entry.'))
  }

  if (modules.length === 0 && pins.length === 0) {
    add('info', 'no-input',
      t('补充模块与引脚可获得更准确的建议', 'Add modules and pins for more specific advice'),
      t('当前只跑了通用安全检查；选择你实际使用的模块和引脚后，还能检查电平匹配、供电预算和地址冲突。', 'Only the generic checks ran; selecting your modules and pins also checks levels, power budget, and address conflicts.'),
      t('在「电路体检」里勾选模块与引脚后重新检查。', 'Pick modules and pins in the review tab and run it again.'))
  }

  // Always present safety reminder.
  add('info', 'safety-baseline',
    t('上电前的固定检查', 'Baseline checks before power-up'),
    t('接线一律断电进行；上电前用万用表确认 5V/3.3V 与 GND 不短路，并确认所有模块共地。', 'Wire with the power off, check 5V/3.3V against GND for shorts, and confirm a common ground.'),
    t('先只接一个模块验证，再逐个增加；出现发热或重启立即断电。', 'Bring up one module first, then add more; cut power on heat or resets.'))

  const rank = { error: 0, warn: 1, info: 2 }
  findings.sort((a, b) => (rank[a.severity] ?? 3) - (rank[b.severity] ?? 3))

  const counts = { error: 0, warn: 0, info: 0 }
  for (const finding of findings) counts[finding.severity] += 1
  let score = 100
  for (const finding of findings) {
    if (finding.severity === 'info') continue
    score -= SEVERITY_SCORE[finding.severity] || 0
  }
  score = Math.max(0, Math.min(100, score))

  const optimizations = []
  const seenAlt = new Set()
  for (const module of modules) {
    if (!module.alt) continue
    const key = module.alt.zh
    if (seenAlt.has(key)) continue
    seenAlt.add(key)
    optimizations.push({ module: module.name.zh, text: module.alt })
  }
  optimizations.push({
    module: t('通用', 'General').zh,
    text: t('优先用 I2C/SPI 数字模块代替模拟+ADC；执行器用现成驱动板（PCA9685、TMC2209、MOSFET 模块）代替直接 IO；部署用 systemd 而不是 nohup，日志用 journalctl 回读。',
      'Prefer I2C/SPI digital modules over analog plus ADC; drive actuators through driver boards (PCA9685, TMC2209, MOSFET modules) instead of raw IO; deploy with systemd rather than nohup and read logs back with journalctl.'),
  })

  return {
    score,
    counts,
    findings,
    optimizations,
    summary: t(
      `共 ${findings.length} 项：${counts.error} 个错误、${counts.warn} 个警告、${counts.info} 条提示。`,
      `${findings.length} findings: ${counts.error} errors, ${counts.warn} warnings, ${counts.info} notes.`,
    ),
  }
}

function pwmPinCount(pins) {
  return pins.filter((pin) => PWM_PINS.includes(pin.bcm)).length
}


