import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {runTask} from '../core.mjs';
let server,port,calls=0,requests=[],reply=null;
const oldEnv={url:process.env.MODEL_API_URL,model:process.env.MODEL_NAME,key:process.env.MODEL_API_KEY};
before(async()=>{
 server=http.createServer(async(req,res)=>{const chunks=[];for await(const c of req)chunks.push(c);const body=JSON.parse(Buffer.concat(chunks));requests.push(body);calls++;await new Promise(r=>setTimeout(r,12));const result=reply?reply(body):{translation:'有效译文'};res.setHeader('Content-Type','application/json');res.end(JSON.stringify({choices:[{finish_reason:result.finish||'stop',message:{content:body.response_format?JSON.stringify(result.data||result):(result.data||result).translation}}]}));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));port=server.address().port;process.env.MODEL_API_URL='http://127.0.0.1:'+port+'/v1/chat/completions';process.env.MODEL_NAME='fixture-local';delete process.env.MODEL_API_KEY;
});
after(async()=>{for(const [key,value]of Object.entries({MODEL_API_URL:oldEnv.url,MODEL_NAME:oldEnv.model,MODEL_API_KEY:oldEnv.key})){if(value===undefined)delete process.env[key];else process.env[key]=value;}await new Promise(r=>server.close(r));});
test('concurrent identical requests infer once and cached values are independent copies',async()=>{
 const start=calls;const values=await Promise.all(Array.from({length:8},()=>runTask('translate','중복 요청 확인.')));assert.equal(calls-start,1);assert.ok(values.every(v=>v.translation==='有效译文'));values[0].translation='mutated';assert.equal((await runTask('translate','중복 요청 확인.')).translation,'有效译文');assert.equal(calls-start,1);
});
test('context, glossary, model and authorization changes never reuse another request result',async()=>{
 const start=calls;await runTask('translate','문맥 차이.','첫 문맥','fast');await runTask('translate','문맥 차이.','다른 문맥','fast');await runTask('translate','문맥 차이.','다른 문맥','fast',[{korean:'문맥',chinese:'语境'}]);process.env.MODEL_NAME='fixture-other';await runTask('translate','문맥 차이.','다른 문맥','fast');process.env.MODEL_NAME='fixture-local';process.env.MODEL_API_KEY='fixture-credential';await runTask('translate','문맥 차이.','다른 문맥','fast');delete process.env.MODEL_API_KEY;assert.equal(calls-start,5);
});
test('selected source and glossary stay intact without duplicating selection into context',async()=>{
 const text='그러나 이러한 관련성이 곧 인과관계를 의미하는 것은 아니다.';await runTask('translate',text,'앞 문장. '+text+' 다음 문장.','fast',[{korean:'관련성',chinese:'关联性'}]);const body=requests.at(-1),input=JSON.parse(body.messages[1].content.split('\n').slice(1).join('\n'));assert.equal(input.selected,text);assert.deepEqual(input.context,{before:'앞 문장. ',after:' 다음 문장.'});assert.equal(input.glossary[0].chinese,'关联性');assert.match(body.messages[0].content,/相关不等于因果/);assert.match(body.messages[0].content,/否定范围/);
});
test('plain and structured length cutoffs fail after one repair and are not cached',async()=>{
 const start=calls;reply=()=>({finish:'length',data:{translation:'完整外观但被截断'}});assert.equal((await runTask('translate','출력 길이 점검.')).error,true);reply=null;assert.equal((await runTask('translate','출력 길이 점검.')).translation,'有效译文');assert.equal(calls-start,3);
});
test('incomplete explanations are errors and successful retries remain possible',async()=>{
 reply=()=>({translation:'译文',terms:[]});assert.equal((await runTask('explain','문장 분석 점검.')).error,true);reply=()=>({translation:'译文',explanation:'否定判断',terms:[]});assert.equal((await runTask('explain','문장 분석 점검.')).explanation,'否定判断');reply=null;
});
test('long selections get adequate output capacity; source is never clipped',async()=>{
 const text='연구 결과를 검증한다. '.repeat(100).slice(0,1800);await runTask('translate',text);assert.ok(requests.at(-1).max_tokens>1800);assert.ok(requests.at(-1).messages[1].content.includes(text));
});
test('known loanwords require no inference and carry their English source',async()=>{
 const start=calls;const result=await runTask('hover','프롬프트는');assert.equal(result.english,'prompt');assert.equal(calls,start);
});
test('remote endpoints are rejected before request or cached-result reuse',async()=>{
 const start=calls;process.env.MODEL_API_URL='https://example.invalid/v1/chat/completions';const result=await runTask('translate','중복 요청 확인.');assert.equal(result.error,true);assert.match(result.message,/仅允许/);assert.equal(calls,start);process.env.MODEL_API_URL='http://127.0.0.1:'+port+'/v1/chat/completions';
});
test('expired success entries trigger fresh local inference',async()=>{
 const originalNow=Date.now;const now=originalNow();try{Date.now=()=>now;await runTask('translate','캐시 만료 점검.');const count=calls;Date.now=()=>now+16*60*1000;await runTask('translate','캐시 만료 점검.');assert.equal(calls,count+1);}finally{Date.now=originalNow;}
});


test('plain length cutoff retries once using translation schema and caches only the repaired result',async()=>{
 const start=calls;reply=body=>body.response_format?{translation:'为外国学习者开发了韩语教学方案。'}:{finish:'length',data:{translation:'首先，用户要求翻译这句话…'}};
 try{const values=await Promise.all([runTask('translate','외국인 학습자를 위한 한국어 교육 프로그램을 개발하였다.'),runTask('translate','외국인 학습자를 위한 한국어 교육 프로그램을 개발하였다.')]);assert.equal(calls-start,2);assert.ok(values.every(v=>v.translation==='为外国学习者开发了韩语教学方案。'));assert.equal(requests.at(-2).response_format,undefined);assert.deepEqual(requests.at(-1).response_format.json_schema.schema.required,['translation']);assert.match(requests.at(-1).messages[0].content,/禁止输出分析过程/);assert.equal((await runTask('translate','외국인 학습자를 위한 한국어 교육 프로그램을 개발하였다.')).translation,values[0].translation);assert.equal(calls-start,2);}finally{reply=null;}
});
test('trusted meta-analysis prefix gets one format repair even with stop finish',async()=>{
 const start=calls;reply=body=>body.response_format?{translation:'最终译文'}:{translation:'我们来处理这个韩语论文翻译任务。先分析原文…'};
 try{assert.equal((await runTask('translate','형식 복구 점검.')).translation,'最终译文');assert.equal(calls-start,2);}finally{reply=null;}
});
test('ordinary translations beginning with we do not trigger a format retry',async()=>{
 const start=calls;reply=()=>({translation:'我们分析了研究结果。'});try{assert.equal((await runTask('translate','우리는 연구 결과를 분석했다.')).translation,'我们分析了研究结果。');assert.equal(calls-start,1);}finally{reply=null;}
});
test('invalid structured fallback fails without caching and does not retry a third time',async()=>{
 const start=calls;reply=body=>body.response_format?{data:{explanation:'缺少译文'}}:{translation:'首先用户要求把韩语转换成中文。'};
 try{assert.equal((await runTask('translate','복구 실패 후 재시도.')).error,true);assert.equal(calls-start,2);reply=null;assert.equal((await runTask('translate','복구 실패 후 재시도.')).translation,'有效译文');assert.equal(calls-start,3);}finally{reply=null;}
});
test('non-translation modes never use the plain translation repair',async()=>{
 const start=calls;reply=()=>({finish:'length',data:{translation:'译文',explanation:'解释',terms:[]}});try{assert.equal((await runTask('explain','설명 출력 제한 확인.')).error,true);assert.equal(calls-start,1);}finally{reply=null;}
});
