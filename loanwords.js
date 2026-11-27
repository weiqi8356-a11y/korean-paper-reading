// Common readings, written for this app. These are English equivalents, not an
// assertion about the ultimate etymology of every international loanword.
const entries=[
 ['챗봇','chatbot','聊天机器人'],['챗지피티','ChatGPT','ChatGPT 对话式人工智能'],['챗GPT','ChatGPT','ChatGPT 对话式人工智能'],
 ['프롬프트','prompt','提示词；输入提示'],['프롬프팅','prompting','编写或提供提示词'],['피드백','feedback','反馈'],
 ['데이터셋','dataset','数据集'],['데이터베이스','database','数据库'],['데이터','data','数据'],['모델','model','模型；范型'],
 ['딥러닝','deep learning','深度学习'],['머신러닝','machine learning','机器学习'],['파인튜닝','fine-tuning','微调'],
 ['트랜스포머','transformer','Transformer 模型；变换器'],['토큰','token','词元；标记'],['파라미터','parameter','参数'],
 ['알고리즘','algorithm','算法'],['코퍼스','corpus','语料库'],['벤치마크','benchmark','基准；基准测试'],
 ['프로그램','program','程序；节目；活动方案'],['프로그래밍','programming','编程'],['플랫폼','platform','平台'],
 ['시스템','system','系统'],['소프트웨어','software','软件'],['하드웨어','hardware','硬件'],['컴퓨터','computer','计算机'],
 ['인터넷','Internet','互联网'],['네트워크','network','网络'],['웹사이트','website','网站'],['웹','web','万维网；网页'],
 ['온라인','online','在线'],['오프라인','offline','离线；线下'],['모바일','mobile','移动的；移动端'],
 ['애플리케이션','application','应用程序'],['어플리케이션','application','应用程序（常见变体拼写）'],['앱','app','应用'],
 ['콘텐츠','content','内容'],['컨텐츠','content','内容（常见变体拼写）'],['텍스트','text','文本'],['이미지','image','图像；形象'],
 ['오디오','audio','音频'],['비디오','video','视频'],['미디어','media','媒体'],['멀티모달','multimodal','多模态'],
 ['디지털','digital','数字化的；数码的'],['인터페이스','interface','界面；接口'],['프레임워크','framework','框架'],
 ['스크립트','script','脚本；台词稿'],['시나리오','scenario','情景；脚本方案'],['시뮬레이션','simulation','模拟'],
 ['인터뷰','interview','访谈；面试'],['테스트','test','测试'],['체크리스트','checklist','检查清单'],['리포트','report','报告'],
 ['프로젝트','project','项目'],['워크숍','workshop','工作坊；研讨活动'],['튜터링','tutoring','辅导'],['튜터','tutor','导师；辅导教师'],
 ['트레이닝','training','训练'],['메타버스','metaverse','元宇宙'],['게임','game','游戏'],['게이미피케이션','gamification','游戏化'],
 ['채팅','chatting','聊天'],['메시지','message','消息'],['메신저','messenger','即时通信工具；信使'],
 ['클라우드','cloud','云；云计算'],['서버','server','服务器'],['클라이언트','client','客户端；客户'],['로그인','log in','登录'],
 ['다운로드','download','下载'],['업로드','upload','上传'],['링크','link','链接；联系'],['브라우저','browser','浏览器'],
 ['소스','source','来源；源代码'],['코드','code','代码；编码'],['코딩','coding','编程；编码'],['매뉴얼','manual','手册'],
 ['샘플','sample','样本；样品'],['샘플링','sampling','抽样；采样'],['패턴','pattern','模式；规律'],['카테고리','category','类别'],
 ['키워드','keyword','关键词'],['라벨','label','标签'],['레이블','label','标签'],['클러스터','cluster','聚类；簇'],
 ['컨텍스트','context','上下文；语境'],['아웃풋','output','输出'],['인풋','input','输入'],['매칭','matching','匹配'],
 ['매트릭스','matrix','矩阵'],['루브릭','rubric','评分量规；评价标准'],['스캐폴딩','scaffolding','支架式支持；脚手架'],
 ['블렌디드','blended','混合的'],['러닝','learning','学习（教育语境）；也可能指 running／跑步'],
 ['챌린지','challenge','挑战'],['디자인','design','设计'],['프로파일','profile','概况；特征档案'],['프로필','profile','简介；个人资料'],
 ['프레젠테이션','presentation','演示；报告'],['슬라이드','slide','幻灯片'],['포트폴리오','portfolio','作品集；档案袋'],
 ['마이크','microphone','麦克风（缩略形式）'],['스피커','speaker','扬声器；说话者'],['타이핑','typing','打字']
].map(([lemma,english,meaning])=>({lemma,english,meaning})).sort((a,b)=>b.lemma.length-a.lemma.length);

const particles={
 '으로부터':'从……，表示来源','에서부터':'从……开始','에게서':'从某人处','에게':'向某人；对某人',
 '으로써':'通过……，表示手段','으로서':'作为……，表示身份','으로':'用……／向……，表示手段或方向',
 '에서':'在……发生动作，或表示来源','에':'表示地点、时间或目标','처럼':'像……一样','보다':'比……，用于比较',
 '까지':'直到……；甚至……','부터':'从……开始','만큼':'与……一样；达到……程度','밖에':'除……以外，常与否定搭配',
 '이랑':'和……，口语连接','하고':'和……，名词连接','랑':'和……，口语连接','와':'和……','과':'和……',
 '은':'主题或对比','는':'主题或对比','이':'主格','가':'主格','을':'宾格','를':'宾格','의':'所属或修饰',
 '로':'手段或方向','도':'也；还','만':'只；仅','들':'复数标记'
};
const endings=Object.keys(particles).sort((a,b)=>b.length-a.length);
const copulas={'이다':'判断形式，相当于“是”','입니다':'礼貌判断形式，相当于“是”','이었다':'过去判断形式','였다':'过去判断形式','이며':'判断词连接形式，相当于“是……并且”','이고':'判断词连接形式','인':'判断词定语形式，修饰后面的名词','일':'判断词定语形式，表示预期或可能','이라는':'表示引用或称谓，修饰后面的名词','라는':'表示引用或称谓，修饰后面的名词'};
export function lookupLoanword(value){
 const word=String(value||'').normalize('NFC').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
 for(const entry of entries){
  if(!word.startsWith(entry.lemma))continue;let rest=word.slice(entry.lemma.length),parts=[];
  if(rest&&copulas[rest]){parts.push(rest+'：'+copulas[rest]);rest='';}
  else while(rest&&parts.length<4){const suffix=endings.find(x=>rest.startsWith(x));if(!suffix)break;parts.push(suffix+'：'+particles[suffix]);rest=rest.slice(suffix.length);}
  if(rest)continue;
  // 러닝 can represent two different English words; context is needed.
  const english=entry.lemma==='러닝'?'learning / running':entry.english;
  return {...entry,english,grammar:parts.length?entry.lemma+' + '+parts.join('；'):'音译词或外来语词形。具体含义请结合上下文。',source:'lexicon',model:'local-lexicon',annotationVersion:1};
 }
 return null;
}
export function findLoanwords(text){
 const found=new Map();for(const token of String(text||'').match(/[\p{L}\p{N}]+/gu)||[]){const item=lookupLoanword(token);if(item&&!found.has(item.lemma))found.set(item.lemma,item);}return [...found.values()];
}
