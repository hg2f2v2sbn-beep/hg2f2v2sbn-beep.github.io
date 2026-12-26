/* 귀인사주 카카오톡 공유 v1 (12/16)
 * 공유 버튼을 누르면 [카카오톡으로 보내기] / [다른 앱·링크 복사] 중 고르게 한다.
 * 카카오톡으로 보내면 그림 카드 + "나도 보기" 버튼이 가서, 받은 사람이 눌러 바로 들어온다.
 * KAKAO_JS_KEY가 비어 있거나 SDK를 못 받으면 아무것도 바꾸지 않는다(기존 공유 그대로).
 * 이름·생년월일은 보내지 않는다(호출하는 쪽이 넘긴 제목·문구·주소만 쓴다).
 */
(function(root){
  "use strict";
  var KAKAO_JS_KEY="c9dc31f1658cff4a7c16b567013bbe58"; /* 카카오 개발자 > 내 애플리케이션 > 앱 키 > JavaScript 키 (공개용 키) */
  var SDK="https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
  var SITE="https://gwiinsaju.com";
  var doc=root.document;
  var ready=false;

  function track(name){try{root.__guiinTrack&&root.__guiinTrack.send("share",String(name).slice(0,40))}catch(_){}}
  function toast(m){try{if(typeof root.guiinMiniToast==="function")return root.guiinMiniToast(m)}catch(_){}try{root.alert(m)}catch(_){}}

  function load(){
    if(!KAKAO_JS_KEY||/\/demo\.html$/.test(root.location&&root.location.pathname||""))return;
    var s=doc.createElement("script");s.src=SDK;s.async=true;s.crossOrigin="anonymous";
    s.onload=function(){try{if(!root.Kakao.isInitialized())root.Kakao.init(KAKAO_JS_KEY);ready=!!(root.Kakao.isInitialized()&&root.Kakao.Share);}catch(_){ready=false}};
    doc.head.appendChild(s);
  }

  function imageFor(url){
    var m=String(url||"").match(/\/s-([a-z]+)(?:[?#]|$)/);
    if(m)return SITE+"/s-"+m[1]+"-t.jpg";
    if(/medium=compat|invite/.test(String(url||"")))return SITE+"/compat-animals.jpg";
    return SITE+"/og-card.jpg";
  }
  /* 받은 사람이 들어온 기록은 기존 꼬리표(utm_source=share·invite)와 카카오톡 앱 표시로 센다. 주소는 바꾸지 않는다 */
  function withSource(url){return url}
  function firstLine(t){return String(t||"").split("\n").filter(Boolean)[0]||""}

  function sendKakao(info){
    var url=withSource(info.url||SITE);
    var lines=String(info.text||"").split("\n").filter(Boolean);
    var desc=(info.kakaoTitle?lines.slice(0,2):lines.slice(1,3)).join(" ").slice(0,120)||lines[0]||"";
    if(info.kakaoDesc)desc=String(info.kakaoDesc).slice(0,120); /* 12/26 카톡 카드 설명만 따로 (복사·다른 앱 문구는 그대로) */
    root.Kakao.Share.sendDefault({
      objectType:"feed",
      content:{title:String(info.kakaoTitle||firstLine(info.text)||info.title||"귀인사주").slice(0,60),description:desc,imageUrl:info.image||imageFor(info.url),imageWidth:1200,imageHeight:630,link:{mobileWebUrl:url,webUrl:url}},
      buttons:[{title:String(info.button||"나도 보기").slice(0,14),link:{mobileWebUrl:url,webUrl:url}}]
    });
  }
  function shareOther(info,kind){
    var t=String(info.text||""),u=String(info.url||SITE);
    try{
      if(root.navigator.share){
        root.navigator.share({title:info.title||"귀인사주",text:t,url:u}).then(function(){track("ks_other_done_"+kind)}).catch(function(e){if(e&&e.name==="AbortError")return;copy(t,u,kind)});
        return;
      }
    }catch(_){}
    copy(t,u,kind);
  }
  function copy(t,u,kind){
    try{root.navigator.clipboard.writeText(t+"\n"+u).then(function(){track("ks_copy_"+kind);toast("문구와 주소를 복사했어요. 붙여 넣어 보내 주세요.")},function(){root.prompt("아래 주소를 복사해 주세요.",u)});}
    catch(_){root.prompt("아래 주소를 복사해 주세요.",u)}
  }

  /* 공유 고르기. 카카오가 준비됐으면 창을 띄우고 true(호출한 쪽은 여기서 끝냄), 아니면 false(기존 공유 그대로). */
  root.guiinShareSheet=function(info){
    if(!ready||!info||!info.url)return false;
    var kind=String(info.kind||"etc");
    var old=doc.getElementById("gKShare");if(old)old.remove();
    /* 12/18 결제창이 열린 채 공유창이 겹치지 않게 먼저 닫는다 */
    try{var ps=doc.getElementById("premiumSheet");if(ps&&ps.classList.contains("on")&&root.closePremiumPay)root.closePremiumPay();var cs=doc.getElementById("compatSheet");if(cs&&cs.classList.contains("on")&&root.closeCompatPay)root.closeCompatPay();}catch(_){}
    var w=doc.createElement("div");w.id="gKShare";w.setAttribute("role","dialog");w.setAttribute("aria-label","공유하기");
    w.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(20,16,12,.45);display:flex;align-items:flex-end;justify-content:center";
    w.innerHTML='<div style="width:min(100%,480px);background:#fff;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.15)">'
      +'<div style="font-weight:900;font-size:17px;color:#2b2420;margin-bottom:4px">어디로 보낼까요?</div>'
      +'<div style="font-size:13px;color:#7a6f66;margin-bottom:14px">이름·생년월일은 보내지 않아요.</div>'
      +'<button type="button" data-k style="width:100%;min-height:52px;border:0;border-radius:14px;background:#FEE500;color:#191919;font-weight:900;font-size:16px;display:flex;align-items:center;justify-content:center;gap:8px"><span aria-hidden="true">💬</span>카카오톡으로 보내기</button>'
      +'<button type="button" data-o style="width:100%;min-height:48px;margin-top:8px;border:1px solid #e6ddd2;border-radius:14px;background:#fff;color:#2b2420;font-weight:800;font-size:15px">다른 앱 · 링크 복사</button>'
      +'<button type="button" data-x style="width:100%;min-height:40px;margin-top:6px;border:0;background:none;color:#9a8f85;font-size:14px">닫기</button></div>';
    var close=function(){w.remove()};
    w.addEventListener("click",function(e){if(e.target===w){close();track("ks_close_"+kind);try{root.dispatchEvent(new CustomEvent("guiin:shareclose",{detail:{kind:kind}}))}catch(_){}}});
    w.querySelector("[data-x]").onclick=function(){close();track("ks_close_"+kind);try{root.dispatchEvent(new CustomEvent("guiin:shareclose",{detail:{kind:kind}}))}catch(_){}};
    w.querySelector("[data-k]").onclick=function(){close();track("ks_kakao_"+kind);try{root.dispatchEvent(new CustomEvent("guiin:shared",{detail:{kind:kind}}))}catch(_){}try{sendKakao(info)}catch(_){shareOther(info,kind)}};
    w.querySelector("[data-o]").onclick=function(){close();track("ks_other_"+kind);try{root.dispatchEvent(new CustomEvent("guiin:shared",{detail:{kind:kind}}))}catch(_){}shareOther(info,kind)};
    doc.body.appendChild(w);track("ks_open_"+kind);
    return true;
  };
  root.guiinKakaoShareReady=function(){return ready};

  if(doc.readyState==="complete")setTimeout(load,300);else root.addEventListener("load",function(){setTimeout(load,300)});
})(window);
