/* 귀인사주 친구 초대 클로버 v1 (12/18)
 * - 로그인한 사람이 공유하면 링크에 ?ref=내코드 를 붙인다(코드는 서버가 만든 무작위 8자리, 이름·생일 없음).
 * - 그 링크로 처음 온 사람이 사주 결과를 보면 서버에 한 번 알린다(/api/referral/claim). 적립 여부·부정 사용 판단은 서버가 한다.
 * - 공유 고르기 창에 '친구 1명당 클로버 1개' 안내를 붙인다. 로그인 안 했으면 로그인 안내.
 * 끄려면 window.GUIIN_REFERRAL_OFF = true (서버는 REFERRAL_OFF="true")
 */
(function(root){
  "use strict";
  var doc=root.document;if(!doc)return;
  var REF_KEY="guiin_ref_v1",DONE_KEY="guiin_ref_done_v1",ME_KEY="guiin_ref_me_v1",CODE_RE=/^[A-HJ-NP-Z2-9]{8}$/;
  function get(s,k){try{return s.getItem(k)}catch(_){return null}}
  function put(s,k,v){try{s.setItem(k,v)}catch(_){}}
  function track(n,tries){tries=tries||0;try{if(root.__guiinTrack){root.__guiinTrack.send("screen",String(n).slice(0,40));return}}catch(_){return}if(tries<20)setTimeout(function(){track(n,tries+1)},500)}
  function off(){return !!root.GUIIN_REFERRAL_OFF}
  function loggedIn(){try{return !!(typeof guiinAuthSession==="function"&&guiinAuthSession()&&guiinAuthSession().token)}catch(_){return false}}
  function api(path,init){if(typeof root.guiinApi==="function")return root.guiinApi(path,init);return Promise.reject(new Error("no_api"))}

  /* 1) 들어온 링크의 ref 기억 (7일) */
  try{
    var q=new URLSearchParams(root.location.search),r=String(q.get("ref")||"").toUpperCase();
    if(CODE_RE.test(r)&&!get(root.localStorage,DONE_KEY)){put(root.localStorage,REF_KEY,JSON.stringify({c:r,t:Date.now()}));track("ref_land");}
  }catch(_){}
  function pendingRef(){try{var o=JSON.parse(get(root.localStorage,REF_KEY)||"null");if(o&&CODE_RE.test(o.c)&&Date.now()-o.t<7*86400000)return o.c}catch(_){}return null}

  /* 12/23: 실패하면(서버에 기능이 없을 때 404, 요청 제한 429, 서버 오류 등) 화면이 바뀔 때마다 약 0.3초 간격으로 다시 요청했다
     → 실패한 요청은 탭마다 최대 3번, 1분·5분 간격으로만 다시 시도 */
  var FAIL={};
  function canTry(k){var f=FAIL[k];if(!f)return true;if(f.n>=3)return false;return Date.now()-f.t>(f.n===1?60000:300000);}
  function failed(k){var f=FAIL[k]||(FAIL[k]={n:0,t:0});f.n++;f.t=Date.now();}
  /* 2) 받은 사람이 사주 결과를 보면 한 번 알림 */
  var claiming=false;
  function hasResult(){try{var res=doc.getElementById("result");return !!(res&&res.classList.contains("active")&&typeof chart!=="undefined"&&chart&&chart.dayMaster)}catch(_){return false}}
  function claim(){
    if(off()||claiming||get(root.localStorage,DONE_KEY)||!canTry("claim"))return;
    var code=pendingRef();if(!code||!hasResult())return;
    var mine=get(root.sessionStorage,ME_KEY);try{if(mine&&JSON.parse(mine).code===code){put(root.localStorage,DONE_KEY,"self");return}}catch(_){}
    claiming=true;
    var ready=loggedIn()?Promise.resolve():(root.GuiinMemberData&&root.GuiinMemberData.ensureServerGuest?root.GuiinMemberData.ensureServerGuest():Promise.resolve());
    ready.then(function(){return api("/api/referral/claim",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({code:code})})})
      .then(function(res){return res.json().catch(function(){return {}}).then(function(j){return {s:res.status,j:j}})})
      .then(function(x){
        if(x.s===200&&x.j&&x.j.ok){put(root.localStorage,DONE_KEY,x.j.rewarded?"ok":String(x.j.reason||"no"));track(x.j.rewarded?"ref_claim_ok":"ref_claim_"+String(x.j.reason||"no"));}
        else if(x.s===400){put(root.localStorage,DONE_KEY,"bad");}
        else if(x.j&&x.j.error==="referral_off"){put(root.localStorage,DONE_KEY,"off");}
        else failed("claim");
      })
      .catch(function(){failed("claim")})
      .then(function(){claiming=false});
  }

  /* 3) 보내는 사람: 내 코드 받아 두기 (로그인한 경우, 탭마다 한 번) */
  var me=null,meLoading=false;
  try{me=JSON.parse(get(root.sessionStorage,ME_KEY)||"null")}catch(_){me=null}
  function loadMe(){
    if(off()||me||meLoading||!loggedIn()||!canTry("me"))return;
    meLoading=true;
    api("/api/referral/me",{method:"GET",headers:{"Accept":"application/json"}})
      .then(function(res){return res.ok?res.json():null})
      .then(function(j){if(j&&j.ok&&CODE_RE.test(j.code||"")){me={code:j.code,cap:j.cap,month:j.monthRewarded,avail:j.available};put(root.sessionStorage,ME_KEY,JSON.stringify(me));}else failed("me");})
      .catch(function(){failed("me")}).then(function(){meLoading=false});
  }
  function addRef(url){
    if(!me||!me.code||!url)return url;
    try{var u=new URL(url,root.location.origin);if(!/gwiinsaju\.com$/.test(u.hostname)&&u.origin!==root.location.origin)return url;u.searchParams.set("ref",me.code);return u.toString()}catch(_){return url}
  }

  /* 공유 고르기 창: 링크에 ref 붙이고 안내 한 줄 */
  function noteHTML(){
    if(me&&me.code){var left=Math.max(0,Number(me.cap||5)-Number(me.month||0));
      return left>0?'🍀 친구가 이 링크로 사주를 보면 <b>클로버 1개</b>를 드려요 <small>(이번 달 '+left+'명 더)</small>':'🍀 이번 달 친구 초대 클로버는 다 받았어요. 다음 달에 다시 쌓여요.';}
    return '🍀 <b>로그인하고 보내면</b> 친구 1명당 클로버 1개 <button type="button" data-ref-login>로그인 ›</button>';
  }
  function decorate(){
    var w=doc.getElementById("gKShare");if(!w||w.querySelector(".gRefNote"))return;
    var box=w.firstElementChild;if(!box)return;
    var n=doc.createElement("div");n.className="gRefNote";
    n.style.cssText="margin:0 0 12px;padding:9px 11px;border-radius:12px;background:#f1f8ee;color:#2f5b33;font-size:13px;line-height:1.5";
    n.innerHTML=noteHTML();
    var b=n.querySelector("[data-ref-login]");
    if(b){b.style.cssText="border:0;background:none;color:#285d32;font-weight:800;text-decoration:underline;padding:0 0 0 4px;font-size:13px;cursor:pointer";
      b.onclick=function(){track("ref_login_tap");w.remove();try{root.go("login")}catch(_){}};}
    var sub=box.children[1];if(sub)sub.after(n);else box.insertBefore(n,box.firstChild);
    track(me&&me.code?"ref_note_code":"ref_note_login");
  }
  function wrap(){
    if(typeof root.guiinShareSheet==="function"&&!root.guiinShareSheet.__ref){
      var orig=root.guiinShareSheet;
      var w=function(info){
        if(!off()&&info&&info.url){info=Object.assign({},info,{url:addRef(info.url)});}
        var shown=orig.call(this,info);
        if(shown&&!off()){try{decorate()}catch(_){}}
        return shown;
      };w.__ref=true;root.guiinShareSheet=w;
    }
    if(typeof root.guiinTypeShareInfo==="function"&&!root.guiinTypeShareInfo.__ref){
      var o2=root.guiinTypeShareInfo;
      var w2=function(c){var i=o2.call(this,c);if(i&&!off())i.url=addRef(i.url);return i};w2.__ref=true;root.guiinTypeShareInfo=w2;
    }
  }

  function tick(){if(off())return;wrap();loadMe();claim();}
  var pend=false;
  function start(){
    tick();
    try{new root.MutationObserver(function(){if(pend)return;pend=true;setTimeout(function(){pend=false;tick()},300)}).observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]})}catch(_){}
  }
  if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",start);else start();
})(window);
