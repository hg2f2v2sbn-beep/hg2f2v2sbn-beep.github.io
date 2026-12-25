// 브라우저 시나리오 테스트 — 저장소 파일을 그대로 띄우고, 서버(API)는 가짜 응답으로 대신한다. 운영 서버·실결제·실로그인 없음.
// 실행: npm test (tests 폴더) — Chromium만 사용. 실기기·Safari·인앱 브라우저는 이 테스트로 확인되지 않는다.
const { chromium, devices } = require('playwright');
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),ORIGIN='https://gwiinsaju.com',API='guiin-saju-api.blue-wls.workers.dev';
const MIME={html:'text/html',js:'application/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',json:'application/json',xml:'text/xml',ico:'image/x-icon',txt:'text/plain'};
const SESSION=JSON.stringify({token:'usr_mockSESSIONtokenabcdefghijklmnopqrstuvwxyz0123',userId:'user_mock',provider:'kakao'});
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);if(!c)fail++;};
let browser;
async function open({device='iPhone 13',session=null,apiDown=false,hash='#home',page='/',pay=false,blockFile=null}={}){
  const ctx=await browser.newContext(device==='Desktop'?{viewport:{width:1280,height:900}}:devices[device]);
  const calls=[],reports=[],mock={chartKey:'ck_mock'};
  await ctx.route('**/*',async r=>{const req=r.request(),u=new URL(req.url()),M=req.method(),P=u.pathname;
    if(u.host===API){
      const H={'access-control-allow-origin':ORIGIN,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS','access-control-expose-headers':'Retry-After'};
      if(M==='OPTIONS')return r.fulfill({status:204,headers:H});
      if(apiDown)return r.abort('connectionrefused');
      calls.push({t:Date.now(),k:M+' '+P,body:req.postData()||''});
      const j=(o,s=200,h={})=>r.fulfill({status:s,headers:{...H,...h},contentType:'application/json',body:JSON.stringify(o)});
      if(P==='/api/client-error'){reports.push(JSON.parse(req.postData()||'{}'));return j({ok:true},202);}
      if(P==='/api/session/guest')return j({ok:true,guestId:'guest_mock',guestToken:'gst_mockTOKENabcdefghijklmnopqrstuvwxyz0123456789',expiresAt:'2027-06-01T00:00:00Z'},201);
      if(P==='/api/profiles'&&M==='GET')return j({ok:true,profiles:[]});
      if(P==='/api/profiles'&&M==='POST')return j({ok:true,profile:{id:'profile_1'}},201);
      if(P==='/api/conversations'&&M==='GET')return j({ok:true,conversations:[]});
      if(P==='/api/conversations'&&M==='POST')return j({ok:true,conversation:{id:'conv_1',title:'t'}},201);
      if(P==='/api/chart-snapshots')return j({ok:true,chartSnapshotId:'cs_mock',chartKey:mock.chartKey,verificationState:'CLIENT_FACTS_UNVERIFIED'},201);
      if(P==='/api/me')return j({ok:true,user:{id:'user_mock',display_name:'테스트',status:'active'},identities:[{provider:'kakao'}]});
      if(P==='/api/me/restore-summary')return j({ok:true,restore:{fulfilledOrders:0,activeEntitlements:[],wallet:{balance:0}}});
      if(P==='/api/me/usage')return j({ok:true,usage:{free:{remaining:3,limit:3},wallet:{balance:0}}});
      if(P==='/api/me/purchases')return j({ok:true,purchases:{orders:[],entitlements:[]}});
      if(P==='/api/reviews')return j({ok:true,count:0,items:[]});
      if(pay&&P==='/health')return j({ok:true,paymentsEnabled:true,liveCheckoutReady:true,tossPaymentsReady:true,tossKeyMode:'live',tossTestCheckoutReady:false,kcpSandboxReady:false,serverAccountingReady:true,productCatalogReady:true});
      if(pay&&P==='/api/toss/config')return j({ok:true,mode:'live',clientKey:'live_gck_mock',liveCheckoutReady:true});
      if(pay&&P==='/api/orders'&&M==='POST'){const b=JSON.parse(req.postData()||'{}');return j({ok:true,order:{id:'ord_mock_1',amount:{AI_CHAT_3:1100,LIFETIME_SAJU:5900,PREMIUM_COMPAT:7900}[b.product_code]||0,currency:'KRW'}},201);}
      return j({ok:true});
    }
    if(u.origin!==ORIGIN)return r.abort();
    if(blockFile&&P==='/'+blockFile)return r.abort('connectionrefused');
    let p=decodeURIComponent(P);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
    if(!f.startsWith(ROOT)||!fs.existsSync(f))return r.fulfill({status:404,body:''});
    r.fulfill({status:200,body:fs.readFileSync(f),contentType:MIME[f.split('.').pop()]||'application/octet-stream'});});
  if(pay)await ctx.addInitScript(()=>{window.__toss=[];window.TossPayments=function(key){window.__toss.push(['init',key]);return{widgets(o){return{
    setAmount(a){window.__toss.push(['amount',a.value,a.currency]);return Promise.resolve()},
    renderPaymentWindow(o){window.__toss.push(['window',o.orderName]);return Promise.resolve({on(){},destroy(){}})},
    requestPayment(){return Promise.resolve()}}}}};window.TossPayments.ANONYMOUS='ANON';});
  if(session)await ctx.addInitScript(s=>{try{localStorage.setItem('guiin_user_session_v1',s)}catch(_){}},session);
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('dialog',d=>{errs.push('DIALOG '+d.message().slice(0,80));d.dismiss().catch(()=>{})});
  await p.goto(ORIGIN+page+hash,{waitUntil:'load'});await p.waitForTimeout(1200);
  const count=(since=0)=>{const o={};for(const c of calls)if(c.t>=since)o[c.k]=(o[c.k]||0)+1;return o};
  return {ctx,p,errs,calls,reports,mock,count,close:()=>ctx.close()};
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
     window.dispatchEvent(new ErrorEvent('error',{message:'ext',filename:'chrome-extension://x/y.js',lineno:1}));window.dispatchEvent(new ErrorEvent('error',{message:'Script error.'}));
     window.dispatchEvent(new ErrorEvent('error',{message:'iab',filename:'iabjs://navigation_performance_logger_android',lineno:1}));window.dispatchEvent(new ErrorEvent('error',{message:'Uncaught Error: Error invoking postMessage: Java object is gone'}));});
   await T.p.waitForTimeout(1200);
   ok(T.reports.length===5,`E-10 페이지당 최대 5건 (${T.reports.length})`);
   ok(T.reports.filter(r=>/same/.test(r.message)).length===1,'E-10 같은 오류 1번만');
   ok(!T.reports.some(r=>/ext|Script error|iab|Java object/.test(r.message)),'E-10 확장 프로그램·Script error·앱 내부 브라우저(iabjs://, Java object is gone) 제외');
   ok([...new Set(T.reports.flatMap(Object.keys))].sort().join(',')==='col,kind,line,message,page,release,screen,source,stack'&&!JSON.stringify(T.reports).includes('usr_'),'E-10 보내는 항목 제한·세션 토큰 미포함');
   await T.close();}
  // J. 결제 회귀(E-18): 결제 버튼 → 토스 결제 흐름만 쓰인다. 실제 토스 SDK·결제 없음(가짜 SDK).
  for(const [code,open_,consent,btn,price] of [['AI_CHAT_3',"openPaySheet(3,1100)",'walletPayConsent','walletPayBtn',1100],['LIFETIME_SAJU','openPremiumPay()','premiumPayConsent','premiumPayBtn',5900]]){
    const T=await open({session:SESSION,pay:true});if(code==='LIFETIME_SAJU'){await freeSaju(T.p);T.mock.chartKey=await T.p.evaluate(()=>guiinPaidResourceKey('LIFETIME_SAJU'));}await T.p.waitForTimeout(800);
    await T.p.evaluate(x=>eval(x),open_);await T.p.waitForTimeout(800);
    await T.p.check('#'+consent);await T.p.waitForTimeout(200);
    const enabled=await T.p.evaluate(id=>!document.getElementById(id).disabled,btn);
    await T.p.click('#'+btn);await T.p.waitForTimeout(2500);
    const orders=T.calls.filter(c=>c.k==='POST /api/orders').map(c=>JSON.parse(c.body||'{}').product_code);
    const toss=await T.p.evaluate(()=>window.__toss);
    ok(enabled,`결제(${code}): 동의 후 결제 버튼 활성`);
    ok(orders.length===1&&orders[0]===code,`결제(${code}): 주문 1건만 생성 (${JSON.stringify(orders)})`);
    ok(toss.some(t=>t[0]==='amount'&&t[1]===price&&t[2]==='KRW')&&toss.some(t=>t[0]==='window'),`결제(${code}): 토스 결제창에 ${price}원 전달`);
    ok(!T.calls.some(c=>/\/api\/kcp\//.test(c.k)),`결제(${code}): 옛 KCP 경로 호출 없음`);
    ok(T.errs.length===0,`결제(${code}): JS 오류 없음 `+JSON.stringify(T.errs.slice(0,3)));await T.close();}
  // 12/24: 결제 버튼을 빠르게 3번 눌러도 주문은 1건 (12/7~12/23 운영에서 한 번에 2~3건씩 생김)
  {const T=await open({session:SESSION,pay:true});await freeSaju(T.p);T.mock.chartKey=await T.p.evaluate(()=>guiinPaidResourceKey('LIFETIME_SAJU'));await T.p.waitForTimeout(800);
   await T.p.evaluate(()=>openPremiumPay());await T.p.waitForTimeout(800);await T.p.check('#premiumPayConsent');await T.p.waitForTimeout(200);
   await T.p.evaluate(()=>{const b=document.getElementById('premiumPayBtn');b.click();b.click();b.click();});
   const m0=await T.p.textContent('#premiumPayMsg');
   await T.p.waitForTimeout(6000);
   const orders=T.calls.filter(c=>c.k==='POST /api/orders').length,snaps=T.calls.filter(c=>c.k==='POST /api/chart-snapshots').length;
   ok(orders===1,`빠르게 3번 눌러도 주문 1건 (주문 ${orders}건, 원국 저장 ${snaps}번)`);
   ok(/준비/.test(m0||''),'누르자마자 준비 중 안내 ('+m0+')');
   ok(T.errs.length===0,'3번 누르기: JS 오류 없음 '+JSON.stringify(T.errs.slice(0,3)));await T.close();}
  // 12/25: 비로그인 결제 → 안내 창에서 '바로 결제하기'가 첫 번째 큰 버튼, 누르면 주문 1건 / '먼저 로그인'은 작은 글씨로 로그인 화면
  {const T=await open({pay:true});await freeSaju(T.p);T.mock.chartKey=await T.p.evaluate(()=>guiinPaidResourceKey('LIFETIME_SAJU'));await T.p.waitForTimeout(800);
   await T.p.evaluate(()=>openPremiumPay());await T.p.waitForTimeout(800);await T.p.check('#premiumPayConsent');await T.p.waitForTimeout(200);
   await T.p.click('#premiumPayBtn');await T.p.waitForTimeout(3500);
   const d=await T.p.evaluate(()=>{const w=[...document.querySelectorAll('[role=dialog][aria-modal=true]')].find(x=>/바로 결제하기/.test(x.textContent));if(!w)return null;const bs=[...w.querySelectorAll('button')];return {first:bs[0]&&bs[0].textContent,firstH:bs[0]&&bs[0].getBoundingClientRect().height,second:bs[1]&&bs[1].textContent,secondH:bs[1]&&bs[1].getBoundingClientRect().height};});
   ok(d&&d.first==='바로 결제하기'&&d.second==='먼저 로그인하고 결제할게요'&&d.firstH>d.secondH,'로그인 안내 창: 바로 결제하기가 첫 번째 큰 버튼 '+JSON.stringify(d));
   if(d){await T.p.click('text=바로 결제하기');await T.p.waitForTimeout(5000);}
   const orders=T.calls.filter(c=>c.k==='POST /api/orders').length;ok(orders===1,'바로 결제하기 → 주문 1건 ('+orders+')');
   ok(T.errs.length===0,'비로그인 결제: JS 오류 없음 '+JSON.stringify(T.errs.slice(0,3)));await T.close();}
  {const T=await open({pay:true});await freeSaju(T.p);T.mock.chartKey=await T.p.evaluate(()=>guiinPaidResourceKey('LIFETIME_SAJU'));await T.p.waitForTimeout(800);
   await T.p.evaluate(()=>openPremiumPay());await T.p.waitForTimeout(800);await T.p.check('#premiumPayConsent');await T.p.waitForTimeout(200);
   await T.p.click('#premiumPayBtn');await T.p.waitForTimeout(3500);
   const has=await T.p.$('text=먼저 로그인하고 결제할게요');if(has){await has.click();await T.p.waitForTimeout(1200);}
   const scr=await T.p.evaluate(()=>{const s=[...document.querySelectorAll('.screen')].find(e=>getComputedStyle(e).display!=='none');return s&&s.id});
   const orders=T.calls.filter(c=>c.k==='POST /api/orders').length;
   ok(!!has&&scr==='login'&&orders===0,'먼저 로그인 → 로그인 화면, 주문 없음 ('+scr+', 주문 '+orders+')');await T.close();}
  // 12/8: 원국이 비어 있으면(예: 기둥 값 없음) 결제 전에 멈춘다 — 원국 저장·주문·토스 창 모두 없음, 안내 문구
  {const T=await open({session:SESSION,pay:true});await freeSaju(T.p);await T.p.waitForTimeout(800);
   await T.p.evaluate(()=>{chart.pillars.day.ko='';});
   await T.p.evaluate(()=>openPremiumPay());await T.p.waitForTimeout(800);await T.p.check('#premiumPayConsent');await T.p.waitForTimeout(200);
   await T.p.click('#premiumPayBtn');await T.p.waitForTimeout(2000);
   const msg=await T.p.textContent('#premiumPayMsg'),toss=await T.p.evaluate(()=>window.__toss||[]);
   ok(!T.calls.some(c=>c.k==='POST /api/chart-snapshots'||c.k==='POST /api/orders')&&!toss.some(t=>t[0]==='window'),'빈 원국: 원국 저장·주문·결제창 없음');
   ok(/결제되지 않았어요/.test(msg||'')&&T.errs.length===0,'빈 원국: 다시 보고 결제하라는 안내 ('+(msg||'').slice(0,40)+') '+JSON.stringify(T.errs.slice(0,2)));
   await T.close();}
  // 결제 모듈(toss-payment.js)을 못 받았을 때: 오류 없이 안내만 하고 주문을 만들지 않는다
  {const T=await open({session:SESSION,pay:true,blockFile:'toss-payment.js'});await T.p.waitForTimeout(800);
   await T.p.evaluate(()=>openPaySheet(3,1100));await T.p.waitForTimeout(800);await T.p.check('#walletPayConsent');
   await T.p.evaluate(()=>{const b=document.getElementById('walletPayBtn');b.disabled=false;b.click();});await T.p.waitForTimeout(800);
   const msg=await T.p.textContent('#payMsg');
   ok(!T.calls.some(c=>c.k==='POST /api/orders'||/\/api\/kcp\//.test(c.k)),'결제 모듈 없음: 주문·KCP 요청 없음');
   ok(T.errs.length===0&&/결제/.test(msg||''),'결제 모듈 없음: JS 오류 없이 안내 문구 ('+(msg||'').slice(0,40)+') '+JSON.stringify(T.errs.slice(0,2)));await T.close();}
  // 옛 KCP 복귀 주소로 들어와도 가짜 '결제 완료' 화면이 뜨지 않는다
  {const T=await open({page:'/?kcpTest=auth-ok&order=x&code=0000',hash:''});await T.p.waitForTimeout(800);
   ok(!(await T.p.evaluate(()=>document.getElementById('paymentResult')?.classList.contains('active'))),'옛 KCP 복귀 주소 → 결제 완료 화면 안 뜸');
   ok(T.errs.length===0,'옛 KCP 복귀 주소 JS 오류 없음');await T.close();}
  // I. 관리자 화면이 열린다
  for(const pg of ['/ops-errors.html','/ops-longform-recover.html','/ops-reviews.html']){const T=await open({device:'Desktop',page:pg,hash:''});
    ok(T.errs.length===0&&(await T.p.textContent('h1')).trim().length>0,`${pg} 열림, JS 오류 없음`);await T.close();}
  await browser.close();
  console.log(fail?`\n브라우저 테스트 ${fail}건 실패`:'\n브라우저 테스트 모두 통과');process.exit(fail?1:0);
})().catch(async e=>{console.error('테스트 실행 오류:',e);try{await browser?.close()}catch(_){}process.exit(1)});
