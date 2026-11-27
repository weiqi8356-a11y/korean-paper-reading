import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
export async function getConnection(){
  const url=new URL(process.env.MODEL_API_URL||'http://127.0.0.1:11436/v1/chat/completions');
  if(!['http:','https:'].includes(url.protocol)||!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.username||url.password)throw new Error('仅允许连接本机模型地址。');
  const runtime=path.resolve(process.env.HANREAD_RUNTIME_DIR||path.join(root,'../runtime'));
  let model=process.env.MODEL_NAME||'qwen3:4b';
  if(!process.env.MODEL_NAME){try{model=JSON.parse(await readFile(path.join(runtime,'model-config.json'),'utf8')).name||model;}catch{}}
  let key=process.env.MODEL_API_KEY||'';
  if(!key&&(process.env.MODEL_API_KEY_FILE||url.port==='11436')){
    try{key=(await readFile(process.env.MODEL_API_KEY_FILE||path.join(runtime,'model-api-key.txt'),'utf8')).trim();}
    catch{throw new Error('无法读取本地模型密钥。请设置 HANREAD_RUNTIME_DIR 或 MODEL_API_KEY_FILE。');}
  }
  return {url:url.href,model,headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})}};
}
