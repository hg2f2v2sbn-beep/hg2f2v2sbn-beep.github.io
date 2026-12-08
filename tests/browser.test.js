// 브라우저 시나리오 테스트 — 저장소 파일을 그대로 띄우고, 서버(API)는 가짜 응답으로 대신한다. 운영 서버·실결제·실로그인 없음.
// 실행: npm test (tests 폴더) — Chromium만 사용. 실기기·Safari·인앱 브라우저는 이 테스트로 확인되지 않는다.
const { chromium, devices } = require('playwright');
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),ORIGIN='https://gwiinsaju.com',API='guiin-saju-api.blue-wls.workers.dev';
const MIME={html:'text/html',js:'application/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',json:'application/json',xml:'text/xml',ico:'image/x-icon',txt:'text/plain'};
const SESSION=JSON.stringify({token:'usr_mockSESSIONtokenabcdefghijklmnopqrstuvwxyz0123',userId:'user_mock',provider:'kakao'});
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);if(!c)fail++;};
let browser;
async function open({device='iPhone 13',session=null,apiDown=false,hash='#home',page='/'}={}){
  const ctx=await browser.newContext(device==='Desktop'?{viewport:{width:1280,height:900}}:devices[device]);
  const calls=[],reports=[];
  await ctx.route('**/*',async r=>{const req=r.request(),u=new URL(req.url()),M=req.method(),P=u.pathname;
    if(u.host===API){
      const H={'access-control-allow-origin':ORIGIN,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS','access-control-expose-headers':'Retry-After'};
      if(M==='OPTIONS')return r.fulfill({status:204,headers:H});
      if(apiDown)return r.abort('connectionrefused');
      calls.push({t:Date.now(),k:M+' '+P});
      const j=(o,s=200,h={})=>r.fulfill({status:s,headers:{...H,...h},contentType:'application/json',body:JSON.stringify(o)});
      if(P==='/api/client-error'){reports.push(JSON.parse(req.postData()||'{}'));return j({ok:true},202);}
      if(P==='/api/session/guest')return j({ok:true,guestId:'guest_mock',guestToken:'gst_mockTOKENabcdefghijklmnopqrstuvwxyz0123456789',expiresAt:'2027-06-01T00:00:00Z'},201);
      if(P==='/api/profiles'&&M==='GET')return j({ok:true,profiles:[]});
      if(P==='/api/profiles'&&M==='POST')return j({ok:true,profile:{id:'profile_1'}},201);
      if(P==='/api/conversations'&&M==='GET')return j({ok:true,conversations:[]});
      if(P==='/api/conversations'&&M==='POST')return j({ok:true,conversation:{id:'conv_1',title:'t'}},201);
      if(P==='/api/chart-snapshots')return j({ok:true,chartSnapshotId:'cs_mock',chartKey:'ck_mock',verificationState:'CLIENT_FACTS_UNVERIFIED'},201);
      if(P==='/api/me')return j({ok:true,user:{id:'user_mock',display_name:'테스트',status:'active'},identities:[{provider:'kakao'}]});
      if(P==='/api/me/restore-summary')return j({ok:true,restore:{fulfilledOrders:0,activeEntitlements:[],wallet:{balance:0}}});
      if(P==='/api/me/usage')return j({ok:true,usage:{free:{remaining:3,limit:3},wallet:{balance:0}}});
      if(P==='/api/me/purchases')return j({ok:true,purchases:{orders:[],entitlements:[]}});
      if(P==='/api/reviews')return j({ok:true,count:0,items:[]});
      return j({ok:true});
    }
    if(u.origin!==ORIGIN)return r.abort();
    let p=decodeURIComponent(P);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
    if(!f.startsWith(ROOT)||!fs.existsSync(f))return r.fulfill({status:404,body:''});
    r.fulfill({status:200,body:fs.readFileSync(f),contentType:MIME[f.split('.').pop()]||'application/octet-stream'});});
  if(session)await ctx.addInitScript(s=>{try{localStorage.setItem('guiin_user_session_v1',s)}catch(_){}},session);
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>{errs.push('DIALOG '+d.message().slice(0,80));d.dismiss().catch(()=>{})});
  await p.goto(ORIGIN+page+hash,{waitUntil:'load'});await p.waitForTimeout(1200);
  const count=(since=0)=>{const o={};for(const c of calls)if(c.t>=since)o[c.k]=(o[c.k]||0)+1;return o};
  return {ctx,p,errs,calls,reports,count,close:()=>ctx.close()};
}
async function freeSaju(p,birth='19950520'){
  await p.fill('#gjqName','테스트');await p.fill('#gjqBirth',birth);await p.click('.gjMain');
  return p.waitForFunction(()=>/일주/.test(document.querySelector('#resultView')?.innerText||''),null,{timeout:20000}).then(()=>true,()=>false);
}
const popup=p=>p.evaluate(()=>{const l=document.getElementById('guiinToastLayer');return l&&l.classList.contains('on')?(document.getElementById('guiinToastText')?.textContent||''):''});

(async()=>{
  browser=await chromium.launch();
  // A. 기기별 첫 화면 → 무료 사주 결과
  for(const dev of ['iPhone SE','Galaxy S9+','Desktop']){
    const T=await open({device:dev});
    const shown=await freeSaju(T.p);
    const overflow=await T.p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    ok(shown,`${dev}: 무료 사주 결과 표시`);
    ok(overflow<=2,`${dev}: 화면 가로 넘침 없음 (${overflow}px)`);
    ok(T.errs.length===0,`${dev}: JS 오류 없음 ${T.errs.length?JSON.stringify(T.errs.slice(0,3)):''}`);
    await T.close();}
  // B. 서버 장애여도 무료 결과는 나온다(계산은 브라우저에서)
  {const T=await open({apiDown:true});ok(await freeSaju(T.p),'서버 장애 상태에서도 무료 결과 표시');ok(T.errs.length===0,'서버 장애 상태 JS 오류 없음 '+JSON.stringify(T.errs.slice(0,3)));await T.close();}
  // C. 잘못된 생년월일은 결과로 넘어가지 않는다
  {const T=await open();
   for(const bad of ['','19951340','1995052']){await T.p.fill('#gjqName','테스트');await T.p.fill('#gjqBirth',bad);await T.p.click('.gjMain');await T.p.waitForTimeout(700);
     const active=await T.p.evaluate(()=>document.getElementById('result')?.classList.contains('active'));ok(!active,`잘못된 입력 "${bad||'(빈칸)'}" → 결과 화면으로 넘어가지 않음`);
     await T.p.goto(ORIGIN+'/#home');await T.p.waitForTimeout(500);}
   await T.close();}
  // D. 뒤로가기
  {const T=await open();await T.p.evaluate(()=>go('today'));await T.p.waitForTimeout(600);await T.p.goBack();await T.p.waitForTimeout(800);
   ok(await T.p.evaluate(()=>document.getElementById('home')?.classList.contains('active')),'뒤로가기 → 홈 화면');await T.close();}
  // E. E-02 회원이 화면을 오갈 때 목록 요청 수(이전: 51초에 프로필 9·대화 16회 → 429 원인)
  {const T=await open({session:SESSION});await freeSaju(T.p);await T.p.waitForTimeout(1500);const s=Date.now();
   for(let i=0;i<2;i++)for(const sc of ['home','result','ask','mypage','today','match','saju','result'])await T.p.evaluate(x=>{try{go(x)}catch(_){}},sc).then(()=>T.p.waitForTimeout(1300));
   const c=T.count(s),pf=c['GET /api/profiles']||0,cv=c['GET /api/conversations']||0,sec=Math.round((Date.now()-s)/1000);
   ok(pf<=4&&cv<=4,`E-02 회원 ${sec}초 화면 이동: 프로필 목록 ${pf}회, 대화 목록 ${cv}회 (각 4회 이하)`);
   ok(T.errs.length===0,'E-02 회원 화면 이동 JS 오류 없음 '+JSON.stringify(T.errs.slice(0,3)));await T.close();}
  // (429 재시도·캐시는 member-data.test.js에서 가짜 fetch로 정확히 검사한다)
  // G. E-08 로그인 콜백 중복 / E-14 고객 문구
  {const T=await open({session:SESSION,hash:'#guiin_auth=kakao&error=login_state_already_used&stage=state'});await T.p.waitForTimeout(1500);
   ok(!(await popup(T.p))&&/loginComplete/.test(T.p.url()),'E-08 로그인 상태에서 중복 콜백 → 오류 없이 로그인 완료');await T.close();}
  {const T=await open({hash:'#guiin_auth=kakao&error=login_state_already_used&stage=state'});await T.p.waitForTimeout(1500);
   const m=await popup(T.p);ok(/이미 처리된 로그인 요청/.test(m)&&/오류 번호: login_state_already_used/.test(m),'E-08 세션 없으면 안내 유지 + 오류 번호');await T.close();}
  {const T=await open({hash:'#guiin_auth=kakao&error=kakao_token_exchange_failed&stage=token'});await T.p.waitForTimeout(1500);
   const m=await popup(T.p);ok(/카카오 로그인을 마치지 못했어요/.test(m)&&!/Client Secret|Redirect URI|Callback URL/.test(m),'E-14 고객용 문구(개발자 문구 없음)');await T.close();}
  // H. E-10 화면 오류 보고: 같은 오류 1번, 페이지당 5건, 확장 프로그램 제외, 개인정보 항목 없음
  {const T=await open({session:SESSION});
   await T.p.evaluate(()=>{for(let i=0;i<3;i++)setTimeout(()=>{throw new Error('same')},0);for(let i=0;i<8;i++)setTimeout(()=>{throw new Error('e'+i)},5);
     window.dispatchEvent(new ErrorEvent('error',{message:'ext',filename:'chrome-extension://x/y.js',lineno:1}));window.dispatchEvent(new ErrorEvent('error',{message:'Script error.'}));});
   await T.p.waitForTimeout(1200);
   ok(T.reports.length===5,`E-10 페이지당 최대 5건 (${T.reports.length})`);
   ok(T.reports.filter(r=>/same/.test(r.message)).length===1,'E-10 같은 오류 1번만');
   ok(!T.reports.some(r=>/ext|Script error/.test(r.message)),'E-10 확장 프로그램·Script error 제외');
   ok([...new Set(T.reports.flatMap(Object.keys))].sort().join(',')==='col,kind,line,message,page,release,screen,source,stack'&&!JSON.stringify(T.reports).includes('usr_'),'E-10 보내는 항목 제한·세션 토큰 미포함');
   await T.close();}
  // I. 관리자 화면이 열린다
  for(const pg of ['/ops-errors.html','/ops-longform-recover.html']){const T=await open({device:'Desktop',page:pg,hash:''});
    ok(T.errs.length===0&&(await T.p.textContent('h1')).trim().length>0,`${pg} 열림, JS 오류 없음`);await T.close();}
  await browser.close();
  console.log(fail?`\n브라우저 테스트 ${fail}건 실패`:'\n브라우저 테스트 모두 통과');process.exit(fail?1:0);
})().catch(async e=>{console.error('테스트 실행 오류:',e);try{await browser?.close()}catch(_){}process.exit(1)});
