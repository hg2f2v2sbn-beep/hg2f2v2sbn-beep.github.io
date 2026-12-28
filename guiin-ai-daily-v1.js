/* 12/28 로그인 회원 하루 1회 무료 AI 상담 안내.
   - 서버(/api/public/stats dailyFreeChat)가 켜져 있을 때만 보인다. 꺼지면 아무것도 안 보인다.
   - 비회원: '로그인하면 매일 1회 무료' + 로그인 버튼
   - 회원: 오늘 남은 무료 횟수 / 다 썼으면 '내일 자정에 다시 1회'
   - 남은 횟수는 서버가 준 값(GUIIN_SERVER_ACCOUNTING.daily)만 쓴다. 차감·결제 로직은 건드리지 않는다. */
(function(){
  'use strict';
  var root=window,doc=document;
  function track(name){try{root.__guiinTrack&&root.__guiinTrack.send('screen','ai_daily_'+name)}catch(_){}}
  function isMember(){
    try{var x=JSON.parse(localStorage.getItem('guiin_user_session_v1')||sessionStorage.getItem('guiin_user_session_v1')||'null');
      return !!(x&&typeof x.token==='string'&&x.token.indexOf('usr_')===0);}catch(_){return false}
  }
  var stats=null,statsAt=0;
  function loadStats(cb){
    if(root.__guiinPublicStats){stats=root.__guiinPublicStats;return cb()}
    if(stats||Date.now()-statsAt<600000)return cb();
    statsAt=Date.now();
    try{
      if(typeof root.guiinApi!=='function')return cb();
      root.guiinApi('/api/public/stats',{method:'GET',headers:{'Accept':'application/json'}})
        .then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&d.ok){stats=d;root.__guiinPublicStats=d}cb()}).catch(function(){cb()});
    }catch(_){cb()}
  }
  function on(){return !!(stats&&stats.dailyFreeChat)}
  function limit(){var n=Number(stats&&stats.dailyFreeLimit);return n>0?n:1}
  /* 회원의 오늘 무료 상태. 서버 값이 없으면 null(모름) */
  function daily(){
    try{var A=GUIIN_SERVER_ACCOUNTING; /* eslint-disable-line no-undef */
      if(A&&A.authoritative&&A.daily&&typeof A.daily.available!=='undefined')return A.daily;}catch(_){}
    return null;
  }
  function state(){
    if(!on())return null;
    if(!isMember())return 'guest';
    var d=daily();if(!d)return null;
    return Number(d.available)>0?'left':'used';
  }
  function login(src){
    track('login_tap_'+src);
    try{root.guiinSaveConsultReturn&&root.guiinSaveConsultReturn()}catch(_){}
    try{root.go('login')}catch(_){}
  }
  function css(){
    if(doc.getElementById('gAiDailyCss'))return;
    var s=doc.createElement('style');s.id='gAiDailyCss';
    s.textContent='.gAiDaily{display:flex;align-items:center;gap:10px;margin:8px 0 4px;padding:11px 12px;border-radius:14px;background:#f3f8f4;border:1.5px solid #cfe3d6;color:#24402f;font-size:13.5px;line-height:1.45;word-break:keep-all}'+
      '.gAiDaily .ic{font-size:20px;flex:none}.gAiDaily .tx{flex:1;min-width:0}.gAiDaily .tx b{display:block;font-size:14px}'+
      '.gAiDaily button{flex:none;min-height:40px;padding:0 14px;border-radius:999px;border:0;background:#fee500;color:#191600;font-weight:900;font-size:13px;cursor:pointer}'+
      '.gAiDaily.used{background:#faf7ef;border-color:#e8dcc0;color:#5a4f3a}'+
      '.gxAiUp .gAiDailyUp{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#f3f8f4;font-size:13px;color:#24402f;line-height:1.5;word-break:keep-all}'+
      '.gxAiUp .gAiDailyUp button{display:block;width:100%;margin-top:8px;min-height:44px;border-radius:10px;border:0;background:#fee500;color:#191600;font-weight:900;font-size:14px;cursor:pointer}';
    doc.head.appendChild(s);
  }
  var lastSeen='';
  function banner(){
    var ask=doc.getElementById('ask');if(!ask)return;
    var comp=ask.querySelector('.composer');if(!comp)return;
    var old=doc.getElementById('gAiDaily');
    var st=state();
    if(!st){if(old)old.remove();return}
    css();
    var html;
    if(st==='guest')html='<span class="ic">🎟️</span><span class="tx"><b>로그인하면 AI 상담 매일 '+limit()+'회 무료</b>매일 자정(한국 시간)에 다시 생겨요</span><button type="button" data-login>로그인</button>';
    else if(st==='left'){var n=Number(daily().available)||1;html='<span class="ic">🎟️</span><span class="tx"><b>오늘 무료 상담 '+n+'회 남았어요</b>보내기를 누르면 무료로 먼저 써요</span>'}
    else html='<span class="ic">🌙</span><span class="tx"><b>오늘 무료 상담을 썼어요</b>내일 자정(한국 시간)에 무료 '+limit()+'회가 다시 생겨요</span>';
    var el=old||doc.createElement('div');
    el.id='gAiDaily';el.className='gAiDaily'+(st==='used'?' used':'');el.setAttribute('data-polish-skip','1');el.setAttribute('data-st',st);
    if(el.getAttribute('data-html')!==html){el.innerHTML=html;el.setAttribute('data-html',html)}
    var b=el.querySelector('[data-login]');if(b)b.onclick=function(){login('banner')};
    if(!old)comp.parentNode.insertBefore(el,comp);
    if(ask.classList.contains('active')&&lastSeen!==st){lastSeen=st;track('banner_'+st)}
  }
  /* 이용권이 없을 때 뜨는 결제 안내(guiin-ai-upsell-v1.js) 맨 위에 한 줄 */
  function upsell(card){
    if(!card||card.querySelector('.gAiDailyUp'))return;
    var st=state();if(!st||st==='left')return;
    css();
    var d=doc.createElement('div');d.className='gAiDailyUp';
    if(st==='guest'){d.innerHTML='🎟️ <b>로그인하면 매일 '+limit()+'회 무료</b>로 물어볼 수 있어요.<button type="button">카카오·네이버로 로그인하고 무료로 묻기</button>';d.querySelector('button').onclick=function(){login('upsell')}}
    else d.innerHTML='🌙 오늘 무료 상담은 다 썼어요. <b>내일 자정</b>에 무료 '+limit()+'회가 다시 생겨요.';
    var t=card.querySelector('b.t');card.insertBefore(d,t||card.firstChild);
    track('upsell_'+st);
  }
  function refresh(){loadStats(banner)}
  function arm(){
    refresh();
    var ask=doc.getElementById('ask');
    if(ask&&!ask.__gAiDaily){ask.__gAiDaily=true;
      new MutationObserver(function(){if(ask.classList.contains('active'))refresh()}).observe(ask,{attributes:true,attributeFilter:['class']});}
    var box=doc.getElementById('msgs');
    if(box&&!box.__gAiDailyUp){box.__gAiDailyUp=true;
      new MutationObserver(function(){var c=box.querySelector('.gxAiUp');if(c)loadStats(function(){upsell(c)})}).observe(box,{childList:true});}
  }
  root.addEventListener('guiin:accounting',function(){banner()});
  root.addEventListener('storage',function(e){if(e&&e.key==='guiin_user_session_v1')banner()});
  root.GuiinAiDaily={refresh:refresh,state:state};
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',arm);else arm();
  setTimeout(arm,2500);
})();
