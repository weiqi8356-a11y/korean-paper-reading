import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { runTask } from './core.mjs';
const server = new McpServer({ name: 'hanread', version: '1.0.0' });
const baseSchema = { text: z.string().min(1).max(1800).describe('待分析的韩语文本'), context: z.string().max(20000).optional().describe('所在段落上下文，帮助消歧'), readingMode: z.enum(['normal', 'fast']).optional().describe('阅读模式'), glossary: z.array(z.object({korean:z.string().min(1).max(80),chinese:z.string().min(1).max(120)})).max(12).optional().describe('已确认的韩中术语对照，结合语境使用') };
server.tool('translate_korean', '把韩语学术论文句子忠实译成简体中文', baseSchema, async (args) => { const res = await runTask('translate', args.text, args.context, args.readingMode, args.glossary); return { isError:res.error===true, content: [{ type: 'text', text: JSON.stringify(res) }] }; });
server.tool('explain_korean', '翻译并解释句子主干、语法和关键术语', baseSchema, async (args) => { const res = await runTask('explain', args.text, args.context, args.readingMode, args.glossary); return { isError:res.error===true, content: [{ type: 'text', text: JSON.stringify(res) }] }; });
server.tool('explain_term', '解释术语在给定上下文中的含义', baseSchema, async (args) => { const res = await runTask('term', args.text, args.context, args.readingMode, args.glossary); return { isError:res.error===true, content: [{ type: 'text', text: JSON.stringify(res) }] }; });
server.tool('analyze_word', '分析单个韩语词形：原形、英文、词义、语法', baseSchema, async (args) => { const res = await runTask('hover', args.text, args.context, args.readingMode, args.glossary); return { isError:res.error===true, content: [{ type: 'text', text: JSON.stringify(res) }] }; });
async function main() { const transport = new StdioServerTransport(); await server.connect(transport); console.error('Hanread MCP Server running'); }
main().catch(e=>{console.error(e.message);process.exitCode=1;});
