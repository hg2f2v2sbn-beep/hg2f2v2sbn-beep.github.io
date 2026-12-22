/* 귀인사주 새해 첫날 카드 (12/22 작성, 2026-12-31 ~ 2027-01-03 한국 시간에만 보임)
 * 홈: 2027 배너(.y27Strip) 바로 아래에 카드 하나.
 *  - 사주를 넣은 사람: 오늘(1월 1~3일)의 한 줄 + "2027년은 나에게 ○○ 해" + 오늘 운세 버튼
 *  - 안 넣은 사람: 생년월일 넣기 버튼
 *  - 모두: "새해 인사 카드 보내기" (카카오톡/다른 앱). 이름·생년월일은 보내지 않는다.
 * 기간 밖에서는 아무것도 하지 않는다. 미리 보기: 주소 끝에 ?gny=1
 * 끄려면 window.GUIIN_NEWYEAR_OFF = true
 */
(function(root){
'use strict';
var doc=root.document;if(!doc)return;
var SITE='https://gwiinsaju.com';
var SHARE_URL=SITE+'/?utm_source=kakao&utm_medium=share&utm_campaign=newyear2027';
var TG10=['갑','을','병','정','무','기','경','신','임','계'];
var ELS={갑:'목',을:'목',병:'화',정:'화',무:'토',기:'토',경:'금',신:'금',임:'수',계:'수'};
var TGL={비견:'내 힘으로 버티는',겁재:'경쟁과 지출이 늘어나는',식신:'재능과 여유가 드러나는',상관:'표현과 변화가 많은',편재:'큰돈과 기회가 오가는',정재:'수입이 안정되는',편관:'책임과 압박이 커지는',정관:'인정받고 자리가 생기는',편인:'공부와 생각이 깊어지는',정인:'도움과 문서가 들어오는'};
var seen={};
function track(n){try{if(root.__guiinTrack){if(seen[n])return;seen[n]=1;root.__guiinTrack.send('screen',n);}}catch(_){}}
function tap(n){try{root.__guiinTrack&&root.__guiinTrack.send('screen',n);}catch(_){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function kst(){var d=new Date(Date.now()+9*3600000);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()};}
function forced(){try{return /[?&]gny=1(?:&|$)/.test(root.location.search||'');}catch(_){return false;}}
/* 0: 기간 밖, 1: 12/31(미리), 2: 1/1(첫날), 3: 1/2~1/3 */
function phase(){
  var t=kst();
  if(t.y===2026&&t.m===12&&t.d===31)return 1;
  if(t.y===2027&&t.m===1&&t.d===1)return 2;
  if(t.y===2027&&t.m===1&&(t.d===2||t.d===3))return 3;
  return forced()?2:0;
}
function getChart(){try{return typeof chart!=='undefined'&&chart&&chart.pillars?chart:null;}catch(_){return null;}}
function tenGod(d,o){var de=ELS[d],oe=ELS[o];if(!de||!oe)return '';var E=['목','화','토','금','수'],di=E.indexOf(de),oi=E.indexOf(oe),same=(TG10.indexOf(d)%2)===(TG10.indexOf(o)%2),k=(oi-di+5)%5;
  return [same?'비견':'겁재',same?'식신':'상관',same?'편재':'정재',same?'편관':'정관',same?'편인':'정인'][k];}
function yearWord(c){try{var s=String(c.pillars.day.stem||'').charAt(0);var g=tenGod(s,'정');return g&&TGL[g]?TGL[g]+' 해':'';}catch(_){return '';}}
function todayLine(c){try{return root.GuiinHomeDaily&&typeof root.GuiinHomeDaily.today==='function'?root.GuiinHomeDaily.today(c):null;}catch(_){return null;}}
var CSS='.gnyCard{margin:12px 0;border-radius:20px;padding:18px 16px;background:linear-gradient(150deg,#fff4f0 0%,#fffaf0 55%,#f3f8ec 100%);border:1px solid #f0d9c9;box-shadow:0 6px 18px rgba(176,92,52,.08)}'+
'.gnyCard .gnyMini{font-size:12.5px;font-weight:900;color:#c0562e;margin-bottom:6px}'+
'.gnyCard h3{margin:0 0 8px;font-size:18px;line-height:1.45;color:#2b2318;word-break:keep-all}'+
'.gnyCard p{margin:0 0 6px;font-size:14.5px;line-height:1.6;color:#4a3f31;word-break:keep-all}'+
'.gnyCard .gnyMeta{font-size:12.5px;color:#7b6e5e;margin-bottom:12px}'+
'.gnyRow{display:flex;gap:8px;flex-wrap:wrap}'+
'.gnyRow button{flex:1 1 140px;min-height:46px;border:0;border-radius:13px;padding:10px 12px;font:inherit;font-weight:900;font-size:14.5px;cursor:pointer}'+
'.gnyRow .pri{background:#2f7a43;color:#fff}.gnyRow .ky{background:#FEE500;color:#191919}';
function ensureCss(){if(doc.getElementById('gnyCss'))return;var s=doc.createElement('style');s.id='gnyCss';s.textContent=CSS;doc.head.appendChild(s);}
function html(ph,c){
  var mini=ph===1?'🎍 내일부터 2027년 정미년':ph===2?'🎍 2027년 새해 첫날':'🎍 2027년 새해 운세';
  var out='<div class="gnyMini">'+mini+'</div>';
  if(c){
    var n=esc((c.input&&c.input.name)||'');var yw=yearWord(c),t=ph===1?null:todayLine(c);
    out+='<h3>'+(n?n+'님, ':'')+'새해 복 많이 받으세요</h3>';
    if(t)out+='<p>'+esc(t.date)+' 나에게 '+esc(t.god)+'의 날 · '+esc(t.line)+'</p>';
    if(yw)out+='<div class="gnyMeta">2027년은 나에게 <b>'+esc(yw)+'</b>예요.</div>';
    out+='<div class="gnyRow"><button type="button" class="pri" data-gny="today">'+(ph===1?'2027년 열두 달 보기 ›':'오늘 운세 자세히 ›')+'</button><button type="button" class="ky" data-gny="share">🎍 새해 인사 보내기</button></div>';
  }else{
    out+='<h3>새해 복 많이 받으세요</h3><p>생년월일만 넣으면 2027년이 나에게 어떤 해인지, 오늘 운세까지 바로 나와요.</p>';
    out+='<div class="gnyRow"><button type="button" class="pri" data-gny="saju">내 2027년 운세 보기 ›</button><button type="button" class="ky" data-gny="share">🎍 새해 인사 보내기</button></div>';
  }
  return out;
}
function render(){
  if(root.GUIIN_NEWYEAR_OFF)return;
  var ph=phase(),home=doc.getElementById('home'),box=doc.getElementById('gnyHome');
  if(!ph||!home){if(box)box.remove();return;}
  var strip=home.querySelector('.y27Strip');
  var anchor=strip||doc.getElementById('guiinJourney');if(!anchor||!anchor.parentNode)return;
  var c=getChart(),t=kst();
  var sig=ph+'|'+t.m+'/'+t.d+'|'+(c?JSON.stringify(c.input||{}):'none');
  ensureCss();
  if(!box){box=doc.createElement('div');box.id='gnyHome';box.className='gnyCard';box.setAttribute('data-polish-skip','1');}
  if(box.getAttribute('data-sig')!==sig){box.setAttribute('data-sig',sig);box.innerHTML=html(ph,c);}
  if(anchor.nextElementSibling!==box)anchor.parentNode.insertBefore(box,anchor.nextSibling);
  track(c?'gny_show_chart':'gny_show_nochart');
}
function share(){
  var c=getChart(),yw=c?yearWord(c):'';
  var text='🎍 새해 복 많이 받아!\n2027년 정미년, 너한테는 어떤 해일까?'+(yw?'\n(나는 '+yw+'래)':'')+'\n생년월일만 넣으면 바로 나와 🍀';
  var info={title:'귀인사주 새해 인사',text:text,url:SHARE_URL,kind:'newyear',kakaoTitle:'🎍 새해 복 많이 받아!',button:'내 2027년 보기',image:SITE+'/ny2027-card.jpg'};
  try{if(root.guiinShareSheet&&root.guiinShareSheet(info))return;}catch(_){}
  try{if(root.navigator.share){root.navigator.share({title:info.title,text:text,url:SHARE_URL}).then(function(){tap('gny_share_done');}).catch(function(){});return;}}catch(_){}
  try{root.navigator.clipboard.writeText(text+'\n'+SHARE_URL).then(function(){try{root.guiinMiniToast?root.guiinMiniToast('문구와 주소를 복사했어요. 붙여 넣어 보내 주세요.'):root.alert('문구와 주소를 복사했어요.');}catch(_){}});}catch(_){try{root.prompt('아래 주소를 복사해 주세요.',SHARE_URL);}catch(__){}}
}
doc.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-gny]'):null;if(!b)return;
  var k=b.getAttribute('data-gny');tap('gny_'+k);
  try{
    if(k==='share')share();
    else if(k==='saju')root.go('saju');
    else if(k==='today'){if(phase()===1){var s=doc.querySelector('#home .y27Strip');if(s)s.click();else root.go('today');}else root.go('today');}
  }catch(_){}
});
var pending=false;
function schedule(){if(pending)return;pending=true;setTimeout(function(){pending=false;try{render();}catch(_){}},150);}
function start(){try{new MutationObserver(schedule).observe(doc.body,{childList:true,subtree:true});render();setInterval(schedule,60000);}catch(_){}}
if(doc.body)start();else doc.addEventListener('DOMContentLoaded',start);
root.GuiinNewYear={version:'newyear-v1',phase:phase};
})(typeof window!=='undefined'?window:this);
