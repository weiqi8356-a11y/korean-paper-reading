import {createRequire} from 'node:module';
import {getConnection} from '../model-connection.mjs';
import {runTask} from '../core.mjs';

const [major,minor]=process.versions.node.split('.').map(Number);
const report={node:process.versions.node,nodeSupported:major>20||(major===20&&minor>=19),mcpDependencies:false,modelConfigured:false,inferenceTested:false};
try{const require=createRequire(import.meta.url);require.resolve('@modelcontextprotocol/sdk/server/mcp.js');require.resolve('zod');report.mcpDependencies=true;}catch{report.mcpHint='CLI 不需要 npm 依赖；注册 MCP 前请运行 npm ci。';}
try{
 const connection=await getConnection();report.modelConfigured=true;report.model=connection.model;
 if(process.argv.includes('--translate')){
  const result=await runTask('translate','이 결과는 인과관계를 의미하지 않는다.','','fast');
  if(result.error)throw new Error(result.message);
  report.inferenceTested=true;report.translation=result.translation;
 }else report.modelHint='配置可读取，尚未验证模型在线。运行 node scripts/check.mjs --translate 测试真实推理。';
}catch(error){report.error=error.message;report.help='请查看 references/install.md；单独分享的包不包含模型、引擎和密钥。';process.exitCode=1;}
if(!report.nodeSupported){report.nodeHint='需要 Node.js 20.19 或更新版本。';process.exitCode=1;}
console.log(JSON.stringify(report,null,2));
