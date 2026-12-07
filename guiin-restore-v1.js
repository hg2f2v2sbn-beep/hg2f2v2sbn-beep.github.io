/* 귀인사주 구매 복원 v1 (2026-12-07)
 * - 결제 완료 화면: 비로그인 결제면 '구매 복원 코드'(GW-XXXX-XXXX)를 받아 보여 주고 이 기기에도 저장한다.
 * - 다른 기기·브라우저: 마이페이지 '구매 복원' 또는 결제창의 '다른 기기에서 결제하셨나요?'에서 코드를 넣으면
 *   서버(/api/purchases/restore)가 그 결제를 지금 기기로 옮긴다.
 * - 화면에 넣는 글자는 모두 textContent로만 넣는다. */
(function(root){
'use strict';
var KEY='guiin_restore_codes_v1';
var LABEL={LIFETIME_SAJU:'프리미엄 평생사주',PREMIUM_COMPAT:'프리미엄 궁합',YEAR_2027:'2027년 운세'};
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e;}
function saved(){try{var x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[];}catch(_){return [];}}
function remember(orderId,code,productCode){
  try{var list=saved().filter(function(x){return x&&x.orderId!==orderId;});list.unshift({orderId:orderId,code:code,productCode:productCode,at:new Date().toISOString()});localStorage.setItem(KEY,JSON.stringify(list.slice(0,20)));}catch(_){}
}
function loggedIn(){try{return !!(root.GuiinMemberData&&root.GuiinMemberData.authSession&&root.GuiinMemberData.authSession());}catch(_){return false;}}
async function api(path,body){
  try{await root.GuiinMemberData?.ensureServerGuest?.();}catch(_){}
  var res=await root.guiinApi(path,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body||{})});
  var data=await res.json().catch(function(){return {};});
  if(!res.ok||data.ok!==true){var e=new Error(data.error||('HTTP '+res.status));e.status=res.status;throw e;}
  return data;
}
async function copyText(t,btn){
  try{await navigator.clipboard.writeText(t);if(btn){var o=btn.textContent;btn.textContent='복사했어요';setTimeout(function(){btn.textContent=o;},1600);}}
  catch(_){if(btn)btn.textContent='길게 눌러 복사해 주세요';}
}
function codeCard(code,sub){
  var box=el('div','margin-top:14px;padding:14px 16px;border-radius:14px;background:#f3f6ee;border:1px solid #dfe6d4;text-align:left');
  box.appendChild(el('div','font-size:13px;color:#4f5a48;font-weight:700;margin-bottom:6px','구매 복원 코드'));
  var row=el('div','display:flex;align-items:center;gap:10px;flex-wrap:wrap');
  row.appendChild(el('div','font:700 22px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;color:#1f2a1b;user-select:all;-webkit-user-select:all',code));
  var b=el('button','min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #285d32;background:#285d32;color:#fff;font-weight:700;cursor:pointer','복사');b.type='button';
  b.addEventListener('click',function(){copyText(code,b);});row.appendChild(b);box.appendChild(row);
  box.appendChild(el('div','font-size:13px;color:#5b6157;margin-top:8px;line-height:1.55',sub||'다른 휴대폰·브라우저에서 보려면 이 코드가 필요해요. 화면을 캡처해 두세요. 마이페이지 → 구매 복원에 넣으면 바로 열려요.'));
  return box;
}
/* 결제 완료 화면에 코드 보여 주기 (비로그인 결제만) */
root.guiinShowRestoreCode=async function(afterEl,orderId,productCode){
  if(!afterEl||!orderId||loggedIn())return;
  var holder=el('div');holder.id='paymentRestoreBox';
  afterEl.insertAdjacentElement('afterend',holder);
  try{
    var d=await api('/api/me/restore-code',{orderId:orderId});
    if(!d.code||!document.body.contains(holder))return;
    remember(orderId,d.code,d.productCode||productCode);
    holder.appendChild(codeCard(d.code));
  }catch(_){holder.remove();}
};
/* 코드 입력 창 */
var sheet=null;
function close(){if(sheet){sheet.remove();sheet=null;}}
root.guiinOpenRestore=function(){
  close();
  sheet=el('div','position:fixed;inset:0;z-index:1400;background:rgba(20,30,24,.46);display:flex;align-items:flex-end;justify-content:center');
  sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');
  sheet.addEventListener('click',function(e){if(e.target===sheet)close();});
  var p=el('div','width:min(430px,100%);max-height:88vh;overflow:auto;background:#fffdf8;border-radius:22px 22px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#1f2a1b');
  p.appendChild(el('h2','margin:0 0 6px;font-size:21px','구매 복원'));
  p.appendChild(el('p','margin:0 0 14px;color:#5b6157;font-size:14px;line-height:1.6','다른 휴대폰이나 브라우저에서 결제했다면, 결제 완료 화면에 나온 코드(GW-XXXX-XXXX)를 넣어 주세요. 그 결제를 이 기기로 옮겨 와요.'));
  var inp=el('input','width:100%;box-sizing:border-box;font:700 18px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;padding:14px;border:1.5px solid #c9d1c0;border-radius:12px;background:#fff;color:#1f2a1b;text-transform:uppercase');
  inp.id='guiinRestoreCode';inp.placeholder='GW-XXXX-XXXX';inp.autocomplete='off';inp.autocapitalize='characters';inp.spellcheck=false;inp.setAttribute('aria-label','구매 복원 코드');
  p.appendChild(inp);
  var msg=el('div','min-height:1.5em;font-size:14px;margin:10px 0 4px;line-height:1.55;color:#5b6157');msg.setAttribute('aria-live','polite');
  var go=el('button','width:100%;min-height:50px;border-radius:12px;border:0;background:#285d32;color:#fff;font-weight:800;font-size:16px;cursor:pointer;margin-top:4px','복원하기');go.type='button';
  var cancel=el('button','width:100%;min-height:44px;border-radius:12px;border:1px solid #d8ddd2;background:transparent;color:#5b6157;font-weight:700;font-size:15px;cursor:pointer;margin-top:8px','닫기');cancel.type='button';cancel.addEventListener('click',close);
  p.appendChild(msg);p.appendChild(go);p.appendChild(cancel);
  var mine=saved();
  if(mine.length){
    p.appendChild(el('div','font-size:13px;font-weight:700;color:#4f5a48;margin:18px 0 6px','이 기기에 저장된 내 복원 코드'));
    mine.slice(0,5).forEach(function(x){
      var r=el('div','display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #ece9e0;font-size:14px');
      r.appendChild(el('span','color:#5b6157',LABEL[x.productCode]||'구매'));
      var c=el('button','font:700 15px ui-monospace,Menlo,Consolas,monospace;background:transparent;border:0;color:#1f2a1b;cursor:pointer;padding:6px 0',x.code);c.type='button';c.title='복사';
      c.addEventListener('click',function(){copyText(x.code,null);msg.style.color='#285d32';msg.textContent='코드를 복사했어요. 다른 기기에서 넣어 주세요.';});
      r.appendChild(c);p.appendChild(r);
    });
  }
  go.addEventListener('click',async function(){
    var v=String(inp.value||'').trim();
    if(v.replace(/[^0-9a-z]/gi,'').length<8){msg.style.color='#b4534b';msg.textContent='코드 8자리를 모두 넣어 주세요.';inp.focus();return;}
    go.disabled=true;go.textContent='확인하는 중…';msg.style.color='#5b6157';msg.textContent='';
    try{
      var d=await api('/api/purchases/restore',{code:v});
      try{await root.guiinRefreshServerState?.({silent:true});}catch(_){}
      msg.style.color='#285d32';
      msg.textContent=(d.alreadyMine?'이미 이 기기에서 볼 수 있는 구매예요. ':'복원했어요! ')+(LABEL[d.productCode]||'구매한 서비스')+'를 이제 이 기기에서 볼 수 있어요. 결제할 때와 같은 생년월일로 사주를 보면 바로 열려요.';
      go.textContent=d.productCode==='PREMIUM_COMPAT'?'궁합 보러 가기':'내 사주 보러 가기';go.disabled=false;
      go.onclick=function(){close();try{if(d.productCode==='PREMIUM_COMPAT')root.go('match');else if(typeof chart!=='undefined'&&chart&&chart.pillars){root.go('result');}else root.go('saju');}catch(_){}};
    }catch(e){
      go.disabled=false;go.textContent='복원하기';msg.style.color='#b4534b';
      var c=String(e&&e.message||'');
      msg.textContent=c==='code_not_found'||c==='invalid_code'?'코드를 찾지 못했어요. 글자를 다시 확인해 주세요. (0과 O, 1과 I는 쓰지 않아요)':c==='rate_limited'?'잠시 후 다시 시도해 주세요.':c==='not_restorable'?'환불됐거나 복원할 수 없는 결제예요. 문의하기로 알려 주세요.':'지금은 복원하지 못했어요. 잠시 후 다시 시도하거나 문의하기로 알려 주세요.';
    }
  });
  sheet.appendChild(p);document.body.appendChild(sheet);
  setTimeout(function(){try{inp.focus();}catch(_){}},60);
};
/* 결제창(평생사주·궁합) 아래에 '다른 기기에서 결제하셨나요?' 링크 */
function addLinks(){
  ['premiumSheet','compatSheet'].forEach(function(id){
    var s=document.getElementById(id),panel=s&&s.querySelector('.premiumPanel');
    if(!panel||panel.querySelector('.guiinRestoreLink'))return;
    var a=el('button','display:block;width:100%;margin:12px 0 0;padding:10px;background:transparent;border:0;color:#5b6157;font-size:14px;text-decoration:underline;cursor:pointer','다른 기기에서 이미 결제하셨나요? 구매 복원하기');
    a.type='button';a.className='guiinRestoreLink';
    a.addEventListener('click',function(){try{if(id==='premiumSheet')root.closePremiumPay?.();else root.closeCompatPay?.();}catch(_){}root.guiinOpenRestore();});
    panel.appendChild(a);
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLinks);else addLinks();
})(typeof globalThis!=='undefined'?globalThis:this);
