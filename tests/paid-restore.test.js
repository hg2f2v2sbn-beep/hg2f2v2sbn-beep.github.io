// 12/10 장애 재현·검증(서버는 가짜 응답, 실결제·운영 DB 없음): 결제 후 페이지 새로고침(토스 복귀) → '구매한 서비스 보기' → 궁합 해설이 보이는지
const { chromium, devices } = require('playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.argv[2]||'/home/user/hg2f2v2sbn-beep.github.io',ORIGIN='https://gwiinsaju.com',API='guiin-saju-api.blue-wls.workers.dev';
const MIME={html:'text/html',js:'application/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',json:'application/json'};
const A={name:'하늘',gender:'여',year:1995,month:5,day:20,hour:14,minute:30},B={name:'바다',gender:'남',year:1988,month:2,day:4,hour:23,minute:40},L={name:'솔',gender:'여',year:2001,month:11,day:3,hour:6,minute:5};
const UAS={
 kakao:{...devices['iPhone 13'],userAgent:devices['iPhone 13'].userAgent+' KAKAOTALK 10.4.5'},
 instagram:{...devices['Pixel 7'],userAgent:devices['Pixel 7'].userAgent+' Instagram 312.0.0.32.112 Android'},
 iosSafari:{...devices['iPhone 13']},
 androidChrome:{...devices['Pixel 7']}};
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
async function ctxFor(browser,ua,state){
  const ctx=await browser.newContext({...UAS[ua],timezoneId:'Asia/Seoul',locale:'ko-KR'});
  await ctx.route('**/*',async r=>{const req=r.request(),u=new URL(req.url());
    if(u.host===API){const H={'access-control-allow-origin':ORIGIN,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS','access-control-allow-credentials':'true'};
      if(req.method()==='OPTIONS')return r.fulfill({status:204,headers:H});
      const j=(o,s=200)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(o)});
      let body={};try{body=JSON.parse(req.postData()||'{}')}catch(_){}
      state.calls.push(req.method()+' '+u.pathname);
      if(u.pathname==='/api/session/guest')return j({ok:true,guestId:'g',guestToken:'gst_mockTOKENabcdefghijklmnopqrstuvwxyz0123456789',expiresAt:'2027-06-01T00:00:00Z'},201);
      if(u.pathname==='/api/chart-snapshots'){const key=sha(JSON.stringify(body.normalized_input)+'|'+body.calculation_rule_version);state.snaps[key]=body.normalized_input;return j({ok:true,chartSnapshotId:'chart_'+key.slice(0,8),chartKey:key},201);}
      if(u.pathname==='/api/me/restore-summary'){const act=state.owned?state.ownedKeys.map(k=>({entitlement_type:k[0],resource_key:k[1],state:'ACTIVE'})):[];return j({ok:true,restore:{activeEntitlements:act,fulfilledOrders:act.length}});}
      if(u.pathname==='/api/me/purchased-readings')return j({ok:true,items:state.owned?state.items:[]});
      if(u.pathname==='/api/reading/longform'){const kind=body.kind;const owned=state.owned&&state.ownedKeys.some(k=>'chart_'+k[1].slice(0,8)===body.chartSnapshotId);
        if(!owned)return j({error:'entitlement_required'},402);
        return j({ok:true,reading:{headline:kind==='compat'?'복원 테스트 궁합 제목':'복원 테스트 평생 제목',generatedAt:'2026-12-10T08:50:54Z',sections:[{label:'첫 이야기',title:kind==='compat'?'복원된 궁합 해설 본문':'복원된 평생 해설 본문',body:'본문 문단입니다.'}]}});}
      if(u.pathname==='/health')return j({ok:true,paymentsEnabled:true,liveCheckoutReady:true,tossPaymentsReady:true,tossKeyMode:'live',productCatalogReady:true,paymentLaunchReady:true});
      return j({ok:true});}
    if(u.origin!==ORIGIN)return r.abort();
    let p=decodeURIComponent(u.pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
    if(!f.startsWith(ROOT)||!fs.existsSync(f))return r.fulfill({status:404,body:''});
    r.fulfill({status:200,body:fs.readFileSync(f),contentType:MIME[f.split('.').pop()]||'application/octet-stream'});});
  return ctx;
}
async function open(ctx,errs){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,140)));await p.goto(ORIGIN+'/#home',{waitUntil:'load'});await p.waitForTimeout(1500);return p;}
const fill=async(p,a,b)=>p.evaluate(([a,b])=>{go('match');const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v==null?'':String(v)};
  for(const [px,x] of [['a',a],['b',b]]){set(px+'Name',x.name);set(px+'Year',x.year);set(px+'Month',x.month);set(px+'Day',x.day);set(px+'Hour',x.hour);set(px+'Min',x.minute);document.querySelectorAll('#'+px+'Gender button').forEach(bt=>bt.classList.toggle('on',bt.dataset.v===x.gender));}
  submitMatch();},[a,b]);
const view=p=>p.evaluate(()=>{const a=document.querySelector('.screen.active');return {screen:a&&a.id,text:(document.getElementById('matchView')?.innerText||'').replace(/\s+/g,' ')};});
(async()=>{
  const browser=await chromium.launch();const out={};
  // 미리: 결제한 두 사람 키와 평생사주 키 만들기(같은 코드로 계산)
  const st0={calls:[],snaps:{},owned:false,ownedKeys:[],items:[]};const c0=await ctxFor(browser,'iosSafari',st0);const e0=[];const p0=await open(c0,e0);
  const prep=await p0.evaluate(([a,b,l])=>{const ca=GuiinSaju.calculate({...a,calendar:'양력',hourUnknown:false,leapMonth:false,dayBoundary:'23',trueSolarApply:false,longitude:126.98}),cb=GuiinSaju.calculate({...b,calendar:'양력',hourUnknown:false,leapMonth:false,dayBoundary:'23',trueSolarApply:false,longitude:126.98});
    const pair=[guiinStableBirthResource(ca),guiinStableBirthResource(cb)].sort((x,y)=>JSON.stringify(x).localeCompare(JSON.stringify(y)));
    const cl=GuiinSaju.calculate({...l,calendar:'양력',hourUnknown:false,leapMonth:false,dayBoundary:'23',trueSolarApply:false,longitude:126.98});
    return {compat:{kind:'premium_compat',pair},life:{kind:'lifetime_saju',person:guiinStableBirthResource(cl)}};},[A,B,L]);
  await c0.close();
  const kC=sha(JSON.stringify(prep.compat)+'|paid-compat-resource-v1'),kL=sha(JSON.stringify(prep.life)+'|paid-lifetime-resource-v1');
  const items=[{product:'PREMIUM_COMPAT',entitlement:'premium_compat',resourceKey:kC,chartSnapshotId:'chart_'+kC.slice(0,8),orderRef:'4fdcd62f',grantedAt:'2026-12-10T08:47:02Z',input:prep.compat,reading:{state:'DONE'}},
               {product:'LIFETIME_SAJU',entitlement:'lifetime_saju',resourceKey:kL,chartSnapshotId:'chart_'+kL.slice(0,8),orderRef:'aaaa1111',grantedAt:'2026-12-09T08:47:02Z',input:prep.life,reading:{state:'PENDING'}}];
  for(const ua of Object.keys(UAS)){
    const r={};const errs=[];
    // S1: 결제 전 궁합을 봄(이 기기에 저장) → 결제 → 토스에서 돌아오며 새로고침 → '구매한 서비스 보기'
    const st={calls:[],snaps:{},owned:false,ownedKeys:[['premium_compat',kC],['lifetime_saju',kL]],items};
    const ctx=await ctxFor(browser,ua,st);let p=await open(ctx,errs);
    await fill(p,A,B);await p.waitForTimeout(1200);r.beforePay=(await view(p)).screen;
    st.owned=true;await p.reload({waitUntil:'load'});await p.waitForTimeout(1500);
    await p.evaluate(()=>{const has=typeof guiinOpenPaidCompat==='function';if(has)guiinOpenPaidCompat({orderRef:'4fdcd62f'});else go('matchResult');});
    await p.waitForTimeout(6000);let v=await view(p);
    r.S1_screen=v.screen;r.S1_reading=/복원된 궁합 해설 본문/.test(v.text);r.S1_names=/하늘/.test(v.text)&&/바다/.test(v.text);r.S1_len=v.text.length;
    // S1b: 그 상태에서 다시 새로고침하고 첫 화면이 matchResult인 경우
    await p.goto(ORIGIN+'/#matchResult',{waitUntil:'load'});await p.waitForTimeout(6000);v=await view(p);r.S1b_reading=/복원된 궁합 해설 본문/.test(v.text);
    // S3: 마이페이지 → 구매한 해설 다시 보기 → 평생사주 열기
    await p.evaluate(()=>go('mypage'));await p.waitForTimeout(500);
    r.S3_menu=await p.evaluate(()=>!!document.querySelector('#mypage [data-gpr-menu]'));
    if(r.S3_menu){await p.click('#mypage [data-gpr-menu]');await p.waitForTimeout(1500);
      r.S3_list=await p.evaluate(()=>[...document.querySelectorAll('#purchasedView .gprItem')].map(x=>x.innerText.replace(/\s+/g,' ')).join(' / '));
      await p.click('#purchasedView .gprItem[data-gpr-item="1"]');await p.waitForTimeout(6000);
      r.S3_life=await p.evaluate(()=>({screen:document.querySelector('.screen.active')?.id,reading:/복원된 평생 해설 본문/.test(document.getElementById('resultView')?.innerText||'')}));
      }
    await ctx.close();
    // S2: 다른 브라우저(이 기기 저장 없음)에서 같은 계정
    const st2={calls:[],snaps:{},owned:true,ownedKeys:[['premium_compat',kC],['lifetime_saju',kL]],items};
    const ctx2=await ctxFor(browser,ua,st2);p=await open(ctx2,errs);
    await p.evaluate(()=>{if(typeof guiinOpenPaidCompat==='function')guiinOpenPaidCompat();else go('matchResult');});await p.waitForTimeout(6000);v=await view(p);
    r.S2_reading=/복원된 궁합 해설 본문/.test(v.text);r.S2_screen=v.screen;
    await ctx2.close();
    // S4: 결제 안 한 사람
    const st4={calls:[],snaps:{},owned:false,ownedKeys:[],items:[]};const ctx4=await ctxFor(browser,ua,st4);p=await open(ctx4,errs);
    await p.evaluate(()=>{if(typeof guiinOpenPaidCompat==='function')guiinOpenPaidCompat();else go('matchResult');});await p.waitForTimeout(2500);v=await view(p);
    r.S4_text=v.text.slice(0,60);await ctx4.close();
    r.errs=errs;out[ua]=r;
    const ok=r.S1_reading&&r.S1_names&&r.S1b_reading&&r.S3_menu&&r.S3_life&&r.S3_life.reading&&r.S2_reading&&/^궁합 정보를/.test(r.S4_text)&&!errs.length;
    console.log((ok?'PASS':'FAIL')+'  '+ua+': 결제 후 새로고침→궁합 해설 표시, 다른 브라우저 복원, 구매한 해설 목록→평생사주, 미구매 안내'+(ok?'':' '+JSON.stringify(r)));if(!ok)process.exitCode=1;
  }
  await browser.close();
})();
