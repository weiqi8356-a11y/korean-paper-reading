# 安装与分享

本包可以发给朋友，不需要域名，也不依赖原作者的电脑开机。朋友必须在自己的电脑上准备运行环境；它不是手机网页或双击即用的软件。

包含：韩语选文翻译、长句语法解释、术语说明、外来词英文标注、CLI 和 stdio MCP。没有网页界面、小书灵、PDF 阅读与标注、登录或生词本。不会自动读取原作者的论文或存档。

## 1. 解压与准备

解压并保留完整的 `hanread-skill` 文件夹，不要只复制 SKILL.md。安装 [Node.js](https://nodejs.org/)（20.19 或更新版本）。在该文件夹打开终端。

纯 CLI 无需 npm install。仅当客户端使用 MCP 时，运行 `npm ci` 安装锁定依赖；首次下载依赖需要联网。

## 2. 准备朋友自己的本地模型

三种情况选一种：

- 已有完整韩读：把 `HANREAD_RUNTIME_DIR` 设为这台电脑自己的韩读 runtime 目录，运行 `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start-model.ps1`。其父目录应有 reading-chat.jinja；此脚本仅适用于韩读内置的 Windows 引擎。
- 已有本机 OpenAI 兼容模型服务：配置 `MODEL_API_URL`（完整的 chat/completions 地址）与 `MODEL_NAME`（服务中的实际模型名称）；需要鉴权时使用自己的 `MODEL_API_KEY_FILE`。仅支持本机地址。确认后端运行的是本地模型，而不是云端转发。
- 全新 Windows 电脑：可按下面的 Ollama 示例准备。不需要原作者的模型密钥。

### Ollama 示例

先安装 [Ollama](https://ollama.com/download/windows)。在第一个 PowerShell 窗口启动独立的本机服务，使用 11437 端口避免与原有韩读冲突：

```powershell
$env:OLLAMA_HOST='127.0.0.1:11437'
$env:OLLAMA_NO_CLOUD='1'
ollama serve
```

保留该窗口。在第二个 PowerShell 窗口下载指定的本地模型：

```powershell
$env:OLLAMA_HOST='127.0.0.1:11437'
ollama pull qwen3:4b-instruct-2507-q4_K_M
```

首次模型下载约 2.5 GB，需要联网和足够磁盘、内存；下载速度取决于当地网络。模型下载完成后，本地翻译不需要云端推理。硬件会影响速度，本包不保证 iPad 可以运行。

在第二个窗口进入本 Skill 文件夹，设置连接并检查：

```powershell
$env:MODEL_API_URL='http://127.0.0.1:11437/v1/chat/completions'
$env:MODEL_NAME='qwen3:4b-instruct-2507-q4_K_M'
node scripts/check.mjs --translate
node scripts/run.mjs translate --file examples/request.json
```

这些 `$env:` 设置只对当前终端和它启动的程序生效。重新打开终端需要重设；MCP 客户端请在其配置的 env 中填写相同的两个值。自定义 Ollama 服务不要用 start-model.ps1 启动。

接口和模型来源：[Ollama 本地兼容接口](https://docs.ollama.com/api/openai-compatibility)、[禁用云功能](https://docs.ollama.com/faq#how-do-i-disable-ollamas-cloud-features)、[模型与体积](https://ollama.com/library/qwen3:4b-instruct-2507-q4_K_M)。

## 3. 作为 Skill 使用

需要支持本地技能并能执行脚本的 AI 客户端。把完整文件夹安装到该客户端的技能目录，或明确让客户端读取该文件夹内的 SKILL.md 并调用脚本。不同客户端的安装入口不同；普通聊天网页不一定支持本包。

示例请求：

> 使用 hanread-skill，把这句韩语译成中文，再解释语法：그러나 이러한 관련성이 곧 인과관계를 의미하는 것은 아니다.

本机推理不等于聊天内容不会上传：使用云端 AI 客户端时，文本和工具结果可能进入该客户端的对话。完全不允许论文进云端时，请直接运行 CLI。

## 4. 作为 MCP 使用（可选）

先运行 `npm ci`。客户端 command 设为 node 的可执行文件路径，args 设为本包 mcp-server.mjs 的绝对路径，transport 使用 stdio。下面是支持 mcpServers 格式客户端的示例；其他客户端按其配置格式填写同样字段：

```json
{
  "mcpServers": {
    "hanread": {
      "command": "node",
      "args": ["C:/Tools/hanread-skill/mcp-server.mjs"],
      "env": {
        "MODEL_API_URL": "http://127.0.0.1:11437/v1/chat/completions",
        "MODEL_NAME": "qwen3:4b-instruct-2507-q4_K_M"
      }
    }
  }
}
```

把 C:/Tools 路径换成你实际解压位置；如客户端找不到 node，command 使用其绝对路径。MCP 注册后提供 translate_korean、explain_korean、explain_term、analyze_word 四个工具。Skill 安装与 MCP 注册互不替代。

## 分享前后要知道

ZIP 不含模型、密钥、依赖缓存、浏览器存档、论文或阅读网页。可以直接通过文件分享发送 ZIP；朋友的软件、模型下载及 AI 客户端能否在当地使用，仍需单独确认。此包不会购买 API、开通服务器或注册域名。

验收应运行一次真正的 translate；已知词的 hover 命中本地词表，不能证明模型已经安装或启动。
