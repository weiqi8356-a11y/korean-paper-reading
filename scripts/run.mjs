import { runTask } from '../core.mjs';
import {readFile} from 'node:fs/promises';
const [,, mode, jsonStr] = process.argv;
try {
  let input=jsonStr||'{}';
  if(jsonStr==='--file'){if(!process.argv[4])throw new Error('--file 后必须提供 JSON 文件路径');input=await readFile(process.argv[4],'utf8');}
  else if(jsonStr==='--stdin'){input='';for await(const chunk of process.stdin){input+=chunk;if(input.length>100000)throw new Error('输入过长。');}}
  const args=JSON.parse(input.replace(/^\uFEFF/,''));
  if(!args.text)throw new Error('必须提供 text 字段');
  const result=await runTask(mode,args.text,args.context,args.readingMode,args.glossary);
  console.log(JSON.stringify(result,null,2));if(result.error)process.exitCode=1;
}catch(e){console.error('执行失败:',e.message);process.exitCode=1;}
