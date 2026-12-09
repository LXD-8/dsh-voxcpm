# VoxCPM 语音

一个 DSH 插件，把本机安装的 [VoxCPM](https://github.com/OpenBMB/VoxCPM) 2B
语音合成接到 Harness 里：

- **侧边栏面板**：输入文字，可选音色描述，点一下就在页面里播放合成结果。
- **`voxcpm` 工具**：让智能体自己合成语音、克隆参考音频、批量生成。
- **离线运行**：直接使用 `/Applications/VoxCPM.app` 自带的 CPython 和
  VoxCPM2 模型，合成时不联网、不下载（只有「检查更新」会访问 PyPI）。

![VoxCPM 语音侧边栏入口](docs/sidebar-entry.png)

## 安装

插件依赖本机的 VoxCPM.app（或任意可用的 `voxcpm` CLI）。

直接用 GitHub 仓库安装（推荐）：

```text
plugin_manager install_bundle github:LXD-8/dsh-voxcpm
```

或本地开发时用 linked dependency（改完即生效）：

```json
"dsh-voxcpm": "link:/absolute/path/to/dsh-voxcpm"
```

```json
"bundles": ["...", "dsh-voxcpm"]
```

安装后左侧边栏出现「VoxCPM 语音」；首次打开面板会显示 CLI、版本、模型和
设备状态。

## 面板

1. 在「文本」里输入要合成的内容。
2. 可选填写「音色控制」，例如 `年轻女声，温暖温柔，略带微笑`。
3. 需要复现同一段音频时，展开「高级参数」设置随机种子。
4. 点「合成语音」。结果会保存到 `~/Downloads/VoxCPM`，并直接在页面里播放。
5. 「检查更新」调用 `voxcpm version --check --json`，显示本机安装的
   `voxcpm` 包与 PyPI 上最新版本的关系（需要联网）。

## 工具

智能体可以调用 `voxcpm`：

| action | 作用 | 关键参数 |
| --- | --- | --- |
| `design` | 文字转语音 | `text`、`control`、`output` |
| `clone` | 参考音频克隆 | `text`、`reference_audio`（或 `prompt_audio` + `prompt_text`） |
| `batch` | 每行一条文本，逐条生成 | `input`、`output_dir` |
| `status` | 查看 CLI、版本、模型、设备 | — |

示例：

```json
{ "action": "design", "text": "你好，这是本机合成的语音。", "output": "voxcpm/hello.wav" }
```

```json
{ "action": "clone", "text": "这是克隆出来的声音。", "reference_audio": "voice.wav" }
```

生成的文件写在当前会话工作区；`status` 不需要工作区。

## 配置

| 字段 | 默认值 | 含义 |
| --- | --- | --- |
| `cli` | 空 | 直接指定 `voxcpm` 可执行文件，优先于其他方式 |
| `python` | 空 | 用这个 Python 运行 `-m voxcpm.cli` |
| `modelPath` | 空 | 本地模型目录；默认用 App 内的 `VoxCPM2` |
| `device` | `auto` | `auto` / `cpu` / `mps` / `cuda` |
| `outputDir` | 空 | 面板输出目录；默认 `~/Downloads/VoxCPM` |
| `timeoutMs` | `300000` | 单次生成的超时 |
| `optimize` | `false` | 传给 CLI 的模型优化开关（默认关闭以缩短首次加载） |
| `maxTextChars` | `4000` | 单次合成文本长度上限 |

运行器按以下顺序解析：`cli` → `python -m voxcpm.cli` →
`/Applications/VoxCPM.app` 内置 Python → `PATH` 上的 `voxcpm`。

## 实现

- `index.js`（Host）：解析运行器与模型路径，注册 `voxcpm` 工具，串行执行
  CLI；同时提供面板路由：
  - `GET /voxcpm/api/status`
  - `POST /voxcpm/api/synthesize`
  - `GET /voxcpm/api/audio?id=…`（只服务本进程生成的片段）
  - `POST /voxcpm/api/reveal`
  - `POST /voxcpm/api/check`
- `client.js`（Web）：一个 `main` 面板和一个 `sidebar.panellist` 图标，使用
  DSH 的设计变量（`--dsw-alias-*`、`--dsw-radius-*`）适配明暗主题。
- 生成过程串行化：模型加载需要几秒，并发只会让每次更慢。
- 面板路由校验同源请求；`/voxcpm/api/check` 只接受 `POST`，避免跨站 GET
  触发检查；音频路由只接受内存中登记过的 id，不暴露任意文件。

## 开发

```bash
node --check index.js
node --check client.js
node --test tests/*.test.mjs
```

`tests/args.test.mjs` 覆盖参数拼装、时长解析和文件名生成，`tests/routes.test.mjs`
覆盖更新检查路由的 `POST` 与同源限制，都不会加载模型。
