/* 귀인사주 궁합 입력: 내 사주 불러오기 v1 (12/18)
 * 방금 본 내 사주(chart)가 있으면 궁합 '나' 칸 위에 [내 사주 불러오기] 버튼을 띄우고, 누르면 이름·성별·양력 생년월일·시간을 채운다.
 * 음력으로 넣은 사주도 chart.input에는 양력으로 바뀐 날짜가 들어 있어 궁합(양력 기준)에 그대로 쓴다.
 * 서버로 아무것도 보내지 않는다. 사용자가 누를 때만 채운다(다른 사람 궁합을 보려는 경우를 막지 않음).
 */
(function(root){
  "use strict";
  var doc=root.document;
  function cur(){try{return typeof chart!=="undefined"&&chart&&chart.input?chart:null}catch(_){return null}}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]})}
  function track(n){try{root.__guiinTrack&&root.__guiinTrack.send("screen",n)}catch(_){}}
  function info(){
    var c=cur();if(!c)return null;var i=c.input;
    var y=Number(i.year),m=Number(i.month),d=Number(i.day);if(!y||!m||!d)return null;
    return {name:String(i.name||"").slice(0,12),gender:String(i.gender||i.sex||""),y:y,m:m,d:d,
      h:i.hourUnknown||i.hour==null?"":Number(i.hour),mi:i.hourUnknown||i.minute==null?"":Number(i.minute)};
  }
  function set(id,v){var e=doc.getElementById(id);if(e){e.value=v;try{e.dispatchEvent(new Event("input",{bubbles:true}))}catch(_){}}}
  function fill(){
    var p=info();if(!p)return;
    set("aName",p.name);set("aYear",p.y);set("aMonth",p.m);set("aDay",p.d);set("aHour",p.h);set("aMin",p.mi);
    var g=doc.getElementById("aGender");if(g&&p.gender){[].forEach.call(g.querySelectorAll("button"),function(b){b.classList.toggle("on",b.getAttribute("data-v")===p.gender)})}
    var box=doc.getElementById("gMatchMine");if(box)box.innerHTML='<span class="gMmDone">✓ 내 정보를 넣었어요. 이제 상대 정보만 넣으면 돼요.</span>';
    track("match_prefill_tap");
    var b=doc.getElementById("bName");if(b){try{b.focus({preventScroll:true})}catch(_){}}
  }
  function css(){
    if(doc.getElementById("gMatchMineCss"))return;var s=doc.createElement("style");s.id="gMatchMineCss";
    s.textContent="#gMatchMine{margin:0 0 12px}#gMatchMine button{width:100%;min-height:50px;border:1.5px solid #e3c46a;background:#fff8df;border-radius:14px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer;color:#3d3220}#gMatchMine button b{display:block;font-size:15px}#gMatchMine button small{display:block;font-size:12.5px;color:#8a7a5c;margin-top:2px}#gMatchMine .gMmDone{display:block;font-size:13.5px;font-weight:700;color:#2f6b45;background:#eef7f0;border-radius:12px;padding:10px 12px}";
    doc.head.appendChild(s);
  }
  function render(){
    var sec=doc.getElementById("match");if(!sec||!sec.classList.contains("active"))return;
    var p=info(),old=doc.getElementById("gMatchMine");
    var a=doc.getElementById("aYear");
    if(!p||(a&&a.value)){if(old&&!old.querySelector(".gMmDone"))old.remove();return;}
    if(old)return;
    var lab=doc.getElementById("aName");lab=lab&&lab.previousElementSibling&&lab.previousElementSibling.tagName==="LABEL"?lab.previousElementSibling:doc.getElementById("aName");if(!lab)return;
    css();var w=doc.createElement("div");w.id="gMatchMine";
    w.innerHTML='<button type="button"><b>📋 내 사주 불러오기</b><small>'+esc((p.name?p.name+" · ":"")+p.y+"."+p.m+"."+p.d+(p.h!==""?" "+p.h+"시":"")+" (양력)")+'</small></button>';
    w.querySelector("button").onclick=fill;
    lab.parentNode.insertBefore(w,lab);track("match_prefill_seen");
  }
  function start(){
    var sec=doc.getElementById("match");if(!sec)return;
    new root.MutationObserver(function(){try{render()}catch(_){}}).observe(sec,{attributes:true,attributeFilter:["class"]});
    render();
  }
  if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",start);else start();
})(window);
