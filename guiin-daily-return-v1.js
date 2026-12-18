/* 귀인사주 다시 오게 만들기 v1 (12/18)
 * 1) 홈 '다시 왔네요' 카드 안에 오늘의 한 줄(내 일간 기준)을 넣는다.
 * 2) 다른 날 다시 들어온 사람에게는 결과 화면 맨 위에 '오늘 ○○님은 ~의 날' 카드를 하루 한 번 보여 준다.
 * 3) 일반 브라우저(인스타·카톡 등 앱 안 브라우저 제외)에서 결과를 본 사람에게 '홈 화면에 추가' 안내를 한 번 띄운다.
 * 모두 이 기기 안에서만 계산·기억한다. 서버로 생년월일을 보내지 않는다.
 * 끄려면 window.GUIIN_DAILY_RETURN_OFF = true
 */
(function(root){
  "use strict";
  var doc=root.document;if(!doc)return;
  var LS=root.localStorage;
  function get(k){try{return LS.getItem(k)}catch(_){return null}}
  function put(k,v){try{LS.setItem(k,v)}catch(_){}}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]})}
  /* 추적 모듈이 늦게 뜰 수 있어 잠깐 기다렸다 보낸다 */
  function track(n,tries){tries=tries||0;try{if(root.__guiinTrack){root.__guiinTrack.send("screen",String(n).slice(0,40));return}}catch(_){return}if(tries<20)setTimeout(function(){track(n,tries+1)},500)}
  function chartNow(){try{return typeof chart!=="undefined"&&chart&&chart.dayMaster?chart:null}catch(_){return null}}
  function dayKey(){var d=new Date(Date.now()+9*3600000);return d.getUTCFullYear()+"-"+(d.getUTCMonth()+1)+"-"+d.getUTCDate()}
  function todayInfo(c){try{return root.GuiinHomeDaily&&root.GuiinHomeDaily.today?root.GuiinHomeDaily.today(c):null}catch(_){return null}}
  function name(c){return String(c&&c.input&&c.input.name||"").trim().slice(0,12)}
  function goToday(src){track("dr_today_"+src);try{root.go("today");root.scrollTo(0,0)}catch(_){}}

  /* 이번 방문이 '다른 날 다시 온 것'인지: 첫 로드 때 한 번만 판단 */
  var LAST_KEY="guiin_dr_last_day",today=dayKey(),last=get(LAST_KEY),isReturn=!!(last&&last!==today);
  put(LAST_KEY,today);
  if(isReturn)track("dr_return_day");

  function css(){
    if(doc.getElementById("gDrCss"))return;var s=doc.createElement("style");s.id="gDrCss";
    s.textContent=".gDrToday{margin:12px 0 4px;padding:12px 14px;border-radius:14px;background:#fff8e6;border:1px solid #efd99a;text-align:left}"
      +".gDrToday small{display:block;font-size:12px;font-weight:800;color:#a07a2c;margin-bottom:3px}"
      +".gDrToday p{margin:0 0 8px;font-size:15px;line-height:1.55;color:#2b2720;word-break:keep-all}"
      +".gDrToday button{border:0;background:#285d32;color:#fff;font-weight:800;font-size:14px;border-radius:10px;padding:9px 12px;cursor:pointer}"
      +"#gDrTop{position:relative;margin:10px 16px 6px}#gDrTop .x{position:absolute;right:8px;top:6px;border:0;background:none;font-size:18px;color:#9a8f85;cursor:pointer;padding:4px 8px}"
      +"#gDrA2hs{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));width:min(92%,440px);z-index:9998;background:#fff;border:1px solid #e6ddd2;border-radius:16px;box-shadow:0 8px 28px rgba(0,0,0,.16);padding:14px 14px 12px}"
      +"#gDrA2hs b{display:block;font-size:15px;color:#2b2420;margin-bottom:3px}#gDrA2hs span{display:block;font-size:13px;color:#6f655b;line-height:1.5}"
      +"#gDrA2hs .row{display:flex;gap:8px;margin-top:10px}#gDrA2hs .row button{flex:1;min-height:42px;border-radius:10px;font-weight:800;font-size:14px;cursor:pointer}"
      +"#gDrA2hs .ok{border:0;background:#285d32;color:#fff}#gDrA2hs .no{border:1px solid #e6ddd2;background:#fff;color:#6f655b}";
    doc.head.appendChild(s);
  }
  function cardHTML(t,c,src){
    var n=name(c);
    return '<small>오늘의 한 줄 · '+esc(t.date||"")+' '+esc(t.ganji||"")+'일</small>'
      +'<p>'+(n?esc(n)+"님, ":"")+'오늘은 <b>'+esc(t.god)+'의 날</b>이에요. '+esc(t.line)+'</p>'
      +'<button type="button" data-dr-today="'+src+'">오늘 운세 자세히 보기 ›</button>';
  }

  /* 1) 홈 '다시 왔네요' 카드 */
  function paintHome(){
    var box=doc.getElementById("guiinJourney"),home=doc.getElementById("home");
    if(!box||!home||!home.classList.contains("gjBack"))return;
    var c=chartNow(),t=c&&todayInfo(c);var old=box.querySelector(".gDrToday");
    if(!t){if(old)old.remove();return;}
    var sig=today+"|"+(c.input&&c.input.name)+"|"+c.dayMaster.stem;
    if(old&&old.getAttribute("data-sig")===sig)return;
    css();if(old)old.remove();
    var d=doc.createElement("div");d.className="gDrToday";d.setAttribute("data-sig",sig);d.innerHTML=cardHTML(t,c,"home");
    var tx=box.querySelector(".gjTx");if(tx)tx.after(d);else box.insertBefore(d,box.firstChild);
  }

  /* 2) 다른 날 다시 온 사람: 결과 화면 맨 위, 하루 한 번 */
  var TOP_KEY="guiin_dr_top_day";
  function paintTop(){
    if(!isReturn||get(TOP_KEY)===today)return;
    var res=doc.getElementById("result");if(!res||!res.classList.contains("active"))return;
    if(doc.getElementById("gDrTop"))return;
    var c=chartNow(),t=c&&todayInfo(c);if(!t)return;
    var anchor=doc.getElementById("resultTabs")||res.querySelector(".topbar");if(!anchor||!anchor.parentNode)return;
    css();var d=doc.createElement("div");d.id="gDrTop";d.className="gDrToday";d.innerHTML=cardHTML(t,c,"top")+'<button type="button" class="x" aria-label="닫기">×</button>';
    d.querySelector(".x").onclick=function(){put(TOP_KEY,today);d.remove();track("dr_top_close")};
    anchor.parentNode.insertBefore(d,anchor);put(TOP_KEY,today);track("dr_top_seen");
  }

  /* 3) 홈 화면에 추가 (일반 브라우저만) */
  var A2_KEY="guiin_dr_a2hs";
  var ua=String(root.navigator&&root.navigator.userAgent||"");
  var inApp=/Instagram|FBAN|FBAV|KAKAOTALK|NAVER\(inapp|Line\/|Threads|Barcelona|everytimeApp|DaumApps|; wv\)/i.test(ua);
  var standalone=false;try{standalone=root.matchMedia("(display-mode: standalone)").matches||root.navigator.standalone===true}catch(_){}
  var ios=/iPhone|iPad|iPod/.test(ua),deferred=null;
  root.addEventListener("beforeinstallprompt",function(e){try{e.preventDefault()}catch(_){}deferred=e;});
  if(standalone)track("dr_standalone");
  var resultSeenAt=0;
  function maybeA2hs(){
    if(inApp||standalone||get(A2_KEY)||doc.getElementById("gDrA2hs")||doc.getElementById("gKShare"))return;
    var res=doc.getElementById("result");if(!res||!res.classList.contains("active")||!chartNow())return;
    if(!resultSeenAt){resultSeenAt=Date.now();return;}
    if(Date.now()-resultSeenAt<25000)return;           /* 결과를 25초 이상 읽은 뒤에만 */
    if(!deferred&&!ios)return;                           /* 설치를 지원하지 않는 브라우저에는 띄우지 않음 */
    var ps=doc.getElementById("premiumSheet");if(ps&&ps.classList.contains("on"))return;
    css();put(A2_KEY,"shown");
    var w=doc.createElement("div");w.id="gDrA2hs";w.setAttribute("role","dialog");w.setAttribute("aria-label","홈 화면에 추가");
    w.innerHTML='<b>📲 귀인사주를 홈 화면에 추가할까요?</b><span>'+(deferred?'앱처럼 바로 열리고, 매일 내 사주 기준 오늘 운세를 한 번에 볼 수 있어요.':'아래 <b style="display:inline;font-size:13px">공유 버튼(□↑)</b> → <b style="display:inline;font-size:13px">홈 화면에 추가</b>를 누르면 앱처럼 바로 열려요. 매일 오늘 운세를 한 번에 볼 수 있어요.')+'</span>'
      +'<div class="row">'+(deferred?'<button type="button" class="ok">홈 화면에 추가</button>':'')+'<button type="button" class="no">'+(deferred?'다음에':'알겠어요')+'</button></div>';
    var ok=w.querySelector(".ok");
    if(ok)ok.onclick=function(){track("dr_a2hs_tap");w.remove();try{deferred.prompt();deferred.userChoice&&deferred.userChoice.then(function(r){track("dr_a2hs_"+(r&&r.outcome||"x"))})}catch(_){}};
    w.querySelector(".no").onclick=function(){track("dr_a2hs_close");w.remove()};
    doc.body.appendChild(w);track(deferred?"dr_a2hs_seen":"dr_a2hs_seen_ios");
  }

  doc.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest("[data-dr-today]"):null;if(b){e.preventDefault();goToday(b.getAttribute("data-dr-today"))}});
  function tick(){if(root.GUIIN_DAILY_RETURN_OFF)return;try{paintHome()}catch(_){}try{paintTop()}catch(_){}}
  var pend=false;
  function start(){
    tick();
    try{new root.MutationObserver(function(){if(pend)return;pend=true;root.requestAnimationFrame(function(){pend=false;tick()})}).observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]})}catch(_){}
    setInterval(function(){if(!root.GUIIN_DAILY_RETURN_OFF){try{maybeA2hs()}catch(_){}}},5000);
  }
  if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",start);else start();
})(window);
