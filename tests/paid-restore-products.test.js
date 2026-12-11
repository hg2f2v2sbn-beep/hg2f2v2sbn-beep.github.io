// 결제 후 토스 복귀(페이지 새로고침) → 결제 완료 화면의 '보기' 버튼과 같은 이동 → 산 풀이가 화면에 보이는지
// 평생사주·2027 운세·아이 기질. 서버는 가짜 응답(실결제·운영 DB 없음). 궁합은 paid-restore.test.js에서 본다.
const { chromium, devices } = require('playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.argv[2]||path.resolve(__dirname,'..'),ORIGIN='https://gwiinsaju.com',API='guiin-saju-api.blue-wls.workers.dev';
const MIME={html:'text/html',js:'application/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',json:'application/json'};
const P={name:'솔',gender:'여',year:2001,month:11,day:3,hour:6,minute:5};
const K={name:'콩이',gender:'남',year:2019,month:4,day:12,hour:9,minute:30};
const UAS={
 kakao:{...devices['iPhone 13'],userAgent:devices['iPhone 13'].userAgent+' KAKAOTALK 10.4.5'},
 instagram:{...devices['Pixel 7'],userAgent:devices['Pixel 7'].userAgent+' Instagram 312.0.0.32.112 Android'},
 iosSafari:{...devices['iPhone 13']},
 androidChrome:{...devices['Pixel 7']}};
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const MONTHS=Array.from({length:12},(_,i)=>({month:i+1,pillar:'',range:'',title:'복원된 2027 월운 '+(i+1)+'월',body:'복원된 2027 월운 본문',love:'',money:'',caution:''}));
async function ctxFor(browser,ua,st){
  const ctx=await browser.newContext({...UAS[ua],timezoneId:'Asia/Seoul',locale:'ko-KR'});
  await ctx.route('**/*',async r=>{const req=r.request(),u=new URL(req.url());
    if(u.host===API){const H={'access-control-allow-origin':ORIGIN,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS','access-control-allow-credentials':'true'};
      if(req.method()==='OPTIONS')return r.fulfill({status:204,headers:H});
      const j=(o,s=200)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(o)});
      let body={};try{body=JSON.parse(req.postData()||'{}')}catch(_){}
      if(u.pathname==='/api/session/guest')return j({ok:true,guestId:'g',guestToken:'gst_mockTOKENabcdefghijklmnopqrstuvwxyz0123456789',expiresAt:'2027-06-01T00:00:00Z'},201);
      if(u.pathname==='/api/chart-snapshots'){const key=sha(JSON.stringify(body.normalized_input)+'|'+body.calculation_rule_version);return j({ok:true,chartSnapshotId:'chart_'+key.slice(0,8),chartKey:key},201);}
      if(u.pathname==='/api/me/restore-summary'&&(st.rsDown||st.rsFail>0)){if(st.rsFail>0)st.rsFail--;return j({error:'temporarily_unavailable'},503);}
      const act=st.owned?st.ownedKeys.map(k=>({entitlement_type:k[0],resource_key:k[1],state:'ACTIVE'})):[];
      if(u.pathname==='/api/me/restore-summary')return j({ok:true,restore:{activeEntitlements:act,fulfilledOrders:act.length}});
      if(u.pathname==='/api/me/purchased-readings')return j({ok:true,items:[]});
      if(u.pathname==='/api/reading/longform'){
        const ent=body.kind==='y2027'?'fortune_2027':'lifetime_saju';
        const ok=act.some(x=>x.entitlement_type===ent&&'chart_'+x.resource_key.slice(0,8)===body.chartSnapshotId);
        if(!ok)return j({error:'entitlement_required'},402);
        if(body.kind==='y2027')return j({ok:true,reading:{headline:'복원된 2027 제목',generatedAt:'2026-12-10T08:50:54Z',summary:'복원된 2027 요약',months:MONTHS}});
        return j({ok:true,reading:{headline:'복원 테스트 평생 제목',generatedAt:'2026-12-10T08:50:54Z',sections:[{label:'첫 이야기',title:'복원된 평생 해설 본문',body:'복원된 평생 해설 본문 내용입니다.'}]}});}
      if(u.pathname==='/health'&&st.healthDown)return j({error:'down'},503);
      if(u.pathname==='/health')return j({ok:true,paymentsEnabled:true,liveCheckoutReady:true,tossPaymentsReady:true,tossKeyMode:'live',productCatalogReady:true,paymentLaunchReady:true,kidReportReady:true});
      return j({ok:true});}
    if(u.origin!==ORIGIN)return r.abort();
    let p=decodeURIComponent(u.pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
    if(!f.startsWith(ROOT)||!fs.existsSync(f))return r.fulfill({status:404,body:''});
    r.fulfill({status:200,body:fs.readFileSync(f),contentType:MIME[f.split('.').pop()]||'application/octet-stream'});});
  return ctx;
}
async function open(ctx,errs){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,140)));await p.goto(ORIGIN+'/#home',{waitUntil:'load'});await p.waitForTimeout(1500);return p;}
const until=async(p,fn,arg,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.evaluate(fn,arg).catch(()=>false))return true;await p.waitForTimeout(400);}return false;};
(async()=>{
  const browser=await chromium.launch();
  // 결제한 명식 키(사이트와 같은 코드로 계산)
  const c0=await ctxFor(browser,'iosSafari',{owned:false,ownedKeys:[]});const p0=await open(c0,[]);
  const prep=await p0.evaluate(([p,k])=>{const base={calendar:'양력',hourUnknown:false,leapMonth:false,dayBoundary:'23',trueSolarApply:false,longitude:126.98};
    return {p:{kind:'lifetime_saju',person:guiinStableBirthResource(GuiinSaju.calculate({...p,...base}))},k:{kind:'lifetime_saju',person:guiinStableBirthResource(GuiinSaju.calculate({...k,hourUnknown:false}))}};},[P,K]);
  await c0.close();
  const kP=sha(JSON.stringify(prep.p)+'|paid-lifetime-resource-v1'),kK=sha(JSON.stringify(prep.k)+'|paid-lifetime-resource-v1');
  for(const ua of Object.keys(UAS)){
    const r={},errs=[];
    const st={owned:false,ownedKeys:[['lifetime_saju',kP],['fortune_2027',kP],['kid_temperament',kK]]};
    const ctx=await ctxFor(browser,ua,st);const p=await open(ctx,errs);
    // 1) 내 사주 입력(결제 전)
    await p.evaluate(x=>{go('saju');const s=(id,v)=>{const e=document.getElementById(id);if(e)e.value=String(v)};s('name',x.name);s('year',x.year);s('month',x.month);s('day',x.day);s('hour',x.hour);s('minute',x.minute);
      document.querySelectorAll('#genderSeg button').forEach(b=>b.classList.toggle('on',b.dataset.v===x.gender));submitSaju();},P);
    await p.waitForTimeout(1500);
    // 2) 아이 기질 입력(결제 전)
    await p.evaluate(x=>{go('kid');const s=(id,v)=>{const e=document.getElementById(id);if(e)e.value=String(v)};s('kName',x.name);s('kYear',x.year);s('kMonth',x.month);s('kDay',x.day);s('kHour',x.hour);s('kMin',x.minute);
      const b=[...document.querySelectorAll('#kGender button')].find(b=>b.getAttribute('data-v')===x.gender);if(b)b.click();},K);
    await p.evaluate(()=>{const b=[...document.querySelectorAll('#kidView button')].find(b=>/기질|보기/.test(b.textContent)&&!b.closest('.seg'));if(b)b.click();});
    await p.waitForTimeout(800);
    r.kidBefore=await p.evaluate(()=>!!document.querySelector('#kidView .kidPaid'));
    // 3) 결제 → 토스에서 돌아오며 페이지 새로고침
    st.owned=true;await p.reload({waitUntil:'load'});await p.waitForTimeout(1500);
    // LIFETIME: 결제 완료 화면의 '보기' = go('result')
    await p.evaluate(()=>go('result'));
    r.life=await until(p,()=>/복원된 평생 해설 본문/.test(document.getElementById('resultView')?.innerText||''),null,20000);
    r.lifeName=await p.evaluate(()=>/솔/.test(document.getElementById('resultView')?.innerText||''));
    // YEAR_2027: guiinY27Refresh + go('y2027')
    await p.evaluate(()=>{try{guiinY27Refresh()}catch(_){};go(document.getElementById('y2027')?'y2027':'home');});
    r.y27=await until(p,()=>/복원된 2027/.test(document.querySelector('.screen.active')?.innerText||''),null,20000);
    if(!r.y27)r.y27text=(await p.evaluate(()=>document.querySelector('.screen.active')?.id+' '+(document.querySelector('.screen.active')?.innerText||'').replace(/\s+/g,' ').slice(0,300)));
    // KID: go('kid') + guiinKidRefresh
    await p.evaluate(()=>{go('kid');try{guiinKidRefresh()}catch(_){}});
    r.kid=await until(p,()=>!!document.querySelector('#kidView .kidPaid'),null,15000);
    r.kidName=await p.evaluate(()=>/콩이/.test(document.getElementById('kidView')?.innerText||''));
    // 4) 한 번 더 새로고침 후 '#result' 로 바로 들어와도
    await p.goto(ORIGIN+'/#result',{waitUntil:'load'});
    r.lifeDirect=await until(p,()=>/복원된 평생 해설 본문/.test(document.getElementById('resultView')?.innerText||''),null,20000);
    // K1: 서버 준비 확인(/health) 실패 + 결제 내역 조회 2번 실패 → 그래도 열린다
    st.healthDown=true;st.rsFail=2;
    await p.goto(ORIGIN+'/#home',{waitUntil:'load'});await p.waitForTimeout(800);
    await p.evaluate(()=>{localStorage.removeItem('guiin_kid_owned_v1');go('kid');try{guiinKidRefresh()}catch(_){}});
    r.kidRetry=await until(p,()=>!!document.querySelector('#kidView .kidPaid'),null,20000);
    // K2: 한 번 확인된 뒤에는 서버가 완전히 안 돼도 이 기기에서 바로 열린다
    st.rsDown=true;
    await p.goto(ORIGIN+'/#home',{waitUntil:'load'});await p.waitForTimeout(800);
    await p.evaluate(()=>{go('kid');try{guiinKidRefresh()}catch(_){}});
    r.kidOffline=await until(p,()=>!!document.querySelector('#kidView .kidPaid'),null,8000);
    // K3: 서버가 정상 응답으로 '없음'이면(환불 등) 다시 잠긴다
    st.rsDown=false;st.healthDown=false;st.ownedKeys=st.ownedKeys.filter(k=>k[0]!=='kid_temperament');
    await p.goto(ORIGIN+'/#home',{waitUntil:'load'});await p.waitForTimeout(800);
    await p.evaluate(()=>{go('kid');try{guiinKidRefresh()}catch(_){}});
    r.kidRevoked=await until(p,()=>!document.querySelector('#kidView .kidPaid')&&!!document.getElementById('kidBuy'),null,12000);
    await ctx.close();
    r.errs=errs;
    const ok=!r.kidBefore&&r.life&&r.lifeName&&r.y27&&r.kid&&r.kidName&&r.lifeDirect&&r.kidRetry&&r.kidOffline&&r.kidRevoked&&!errs.length;
    console.log((ok?'PASS':'FAIL')+'  '+ua+': 결제 후 새로고침 → 평생사주·2027 운세·아이 기질 풀이 표시, 아이 기질 서버 장애·재시도·기기 기억·환불 잠금'+(ok?'':' '+JSON.stringify(r)));if(!ok)process.exitCode=1;
  }
  await browser.close();
})();
