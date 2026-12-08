// member-data-v1.js 단위 테스트 (E-02: 목록 캐시·동시 요청 합치기·429 재시도). 가짜 fetch만 사용, 네트워크 없음.
const path=require('path');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);if(!c)fail++;};
const store={};
globalThis.localStorage={getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
globalThis.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};
globalThis.guiinStableApiBase=()=>'https://api.test';
store.guiin_user_session_v1=JSON.stringify({token:'usr_unitTESTtokenabcdefghijklmnopqrstuvwxyz0123',userId:'user_unit',provider:'kakao'});
let log=[],plan=[];
globalThis.fetch=async(url,opt={})=>{const u=new URL(url),m=String(opt.method||'GET').toUpperCase();log.push(m+' '+u.pathname);
  const step=plan.shift();const status=step?.status||200,headers=new Headers({'Content-Type':'application/json',...(step?.headers||{})});
  await new Promise(r=>setTimeout(r,step?.delay||5));
  const body=step?.body||(u.pathname==='/api/profiles'?{ok:true,profiles:[{id:'p1'}]}:u.pathname==='/api/conversations'?{ok:true,conversations:[]}:{ok:true});
  return new Response(JSON.stringify(body),{status,headers});};
const M=require(path.join(__dirname,'..','member-data-v1.js'));
const count=k=>log.filter(x=>x===k).length;
(async()=>{
  // 1. 같은 목록을 15초 안에 다시 부르면 서버에 다시 묻지 않는다
  log=[];await M.listProfiles();await M.listProfiles();
  ok(count('GET /api/profiles')===1,`목록 캐시: 두 번 불러도 서버 요청 1회 (${count('GET /api/profiles')})`);
  // 2. 저장(POST) 뒤에는 캐시를 비워 새 목록을 받는다
  log=[];await M.request('/api/profiles',{method:'POST',body:JSON.stringify({x:1})}).catch(()=>{});await M.listProfiles();
  ok(count('GET /api/profiles')===1,'쓰기 뒤에는 목록을 새로 받음');
  // 3. 동시에 같은 목록을 부르면 요청 하나로 합친다
  log=[];await M.request('/api/profiles',{method:'POST',body:'{}'}).catch(()=>{});log=[];
  plan=[{delay:50}];await Promise.all([M.listConversations(),M.listConversations(),M.listConversations()]);
  ok(count('GET /api/conversations')===1,`동시 요청 합치기: 3번 불러도 1회 (${count('GET /api/conversations')})`);
  // 4. GET이 429면 Retry-After 뒤 한 번만 다시 시도한다
  await M.request('/api/profiles',{method:'POST',body:'{}'}).catch(()=>{});log=[];
  plan=[{status:429,headers:{'Retry-After':'1'},body:{ok:false,error:'rate_limited'}}];
  const t=Date.now();let r1;try{r1=await M.listProfiles()}catch(e){r1={err:e.message}}
  ok(count('GET /api/profiles')===2&&Date.now()-t>=900&&!r1?.err,`429 → ${Date.now()-t}ms 기다린 뒤 재시도 성공 (요청 ${count('GET /api/profiles')}회)`);
  // 5. 두 번 연속 429면 더 이상 반복하지 않고 오류로 끝난다(요청 폭주 방지)
  await M.request('/api/profiles',{method:'POST',body:'{}'}).catch(()=>{});log=[];
  plan=[{status:429,headers:{'Retry-After':'1'}},{status:429,headers:{'Retry-After':'1'}}];
  let threw=false;try{await M.listProfiles()}catch(_){threw=true}
  ok(count('GET /api/profiles')===2,`연속 429는 2회에서 멈춤 (요청 ${count('GET /api/profiles')}회, 오류 처리 ${threw})`);
  // 6. 쓰기(POST)는 429여도 다시 보내지 않는다(중복 저장 방지)
  log=[];plan=[{status:429,headers:{'Retry-After':'1'}}];
  await M.request('/api/profiles',{method:'POST',body:'{}'}).catch(()=>{});
  ok(count('POST /api/profiles')===1,'쓰기 요청은 429여도 재전송하지 않음');
  console.log(fail?`\n회원 데이터 테스트 ${fail}건 실패`:'\n회원 데이터 테스트 모두 통과');process.exit(fail?1:0);
})().catch(e=>{console.error('테스트 실행 오류:',e);process.exit(1)});
