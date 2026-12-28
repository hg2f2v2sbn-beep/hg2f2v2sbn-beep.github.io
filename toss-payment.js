/* GUIIN SAJU · Toss Payments V2.7 · test/live split + recovery/idempotency
 * Test mode uses /api/toss/test/order + /api/toss/test/confirm and NEVER grants entitlements.
 * Live mode uses /api/orders + /api/toss/confirm and is gated by the Worker launch gate.
 * The Toss secret key is never used in this browser file.
 */
(function(root){
  "use strict";

  const PROVIDER="toss_payments";
  const PRODUCT_LABELS={
    LIFETIME_SAJU:"프리미엄 평생사주",
    PREMIUM_COMPAT:"프리미엄 궁합",
    YEAR_2027:"귀인사주 2027년 운세",
    KID_TEMPERAMENT:"귀인사주 우리 아이 기질",
    REL_COMPAT:"귀인사주 관계 궁합 상세",
    AI_CHAT_3:"AI 사주상담 질문 3회 패키지",
    AI_CHAT_6:"AI 사주상담 질문 6회 패키지",
    AI_CHAT_9:"AI 사주상담 질문 9회 패키지",
    AI_CHAT_18:"AI 사주상담 질문 18회 패키지"
  };

  let state={
    checked:false,
    mode:"missing",
    liveEnabled:false,
    liveCheckoutReady:false,
    testCheckoutReady:false,
    tossReady:false,
    serverAccountingReady:false,
    productCatalogReady:false,
    error:false
  };

  let paymentBusy=false;
  /* 12/24: 결제 버튼을 누른 뒤 준비 확인(1~3초) 동안 화면 반응이 없어 여러 번 누르면 누른 만큼 주문이 생겼다(12/7~12/23, 한 번에 2~3건).
     누르는 순간 잠그고 '준비하고 있어요'를 바로 보여 준다. 금액·주문·승인 방식은 그대로 */
  let payStarting=false;
  let activePaymentWindow=null;
  function sleep(ms){return new Promise(resolve=>setTimeout(resolve,ms));}

  /* 2026-12-08 결제 전 로그인 권유
   * 비회원 결제는 그 브라우저에만 묶여서, 다른 브라우저(카톡·인스타 앱 안 → 크롬 등)에서 로그인하면 구매내역이 안 보인다.
   * 비로그인 상태로 결제 버튼을 누르면 '로그인하고 결제 / 그냥 결제'를 고르게 한다.
   * 12/25: 로그인을 고른 사람이 로그인 화면에서 그냥 나가는 일이 있어, '바로 결제하기'를 큰 버튼으로, 로그인은 작은 글씨로 바꿈(결제 후 같은 화면에서 로그인하면 서버가 구매를 계정으로 옮김). 그냥 결제를 고르면 이 탭에서는 다시 묻지 않는다. */
  const NUDGE_SKIP_KEY="guiin_pay_guest_ok_v1",RESUME_KEY="guiin_pay_resume_v1";
  function signedIn(){
    try{if(typeof root.guiinAuthSession==="function")return !!root.guiinAuthSession()?.token;}catch(_e){}
    try{return !!root.GuiinMemberData?.authSession?.();}catch(_e){return false;}
  }
  function nudgeTrack(name){try{root.__guiinTrack&&root.__guiinTrack.send("signup_open","paynudge_"+name)}catch(_e){}}
  function loginNudge(productCode){
    if(signedIn())return Promise.resolve(true);
    try{if(sessionStorage.getItem(NUDGE_SKIP_KEY)==="1")return Promise.resolve(true);}catch(_e){}
    if(typeof root.go!=="function"||!document.getElementById("login"))return Promise.resolve(true);
    return new Promise(function(resolve){
      const d=document;
      const wrap=d.createElement("div");
      wrap.setAttribute("role","dialog");wrap.setAttribute("aria-modal","true");
      wrap.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(20,24,22,.45);display:flex;align-items:flex-end;justify-content:center";
      const box=d.createElement("div");
      box.style.cssText="width:100%;max-width:480px;background:#fffefa;border-radius:22px 22px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.15);font-family:inherit;color:#252b2a";
      const h=d.createElement("div");h.style.cssText="font-weight:900;font-size:18px;margin-bottom:8px";h.textContent="로그인 없이 바로 결제할 수 있어요";
      const p=d.createElement("div");p.style.cssText="font-size:14px;line-height:1.65;color:#5f6762";
      p.textContent="결제한 내용은 지금 이 화면에 저장돼요. 결제한 뒤 여기서 카카오·네이버로 로그인하면 계정으로 옮겨져서, 다른 폰이나 브라우저에서도 볼 수 있어요.";
      const b1=d.createElement("button");b1.type="button";
      b1.style.cssText="width:100%;border:0;background:none;padding:12px 8px 4px;font-weight:700;font-size:14px;margin-top:4px;color:#6b726d;text-decoration:underline;text-underline-offset:3px;cursor:pointer";
      b1.textContent="먼저 로그인하고 결제할게요";
      const b2=d.createElement("button");b2.type="button";
      b2.style.cssText="width:100%;border:0;border-radius:15px;padding:15px;font-weight:900;font-size:17px;margin-top:16px;background:#FEE500;color:#191919;cursor:pointer";
      b2.textContent="바로 결제하기";
      box.append(h,p,b2,b1);wrap.appendChild(box);
      let done=false;
      function close(v){if(done)return;done=true;try{wrap.remove();}catch(_e){}resolve(v);}
      b1.addEventListener("click",function(){
        nudgeTrack("login");
        try{localStorage.setItem(RESUME_KEY,JSON.stringify({productCode:String(productCode||""),at:Date.now()}));}catch(_e){}
        close(false);
        watchResume();
        try{root.go("login");root.scrollTo&&root.scrollTo(0,0);}catch(_e){}
      });
      b2.addEventListener("click",function(){
        nudgeTrack("guest");
        try{sessionStorage.setItem(NUDGE_SKIP_KEY,"1");}catch(_e){}
        close(true);
      });
      wrap.addEventListener("click",function(e){if(e.target===wrap){nudgeTrack("dismiss");close(false);}});
      d.body.appendChild(wrap);
      nudgeTrack("shown");
    });
  }
  /* 로그인하고 돌아오면(카카오는 페이지가 새로 열림) 결제를 이어가도록 안내 */
  function resumeAfterLogin(){
    let r=null;try{r=JSON.parse(localStorage.getItem(RESUME_KEY)||"null");}catch(_e){}
    if(!r)return;
    if(!r.at||Date.now()-Number(r.at)>3600000){try{localStorage.removeItem(RESUME_KEY);}catch(_e){}return;}
    if(!signedIn())return;
    try{localStorage.removeItem(RESUME_KEY);}catch(_e){}
    const msg="로그인됐어요. 이제 결제하면 어느 기기에서 로그인해도 "+productLabel(r.productCode)+"을(를) 볼 수 있어요. 방금 보던 사주를 다시 열고 결제 버튼을 눌러 주세요.";
    try{if(typeof root.showGuiinPopup==="function")root.showGuiinPopup(msg,"로그인 완료");}catch(_e){}
  }
  function setBusy(v){
    paymentBusy=!!v;
    try{setPaymentReadinessUI();}catch(_e){}
  }
  function timed(promise,ms=10000,label="request_timeout"){
    let timer;
    return Promise.race([
      Promise.resolve(promise),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label)),ms);})
    ]).finally(()=>clearTimeout(timer));
  }
  function confirmIdempotency(orderId,mode){
    const key="guiin_toss_confirm_idem_"+String(mode)+"_"+String(orderId);
    try{
      let v=sessionStorage.getItem(key)||"";
      if(!v){v=randomId(mode==="test"?"toss_test_confirm_":"toss_confirm_");sessionStorage.setItem(key,v);}
      return v;
    }catch(_e){return randomId(mode==="test"?"toss_test_confirm_":"toss_confirm_");}
  }

  function el(id){return document.getElementById(id);}
  function apiBase(){
    try{
      const runtime=root.GuiinRuntimeConfig;
      const v=runtime&&typeof runtime.apiBase==="function"?runtime.apiBase():"";
      return String(v||"https://guiin-saju-api.blue-wls.workers.dev").replace(/\/+$/,"");
    }catch(_e){return "https://guiin-saju-api.blue-wls.workers.dev";}
  }
  function randomId(prefix){
    try{
      if(root.guiinRandomId)return root.guiinRandomId(prefix);
      if(root.crypto&&root.crypto.randomUUID)return prefix+root.crypto.randomUUID();
    }catch(_e){}
    return prefix+Date.now().toString(36)+Math.random().toString(36).slice(2);
  }
  function api(path,options){
    if(typeof root.guiinApi==="function")return root.guiinApi(path,options||{});
    return fetch(apiBase()+path,options||{});
  }
  async function ensureSession(){
    try{await root.GuiinMemberData?.ensureServerGuest?.();}catch(_e){}
    return true;
  }
  function isTestReady(s){return s?.mode==="test"&&s?.testCheckoutReady===true&&s?.tossReady===true;}
  function isLiveReady(s){return s?.mode==="live"&&s?.liveEnabled===true&&s?.liveCheckoutReady===true&&s?.tossReady===true;}
  function isCheckoutReady(s){return isTestReady(s)||isLiveReady(s);}
  function legacyStateSync(){
    try{
      if(typeof guiinPaymentState!=="undefined")guiinPaymentState={
        checked:state.checked,
        liveEnabled:state.liveEnabled,
        liveCheckoutReady:state.liveCheckoutReady,
        sandboxEnabled:isTestReady(state),
        serverAccountingReady:state.serverAccountingReady,
        productCatalogReady:state.productCatalogReady,
        error:state.error
      };
    }catch(_e){}
  }
  function consentId(buttonId){
    if(buttonId==="walletPayBtn")return "walletPayConsent";
    if(buttonId==="premiumPayBtn")return "premiumPayConsent";
    if(buttonId==="y27PayBtn")return "y27PayConsent";
    return "compatPayConsent";
  }
  function readinessId(buttonId){
    if(buttonId==="walletPayBtn")return "walletPayReadiness";
    if(buttonId==="premiumPayBtn")return "premiumPayReadiness";
    if(buttonId==="y27PayBtn")return "y27PayReadiness";
    return "compatPayReadiness";
  }
  function setButtonLabels(){
    const w=el("walletPayBtn"),p=el("premiumPayBtn"),c=el("compatPayBtn");
    const prefix=isTestReady(state)?"토스 테스트":"토스페이먼츠";
    if(w)w.textContent=prefix+" 결제하기";
    /* 12/11: 결제 버튼을 누르는 것이 청약철회 제한·환불정책 동의(버튼 위에 안내). 체크 칸은 없앴다 */
    if(p)p.textContent=isTestReady(state)?prefix+" 5,900원 결제하기":"동의하고 5,900원 결제하기";
    if(c)c.textContent=isTestReady(state)?prefix+" 5,900원 결제하기":"동의하고 5,900원 결제하기";
  }
  function setPaymentReadinessUI(){
    setButtonLabels();
    const ready=isCheckoutReady(state);
    const testReady=isTestReady(state);
    for(const buttonId of ["walletPayBtn","premiumPayBtn","compatPayBtn","y27PayBtn"]){
      const b=el(buttonId),r=el(readinessId(buttonId));
      if(!b||!r)continue;
      const consentOk=!!el(consentId(buttonId))?.checked;
      r.className="payReadiness "+(state.error?"error":ready?(testReady?"sandbox":"ready"):"wait");
      if(paymentBusy){
        r.textContent="결제 절차가 진행 중이에요. 결제창을 닫거나 완료할 때까지 잠시 기다려 주세요.";
        b.disabled=true;
      }else if(state.error){
        r.textContent="결제 서버 상태를 확인하지 못했어요. 현재 구매는 진행하지 않습니다.";
        b.disabled=true;
      }else if(testReady){
        r.textContent=consentOk
          ?"토스 테스트 결제 준비가 확인됐어요. 실제 상품·이용권은 지급되지 않습니다."
          :"테스트 결제입니다. 약관과 환불정책을 확인한 뒤 진행해 주세요.";
        b.disabled=!consentOk;
      }else if(ready){
        r.textContent=consentOk?"토스페이먼츠 결제 준비가 확인됐어요.":"약관과 환불정책을 확인한 뒤 결제를 진행해 주세요.";
        b.disabled=!consentOk;
      }else{
        r.textContent="토스페이먼츠 연동 점검 중입니다. 현재는 안전하게 잠가두었어요.";
        b.disabled=true;
      }
    }
    const info=el("paymentInfoStatus");
    if(info){
      info.className="paymentInfoStatus "+(state.error?"error":testReady?"sandbox":ready?"ready":"");
      info.textContent=state.error
        ?"결제 서버 상태를 확인하지 못했습니다."
        :testReady
          ?"토스페이먼츠 테스트 결제가 활성화되어 있습니다. 실제 청구·상품 지급은 하지 않습니다."
          :ready
            ?"토스페이먼츠 실결제가 활성화되어 있습니다."
            :"토스페이먼츠 연동 준비 중입니다.";
    }
  }
  async function refreshPaymentReadiness(){
    try{
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),6500);
      let res;
      try{res=await fetch(apiBase()+"/health",{cache:"no-store",headers:{"Accept":"application/json"},signal:controller.signal});}
      finally{clearTimeout(timer);}
      const data=await res.json().catch(()=>({}));
      if(!res.ok)throw new Error("health_failed");
      state={
        checked:true,
        mode:String(data?.tossKeyMode||"missing"),
        liveEnabled:data?.paymentsEnabled===true,
        liveCheckoutReady:data?.liveCheckoutReady===true,
        testCheckoutReady:data?.tossTestCheckoutReady===true,
        tossReady:data?.tossPaymentsReady===true,
        serverAccountingReady:data?.serverAccountingReady===true,
        productCatalogReady:data?.productCatalogReady===true,
        error:false
      };
    }catch(_e){
      state={checked:true,mode:"missing",liveEnabled:false,liveCheckoutReady:false,testCheckoutReady:false,tossReady:false,serverAccountingReady:false,productCatalogReady:false,error:true};
    }
    legacyStateSync();
    setPaymentReadinessUI();
    return state;
  }
  async function config(){
    await ensureSession();
    const res=await api("/api/toss/config",{method:"GET",cache:"no-store",headers:{"Accept":"application/json"}});
    const data=await res.json().catch(()=>({}));
    if(!res.ok||data?.ok!==true||!data?.clientKey)throw new Error(data?.error||"toss_config_not_ready");
    if(data.mode!=="test"&&data.mode!=="live")throw new Error("invalid_toss_mode");
    return data;
  }
  async function paidResource(productCode){
    if(productCode!=="LIFETIME_SAJU"&&productCode!=="PREMIUM_COMPAT"&&productCode!=="YEAR_2027"&&productCode!=="KID_TEMPERAMENT"&&productCode!=="REL_COMPAT")return null;
    if(typeof root.guiinEnsurePaidResourceSnapshot!=="function")throw new Error("paid_resource_helper_missing");
    return root.guiinEnsurePaidResourceSnapshot(productCode);
  }
  async function createOrder(productCode,mode){
    await ensureSession();
    const resource=await paidResource(productCode);
    const path=mode==="test"?"/api/toss/test/order":"/api/orders";
    const res=await api(path,{
      method:"POST",cache:"no-store",
      headers:{"Content-Type":"application/json","Accept":"application/json","X-Idempotency-Key":randomId(mode==="test"?"toss_test_order_":"toss_order_")},
      body:JSON.stringify({product_code:productCode,chart_snapshot_id:resource?.chartSnapshotId||null})
    });
    const data=await res.json().catch(()=>({}));
    if(!res.ok||data?.ok!==true||!data?.order?.id)throw new Error(data?.error||"order_create_failed");
    return data.order;
  }
  function message(id,textValue){const n=el(id);if(n)n.textContent=textValue;}
  async function showOwned(productCode,messageId){
    const label=productCode==="PREMIUM_COMPAT"?"궁합":productCode==="YEAR_2027"?"2027년 운세":productCode==="KID_TEMPERAMENT"?"아이 기질":productCode==="REL_COMPAT"?"관계 궁합 상세":"평생사주";
    message(messageId,"이미 결제한 "+label+(productCode==="PREMIUM_COMPAT"?"이에요":"예요")+". 추가 결제 없이 바로 열어 드릴게요.");
    try{
      if(productCode==="LIFETIME_SAJU"){try{await timed(root.guiinRefreshPurchaseAccess({scope:"lifetime",silent:true}),8000,"owned_check_timeout");}catch(_e){}root.guiinShowOwnedLifetime&&root.guiinShowOwnedLifetime();}
      else if(productCode==="PREMIUM_COMPAT"){try{await timed(root.guiinRefreshPurchaseAccess({scope:"compat",silent:true}),8000,"owned_check_timeout");}catch(_e){}root.guiinShowOwnedCompat&&root.guiinShowOwnedCompat();}
      else if(productCode==="YEAR_2027"){try{root.guiinY27Refresh&&root.guiinY27Refresh();}catch(_e){}if(typeof root.go==="function")root.go(document.getElementById("y2027")?"y2027":"home");}
      else if(productCode==="KID_TEMPERAMENT"){if(typeof root.go==="function")root.go("kid");try{root.guiinKidRefresh&&root.guiinKidRefresh();}catch(_e){}}
      else if(productCode==="REL_COMPAT"){try{root.guiinRelCompatRefresh&&root.guiinRelCompatRefresh();}catch(_e){}}
    }catch(_e){}
  }
  function productLabel(code){return PRODUCT_LABELS[String(code||"")]||"귀인사주 유료상품";}
  function saveLast(productCode,orderId,mode){
    try{
      sessionStorage.setItem("guiin_toss_last_product",String(productCode||""));
      sessionStorage.setItem("guiin_toss_last_order",String(orderId||""));
      sessionStorage.setItem("guiin_toss_last_mode",String(mode||""));
    }catch(_e){}
  }
  function lastProduct(){try{return sessionStorage.getItem("guiin_toss_last_product")||"";}catch(_e){return "";}}
  function lastMode(){try{return sessionStorage.getItem("guiin_toss_last_mode")||"";}catch(_e){return "";}}
  function cleanupReturnUrl(u){
    ["tossPayment","tossMode","paymentKey","orderId","amount","paymentType","code","message"].forEach(k=>u.searchParams.delete(k));
    try{history.replaceState({},"",u.pathname+(u.searchParams.toString()?"?"+u.searchParams.toString():"")+u.hash);}catch(_e){}
  }
  /* 2026-11-20: 취소·실패 복구 — 이유 안내, 한 번에 다시 결제, 이탈 단계 기록 */
  const VALUE_LINE={
    LIFETIME_SAJU:"평생사주 장문 해설 14개 항목은 결제가 끝나면 바로 열려요.",
    PREMIUM_COMPAT:"두 사람 궁합 장문 해설 10개 항목은 결제가 끝나면 바로 열려요.",
    YEAR_2027:"2027년 1~12월 월별 운세는 결제가 끝나면 바로 만들어져요.",
    KID_TEMPERAMENT:"아이 공부 스타일·예민해질 때·친구 관계·진로 방향은 결제가 끝나면 바로 열려요.",
    REL_COMPAT:"두 사람의 친구·직장·가족 궁합 상세는 결제가 끝나면 바로 열려요.",
    AI_CHAT:"이용권은 결제가 끝나면 바로 들어오고, 하던 상담 그대로 이어서 물어볼 수 있어요."
  };
  function valueLine(code){return String(code||"").startsWith("AI_CHAT_")?VALUE_LINE.AI_CHAT:(VALUE_LINE[code]||"");}
  function failReason(code,msg){
    const c=String(code||"").toUpperCase();
    if(!c)return "";
    if(c==="PAY_PROCESS_ABORTED")return "결제 진행 중에 창이 닫히거나 연결이 끊겼어요.";
    if(/LIMIT|EXCEED/.test(c))return "결제 한도를 넘었다고 나왔어요. 다른 카드나 간편결제로 해 보세요.";
    if(/EXPIR/.test(c))return "카드 유효기간이 맞지 않다고 나왔어요. 카드 정보를 확인하거나 다른 결제수단을 써 보세요.";
    if(/CARD|ISSUER|REJECT/.test(c))return "카드사에서 승인이 안 됐어요. 다른 카드나 간편결제로 하면 대부분 바로 돼요.";
    if(/BALANCE|ACCOUNT/.test(c))return "계좌·잔액 문제로 승인이 안 됐어요. 다른 결제수단을 써 보세요.";
    if(/TIMEOUT|NETWORK|FAILED_INTERNAL|PROVIDER/.test(c))return "결제사 연결이 잠깐 불안정했어요. 잠시 후 다시 누르면 대부분 해결돼요.";
    return msg?String(msg).slice(0,120):"";
  }
  function logPayEvent(orderId,stage,code){
    try{
      if(!orderId)return;
      api("/api/pay/event",{method:"POST",keepalive:true,cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({orderId:String(orderId),stage:String(stage||""),code:String(code||"").slice(0,60)})}).catch(function(){});
    }catch(_e){}
  }
  function ensureBackButton(productCode){
    const wrap=el("paymentResultPrimary")?.parentNode;if(!wrap)return null;
    let b=el("paymentResultBack");
    if(!b){b=document.createElement("button");b.id="paymentResultBack";b.type="button";b.className="ghost";b.style.cssText="margin-top:4px;font-size:13px;opacity:.8";wrap.appendChild(b);}
    b.textContent="결제 없이 돌아가기";
    b.onclick=function(){
      if(String(productCode).startsWith("AI_CHAT_")&&root.guiinRestoreConsultReturn?.())return;
      if(productCode==="PREMIUM_COMPAT"&&typeof root.go==="function"){try{root.guiinRestoreLastMatch&&root.guiinRestoreLastMatch();}catch(_e){}if(root.guiinOpenPaidCompat)return root.guiinOpenPaidCompat();return root.go("matchResult");}
      if(productCode==="LIFETIME_SAJU"&&typeof root.go==="function")return root.go("result");
      if(productCode==="YEAR_2027"&&typeof root.go==="function")return root.go(document.getElementById("y2027")?"y2027":"home");
      if(productCode==="KID_TEMPERAMENT"&&typeof root.go==="function")return root.go("kid");
      if(productCode==="REL_COMPAT"&&typeof root.go==="function"){try{root.guiinRestoreLastMatch&&root.guiinRestoreLastMatch();}catch(_e){}return root.go("matchResult");}
      if(typeof root.go==="function")root.go("home");
    };
    b.style.display="";
    return b;
  }
  function renderResult(kind,opts){
    opts=opts||{};
    const icon=el("paymentResultIcon"),title=el("paymentResultTitle"),copy=el("paymentResultCopy"),
      meta=el("paymentResultMeta"),primary=el("paymentResultPrimary"),badge=el("paymentResultBadge");
    if(!icon||!title||!copy||!primary)return;
    const testMode=opts.mode==="test";
    icon.className="payResultIcon"+(kind==="success"?"":kind==="cancel"?" cancel":" fail");
    icon.textContent=kind==="success"?"✓":kind==="cancel"?"–":"!";
    if(badge)badge.textContent=testMode?"토스 테스트":"토스페이먼츠";
    if(kind==="success")payPendingClear();
    if(kind==="success"&&testMode){
      title.textContent="테스트 결제가 정상 승인됐어요";
      copy.textContent="토스 테스트 승인까지 확인했습니다. 실제 결제 청구와 상품·AI 이용권 지급은 하지 않았어요.";
      primary.textContent="결제 안내로 돌아가기";
    }else if(kind==="success"){
      title.textContent="결제가 완료됐어요";
      copy.textContent="토스페이먼츠 승인과 귀인사주 서버 검증이 완료되어 구매한 이용권이 반영됐어요."+(["LIFETIME_SAJU","PREMIUM_COMPAT","YEAR_2027","KID_TEMPERAMENT","REL_COMPAT"].includes(String(opts.productCode||lastProduct()))?" 해설이 바로 안 보여도 다시 결제하지 마세요. 마이페이지 → 구매한 해설 다시 보기에서 언제든 열 수 있어요.":"");
      primary.textContent="구매한 서비스 보기";
    }else if(kind==="cancel"){
      title.textContent="아직 결제되지 않았어요";
      copy.textContent=["돈은 빠져나가지 않았어요.",valueLine(opts.productCode||lastProduct()),"다른 카드나 간편결제로도 할 수 있어요."].filter(Boolean).join(" ");
      primary.textContent="다시 결제하기";
    }else if(opts.retryable){
      const reason=failReason(opts.code,opts.message);
      title.textContent="결제가 승인되지 않았어요";
      copy.textContent=[reason||"결제 처리 중 문제가 있었어요.","돈은 빠져나가지 않았어요.",valueLine(opts.productCode||lastProduct())].filter(Boolean).join(" ");
      primary.textContent="다시 결제하기";
    }else{
      title.textContent="결제를 완료하지 못했어요";
      copy.textContent=opts.message?"결제 처리 중 오류가 발생했어요. "+String(opts.message).slice(0,140):"결제 처리 중 오류가 발생했어요. 결제 내역을 확인한 뒤 다시 시도해 주세요.";
      primary.textContent="다시 시도하기";
    }
    const productCode=opts.productCode||lastProduct();
    const back=el("paymentResultBack");if(back)back.style.display="none";
    const rows=[productLabel(productCode),testMode?"테스트 결제":"",opts.orderId?"주문번호: "+opts.orderId:"",opts.code?"응답코드: "+opts.code:""].filter(Boolean);
    if(meta){meta.textContent=rows.join(" · ");meta.style.display=rows.length?"block":"none";}
    try{const box=el("paymentRestoreBox");if(box)box.remove();if(kind==="success"&&!testMode&&opts.orderId&&["LIFETIME_SAJU","PREMIUM_COMPAT","YEAR_2027","KID_TEMPERAMENT","REL_COMPAT"].includes(String(productCode))&&meta)root.guiinShowRestoreCode?.(meta,opts.orderId,productCode);}catch(_e){}
    if(!testMode&&(kind==="cancel"||opts.retryable)&&productCode){
      ensureBackButton(productCode);
      primary.onclick=function(){start(productCode,"paymentResultCopy","paymentResultPrimary");};
      if(typeof root.go==="function")root.go("paymentResult");
      return;
    }
    primary.onclick=function(){
      if(String(productCode).startsWith("AI_CHAT_")&&root.guiinRestoreConsultReturn?.())return;
      if(testMode&&typeof root.go==="function")root.go("paymentInfo");
      else if(String(productCode).startsWith("AI_CHAT_")&&typeof root.go==="function")root.go("wallet");
      else if(productCode==="PREMIUM_COMPAT"&&typeof root.go==="function"){try{root.guiinRestoreLastMatch&&root.guiinRestoreLastMatch();}catch(_e){}if(root.guiinOpenPaidCompat&&!testMode)root.guiinOpenPaidCompat({orderRef:opts.orderId?String(opts.orderId).slice(-8):""});else{try{root.guiinRefreshPurchaseAccess&&root.guiinRefreshPurchaseAccess({scope:"compat",silent:true}).then(function(){try{root.renderCompatCards&&root.renderCompatCards();}catch(_e){}});}catch(_e){}root.go("matchResult");}}
      else if(productCode==="LIFETIME_SAJU"&&typeof root.go==="function")root.go("result");
      else if(productCode==="YEAR_2027"&&typeof root.go==="function"){try{root.guiinY27Refresh&&root.guiinY27Refresh();}catch(_e){}root.go(document.getElementById("y2027")?"y2027":"home");}
      else if(productCode==="KID_TEMPERAMENT"&&typeof root.go==="function"){root.go("kid");try{root.guiinKidRefresh&&root.guiinKidRefresh();}catch(_e){}}
      else if(productCode==="REL_COMPAT"&&typeof root.go==="function"){try{root.guiinRestoreLastMatch&&root.guiinRestoreLastMatch();}catch(_e){}root.go("matchResult");try{root.guiinRelCompatRefresh&&root.guiinRelCompatRefresh();}catch(_e){}}
      else if(typeof root.go==="function")root.go("paymentInfo");
    };
    if(typeof root.go==="function")root.go("paymentResult");
  }
  /* 토스 SDK는 async로 받아 두고, 결제 시점에 아직 없으면 여기서 기다리거나 다시 불러온다 */
  function loadTossSdk(){
    if(typeof root.TossPayments==="function")return Promise.resolve();
    return new Promise(function(resolve,reject){
      var doc=root.document,tag=doc.getElementById("tossSdk");
      function done(){typeof root.TossPayments==="function"?resolve():reject(new Error("toss_sdk_missing"))}
      if(!tag||tag.dataset.failed){tag=doc.createElement("script");tag.src="https://js.tosspayments.com/v2/standard";tag.async=true;doc.head.appendChild(tag);}
      tag.addEventListener("load",done,{once:true});
      tag.addEventListener("error",function(){tag.dataset.failed="1";reject(new Error("toss_sdk_missing"))},{once:true});
      setTimeout(function(){if(typeof root.TossPayments==="function")resolve()},0);
    });
  }
  async function start(productCode,messageId,buttonId){
    if(root.guiinDemoConsultationBlocked?.()){message(messageId,"데모 결제는 분리된 staging 테스트 환경이 필요해. 운영 주문은 만들지 않았어.");return;}
    const btn=el(buttonId);
    if(paymentBusy){message(messageId,"이미 결제 절차가 진행 중이에요. 열린 결제창을 먼저 확인해 주세요.");return;}
    if(payStarting){message(messageId,"결제를 준비하고 있어요. 잠시만 기다려 주세요.");try{root.__guiinTrack&&root.__guiinTrack.send("screen","pay_tap_dup_"+String(productCode||""))}catch(_e){}return;}
    payStarting=true;
    try{root.__guiinTrack&&root.__guiinTrack.send("screen","pay_tap_"+String(productCode||""))}catch(_e){}
    message(messageId,"결제를 준비하고 있어요…");
    let keepBusy=false;
    try{
      const current=await refreshPaymentReadiness();
      if(!isCheckoutReady(current)){message(messageId,"토스페이먼츠 결제 연결이 아직 열리지 않았어요.");return;}
      if(!productCode){message(messageId,"상품 정보를 확인하지 못했어요.");return;}
      /* 2026-12-07: 같은 명식으로 이미 결제한 평생사주면 새 주문을 만들지 않고 바로 열어 준다 */
      if(productCode==="LIFETIME_SAJU"&&typeof root.guiinRefreshPurchaseAccess==="function"&&typeof root.hasPremiumLifetime==="function"){
        try{await timed(root.guiinRefreshPurchaseAccess({scope:"lifetime",silent:true}),8000,"owned_check_timeout");}catch(_e){}
        if(root.hasPremiumLifetime()){
          message(messageId,"이미 결제한 평생사주예요. 추가 결제 없이 바로 열어 드릴게요.");
          try{if(typeof root.guiinShowOwnedLifetime==="function")root.guiinShowOwnedLifetime();}catch(_e){}
          return;
        }
      }
      /* 12/10: 궁합도 같은 두 사람으로 이미 결제했으면 새 주문을 만들지 않고 바로 열어 준다 */
      if(productCode==="PREMIUM_COMPAT"&&typeof root.guiinRefreshPurchaseAccess==="function"&&typeof root.hasPremiumCompat==="function"){
        try{await timed(root.guiinRefreshPurchaseAccess({scope:"compat",silent:true}),8000,"owned_check_timeout");}catch(_e){}
        if(root.hasPremiumCompat()){
          message(messageId,"이미 결제한 궁합이에요. 추가 결제 없이 바로 열어 드릴게요.");
          try{if(typeof root.guiinShowOwnedCompat==="function")root.guiinShowOwnedCompat();}catch(_e){}
          return;
        }
      }
      if(!(await loginNudge(productCode))){message(messageId,"로그인 후 결제 버튼을 다시 눌러 주세요.");return;}
      try{root.__guiinTrack&&root.__guiinTrack.send("pay_start",String(productCode))}catch(_e){}
      if(typeof root.TossPayments!=="function")await timed(loadTossSdk(),10000,"toss_sdk_timeout");
      if(typeof root.TossPayments!=="function")throw new Error("toss_sdk_missing");
      setBusy(true);
      if(btn)btn.disabled=true;
      const cfg=await timed(config(),8000,"toss_config_timeout");
      const mode=cfg.mode;
      if(root.GuiinRuntimeConfig?.activeEnvironment?.()==="staging"&&mode!=="test")throw new Error("staging_live_payment_blocked");
      const testMode=mode==="test";
      if(testMode&&!cfg.testCheckoutReady)throw new Error("toss_test_not_ready");
      if(!testMode&&!cfg.liveCheckoutReady)throw new Error("toss_live_not_ready");
      message(messageId,testMode?"토스 테스트 결제창을 준비하고 있어요…":"토스페이먼츠 결제창을 준비하고 있어요…");
      if(String(productCode).startsWith("AI_CHAT_"))root.guiinSaveConsultReturn?.();
      const order=await timed(createOrder(productCode,mode),10000,"order_create_timeout");
      saveLast(productCode,order.id,mode);
      if(!testMode)payPendingSet(productCode,order.id);
      if(!testMode){try{root.guiinStageLongform?.(productCode);}catch(_e){}}
      const tossPayments=root.TossPayments(cfg.clientKey);
      const widgets=tossPayments.widgets({customerKey:root.TossPayments.ANONYMOUS});
      await timed(widgets.setAmount({value:Number(order.amount),currency:String(order.currency||"KRW")}),8000,"toss_amount_timeout");
      const paymentWindow=await timed(widgets.renderPaymentWindow({orderName:productLabel(productCode),variantKey:{paymentMethod:"GUIINSAJU",agreement:"AGREEMENT"}}),12000,"toss_window_timeout");
      activePaymentWindow=paymentWindow;keepBusy=true;
      paymentWindow.on("cancel",function(){
        try{paymentWindow.destroy();}catch(_e){}
        if(activePaymentWindow===paymentWindow)activePaymentWindow=null;
        keepBusy=false;setBusy(false);if(btn)btn.disabled=false;message(messageId,"결제창을 닫았어요. 버튼을 다시 누르면 바로 이어서 결제할 수 있어요.");
        logPayEvent(order.id,"widget_closed","");
      });
      paymentWindow.on("paymentRequest",async function(){
        try{
          const base=location.origin+location.pathname;
          const suffix="&tossMode="+encodeURIComponent(mode);
          const returnBase = apiBase() + "/api/toss/return";
          await widgets.requestPayment({orderId:String(order.id),orderName:productLabel(productCode),successUrl:returnBase+"?tossPayment=success"+suffix,failUrl:returnBase+"?tossPayment=fail"+suffix});
          setTimeout(()=>{if(document.visibilityState==="visible"&&activePaymentWindow===paymentWindow){try{paymentWindow.destroy();}catch(_e){}activePaymentWindow=null;setBusy(false);}},1500);
        }catch(err){
          message(messageId,"결제 요청을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
          try{paymentWindow.destroy();}catch(_e){}
          if(activePaymentWindow===paymentWindow)activePaymentWindow=null;
          keepBusy=false;setBusy(false);
          console.warn("GUIIN_TOSS_REQUEST_FAILED",err);
        }
      });
    }catch(err){
      console.warn("GUIIN_TOSS_START_FAILED",err);
      /* 12/10: 서버가 '이미 산 이용권'이라고 막으면(409 already_owned) 결제창 대신 산 화면을 연다. 결제는 되지 않았다 */
      if(String(err?.message||"")==="already_owned"){
        try{root.__guiinTrack&&root.__guiinTrack.send("pay_already_owned",String(productCode))}catch(_e){}
        payPendingClear();
        await showOwned(productCode,messageId);
        return;
      }
      /* 2026-12-08: 원국이 비었거나 맞지 않으면 결제창을 열지 않는다(결제 안 됨). 다시 보고 결제하도록 안내 */
      if(/^paid_resource_(input_required|snapshot_invalid|key_mismatch)$/.test(String(err?.message||""))){
        message(messageId,productCode==="PREMIUM_COMPAT"?"궁합 정보가 비어 있어서 결제를 멈췄어요(결제되지 않았어요). 두 사람 정보를 넣고 궁합을 다시 본 뒤 결제해 주세요."
          :"사주 정보가 비어 있어서 결제를 멈췄어요(결제되지 않았어요). 생년월일을 넣고 사주를 다시 본 뒤 결제해 주세요.");
        try{root.__guiinTrack&&root.__guiinTrack.send("pay_blocked_empty_chart",String(productCode))}catch(_e){}
      }else message(messageId,"토스페이먼츠 결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.");
    }finally{
      payStarting=false;
      if(!keepBusy){activePaymentWindow=null;setBusy(false);if(btn)btn.disabled=false;}
    }
  }
  async function confirmReturn(u,mode){
    const paymentKey=String(u.searchParams.get("paymentKey")||"");
    const orderId=String(u.searchParams.get("orderId")||"");
    const amount=Number(u.searchParams.get("amount")||0);
    if(!paymentKey||!orderId||!Number.isFinite(amount)||amount<=0)throw new Error("invalid_payment_return");
    await ensureSession();
    const path=mode==="test"?"/api/toss/test/confirm":"/api/toss/confirm";
    const idem=confirmIdempotency(orderId,mode);
    let lastErr=null;
    for(let attempt=0;attempt<2;attempt++){
      try{
        const res=await timed(api(path,{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json","X-Idempotency-Key":idem},body:JSON.stringify({paymentKey,orderId,amount})}),11000,"payment_confirm_timeout");
        const data=await res.json().catch(()=>({}));
        if(!res.ok||data?.ok!==true)throw new Error(data?.error||"payment_confirm_failed");
        if(mode!=="test")try{await root.guiinRefreshServerState?.({silent:true});}catch(_e){}
        return {orderId,data};
      }catch(err){lastErr=err;if(attempt===0)await sleep(650);}
    }
    throw lastErr||new Error("payment_confirm_failed");
  }
  async function recoverReturn(orderId){
    if(!orderId)throw new Error("order_id_required");
    await ensureSession();
    const res=await timed(api("/api/toss/recover",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({orderId})}),10000,"payment_recovery_timeout");
    const data=await res.json().catch(()=>({}));
    if(!res.ok||data?.ok!==true)throw new Error(data?.error||"payment_recovery_failed");
    if(data?.state!=="FULFILLED"&&data?.providerStatus!=="DONE")throw new Error("payment_not_recovered");
    try{await root.guiinRefreshServerState?.({silent:true});}catch(_e){}
    return data;
  }
  async function handleReturn(){
    let u;try{u=new URL(location.href);}catch(_e){return;}
    const paymentMode=u.searchParams.get("tossPayment");
    if(!paymentMode)return;
    const productCode=lastProduct();
    const mode=String(u.searchParams.get("tossMode")||lastMode()||"");
    const safeMode=mode==="test"?"test":"live";
    if(paymentMode==="fail"){
      const code=String(u.searchParams.get("code")||"");
      const msg=String(u.searchParams.get("message")||"");
      const orderId=String(u.searchParams.get("orderId")||"");
      const kind=code==="PAY_PROCESS_CANCELED"?"cancel":"fail";
      cleanupReturnUrl(u);
      if(safeMode==="live")logPayEvent(orderId,kind==="cancel"?"method_cancel":"pay_failed",code);
      setTimeout(()=>renderResult(kind,{mode:safeMode,productCode:productCode,orderId:orderId,code:code,message:msg,retryable:true}),80);
      return;
    }
    if(paymentMode==="success"){
      try{
        const result=await confirmReturn(u,safeMode);
        cleanupReturnUrl(u);
        setTimeout(()=>renderResult("success",{mode:safeMode,productCode:productCode,orderId:result.orderId}),80);
      }catch(err){
        const orderId=String(u.searchParams.get("orderId")||"");
        if(safeMode==="live"){
          try{
            await recoverReturn(orderId);
            cleanupReturnUrl(u);
            setTimeout(()=>renderResult("success",{mode:safeMode,productCode,orderId}),80);
            return;
          }catch(_recoveryErr){}
        }
        cleanupReturnUrl(u);
        setTimeout(()=>renderResult("fail",{mode:safeMode,productCode:productCode,orderId:orderId,message:"승인 확인이 지연되고 있어요. 중복 결제하지 말고 이용내역을 확인한 뒤 문의해 주세요."}),80);
      }
    }
  }

  /* 12/15: 결제창까지 왔다가 결제를 끝내지 않고 떠난 손님(주문만 생기고 돌아오지 않음)에게
     다음 방문 때 한 번만 '이어서 하기' 안내를 보여 준다. 결제·주문·가격은 건드리지 않고, 누르면 해당 화면으로만 보낸다.
     결제가 끝났거나(성공 화면) 이미 산 상품이면 지운다. 돈이 빠져나갔는지는 단정하지 않는다. */
  const PAY_PENDING_KEY="guiin_pay_pending_v1";
  const PENDING_LABEL={LIFETIME_SAJU:"평생사주 풀이",PREMIUM_COMPAT:"궁합 풀이",YEAR_2027:"2027년 운세",KID_TEMPERAMENT:"우리 아이 기질 상세",REL_COMPAT:"관계 궁합 상세",AI_CHAT_3:"AI 상담 클로버",AI_CHAT_6:"AI 상담 클로버",AI_CHAT_9:"AI 상담 클로버",AI_CHAT_18:"AI 상담 클로버"};
  function payPendingSet(p,o){try{localStorage.setItem(PAY_PENDING_KEY,JSON.stringify({p:String(p||""),o:String(o||"").slice(-12),t:Date.now()}))}catch(_e){}}
  function payPendingClear(){try{localStorage.removeItem(PAY_PENDING_KEY)}catch(_e){}}
  function payPendingGet(){try{const v=JSON.parse(localStorage.getItem(PAY_PENDING_KEY)||"null");return v&&v.p?v:null}catch(_e){return null}}
  function resumeTrack(n,p){try{root.__guiinTrack&&root.__guiinTrack.send("screen",("payresume_"+n+"_"+String(p||"")).slice(0,40))}catch(_e){}}
  function goPendingScreen(p){
    if(typeof root.go!=="function")return;
    try{
      if(p==="LIFETIME_SAJU"){if(typeof root.openResultTab==="function")return root.openResultTab("summary");return root.go("saju");}
      if(p==="PREMIUM_COMPAT"){let ok=false;try{ok=!!(root.guiinRestoreLastMatch&&root.guiinRestoreLastMatch())}catch(_e){}return root.go(ok?"matchResult":"match");}
      if(p==="YEAR_2027"){try{root.guiinY27Refresh&&root.guiinY27Refresh()}catch(_e){}return root.go(document.getElementById("y2027")?"y2027":"home");}
      if(p==="KID_TEMPERAMENT"){root.go("kid");try{root.guiinKidRefresh&&root.guiinKidRefresh()}catch(_e){}return;}
      if(p==="REL_COMPAT"){let ok=false;try{ok=!!(root.guiinRestoreLastMatch&&root.guiinRestoreLastMatch())}catch(_e){}return root.go(ok?"matchResult":"match");}
      if(String(p).startsWith("AI_CHAT_"))return root.go("wallet");
    }catch(_e){}
  }
  function showPayResume(){
    const v=payPendingGet();if(!v)return;
    const age=Date.now()-Number(v.t||0);
    if(!(age>3*60*1000&&age<72*3600*1000)){if(age>=72*3600*1000)payPendingClear();return;}
    const label=PENDING_LABEL[v.p];if(!label){payPendingClear();return;}
    if(document.getElementById("guiinPayResume"))return;
    const d=document.createElement("div");d.id="guiinPayResume";d.setAttribute("role","dialog");d.setAttribute("aria-label","결제 이어서 하기");
    d.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:9990;width:min(92vw,420px);background:#fff;color:#2b2420;border:1px solid #eadfce;border-radius:16px;box-shadow:0 8px 28px rgba(60,40,20,.18);padding:14px 14px 12px;font-size:14px;line-height:1.5";
    d.innerHTML='<button type="button" data-x aria-label="닫기" style="position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;color:#9a8f85;padding:4px 6px">×</button>'
      +'<div style="font-weight:800;margin:0 22px 4px 0">아까 보던 '+label+', 결제가 끝나지 않았어요</div>'
      +'<div style="color:#6d6259;font-size:13px">보던 화면에서 바로 이어서 할 수 있어요. 이미 결제하셨다면 그 화면에서 풀이가 열려요.</div>'
      +'<button type="button" data-go style="margin-top:10px;width:100%;border:0;border-radius:12px;background:#2b2420;color:#fff;font-weight:800;font-size:15px;padding:12px">이어서 보기 ›</button>';
    d.querySelector("[data-x]").onclick=function(){payPendingClear();d.remove();resumeTrack("close",v.p);};
    d.querySelector("[data-go]").onclick=function(){payPendingClear();d.remove();resumeTrack("tap",v.p);goPendingScreen(v.p);};
    document.body.appendChild(d);resumeTrack("seen",v.p);
  }
  function maybeShowPayResume(){
    try{const u=new URL(location.href);if(u.searchParams.get("tossPayment"))return;}catch(_e){}
    setTimeout(function(){
      const cur=document.querySelector(".screen.active");if(cur&&/^payment/.test(cur.id||""))return;
      showPayResume();
    },1800);
  }

  root.GuiinTossPayment={provider:PROVIDER,start,refreshPaymentReadiness,handleReturn,state:()=>({...state,paymentBusy})};
  root.setPaymentReadinessUI=setPaymentReadinessUI;
  root.refreshPaymentReadiness=refreshPaymentReadiness;
  root.payNotReady=function(){return start(typeof guiinPaySelection!=="undefined"?guiinPaySelection.productCode:"","payMsg","walletPayBtn");};
  root.premiumPayNotReady=function(){return start("LIFETIME_SAJU","premiumPayMsg","premiumPayBtn");};
  root.compatPayNotReady=function(){return start("PREMIUM_COMPAT","compatPayMsg","compatPayBtn");};

  let resumeTimer=null;
  function watchResume(){
    if(resumeTimer)return;
    let n=0;const t=resumeTimer=setInterval(function(){
      n++;let has=false;try{has=!!localStorage.getItem(RESUME_KEY);}catch(_e){}
      if(!has||n>300){clearInterval(t);resumeTimer=null;return;}
      resumeAfterLogin();
    },2000);
  }
  watchResume();

  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",function(){setButtonLabels();refreshPaymentReadiness();handleReturn();maybeShowPayResume();},{once:true});
  }else{
    setButtonLabels();refreshPaymentReadiness();handleReturn();maybeShowPayResume();
  }
})(window);
