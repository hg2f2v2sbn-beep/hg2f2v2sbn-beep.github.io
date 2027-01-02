/* 2027-01-02 궁합 결제창 개인화
 * 12/24~1/2 궁합 결제창을 연 28명 중 결제 버튼을 누른 사람은 1명.
 * 결과 화면에서 "준호님이 겉으로 안 보여 주는 속마음" 같은 질문을 누르고 들어왔는데
 * 결제창은 이름도 질문도 없는 일반 목록이라 흐름이 끊겼다.
 * → 결제창 제목에 두 사람 이름, 가격 아래에 방금 고른 질문 + 두 사람 질문 2개를 다시 보여 준다.
 * → 비로그인일 때 맨 위에 뜨던 '이미 결제하셨나요?' 한 줄은 버튼 아래로 옮긴다(없애지 않음).
 * 가격·결제·동의·환불 로직은 건드리지 않는다. */
(function(root){
'use strict';
var doc=root.document;if(!doc)return;
var lastQ=0;
function T(n){try{root.__guiinTrack&&root.__guiinTrack.send('screen',n);}catch(_e){}}
function names(){
  var m=null;try{m=(typeof matchMeta!=='undefined')?matchMeta:null;}catch(_e){}
  var a=m&&m.a&&m.a.input&&m.a.input.name,b=m&&m.b&&m.b.input&&m.b.input.name;
  return {a:String(a||'').trim().slice(0,12),b:String(b||'').trim().slice(0,12)};
}
function questions(){
  var v=doc.getElementById('matchView');if(!v)return [];
  var out=[],els=v.querySelectorAll('[onclick*="guiinCprevBuy("]');
  for(var i=0;i<els.length;i++){
    var m=/guiinCprevBuy\((\d+)\)/.exec(els[i].getAttribute('onclick')||'');
    var em=els[i].querySelector('em');var t=em?String(em.textContent||'').trim():'';
    if(m&&t)out.push({i:+m[1],t:t});
  }
  return out;
}
function wrapBuy(){
  var f=root.guiinCprevBuy;if(typeof f!=='function'||f.__gcs)return;
  var w=function(i){lastQ=+i||0;return f.apply(this,arguments);};
  w.__gcs=true;root.guiinCprevBuy=w;
}
function build(sh){
  var panel=sh.querySelector('.premiumPanel');if(!panel)return;
  var old=panel.querySelector('.gcsMine');if(old)old.remove();
  var h2=panel.querySelector('h2'),nm=names();
  if(h2){if(!h2.dataset.gcsOrig)h2.dataset.gcsOrig=h2.textContent;
    h2.textContent=(nm.a&&nm.b)?nm.a+' ♥ '+nm.b+' 궁합 전체 풀이':h2.dataset.gcsOrig;}
  /* '이미 결제하셨나요?'는 버튼 아래로 */
  var ban=panel.querySelector('.guiinPaidBanner'),msg=doc.getElementById('compatPayMsg');
  if(ban&&msg&&msg.parentNode===panel&&ban.previousElementSibling!==msg){msg.insertAdjacentElement('afterend',ban);ban.style.marginTop='12px';}
  var qs=questions(),price=panel.querySelector('.price');
  if(!qs.length||!price){T('csheet_plain');return;}
  var pick=[],first=null;
  for(var i=0;i<qs.length;i++)if(qs[i].i===lastQ){first=qs[i];break;}
  if(first)pick.push(first);
  for(var j=0;j<qs.length&&pick.length<3;j++)if(qs[j]!==first)pick.push(qs[j]);
  var box=doc.createElement('div');box.className='gcsMine';
  box.style.cssText='margin:8px 0 12px;padding:12px 14px;border-radius:14px;background:#fff5f7;border:1px solid #f3cdd6;color:#3a2230';
  var t=doc.createElement('b');t.style.cssText='display:block;font-size:14px;margin-bottom:6px';
  t.textContent='💞 '+((nm.a&&nm.b)?nm.a+'님과 '+nm.b+'님':'두 사람')+' 궁합에서 바로 열리는 답';box.appendChild(t);
  pick.forEach(function(q,k){
    var r=doc.createElement('div');r.style.cssText='font-size:14px;line-height:1.55;padding:4px 0;'+(k?'border-top:1px dashed #f0d3da':'');
    if(k===0&&first){var tag=doc.createElement('span');tag.textContent='방금 고른 질문';tag.style.cssText='display:inline-block;margin-right:6px;padding:1px 7px;border-radius:999px;background:#d94f70;color:#fff;font-size:11.5px;font-weight:800;vertical-align:1px';r.appendChild(tag);}
    var s=doc.createElement('span');s.textContent='🔒 '+q.t;if(k===0&&first)s.style.fontWeight='800';r.appendChild(s);
    box.appendChild(r);
  });
  var more=doc.createElement('p');more.style.cssText='margin:6px 0 0;font-size:12.5px;color:#7a5561';
  more.textContent=(first?'이 질문 포함 12가지가':'이런 질문 12가지가')+' 두 사람 실제 명식으로 계산돼 결제 즉시 열려요 · 한 번 결제로 계속 다시 볼 수 있어요';box.appendChild(more);
  price.insertAdjacentElement('afterend',box);
  T(first?'csheet_mine_q'+first.i:'csheet_mine');
}
function boot(){
  wrapBuy();
  var sh=doc.getElementById('compatSheet');if(!sh)return;
  var was=false;
  var sync=function(){var on=sh.classList.contains('on');if(on&&!was){try{build(sh);}catch(_e){}}if(!on&&was)lastQ=0;was=on;};
  try{new MutationObserver(sync).observe(sh,{attributes:true,attributeFilter:['class']});}catch(_e){}
  sync();
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot);else boot();
root.__guiinCompatSheet={build:function(){var s=doc.getElementById('compatSheet');if(s)build(s);}};
})(typeof globalThis!=='undefined'?globalThis:this);
