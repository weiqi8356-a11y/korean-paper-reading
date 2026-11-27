# 韩读 Hanread Skill

用本机模型辅助阅读韩语论文选文：翻译中文、解释长句语法、辨析术语，并标注已确认的英语外来词来源。提供 Skill、命令行与 MCP 三种调用方式。

此仓库是韩读的文本处理工具。完整阅读网页中的 PDF 阅读、荧光笔、登录、生词本和小书灵不包含在此仓库内。

## 主要功能

| 功能 | 用途 |
| --- | --- |
| 翻译 | 将选中的韩语译成中文，可传入上下文与自定义术语表 |
| 长句解释 | 翻译并解释句法、助词和词尾 |
| 术语解释 | 结合上下文理解学术词汇 |
| 单词分析 | 返回原形、词义、语法与可确认的英语原词 |
| 本地快速查询 | 常用词及部分语法命中内置词表，无需调用模型 |
| MCP 缓存 | 常驻进程复用成功结果，合并相同的并发请求 |

## 开始使用

需要电脑上的 Node.js 20.19 或更新版本，以及已启动的本机模型服务。仓库不包含模型、模型引擎或密钥；首次使用请按[安装说明](references/install.md)准备。当前不是直接安装到 iPad 的应用。

1. 下载并解压仓库，保留文件夹结构，在含有本 README 的目录打开终端。
2. 按[安装说明](references/install.md)设置模型地址与模型名称，或连接自己已有的完整韩读本地模型。
3. 验证模型并运行示例：

```powershell
node scripts/check.mjs --translate
node scripts/run.mjs translate --file examples/request.json
```

命令行调用无需安装 npm 依赖。`check.mjs` 不带 `--translate` 时只检查配置，不能证明模型已在线。

## 翻译示例

输入：

> 그러나 이러한 관련성이 곧 인과관계를 의미하는 것은 아니다.

本机实测输出示例：

```json
{
  "translation": "不过，这种关联性并不意味着因果关系。"
}
```

具体结果和速度取决于模型及电脑硬件。原文的否定、条件、数字和推测语气需要保留，重要论文结论请结合原文核对。

## 作为 Skill 或 MCP 使用

**Skill：** 将完整文件夹安装到支持本地技能并能执行脚本的 AI 客户端，或明确让客户端读取 [SKILL.md](SKILL.md) 后调用。普通聊天网页不一定支持运行本包。

**MCP：** 在本目录执行 `npm ci` 安装依赖，再按[安装说明中的配置示例](references/install.md#4-作为-mcp-使用可选)注册 `mcp-server.mjs`，使用 stdio 连接。提供四个工具：`translate_korean`、`explain_korean`、`explain_term`、`analyze_word`。

Skill 安装与 MCP 注册是独立步骤，可按客户端支持的方式选择。输入文本最长 1800 字符，长文需按完整句子分段；本包不负责 PDF 提取或 OCR。

## 数据与运行方式

模型接口仅接受本机地址，不自动回退到云端。使用云端 AI 客户端时，工具输入和结果可能进入该客户端对话；严格要求论文留在本机时，使用命令行方式。

朋友使用各自电脑上的模型，不需要原作者电脑开机。将代码上传 GitHub 不会启动模型服务，也不会生成可直接翻译的在线网站。

## 项目结构

```text
SKILL.md                 技能调用说明
core.mjs                 翻译与解析逻辑
model-connection.mjs     本机模型连接
mcp-server.mjs           MCP 工具入口
academic-lexicon.js      学术词表
loanwords.js             外来词词表
grammar-hints.js         常见语法提示
scripts/                命令行入口与模型检查
references/             安装与配置说明
agents/                 技能展示配置
examples/               可运行的输入示例
test/                   自动检查
```

## 开发与检查

使用 JavaScript ES modules、Node.js、MCP SDK 和 Zod；通过本机 OpenAI 兼容接口连接模型。这种接口格式不代表使用 OpenAI 云服务。

```powershell
npm ci
node --test test/*.test.mjs
```

自动检查使用模拟模型响应，覆盖缓存、并发合并、格式与错误处理及 MCP 调用。真实模型连接仍需通过 `node scripts/check.mjs --translate` 单独验证。
