/* 귀인사주 장문 해설 v1
 * - 평생사주(결제): 14개 항목 장문 해설. 궁합(결제): 10개 항목.
 * - 서버(/api/reading/longform)가 명식별로 한 번 만들고 저장해 두며, 다시 열면 저장본을 보여 준다.
 * - 무료 화면에는 목차 미리보기와 결제 버튼만 보인다. 끄려면 window.GUIIN_LONGFORM_OFF = true
 */
(function(root){
'use strict';
var SAJU_TOC=['한마디로','오행으로 본 나','일주와 십성','쓴소리 좀 할게요','나만의 매력','나라는 사람','나에게 맞는 일','재물운','연애·결혼운','가족과 인연','곁에 두면 좋은 사람','지난 몇 년, 이랬을 거야','지금 대운과 앞으로','나를 살리는 습관','마지막 한마디'];
var COMPAT_TOC=['한마디로','오행의 조화','잘 맞는 부분','부딪히는 부분','연애 궁합','결혼·생활 궁합','돈 궁합','서로가 보는 나','앞으로의 시기','관계를 위한 한 줄'];
var CSS='.glfJump{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;margin:10px 0;padding:15px 16px;border:0;border-radius:14px;background:#123F30;color:#fff;font:inherit;font-size:15px;font-weight:800;text-align:left;cursor:pointer;box-shadow:0 4px 14px rgba(18,63,48,.18)}.glfJump i{font-style:normal;font-size:20px;opacity:.85}.glfCard{margin:14px 0;padding:18px 16px;border-radius:18px;background:#fffdf8;border:1px solid #efe3cf;color:#2d261d}'+
'.glfCard .glfMini{font-size:12px;font-weight:700;color:#9a7440;margin-bottom:6px}'+
'.glfCard h3.glfH{font-size:19px;line-height:1.4;margin:0 0 8px;font-weight:800}'+
'.glfCard .glfLead{font-size:14px;line-height:1.65;color:#5b5145;margin:0 0 12px}'+
'.glfCard .glfToc{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px;padding:0;list-style:none}'+
'.glfCard .glfToc li{font-size:12.5px;padding:4px 10px;border-radius:999px;background:#f6eedf;color:#6b5434}'+
'.glfCard .glfToc li.lock{opacity:.6}'+
'.glfCard .glfPrev{margin:12px 0 14px;padding:14px 14px 12px;border-radius:16px;background:#fffaf0;border:1px dashed #e2cc9c}'+
'.glfCard .glfPrevT{display:block;font-size:14px;color:#7a5a20;margin-bottom:4px}'+
'.glfCard .glfPrevI[data-glf-prev]{cursor:pointer;border-radius:10px;padding:6px 8px;margin-left:-8px;margin-right:-8px}.glfCard .glfPrevI[data-glf-prev]:active{background:#f6eedf}.glfCard .glfPrevGo{float:right;font-size:12px;font-weight:800;color:#1a6e48}'+
'.glfCard .glfPrevI{margin-top:10px}.glfCard .glfPrevI b{font-size:12.5px;color:#9a7a3e}'+
'.glfCard .glfPrevI p{margin:3px 0 0;font-size:14.5px;line-height:1.65;color:#3b3428;word-break:keep-all}'+
'.glfCard .glfBlr{filter:blur(4.5px);user-select:none;-webkit-user-select:none;pointer-events:none}'+
'.glfCard .glfPrevS{display:block;margin-top:10px;font-size:12px;color:#9a8a6a}'+
'.glfCard button.glfBtn{width:100%;padding:13px;border-radius:12px;border:0;background:#2f7a43;color:#fff;font-weight:800;font-size:15px;cursor:pointer}'+
'.glfCard button.glfBtn[disabled]{opacity:.6;cursor:default}'+
'.glfCard .glfWait{font-size:13.5px;line-height:1.6;color:#6b5d4b;text-align:center;padding:14px 4px}'+
'.glfCard .glfWait .dot{display:inline-block;animation:glfB 1.2s infinite}'+
'@keyframes glfB{0%,100%{opacity:.25}50%{opacity:1}}'+
'.glfCard .glfSec{border-top:1px solid #f0e6d6;padding:16px 0 4px}'+
'.glfCard .glfSec .glfLabel{display:inline-block;font-size:12px;font-weight:700;color:#fff;background:#b0874d;border-radius:999px;padding:2px 10px;margin-bottom:8px}'+
'.glfCard .glfSec h4{font-size:17px;line-height:1.45;margin:0 0 10px;font-weight:800;color:#2b2318}'+
'.glfCard .glfSec .glfEv{font-size:12.5px;line-height:1.5;color:#8a6a3c;background:#faf3e6;border-radius:8px;padding:6px 10px;margin:0 0 12px}'+
'.glfCard .glfSec p{font-size:15px;line-height:1.8;margin:0 0 12px;color:#3a3127;word-break:keep-all}'+
'.glfCard .glfFoot{font-size:12px;color:#9b8f80;margin-top:6px;line-height:1.5}'+
'.glfCard .glfErr{font-size:13.5px;color:#a8432f;margin:8px 0}'+
'.glfCard .glfNav{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:4px -16px 6px;padding:4px 16px 10px;scrollbar-width:none}'+
'.glfCard .glfNav::-webkit-scrollbar{display:none}'+
'.glfCard .glfNav button{flex:0 0 auto;border:1px solid #ead9bd;background:#fff;color:#6b5434;border-radius:999px;padding:6px 11px;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}'+
'.glfCard .glfNav button b{color:#b0874d;margin-right:3px}'+
'.glfCard .glfSec{scroll-margin-top:72px}'+
'.glfCard .glfRest[hidden]{display:none}'+
'.glfCard button.glfMoreBtn{display:block;width:100%;margin:2px 0 10px;padding:10px;border-radius:10px;border:1px dashed #d9c39f;background:#fffaf0;color:#8a6a3c;font-weight:700;font-size:13.5px;cursor:pointer}'+
'.glfCard .glfNum{font-size:12px;color:#b0874d;font-weight:800;margin-right:6px}'+
'.glfCard .glfPeek{margin:0 0 14px;padding:12px 13px;border-radius:14px;background:#fff6e6;border:1px solid #f0dcb6}'+
'.glfCard .glfPeek b.glfPeekT{display:block;font-size:13px;color:#8a5a1c;margin-bottom:8px}'+
'.glfCard .glfPeek .glfPeekRow{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.55;color:#3a3127;padding:6px 0;border-top:1px dashed #efdcbc}'+
'.glfCard .glfPeek .glfPeekRow:first-of-type{border-top:0}'+
'.glfCard .glfPeek .glfPeekRow i{font-style:normal;flex:0 0 auto}'+
'.glfCard .glfPeek .glfPeekRow em{font-style:normal;color:#a0784a;font-size:12.5px;display:block;margin-top:2px}'+
/* 12/11 읽기 편한 화면: 완성된 해설은 맨 위 한눈에 보기 + 고정 목차 + 칸마다 카드 */
'.glfCard.glfDone{background:transparent;border:0;padding:0}'+
'.glfCard.glfDone .glfTop{background:linear-gradient(160deg,#fff4e0,#fffdf8);border:1px solid #f0d7b0;border-radius:20px;padding:18px 16px}'+
'.glfCard.glfDone .glfTop h3.glfH{font-size:20px}'+
'.glfCard .glfGl{margin-top:12px;background:#fff;border:1px solid #f1e5c8;border-radius:16px;padding:6px 12px}'+
'.glfCard .glfGlT{font-size:13px;font-weight:900;color:#5c4a22;padding:8px 0 2px}'+
'.glfCard button.glfGlR{display:flex;gap:10px;width:100%;text-align:left;background:none;border:0;border-top:1px dashed #f1e5c8;padding:10px 0;cursor:pointer;align-items:flex-start}'+
'.glfCard button.glfGlR:first-of-type{border-top:0}'+
'.glfCard .glfGlR small{flex:0 0 74px;font-size:12px;font-weight:800;color:#b0874d;padding-top:2px}'+
'.glfCard .glfGlR span{flex:1;font-size:14.5px;line-height:1.55;font-weight:800;color:#2b2720;word-break:keep-all}'+
'.glfCard .glfGlR i{font-style:normal;color:#c9b089;padding-top:1px}'+
'.glfCard.glfDone .glfNav{position:sticky;top:var(--glfStick,76px);z-index:5;margin:10px 0 4px;padding:8px 2px;background:rgba(255,251,243,.97);border-radius:0 0 14px 14px}'+
'.glfCard.glfDone .glfNav button{padding:8px 12px;font-size:13px;min-height:36px}'+
'.glfCard.glfDone .glfNav button.on{background:#2f5d46;border-color:#2f5d46;color:#fff}.glfCard.glfDone .glfNav button.on b{color:#cfe6d6}'+
'.glfCard.glfDone .glfSec{background:#fff;border:1px solid #efe4cc;border-left:5px solid #b0874d;border-radius:18px;padding:16px 16px 6px;margin:12px 0;scroll-margin-top:136px}'+
'.glfCard.glfDone .glfSec:nth-of-type(3n+2){border-left-color:#3f8f5a}.glfCard.glfDone .glfSec:nth-of-type(3n){border-left-color:#2f6fa8}'+
'.glfCard.glfDone .glfSec h4{font-size:17.5px}'+
'.glfCard.glfDone .glfSec p.glfLeadP{font-size:16px;font-weight:700;color:#2b2318;line-height:1.75}'+
'.glfCard.glfDone .glfFoot{padding:4px 4px 0}';
function ensureCss(){var d=root.document;if(d.getElementById('glfCss'))return;var s=d.createElement('style');s.id='glfCss';s.textContent=CSS;d.head.appendChild(s);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ent(){try{return typeof GUIIN_VERIFIED_ENTITLEMENTS!=='undefined'?GUIIN_VERIFIED_ENTITLEMENTS:(root.GUIIN_VERIFIED_ENTITLEMENTS||{});}catch(_){return {};}}
function getChart(){try{return typeof chart!=='undefined'?chart:null;}catch(_){return null;}}
function getMatch(){try{return typeof matchMeta!=='undefined'?matchMeta:null;}catch(_){return null;}}
function matchTabNow(){try{return typeof matchTab!=='undefined'?matchTab:'summary';}catch(_){return 'summary';}}
function personKey(c){var I=(c&&c.input)||{};return [I.year,I.month,I.day,I.hour,I.minute,I.gender,I.calendar].join('.');}
var STATE={};/* key -> {status, reading, error} */
function payload(kind){
  if(typeof root.guiinChartPayload!=='function')return null;
  if(kind==='saju'){var c=getChart();if(!c||!c.pillars)return null;var p=root.guiinChartPayload(c);p.consultation_kind='personal';return {chart:p,name:(c.input&&c.input.name)||c.name||''};}
  var m=getMatch();if(!m||!m.a||!m.b||!m.a.pillars||!m.b.pillars)return null;
  var a=root.guiinChartPayload(m.a),b=root.guiinChartPayload(m.b);
  var cp=Object.assign({},a);cp.consultation_kind='compatibility';cp.compatibility_requested=true;
  var rel=null;try{rel=typeof root.guiinAIRelationshipPayload==='function'?root.guiinAIRelationshipPayload(m):null;}catch(_){}
  cp.compatibility={a:a,b:b,metrics:{score:m.score,love:m.love,personality:m.personality,money:m.money,future:m.future},relationship:rel};
  return {chart:cp,name:a.name||''};
}
async function call(kind,peek){
  var code=kind==='saju'?'LIFETIME_SAJU':'PREMIUM_COMPAT';
  if(typeof root.guiinEnsurePaidResourceSnapshot!=='function'||typeof root.guiinApi!=='function')throw new Error('not_ready');
  var ctx=await root.guiinEnsurePaidResourceSnapshot(code);
  var body={kind:kind,chartSnapshotId:ctx.chartSnapshotId,peek:!!peek};
  if(!peek){var p=payload(kind);if(!p)throw new Error('chart_missing');body.chart=p.chart;body.name=p.name;}
  var ctl=new AbortController(),t=setTimeout(function(){ctl.abort();},170000);
  try{
    var res=await root.guiinApi('/api/reading/longform',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
    var data=await res.json().catch(function(){return {};});
    if(res.status===202||data.pending)return {pending:true};
    if(!res.ok)throw new Error(data.error||('HTTP '+res.status));
    if(data.missing)return {missing:true};
    return {reading:data.reading};
  }finally{clearTimeout(t);}
}
function rerender(){try{enhance(true);}catch(_){}}
async function load(kind,key,generate){
  var st=STATE[key]||(STATE[key]={});
  if(st.busy)return;st.busy=true;st.error=null;st.status=generate?'making':(st.status||'checking');rerender();
  try{
    var tries=0;
    while(true){
      var r=await call(kind,!generate);
      if(r.reading){st.reading=r.reading;st.status='done';break;}
      if(r.missing){if(!generate&&!st.autoTried){st.autoTried=true;generate=true;st.status='making';rerender();continue;}st.status='idle';break;}
      if(r.pending){st.status='making';rerender();if(++tries>80)throw new Error('timeout');await new Promise(function(ok){setTimeout(ok,8000);});generate=false;continue;}
      break;
    }
  }catch(e){
    var m=String(e&&e.message||e);
    st.status=st.reading?'done':'idle';
    if(!/not_ready|paid_resource_input_required/.test(m))st.error=m==='entitlement_required'?'결제 확인이 아직 안 끝났어요. 다시 결제하지 마시고 잠시 후 아래 버튼을 눌러 주세요.':m==='timeout'?'해설을 아직 쓰고 있어요. 결제는 완료됐으니 다시 결제하지 마세요. 아래 버튼을 누르면 이어서 확인해요. 창을 닫아도 마이페이지 → 구매한 해설 다시 보기에서 열 수 있어요.':'잠시 점검 중이에요. 다시 결제하지 마세요. 결제하신 해설은 안전하게 보관돼 있으니 잠시 후 다시 열어 주세요.';
  }finally{st.busy=false;rerender();}
}
/* v1.1: 목차 바로가기 + 긴 섹션은 앞 3문단만 보이고 '계속 읽기'로 펼침 */
var GLANCE={saju:['한마디로','재물운','연애·결혼운','지금 대운과 앞으로','나를 살리는 습관'],compat:['한마디로','잘 맞는 부분','부딪히는 부분','관계를 위한 한 줄']};
/* 화면 위에 붙어 있는 머리 줄(제목·탭)의 아래 끝 */
function stickTop(){var d=root.document,m=0;['.topbar','.tabs','.guiinReadingTools'].forEach(function(q){[].forEach.call(d.querySelectorAll(q),function(e){var r=e.getBoundingClientRect();if(r.height>0&&r.top<=2&&r.bottom<200&&r.bottom>m)m=r.bottom;});});[].forEach.call(d.querySelectorAll('.topbar,.tabs,.guiinReadingTools'),function(e){var r=e.getBoundingClientRect();if(r.height>0&&r.top>=0&&r.top<160&&r.bottom<220&&r.bottom>m)m=r.bottom;});return m||76;}
function cut(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1)+'…':t;}
function glanceHTML(rd,kind){
  var secs=(rd&&rd.sections)||[],k=kind||'x',want=GLANCE[kind]||[],rows=[];
  want.forEach(function(lb){for(var i=0;i<secs.length;i++){var s=secs[i]||{};if(String(s.label||'').indexOf(lb)===0){var first=String(s.body||'').split(/\n+/)[0];rows.push('<button type="button" class="glfGlR" data-glf-jump="glf-'+k+'-'+i+'"><small>'+esc(lb)+'</small><span>'+esc(cut(s.title&&s.title!==s.label?s.title:first,70))+'</span><i>›</i></button>');break;}}});
  return rows.length?'<div class="glfGl"><div class="glfGlT">한눈에 보기 · 누르면 그 칸으로 가요</div>'+rows.join('')+'</div>':'';
}
function readingHTML(rd,kind){
  var secs=((rd&&rd.sections)||[]).map(function(x){return x&&/^지난 몇 년/.test(String(x.label||''))?Object.assign({},x,{label:(typeof root.guiinPastLabel==='function'&&root.guiinPastLabel())||'지난 몇 년, 이랬을 거야'}):x;}),k=kind||'x',SHOW=3;
  var nav=secs.length>3?'<div class="glfNav" role="navigation" aria-label="해설 목차">'+secs.map(function(s,i){return '<button type="button" data-glf-jump="glf-'+k+'-'+i+'"><b>'+(i+1)+'</b>'+esc(s.label||s.title||'')+'</button>';}).join('')+'</div>':'';
  return nav+secs.map(function(s,i){
    var paras=String(s.body||'').split(/\n{2,}|\n/).map(function(x){return x.trim();}).filter(Boolean);
    var head=paras.slice(0,SHOW),rest=paras.slice(SHOW);
    var restHTML=rest.length?'<div class="glfRest" hidden>'+rest.map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+'</div><button type="button" class="glfMoreBtn" data-glf-more="1">계속 읽기 ▾ ('+rest.length+'문단 더)</button>':'';
    return '<div class="glfSec" id="glf-'+k+'-'+i+'"><span class="glfLabel">'+esc(s.label||'')+'</span><h4><span class="glfNum">'+(i+1)+'/'+secs.length+'</span>'+esc(s.title||s.label||'')+'</h4>'+(s.evidence?'<div class="glfEv">근거 · '+esc(s.evidence)+'</div>':'')+head.map(function(p,j){return '<p'+(j===0?' class="glfLeadP"':'')+'>'+esc(p)+'</p>';}).join('')+restHTML+'</div>'+(i===2&&secs.length>=6&&typeof root.guiinReviewQuickHTML==='function'?root.guiinReviewQuickHTML(kind==='compat'?'PREMIUM_COMPAT':'LIFETIME_SAJU'):'');
  }).join('')+(typeof root.guiinReviewBoxHTML==='function'?root.guiinReviewBoxHTML(kind==='compat'?'PREMIUM_COMPAT':'LIFETIME_SAJU'):'');
}
/* v1.2: 결제 전 '내 사주에서 미리 찾은 것' — 실제 명식으로 계산한 숫자만 보여 주고 풀이는 잠금 */
var PK_ST='갑을병정무기경신임계',PK_BR='자축인묘진사오미신유술해',PK_EL=['목','목','화','화','토','토','금','금','수','수'],PK_BEL=['수','토','목','목','토','화','화','토','금','금','토','수'],PK_MAIN=[9,5,0,1,4,2,3,5,6,7,4,8];
function pkTen(d,o){if(d<0||o<0)return '';var de=Math.floor(d/2),oe=Math.floor(o/2),same=(d%2)===(o%2),diff=(oe-de+5)%5;return [['비견','겁재'],['식신','상관'],['편재','정재'],['편관','정관'],['편인','정인']][diff][same?0:1];}
function pkPillars(c){var p=(c&&c.pillars)||{},out=[];['year','month','day','hour'].forEach(function(k){var v=p[k];var ko=v&&(v.ko||((v.stem||'')+(v.branch||'')));ko=String(ko||'');if(ko.length>=2&&PK_ST.indexOf(ko[0])>=0&&PK_BR.indexOf(ko[1])>=0)out.push({pos:k,s:PK_ST.indexOf(ko[0]),b:PK_BR.indexOf(ko[1])});});return out;}
function pkNowYear(){try{return Number(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric'}).format(new Date()));}catch(_){return new Date().getFullYear();}}
var PK_HAP6=['자축','인해','묘술','진유','사신','오미'],PK_CHUNG=['자오','축미','인신','묘유','진술','사해'],PK_WON=['자미','축오','인유','묘신','진해','사술'],PK_GAN=['갑기','을경','병신','정임','무계'];
function pkIs(a,b,list,chars){var x=chars[a],y=chars[b];return list.some(function(p){return (p[0]===x&&p[1]===y)||(p[0]===y&&p[1]===x);});}
function sajuPeek(c){
  var P=pkPillars(c);if(P.length<3)return '';
  var day=P.filter(function(x){return x.pos==='day';})[0];if(!day)return '';
  var d=day.s,y0=pkNowYear()+((new Date().getMonth()+1)>=10?1:0),money=0,love=0;
  for(var y=y0;y<y0+5;y++){var s=((y-4)%10+10)%10,b=((y-4)%12+12)%12;var g1=pkTen(d,s),g2=pkTen(d,PK_MAIN[b]);
    if(/재/.test(g1)||/재/.test(g2))money++;
    if(/관/.test(g1)||/관/.test(g2)||pkIs(b,day.b,PK_HAP6,PK_BR))love++;}
  var cnt={목:0,화:0,토:0,금:0,수:0};P.forEach(function(x){cnt[PK_EL[x.s]]++;cnt[PK_BEL[x.b]]++;});
  var arr=Object.keys(cnt).map(function(k){return [k,cnt[k]];}).sort(function(a,b){return b[1]-a[1];});
  var top=arr[0],low=arr[arr.length-1];
  /* v1.3: '5년 중 5번'처럼 누구에게나 맞는 숫자 대신, 풀이(GuiinAnswers)와 같은 계산으로 '가장 센 해 1개'를 연도만 가려서 보여 준다 */
  var A=root.GuiinAnswers,mTop=0,lTop=0;
  try{var inW=function(y){return y>=y0&&y<=y0+4;};mTop=(A.moneyYears(c)||[]).filter(inW)[0]||0;lTop=(A.loveYears(c)||[]).filter(inW)[0]||0;}catch(_){}
  var rows=mTop&&lTop?[
    ['💰','앞으로 5년('+y0+'~'+(y0+4)+') 중 <b>돈이 제일 크게 붙는 해는 20●●년</b>이에요.','그해 몇 월에 연봉 협상·이직·부업을 하면 좋은지는 재물운에서 🔒'],
    ['💞',mTop===lTop?'<b>연애운이 제일 세게 들어오는 해도 같은 해</b>예요. 돈과 인연이 한 해에 몰려 있어요.':'<b>연애운이 제일 세게 들어오는 해는 20●●년</b>이고, 돈이 붙는 해와는 달라요.','그해 어디서, 어떤 사람으로 오는지는 연애·결혼운에서 🔒'],
  ]:[
    ['💰','앞으로 5년('+y0+'~'+(y0+4)+') 중 <b>돈 기운(재성)이 들어오는 해가 '+money+'번</b> 있어요.','어느 해에 연봉 협상·이직·부업을 하면 좋은지는 재물운에서 연도로 짚어 줘요 🔒'],
    ['💞','앞으로 5년 중 <b>연애 기운이 들어오는 해가 '+love+'번</b> 보여요(관성이 들어오거나 일지와 합이 되는 해).','그중 언제가 가장 센지, 그때 뭘 하면 좋은지는 연애·결혼운에서 🔒'],
  ];
  rows.push(['🌗','<b>'+top[0]+' '+top[1]+'자로 가장 많고, '+low[0]+(low[0]==='금'||low[0]==='목'?'은 ':'는 ')+low[1]+'자</b>예요.','이 쏠림이 성격·일·연애에서 어떻게 나오는지, 채우는 습관은 뭔지 🔒']);
  return pkBox('내 사주에서 미리 찾은 것',rows);
}
function compatPeek(m){
  if(!m||!m.a||!m.b)return '';var A=pkPillars(m.a),B=pkPillars(m.b);if(A.length<3||B.length<3)return '';
  var n={충:0,합:0,원진:0};A.forEach(function(a){B.forEach(function(b){if(pkIs(a.s,b.s,PK_GAN,PK_ST)||pkIs(a.b,b.b,PK_HAP6,PK_BR))n.합++;if(pkIs(a.b,b.b,PK_CHUNG,PK_BR))n.충++;if(pkIs(a.b,b.b,PK_WON,PK_BR))n.원진++;});});
  var rel=Object.keys(n).filter(function(k){return n[k];}).map(function(k){return k+' '+n[k]+'개';}).join(' · ');
  var rows=[
    ['🔗',rel?'<b>두 사람 원국 사이에 실제로 계산된 글자 관계: '+rel+'</b>':'<b>두 사람 사이에 합·충이 하나도 없는 조합</b>이에요. 이런 경우 오행 차이가 관계를 정해요.','어느 글자끼리인지, 그게 연락·싸움·생활에서 어떻게 나오는지 🔒'],
    ['⏳','<b>둘의 흐름이 겹쳐 힘이 붙는 해와 엇갈리는 해</b>를 두 사람 세운으로 따로 계산해 뒀어요.','연도와 그때 할 일·피할 일은 앞으로의 시기에서 🔒']
  ];
  return pkBox('두 사람 사주에서 미리 찾은 것',rows);
}
/* 잠긴 풀이 미리 보기: 실제 풀이 첫 문장에서 핵심 단어만 가리고, 뒤는 흐리게 */
function lockPreview(c){
  var A=root.GuiinAnswers;if(!A||!c)return '';var rows;try{rows=A.build(c)||[];}catch(_){return '';}
  var get=function(id){return rows.filter(function(r){return r.id===id;})[0];},items=[];
  var mo=get('ans-money');if(mo){var ml=(mo.paragraphs||[]).filter(function(p){return /^가까운 달로 좁히면/.test(p);})[0];
    if(ml){var vis=ml.split('. ')[0].replace(/(\d{1,2})월\([^)]*\)/g,'●●월');items.push(['재물운',vis+'.','이 달엔 견적을 내고, 제안을 하고, 미뤄 둔 정산을 받아 내. 반대로 조심할 달도 같이 짚어 줄게.']);}}
  var lo=get('ans-love');if(lo){var LL=(lo.paragraphs||[]).filter(function(p){return /^\d{4}년\([^)]*\)에는 .+ 겹쳐/.test(p);}),ll=LL.filter(function(p){return lo.yr&&p.indexOf(lo.yr+'년')===0;})[0]||LL[0];
    if(ll){var m=ll.match(/^(\d{4}년\([^)]*\)에는) /);if(m)items.push(['연애·결혼운',m[1].replace(/^\d{4}년\([^)]*\)/,'20●●년')+' ●●●●이 겹쳐.','그래서 이 해엔 인연이 들어오는 길이 평소와 달라. 어디서, 어떤 사람으로 오는지 이어서 풀어 줄게.']);}}
  var mt=get('ans-match');if(mt&&mt.answer){var a=String(mt.answer).replace(/^결론부터\.\s*/,'').replace(/[가-힣]+\([목화토금수]\)/g,'●●(●)').replace(/[가-힣]+띠/g,'●●띠').replace(/[가-힣]+ 일간/g,'●● 일간');if(!/^너랑/.test(a))a='너랑 잘 맞는 건 '+a;
    items.push(['곁에 두면 좋은 사람',a,'왜 그 사람인지, 반대로 끌림도 싸움도 센 조합은 누구인지까지 짚어 줘.']);}
  if(!items.length)return '';
  /* 11/29 B단계: 실제 14편 목차에 있는 것만 5가지로. 직업은 바로 아래 무료 1편, 대운은 장문 해설에서 */
  items.splice(Math.min(2,items.length),0,['나에게 맞는 일','아래에 1편을 무료로 열어 뒀어요. 맞는 직업 이름까지 직접 확인해 보세요.',''],['지금 대운과 앞으로','지금 10년이 나에게 어떤 시기인지, 다음 대운에서 무엇이 바뀌는지.','언제 움직이고 언제 버텨야 하는지 대운이 바뀌는 해를 기준으로 짚어 줄게.']);
  return '<div class="glfPrev"><b class="glfPrevT">🔒 평생사주에서 열리는 '+items.length+'가지 미리 보기</b>'+items.map(function(x){return '<div class="glfPrevI"'+(x[2]?' data-glf-prev="'+esc(x[0])+'" role="button" tabindex="0"':'')+'><b>'+esc(x[0])+(x[2]?' <span class="glfPrevGo">열어 보기 ›</span>':'')+'</b><p>'+esc(x[1])+' <span class="glfBlr" aria-hidden="true">'+esc(x[2])+'</span></p></div>';}).join('')+'<small class="glfPrevS">●● 부분과 흐린 문장은 평생사주를 열면 전부 보여요</small></div>';
}
function pkBox(t,rows){return '<div class="glfPeek"><b class="glfPeekT">🔍 '+esc(t)+'</b>'+rows.map(function(r){return '<div class="glfPeekRow"><i>'+r[0]+'</i><div>'+r[1]+'<em>'+esc(r[2])+'</em></div></div>';}).join('')+'</div>';}
function cardHTML(kind,paid,st,name){
  var toc=kind==='saju'?SAJU_TOC:COMPAT_TOC;
  var mini=kind==='saju'?'평생사주 장문 해설':'궁합 장문 해설';
  if(!paid){
    return '<div class="glfMini">'+mini+'</div><h3 class="glfH">'+(kind==='saju'?esc(name||'나')+'님만을 위해 길게 써 내려간 '+toc.length+'개 이야기':'두 사람을 위한 '+toc.length+'개 이야기')+'</h3>'
      +'<p class="glfLead">'+(kind==='saju'?'타고난 오행과 일주, 쓴소리와 매력, 맞는 일·재물·연애·가족, 지금 대운과 나를 살리는 습관까지. 명식 근거를 하나하나 짚어 가며 길게 풀어 드려요.':'오행의 조화, 잘 맞는 부분과 부딪히는 부분, 연애·결혼·돈 궁합, 서로가 보는 나까지 두 사람의 명식으로 길게 풀어 드려요.')+'</p>'
      +(function(){try{return kind==='saju'?sajuPeek(getChart()):compatPeek(getMatch());}catch(_){return '';}})()
      +(function(){try{return kind==='saju'?lockPreview(getChart()):'';}catch(_){return '';}})()
      +'<ul class="glfToc">'+toc.map(function(t,i){return '<li class="'+(i>1?'lock':'')+'">'+(i>1?'🔒 ':'')+esc(t)+'</li>';}).join('')+'</ul>'
      +'<button type="button" class="glfBtn" data-glf-buy="'+kind+'">'+(kind==='saju'?'평생사주로 장문 해설 열기 ›':'프리미엄 궁합으로 장문 해설 열기 ›')+'</button>';
  }
  var head='<div class="glfMini">'+mini+'</div>';
  if(st.status==='done'&&st.reading){
    return '<div class="glfTop">'+head+'<h3 class="glfH">'+esc(st.reading.headline||mini)+'</h3>'+glanceHTML(st.reading,kind)+'</div>'+(typeof root.guiinFactsHTML==='function'?root.guiinFactsHTML(kind):'')+readingHTML(st.reading,kind)
      +'<p class="glfFoot">사주는 타고난 경향과 시기의 흐름을 읽는 도구예요. 중요한 결정은 지금의 상황과 함께 판단해 주세요.</p>';
  }
  if(st.status==='making'){
    return head+'<h3 class="glfH">'+(kind==='saju'?esc(name||'')+'님의 해설을 쓰고 있어요':'두 사람의 해설을 쓰고 있어요')+'</h3>'
      +'<div class="glfWait">명식 근거를 하나씩 짚어 가며 '+toc.length+'개 항목을 쓰는 중이에요<span class="dot">…</span><br>보통 2~5분 걸려요. 결제는 완료됐으니 <b>다시 결제하지 마세요.</b><br>창을 닫아도 괜찮아요. 다시 열면 이어서 보여 드리고, 마이페이지 → 구매한 해설 다시 보기에서도 열 수 있어요.</div>';
  }
  return head+'<h3 class="glfH">'+(kind==='saju'?esc(name||'')+'님만을 위한 '+toc.length+'개 이야기':'두 사람을 위한 '+toc.length+'개 이야기')+'</h3>'
    +'<ul class="glfToc">'+toc.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul>'
    +(st.error?'<div class="glfErr">'+esc(st.error)+'</div>':'')
    +'<button type="button" class="glfBtn" data-glf-make="'+kind+'"'+(st.status==='checking'?' disabled':'')+'>'+(st.status==='checking'?'확인하는 중…':(paid&&st.error?'해설 다시 확인하기 (추가 결제 없음)':'장문 해설 만들기'))+'</button>';
}
function sajuPlace(view){
  var hs=view.querySelectorAll('h3,h4'),core=null;
  for(var i=0;i<hs.length;i++){if(/^핵심 결론/.test((hs[i].textContent||'').trim())){core=hs[i].closest('article,section');break;}}
  var portrait=view.querySelector('[data-gptr]');
  if(portrait&&portrait.parentNode===view){var nx=portrait.nextElementSibling;if(nx&&nx.classList.contains('gcvTraits'))nx=nx.nextElementSibling||nx;if(nx&&nx.classList.contains('gcvHook')){var y2=nx.nextElementSibling;return {after:(y2&&y2.classList.contains('y27Free'))?y2:nx,paidView:!!core};}return {after:portrait,paidView:!!core};}
  if(core)return {before:core,paidView:true};
  /* 12/9: 무료 화면의 다른 탭(흐름·신살·명식 등)에는 '한눈에 보는 나'가 없다. 이때 '미리 찾은 것'(gcvHook)이 있으면 그 바로 뒤에 둔다.
     guiin-conv-v2.js(freeOrder)가 '미리 찾은 것 → 장문 미리 보기' 순서를 지키므로, 여기서 만세력 뒤를 고집하면 두 규칙이
     서로 상자를 옮기며 끝없이 반복됐다(초당 약 13번, 상자 순서가 열 때마다 달라짐). */
  var hk=view.querySelector(':scope > .gcvHook');if(hk){var y=hk.nextElementSibling;return {after:(y&&y.classList.contains('y27Free'))?y:hk,paidView:false};}
  var m=view.querySelector(':scope > .manseSnapshot');if(m){var tn=m.nextElementSibling;var at=m;while(at.nextElementSibling&&at.nextElementSibling.matches('.guiinTimeNotice,.y27RStrip'))at=at.nextElementSibling;return {after:at,paidView:false};}
  return null;
}
function compatPlace(view){
  var list=view.querySelectorAll(':scope > *');
  for(var i=0;i<list.length;i++){if(/조금 더 물어보고 싶다면/.test(list[i].textContent||'')&&list[i].offsetHeight<600){var t=view.querySelector(':scope > [data-gpt]');return {before:t||list[i]};}}
  return null;
}
function put(view,card,place){
  /* 12/9: 2027년 운세 카드(y27Free)는 guiin-y2027-v1.js가 항상 장문 카드 바로 뒤에 둔다. 궁합 화면에서 그 카드가 사이에 있는 걸
     '자리 틀림'으로 보고 장문 카드를 옮기면 두 파일이 초당 약 8번 서로 옮겼다 → 사이의 y27Free는 건너뛰고 본다. */
  if(place.before){var nx=card.nextElementSibling;if(nx&&nx.classList.contains('y27Free'))nx=nx.nextElementSibling;if(nx!==place.before)view.insertBefore(card,place.before);}
  else if(place.after){if(place.after.nextElementSibling!==card)place.after.after(card);}
  var ref=place.before||place.after;try{var o=root.getComputedStyle(ref).order;card.style.order=(o&&o!=='0')?o:'';}catch(_){}
  if(!card.style.order&&view.classList.contains('gR1'))card.style.order='4';
}
/* 12/23: 결제한 사람의 장문 해설이 결과 화면 맨 아래쪽(휴대폰으로 약 10화면 아래)에 있어 찾기 어려웠다 → 결과 맨 위에 '바로 읽기' 버튼 */
function jumpChip(view,kind,paid,st){
  var d=root.document,id=kind==='saju'?'glfJumpSaju':'glfJumpCompat',el=d.getElementById(id);
  var on=kind==='saju'&&paid&&((st.status==='done'&&st.reading)||st.status==='making');
  if(!on){if(el)el.remove();return;}
  var what=kind==='saju'?'평생사주':'궁합';
  var txt=st.status==='done'?'📖 결제한 '+what+' 장문 해설 바로 읽기':'✍️ '+what+' 장문 해설을 쓰고 있어요 · 보러 가기';
  if(!el){el=d.createElement('button');el.type='button';el.id=id;el.className='glfJump';el.setAttribute('data-polish-skip','1');el.setAttribute('data-glf-jumpcard',kind);}
  if(el.getAttribute('data-t')!==txt){el.setAttribute('data-t',txt);el.innerHTML='<span>'+esc(txt)+'</span><i>›</i>';}
  var a=view.querySelector(':scope > .guiinReadingTools');
  if(a){if(a.nextElementSibling!==el)a.after(el);}else if(view.firstElementChild!==el)view.insertBefore(el,view.firstElementChild);
  try{var o=a?root.getComputedStyle(a).order:'';if(el.style.order!==o)el.style.order=o;}catch(_){}
  if(!el.__seen){el.__seen=1;try{root.__guiinTrack&&root.__guiinTrack.once('screen','glf_jump_seen_'+kind);}catch(_){}}
}
function one(kind,force){
  var d=root.document,view=d.getElementById(kind==='saju'?'resultView':'matchView');if(!view)return;
  var id=kind==='saju'?'gxLongformCard':'gxLongformCompat';
  var card=d.getElementById(id);
  if(kind==='compat'&&matchTabNow()!=='summary'){if(card)card.remove();return;}
  var subj=kind==='saju'?getChart():getMatch();
  if(!subj||(kind==='saju'?!subj.pillars:!(subj.a&&subj.b)))return;
  var place=kind==='saju'?sajuPlace(view):compatPlace(view);if(!place)return;
  var e=ent(),paid=kind==='saju'?e.lifetimeSaju===true:e.compat===true;
  var key=kind+'|'+(kind==='saju'?personKey(subj):[personKey(subj.a),personKey(subj.b)].sort().join('|'));
  var st=STATE[key]||(STATE[key]={status:'idle'});
  var name=kind==='saju'?((subj.input&&subj.input.name)||subj.name||''):'';
  var sig=key+'|'+(paid?'p':'f')+'|'+st.status+'|'+(st.error||'')+'|'+(st.reading?st.reading.generatedAt:'');
  if(card&&card.getAttribute('data-sig')===sig&&!force){put(view,card,place);jumpChip(view,kind,paid,st);return;}
  ensureCss();
  if(!card){card=d.createElement('section');card.id=id;card.className='glfCard';card.setAttribute('data-polish-skip','1');}
  card.setAttribute('data-sig',sig);card.setAttribute('data-glf-key',key);
  card.innerHTML=cardHTML(kind,paid,st,name);
  card.classList.toggle('glfDone',!!(paid&&st.status==='done'&&st.reading));
  if(card.classList.contains('glfDone')){try{card.style.setProperty('--glfStick',Math.round(stickTop())+'px');}catch(_){}}
  put(view,card,place);
  jumpChip(view,kind,paid,st);
  if(paid&&!st.checked&&!st.busy){st.checked=true;load(kind,key,false);}
}
function enhance(force){if(root.GUIIN_LONGFORM_OFF||!root.document)return;one('saju',force);one('compat',force);}
/* 12/23: 이동한 뒤 위쪽 칸이 다시 그려지면(높이가 잠깐 바뀜) 브라우저가 자리를 놓쳐 한 화면쯤 위로 돌아갔다
   → 2초 동안 몇 번 더 맞추고, 사람이 직접 스크롤하면 바로 멈춘다 */
function jumpTo(el,extra){
  var stop=false,w=root,ev=['touchstart','wheel','keydown'];
  var off=function(){stop=true;ev.forEach(function(n){w.removeEventListener(n,off,true);});};
  ev.forEach(function(n){w.addEventListener(n,off,{capture:true,passive:true});});
  var go=function(){if(stop||!el.isConnected)return;var y=el.getBoundingClientRect().top+(w.scrollY||w.pageYOffset||0)-stickTop()-extra;w.scrollTo(0,Math.max(0,y));};
  go();[250,700,1200,1800,2500].forEach(function(t){setTimeout(go,t);});setTimeout(off,2600);
}
function onClick(ev){
  var jc=ev.target&&ev.target.closest?ev.target.closest('[data-glf-jumpcard]'):null;
  if(jc){var kd=jc.getAttribute('data-glf-jumpcard'),cd=root.document.getElementById(kd==='saju'?'gxLongformCard':'gxLongformCompat');try{root.__guiinTrack&&root.__guiinTrack.send('screen','glf_jump_'+kd);}catch(_){}
    if(cd)jumpTo(cd,8);return;}
  var j=ev.target&&ev.target.closest?ev.target.closest('[data-glf-jump],[data-glf-more]'):null;
  if(j){
    if(j.hasAttribute('data-glf-more')){var sec=j.closest('.glfSec'),r=sec&&sec.querySelector('.glfRest');if(r){r.hidden=false;j.remove();}return;}
    var el=root.document.getElementById(j.getAttribute('data-glf-jump'));
    /* 12/11: 긴 화면은 아래 내용이 늦게 붙어 부드러운 스크롤이 중간에 멈췄다 → 바로 이동하고, 자리가 밀리면 두 번 더 맞춘다 */
    if(el)jumpTo(el,58);
    var nav=el&&el.closest('.glfCard')&&el.closest('.glfCard').querySelector('.glfNav');if(nav){[].forEach.call(nav.querySelectorAll('button'),function(b){var on=b.getAttribute('data-glf-jump')===j.getAttribute('data-glf-jump');b.classList.toggle('on',on);if(on){try{b.scrollIntoView({inline:'center',block:'nearest'});}catch(_){}}});}
    return;
  }
  /* 12/20: 잠긴 항목을 직접 누르는 사람이 결제창을 가장 많이 연다(rlock_buy). 미리 보기 항목도 누르면 결제창으로 */
  var pv=ev.target&&ev.target.closest?ev.target.closest('[data-glf-prev]'):null;
  if(pv){try{root.__guiinTrack&&root.__guiinTrack.send('screen','rprev_buy');}catch(_){}try{root.guiinPaymentCenterStart&&root.guiinPaymentCenterStart('LIFETIME_SAJU');}catch(_){}return;}
  var t=ev.target&&ev.target.closest?ev.target.closest('[data-glf-make],[data-glf-buy]'):null;if(!t)return;
  var buy=t.getAttribute('data-glf-buy');
  if(buy){try{root.guiinPaymentCenterStart&&root.guiinPaymentCenterStart(buy==='saju'?'LIFETIME_SAJU':'PREMIUM_COMPAT');}catch(_){}return;}
  var kind=t.getAttribute('data-glf-make'),card=t.closest('.glfCard'),key=card&&card.getAttribute('data-glf-key');
  if(key)load(kind,key,true);
}
if(root.document&&root.MutationObserver){
  var pending=false;
  var mo=new root.MutationObserver(function(){if(pending)return;pending=true;root.requestAnimationFrame(function(){pending=false;try{enhance(false);}catch(_){}});});
  var start=function(){try{mo.observe(root.document.body,{childList:true,subtree:true});root.document.addEventListener('click',onClick);enhance(false);}catch(_){}};
  if(root.document.body)start();else root.document.addEventListener('DOMContentLoaded',start);
}
/* 2026-12-07: 결제 버튼을 누를 때 명식 데이터를 서버에 미리 맡겨 둔다. 결제 직후 화면을 닫아도 서버가 장문을 만든다(결제 전에는 만들지 않음). */
root.guiinStageLongform=function(productCode){
  var kind={LIFETIME_SAJU:'saju',PREMIUM_COMPAT:'compat',YEAR_2027:'y2027'}[String(productCode||'')];
  if(!kind||typeof root.guiinEnsurePaidResourceSnapshot!=='function'||typeof root.guiinApi!=='function')return Promise.resolve(false);
  return (async function(){
    var ctx=await root.guiinEnsurePaidResourceSnapshot(productCode);
    var p=payload(kind==='compat'?'compat':'saju');
    if(!p||!ctx||!ctx.chartSnapshotId)return false;
    var res=await root.guiinApi('/api/reading/longform/stage',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({kind:kind,chartSnapshotId:ctx.chartSnapshotId,chart:p.chart,name:p.name})});
    return !!(res&&res.ok);
  })().catch(function(){return false;});
};
root.GuiinLongform={version:'longform-v1.3',sajuPeek:sajuPeek,compatPeek:compatPeek,readingHTML:readingHTML,refresh:function(){enhance(true);}};
})(typeof globalThis!=='undefined'?globalThis:this);
