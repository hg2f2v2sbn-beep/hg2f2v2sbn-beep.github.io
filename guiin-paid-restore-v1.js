/* guiin-paid-restore-v1.js — 12/10 장애 대응: 결제한 해설을 언제든 다시 열기
 * - 결제 창(토스)은 페이지를 새로 불러오며 돌아온다. 이때 궁합 두 사람 정보는 메모리에만 있어 사라졌고,
 *   '구매한 서비스 보기'가 빈 궁합 화면으로 보내던 문제를 고친다.
 * - 궁합을 볼 때 두 사람 입력을 이 기기에 저장해 두고(guiin_match_last_v1), 결제 뒤·재방문 때 다시 계산해 연다.
 * - 이 기기에 없으면 서버의 '내가 산 해설' 목록(/api/me/purchased-readings, 본인 것만)에서 생년월일을 받아 다시 계산한다.
 * - 마이페이지 '구매한 해설 다시 보기' 화면: 상품별로 완성/만드는 중/실패 상태를 보여 주고 추가 결제 없이 연다.
 * - 결제·가격·사주 계산 로직은 바꾸지 않는다. 기존 함수(submitMatch, renderResult, go …)만 부른다.
 */
(function(root){
'use strict';
var d=root.document,MKEY='guiin_match_last_v1',KIDKEY='guiin_kid_last_v1';
var LABEL={PREMIUM_COMPAT:'프리미엄 궁합',LIFETIME_SAJU:'프리미엄 평생사주',YEAR_2027:'2027년 운세',KID_TEMPERAMENT:'우리 아이 기질'};
function $(id){return d.getElementById(id);}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function T(ev,name){try{root.__guiinTrack&&root.__guiinTrack.send(ev,name||'');}catch(_){}}
function hasMatch(){try{/* eslint-disable-next-line no-undef */return !!(matchAnalysis&&(matchAnalysis.a||matchAnalysis.left||matchAnalysis.chartA||(typeof matchMeta!=='undefined'&&matchMeta&&matchMeta.a)));}catch(_){return false;}}
function stableOf(inp){try{var c=root.GuiinSaju.calculate(inp);return JSON.stringify(root.guiinStableBirthResource(c));}catch(_){return '';}}
function pairSig(list){return list.map(function(x){return typeof x==='string'?x:JSON.stringify(x);}).sort().join('|');}
function readLocal(){try{var v=JSON.parse(root.localStorage.getItem(MKEY)||'null');return v&&v.a&&v.b?v:null;}catch(_){return null;}}
function inputFromStable(p,name){
  p=p||{};var unk=!!p.hourUnknown;
  return {name:name||'나',gender:p.gender||'여',calendar:p.calendar||'양력',year:Number(p.year),month:Number(p.month),day:Number(p.day),
    hour:unk?12:Number(p.hour),minute:unk?0:Number(p.minute||0),hourUnknown:unk,leapMonth:!!p.leapMonth,dayBoundary:String(p.dayBoundary||'23'),
    trueSolarApply:!!p.trueSolarApply,longitude:p.longitude==null?126.98:Number(p.longitude)};
}

/* ---------- 궁합 입력 저장 ---------- */
function saveMatch(){
  try{if(!hasMatch()||typeof root.profileInput!=='function')return;
    var a=root.profileInput('a'),b=root.profileInput('b');
    root.localStorage.setItem(MKEY,JSON.stringify({a:a,b:b,at:Date.now()}));}catch(_){}
}
(function wrapSubmit(){
  var f=root.submitMatch;if(typeof f!=='function'||f.__gpr)return;
  var w=function(){var out=f.apply(this,arguments);saveMatch();return out;};w.__gpr=true;
  for(var k in f)if(Object.prototype.hasOwnProperty.call(f,k))w[k]=f[k];
  root.submitMatch=w;
})();

/* ---------- 서버 목록(본인 것만) ---------- */
var cache={at:0,items:null};
async function list(force){
  if(!force&&cache.items&&Date.now()-cache.at<20000)return cache.items;
  if(typeof root.guiinApi!=='function')throw new Error('api_missing');
  var r=await root.guiinApi('/api/me/purchased-readings',{method:'GET',cache:'no-store',headers:{Accept:'application/json'}});
  var j=await r.json().catch(function(){return {};});
  if(!r.ok)throw new Error(j.error||('HTTP '+r.status));
  cache={at:Date.now(),items:Array.isArray(j.items)?j.items:[]};return cache.items;
}

/* ---------- 궁합 다시 열기: 두 사람 정보를 입력칸에 채우고 기존 궁합 계산을 그대로 돌린다 ---------- */
function setSeg(id,v){var box=$(id);if(!box)return;var hit=null;box.querySelectorAll('button').forEach(function(b){if(b.dataset.v===v)hit=b;});
  /* 실제 클릭으로 고른다(성별 확인 안내가 '안 고름'으로 오해하지 않게) */
  try{if(hit)hit.click();}catch(_){}
  box.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b===hit);});}
function fillMatch(p,inp){
  var set=function(id,v){var e=$(id);if(e)e.value=v==null?'':String(v);};
  set(p+'Name',inp.name&&inp.name!=='사용자'?inp.name:'');set(p+'Year',inp.year);set(p+'Month',inp.month);set(p+'Day',inp.day);
  if(inp.hourUnknown){set(p+'Hour','');set(p+'Min','');}else{set(p+'Hour',inp.hour);set(p+'Min',inp.minute==null?0:inp.minute);}
  setSeg(p+'Gender',inp.gender==='남'?'남':'여');
}
function runMatch(a,b){
  fillMatch('a',a);fillMatch('b',b);
  if(typeof root.submitMatch==='function'){root.submitMatch();return hasMatch();}
  return false;
}
async function openCompat(opts){
  opts=opts||{};var local=readLocal(),item=opts.item||null;
  if(!item){try{var items=await list(true);var cs=items.filter(function(x){return x.product==='PREMIUM_COMPAT'&&x.input&&Array.isArray(x.input.pair);});
    item=(opts.orderRef&&cs.filter(function(x){return x.orderRef===opts.orderRef;})[0])||cs[0]||null;}catch(_){}}
  if(item&&item.input&&Array.isArray(item.input.pair)&&item.input.pair.length===2){
    var want=pairSig(item.input.pair);
    if(local&&pairSig([stableOf(local.a),stableOf(local.b)])===want){T('paid_restore','compat_local');return runMatch(local.a,local.b);}
    T('paid_restore','compat_server');
    return runMatch(inputFromStable(item.input.pair[0],'나'),inputFromStable(item.input.pair[1],'상대'));
  }
  if(local){T('paid_restore','compat_local_only');return runMatch(local.a,local.b);}
  return false;
}

/* ---------- 평생사주·2027·아이 기질 다시 열기 ---------- */
function nameFor(person){
  try{var v=JSON.parse(root.localStorage.getItem('guiin_last')||'null');if(v&&stableOf(v)===JSON.stringify(person))return v.name||'나';}catch(_){}
  return '나';
}
function openPerson(item){
  var p=item&&item.input&&item.input.person;if(!p||!root.GuiinSaju)return false;
  var inp=inputFromStable(p,nameFor(p));
  if(item.product==='KID_TEMPERAMENT'){
    try{var old=JSON.parse(root.localStorage.getItem(KIDKEY)||'null');if(old&&stableOf(old)===JSON.stringify(p))inp.name=old.name||inp.name;}catch(_){}
    if(inp.name==='나')inp.name='우리 아이';
    try{root.localStorage.setItem(KIDKEY,JSON.stringify(inp));}catch(_){}
    try{root.go('kid');root.guiinKidRefresh&&root.guiinKidRefresh();}catch(_){}
    return true;
  }
  var c=root.GuiinSaju.calculate(inp);if(!c||!c.pillars)return false;
  try{
    /* eslint-disable no-undef */
    chart=c;
    if(typeof GUIIN_VERIFIED_ENTITLEMENTS!=='undefined'){GUIIN_VERIFIED_ENTITLEMENTS.lifetimeSaju=false;}
    if(typeof GUIIN_PAID_RESOURCE_CONTEXT!=='undefined'){GUIIN_PAID_RESOURCE_CONTEXT.LIFETIME_SAJU=null;}
    currentTab='summary';
    /* eslint-enable no-undef */
  }catch(_){}
  if(item.product==='YEAR_2027'){try{root.go(d.getElementById('y2027')?'y2027':'home');root.guiinY27Refresh&&root.guiinY27Refresh();}catch(_){}}
  else{try{root.renderResult();root.go('result');}catch(_){}}
  try{root.guiinRefreshPurchaseAccess&&root.guiinRefreshPurchaseAccess({scope:'lifetime',silent:true});}catch(_){}
  return true;
}
async function openItem(item){
  if(!item)return false;T('paid_reopen',item.product);
  if(item.product==='PREMIUM_COMPAT')return openCompat({item:item});
  return openPerson(item);
}

/* ---------- 빈 궁합 결과 화면이면 자동으로 다시 연다 ---------- */
var autoBusy=false;
async function autoCompat(reason){
  if(autoBusy||hasMatch())return;autoBusy=true;
  var mv=$('matchView');
  try{
    if(mv&&!mv.textContent.trim())mv.innerHTML='<div class="gprWait">결제하신 궁합을 다시 불러오는 중이에요…<br><small>결제는 완료돼 있어요. 다시 결제하지 마세요.</small></div>';
    var ok=await openCompat({orderRef:reason&&reason.orderRef});
    if(!ok&&mv&&!hasMatch())mv.innerHTML='<div class="gprWait"><b>궁합 정보를 찾지 못했어요</b><br>결제하셨다면 <b>다시 결제하지 마세요.</b> 결제한 계정으로 로그인한 뒤 <button type="button" class="gprLink" data-gpr-open="1">구매한 해설 다시 보기</button>에서 열 수 있어요.<br>새 궁합을 보려면 <button type="button" class="gprLink" data-gpr-go="match">두 사람 정보 입력</button></div>';
  }finally{autoBusy=false;}
}
(function wrapGo(){
  var g=root.go;if(typeof g!=='function'||g.__gpr)return;
  var w=function(id){var out=g.apply(this,arguments);
    if(id==='matchResult'&&!hasMatch())setTimeout(function(){autoCompat();},0);
    if(id==='purchased')setTimeout(function(){render(true);},0);
    return out;};
  w.__gpr=true;for(var k in g)if(Object.prototype.hasOwnProperty.call(g,k))w[k]=g[k];
  root.go=w;
})();

/* ---------- 마이페이지: 구매한 해설 다시 보기 ---------- */
function stateText(it){
  var s=it.reading&&it.reading.state;
  if(it.product==='KID_TEMPERAMENT')return ['done','바로 보기'];
  if(s==='DONE')return ['done','완성됨 · 바로 보기'];
  if(s==='FAILED')return ['fail','만들기가 멈췄어요 · 열면 추가 결제 없이 다시 만들어요'];
  return ['wait','만드는 중이에요 · 열면 이어서 보여 드려요'];
}
function itemTitle(it){
  var i=it.input||{};
  if(it.product==='PREMIUM_COMPAT'&&Array.isArray(i.pair))return i.pair.map(function(p){return p.year+'.'+p.month+'.'+p.day;}).join(' ♥ ');
  if(i.person)return i.person.year+'.'+i.person.month+'.'+i.person.day+(i.person.gender?' · '+i.person.gender:'');
  return '';
}
async function render(force){
  var v=$('purchasedView');if(!v)return;
  v.innerHTML='<div class="gprWait">구매한 해설을 불러오는 중이에요…</div>';
  var items;
  try{items=await list(force);}catch(e){
    v.innerHTML='<div class="gprEmpty"><b>구매 내역을 불러오지 못했어요</b><p>잠시 후 다시 열어 주세요. 결제하신 해설은 서버에 안전하게 보관돼 있어요. <b>다시 결제하지 마세요.</b></p><button type="button" class="gprBtn" data-gpr-reload="1">다시 불러오기</button></div>';return;
  }
  if(!items.length){
    v.innerHTML='<div class="gprEmpty"><b>이 기기·계정에서 찾은 구매 해설이 없어요</b><p>다른 기기나 다른 계정(카카오·네이버)으로 결제하셨다면 그 계정으로 로그인하거나, 결제 완료 화면에서 받은 <b>구매 복원 코드</b>를 넣어 주세요. 다시 결제하지 않아도 돼요.</p>'
      +'<button type="button" class="gprBtn" onclick="go(\'login\')">로그인하기</button> <button type="button" class="gprBtn ghostish" onclick="guiinOpenRestore&&guiinOpenRestore()">구매 복원 코드 넣기</button></div>';return;
  }
  v.innerHTML='<p class="gprNote">결제하신 해설은 언제든 추가 결제 없이 다시 볼 수 있어요.</p>'+items.map(function(it,i){
    var st=stateText(it);
    return '<button type="button" class="gprItem '+st[0]+'" data-gpr-item="'+i+'"><span class="gprName">'+esc(LABEL[it.product]||it.product)+'</span><span class="gprWho">'+esc(itemTitle(it))+'</span><span class="gprState">'+esc(st[1])+'</span><span class="arr">›</span></button>';
  }).join('');
}
function css(){
  if($('GUIIN_GPR_CSS'))return;var s=d.createElement('style');s.id='GUIIN_GPR_CSS';
  s.textContent='#purchasedView{padding:4px 16px 28px}.gprNote{font-size:13px;color:#5d665c;margin:8px 2px 12px}.gprItem{display:grid;grid-template-columns:1fr auto;gap:2px 8px;width:100%;text-align:left;background:#fffefb;border:1px solid #e8e1cf;border-radius:16px;padding:14px 16px;margin:0 0 10px;font:inherit;color:#26302a;cursor:pointer}'
   +'.gprItem .gprName{font-weight:900;font-size:15px}.gprItem .arr{grid-row:1/4;grid-column:2;align-self:center;font-size:20px;color:#a3a08f}.gprWho{font-size:13px;color:#5d665c}.gprState{font-size:13px;font-weight:700;color:#2f7a4f}.gprItem.wait .gprState{color:#a06a12}.gprItem.fail .gprState{color:#b4534b}'
   +'.gprWait,.gprEmpty{background:#fffefb;border:1px solid #e8e1cf;border-radius:16px;padding:16px;margin:12px 0;font-size:14px;line-height:1.6;color:#26302a;text-align:center}.gprEmpty p{font-size:13px;color:#5d665c;margin:8px 0 12px}.gprBtn{border:0;border-radius:12px;padding:10px 14px;font-weight:800;background:#f5c94a;color:#26302a;margin:2px}.gprBtn.ghostish{background:#efeadb}.gprLink{border:0;background:none;padding:0;font:inherit;font-weight:800;color:#2f6f4b;text-decoration:underline;cursor:pointer}';
  d.head.appendChild(s);
}
function ensureScreen(){
  css();
  if(!$('purchased')){
    var sec=d.createElement('section');sec.id='purchased';sec.className='screen';
    sec.innerHTML='<div class="topbar"><button class="ghost" onclick="go(\'mypage\')" data-guiin-nav="mypage" aria-label="뒤로">‹</button><div class="brand"><div class="brandline">구매한 해설 다시 보기</div></div><span></span></div><div id="purchasedView"></div>';
    var my=$('mypage');(my&&my.parentNode?my.parentNode:d.body).insertBefore(sec,my?my.nextSibling:null);
  }
  var menu=d.querySelector('#mypage .menuCard');
  if(menu&&!menu.querySelector('[data-gpr-menu]')){
    var b=d.createElement('button');b.type='button';b.setAttribute('data-gpr-menu','1');b.setAttribute('data-guiin-nav','purchased');
    b.innerHTML='구매한 해설 다시 보기 <small style="color:#8a8f86;font-weight:400">결제한 궁합·평생사주</small> <span class="arr">›</span>';
    b.onclick=function(){root.go('purchased');};
    var pay=menu.querySelector('[data-guiin-nav="payments"]');menu.insertBefore(b,pay?pay.nextSibling:menu.firstChild);
  }
}
d.addEventListener('click',function(ev){
  var t=ev.target&&ev.target.closest?ev.target.closest('[data-gpr-item],[data-gpr-open],[data-gpr-go],[data-gpr-reload]'):null;if(!t)return;
  if(t.hasAttribute('data-gpr-reload'))return render(true);
  if(t.hasAttribute('data-gpr-open'))return root.go('purchased');
  if(t.hasAttribute('data-gpr-go'))return root.go(t.getAttribute('data-gpr-go'));
  var i=Number(t.getAttribute('data-gpr-item'));var it=cache.items&&cache.items[i];if(!it)return;
  t.disabled=true;Promise.resolve(openItem(it)).then(function(ok){t.disabled=false;if(!ok)try{root.showGuiinPopup('해설을 여는 데 실패했어요. 결제는 완료돼 있으니 다시 결제하지 마시고, 잠시 후 다시 눌러 주세요.','잠시만요');}catch(_){}}).catch(function(){t.disabled=false;});
});

/* 12/10 네이버 로그인 측정: 서버에 도착하기 전(네이버 화면)에서 막히는지 보려고 '로그인 시작'만 남긴다(개인정보 없음) */
['startNaverLogin','startKakaoLogin'].forEach(function(fn){
  var f=root[fn];if(typeof f!=='function'||f.__gpr)return;
  var w=function(){T('login_start',fn==='startNaverLogin'?'naver':'kakao');return f.apply(this,arguments);};w.__gpr=true;root[fn]=w;
});
root.guiinOpenPaidCompat=function(o){try{root.go('matchResult');}catch(_){}if(hasMatch())return Promise.resolve(true);return autoCompat(o||{});};
root.guiinOpenPurchased=function(){ensureScreen();root.go('purchased');};
root.guiinPaidRestore={list:list,openItem:openItem,openCompat:openCompat,saveMatch:saveMatch};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ensureScreen);else ensureScreen();
/* 페이지를 새로 열었는데 첫 화면이 궁합 결과(#matchResult)면 바로 복원 */
setTimeout(function(){try{var a=d.querySelector('.screen.active');if(a&&a.id==='matchResult'&&!hasMatch())autoCompat();}catch(_){}},400);
})(typeof window!=='undefined'?window:globalThis);
