// 화면 그리기 기준값(골든) 테스트 — E-17 구조 정리용.
// 사주 결과(renderResult)와 궁합 결과(renderCompatCards)를 탭·무료/유료별로 그린 HTML을 지문(sha256)으로 저장해 두고,
// 구조를 바꾼 뒤에도 한 글자도 달라지지 않았는지 확인한다. 날짜·난수는 고정한다. 서버(API)는 가짜 응답.
// 실행: node render-golden.test.js            → 비교
//       node render-golden.test.js --update   → 지금 코드 기준으로 기준값을 다시 저장(화면을 일부러 바꿨을 때만)
// 다르면 tests/.golden-out/ 에 실제 HTML을 남겨 차이를 볼 수 있게 한다.
const { chromium } = require('playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),ORIGIN='https://gwiinsaju.com',API='guiin-saju-api.blue-wls.workers.dev';
const GOLDEN=path.join(__dirname,'render-golden.json'),OUT=path.join(__dirname,'.golden-out');
const UPDATE=process.argv.includes('--update');
const MIME={html:'text/html',js:'application/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',json:'application/json'};
const FIXED=new Date('2026-12-08T12:00:00+09:00');
const PEOPLE=[
  {name:'하늘',gender:'여',year:1995,month:5,day:20,hour:14,minute:30},
  {name:'바다',gender:'남',year:1988,month:2,day:4,hour:23,minute:40},
  {name:'솔',gender:'여',year:2001,month:11,day:3,hour:6,minute:5},
  {name:'별',gender:'남',year:1972,month:8,day:15,hour:null}];
const PAIRS=[[0,1],[2,3],[1,2]];

async function page(browser){
  const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Seoul',locale:'ko-KR'});
  await ctx.route('**/*',async r=>{const req=r.request(),u=new URL(req.url());
    if(u.host===API){const H={'access-control-allow-origin':ORIGIN,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS'};
      if(req.method()==='OPTIONS')return r.fulfill({status:204,headers:H});
      const j=(o,s=200)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(o)});
      if(u.pathname==='/api/session/guest')return j({ok:true,guestId:'g',guestToken:'gst_mockTOKENabcdefghijklmnopqrstuvwxyz0123456789',expiresAt:'2027-06-01T00:00:00Z'},201);
      if(u.pathname==='/api/me/restore-summary')return j({ok:true,restore:{activeEntitlements:[]}});
      return j({ok:true});}
    if(u.origin!==ORIGIN)return r.abort();
    let p=decodeURIComponent(u.pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
    if(!f.startsWith(ROOT)||!fs.existsSync(f))return r.fulfill({status:404,body:''});
    r.fulfill({status:200,body:fs.readFileSync(f),contentType:MIME[f.split('.').pop()]||'application/octet-stream'});});
  // 난수 고정(같은 순서로 같은 값)
  await ctx.addInitScript(()=>{let s=20261208;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};});
  const p=await ctx.newPage();await p.clock.setFixedTime(FIXED);
  const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
  await p.goto(ORIGIN+'/#home',{waitUntil:'load'});await p.waitForTimeout(1200);
  return {ctx,p,errs};
}
// 그린 뒤 늦게 붙는 장식(타이머로 붙는 목차 등)까지 끝나도록, 화면이 0.8초 동안 안 바뀔 때까지 기다린다(최대 6초)
// 6초가 지나도 멈추지 않으면 그 화면 이름을 restless에 남긴다(상자가 끝없이 옮겨지는 문제를 잡는다).
const restless=[];
const settle=(p,sel,name)=>p.evaluate(sel=>new Promise(res=>{const el=document.querySelector(sel);let last=el?el.innerHTML:'',still=0,n=0;
  const t=setInterval(()=>{const cur=el?el.innerHTML:'';if(cur===last)still+=100;else{still=0;last=cur;}n+=100;if(still>=800||n>=6000){clearInterval(t);
    if(still<800||!el)return res(still>=800);
    // 멈춘 것처럼 보여도 상자를 뺐다 다시 넣는(같은 HTML로 돌아오는) 왕복은 위 비교로 안 잡힌다 → 1.5초 동안 상자 추가·삭제가 없어야 통과
    let moves=0;const mo=new MutationObserver(ms=>{for(const m of ms)moves+=m.addedNodes.length+m.removedNodes.length;});
    mo.observe(el,{childList:true,subtree:true});setTimeout(()=>{mo.disconnect();res(moves===0);},1500);}},100);}),sel).then(ok=>{if(!ok&&name)restless.push(name);});
// 화면 HTML을 읽는다. 12/9까지는 큰 상자 순서가 매번 바뀌어서(무료 화면 다른 탭에서 장문 카드 자리를 두고 두 규칙이 끝없이 다툼) 순서를 빼고 비교했지만,
// 그 원인을 고친 뒤로는 순서까지 그대로 비교한다. 상자 순서·글자·구조가 하나라도 바뀌면 지문이 달라진다.
const capture=(p,sel)=>p.evaluate(sel=>{const el=document.querySelector(sel);return el?el.innerHTML:'';},sel);
const norm=h=>String(h||'').replace(/\s+/g,' ').trim();
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,24);

(async()=>{
  const browser=await chromium.launch();const got={},html={};let errors=[];
  // 사주 결과: 사람별 × 탭 × 무료/유료
  {const {ctx,p,errs}=await page(browser);
   const tabs=await p.$$eval('#resultTabs button',b=>b.map(x=>x.dataset.tab).filter(Boolean));
   for(const [i,P] of PEOPLE.entries()){
     await p.evaluate(P=>{chart=GuiinSaju.calculate({...P,calendar:'양력',hourUnknown:P.hour==null,hour:P.hour??12,minute:P.minute??0,dayBoundary:'23'});GUIIN_VERIFIED_ENTITLEMENTS.lifetimeSaju=false;currentTab='summary';go('result');},P);
     for(const premium of [false,true]){
       for(const t of tabs){
         await p.evaluate(([t,premium])=>{GUIIN_VERIFIED_ENTITLEMENTS.lifetimeSaju=premium;currentTab=t;renderResult();},[t,premium]);const k=`saju:${i}:${premium?'paid':'free'}:${t}`;await settle(p,'#resultView',k);
         html[k]=norm(await capture(p,'#resultView'));got[k]=sha(html[k]);
       }}}
   errors=errors.concat(errs.map(e=>'saju '+e));await ctx.close();}
  // 궁합 결과: 쌍별 × 탭 × 무료/유료 (실제 입력 화면 → submitMatch 경로)
  {const {ctx,p,errs}=await page(browser);
   for(const [pi,[x,y]] of PAIRS.entries()){
     await p.evaluate(([A,B])=>{go('match');const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v==null?'':String(v);};
       for(const [pre,P] of [['a',A],['b',B]]){set(pre+'Name',P.name);set(pre+'Year',P.year);set(pre+'Month',P.month);set(pre+'Day',P.day);set(pre+'Hour',P.hour);set(pre+'Min',P.minute);
         document.querySelectorAll('#'+pre+'Gender button,[data-seg="'+pre+'Gender"] button').forEach(b=>b.classList.toggle('on',(b.dataset.v||b.textContent.trim())===P.gender||b.textContent.includes(P.gender==='여'?'여':'남')));}
       submitMatch();},[PEOPLE[x],PEOPLE[y]]);
     await p.waitForTimeout(400);await settle(p,'#matchView');
     for(const premium of [false,true]){
       for(const t of ['summary','love','marriage','partner']){
         await p.evaluate(([t,premium])=>{GUIIN_VERIFIED_ENTITLEMENTS.compat=premium;setMatchTab(t);},[t,premium]);const k=`compat:${pi}:${premium?'paid':'free'}:${t}`;await settle(p,'#matchView',k);
         html[k]=norm(await capture(p,'#matchView'));got[k]=sha(html[k]);
       }}}
   errors=errors.concat(errs.map(e=>'compat '+e));await ctx.close();}
  await browser.close();
  if(process.env.DUMP){fs.mkdirSync(process.env.DUMP,{recursive:true});for(const k in html)fs.writeFileSync(path.join(process.env.DUMP,k.replace(/:/g,'_')+'.html'),html[k]);}
  const n=Object.keys(got).length;
  const empty=Object.entries(html).filter(([,h])=>h.length<200).map(([k])=>k);
  if(UPDATE){fs.writeFileSync(GOLDEN,JSON.stringify(got,null,1)+'\n');console.log(`기준값 ${n}개 저장 (JS 오류 ${errors.length}건, 너무 짧은 화면 ${empty.length}개)`);process.exit(errors.length||empty.length?1:0);}
  const want=JSON.parse(fs.readFileSync(GOLDEN,'utf8'));let fail=0;
  const diff=Object.keys({...want,...got}).filter(k=>want[k]!==got[k]);
  if(diff.length){fs.mkdirSync(OUT,{recursive:true});for(const k of diff)if(html[k]!=null)fs.writeFileSync(path.join(OUT,k.replace(/:/g,'_')+'.html'),html[k]);}
  const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);if(!c)fail++;};
  ok(n===Object.keys(want).length&&n>=60,`화면 ${n}개 확인(사주 ${PEOPLE.length}명·궁합 ${PAIRS.length}쌍, 탭별, 무료/유료)`);
  ok(diff.length===0,'모든 화면이 기준값과 똑같음'+(diff.length?` — 다른 화면 ${diff.length}개: ${diff.slice(0,6).join(', ')} (실제 HTML: tests/.golden-out/)`:''));
  ok(errors.length===0,'JS 오류 없음 '+JSON.stringify(errors.slice(0,3)));
  ok(empty.length===0,'빈 화면 없음 '+empty.join(','));
  ok(restless.length===0,'그린 뒤 화면이 멈춤(계속 바뀌는 화면 없음) '+restless.slice(0,6).join(','));
  console.log(fail?`\n화면 기준값 테스트 ${fail}건 실패`:'\n화면 기준값 테스트 모두 통과');process.exit(fail?1:0);
})().catch(e=>{console.error('테스트 실행 오류:',e);process.exit(1)});
