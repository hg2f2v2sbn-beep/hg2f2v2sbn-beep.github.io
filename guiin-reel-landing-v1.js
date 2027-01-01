/* 릴스(인스타 프로필 링크)로 들어온 사람 전용 첫 화면 — 12/31
 * 주소: /?utm_source=instagram&utm_medium=reel&utm_campaign=<편 이름>
 * → 홈 위에 '뭐부터 볼까요?' 선택 창을 띄운다 (12/31 수정: 궁합만 보러 온 게 아닐 수 있어서).
 *   ① 우리 둘 궁합 → 궁합(#match) 화면 + 안내 카드  ② 내 사주 먼저 → 홈 빠른 입력 칸으로
 * 초대 링크(?inv=)·공유 링크(from=type-)·이미 다른 화면 주소(#...)가 있으면 건드리지 않는다. 한 번 들어온 탭에서는 한 번만. */
(function(root){
  'use strict';
  var doc=root.document;
  function q(){try{return new URLSearchParams(root.location.search)}catch(_){return null}}
  function campaign(){
    var p=q();if(!p||p.get('inv')||/^type-/.test(p.get('from')||''))return null;
    if(p.get('utm_medium')!=='reel'&&p.get('from')!=='reel')return null;
    var h=(root.location.hash||'').slice(1);if(h&&h!=='home'&&h!=='match')return null;
    return String(p.get('utm_campaign')||'reel').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24)||'reel';
  }
  function track(n){try{root.__guiinTrack&&root.__guiinTrack.send('screen',n)}catch(_){}}
  function once(k){try{if(sessionStorage.getItem(k))return false;sessionStorage.setItem(k,'1')}catch(_){}return true}
  function css(){
    if(doc.getElementById('gReelLandCss'))return;
    var s=doc.createElement('style');s.id='gReelLandCss';
    s.textContent='#gReelLand{margin:0 16px 12px;padding:16px 16px 14px;border-radius:20px;background:linear-gradient(135deg,#fff0f5,#fff8ec);border:1.5px solid #f6c9d8;box-shadow:0 8px 22px rgba(210,72,107,.10)}'+
      '#gReelLand .k{font-size:12px;font-weight:800;color:#d2486b;margin-bottom:4px}'+
      '#gReelLand h3{margin:0 0 6px;font-size:19px;line-height:1.35;color:#2b2720;letter-spacing:-.5px;word-break:keep-all}'+
      '#gReelLand p{margin:0;font-size:12.5px;line-height:1.6;color:#6b5e52;word-break:keep-all}'+
      '#gReelLand ul{margin:8px 0 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}'+
      '#gReelLand li{font-size:11.5px;font-weight:700;color:#7a4a5a;background:#fff;border:1px solid #f3d3de;border-radius:20px;padding:4px 10px}'+
      '#gReelPick{position:fixed;inset:0;z-index:9999;background:rgba(30,24,20,.45);display:flex;align-items:flex-end;justify-content:center}'+
      '#gReelPick .bx{width:100%;max-width:480px;background:#fffdf8;border-radius:24px 24px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.15);position:relative}'+
      '#gReelPick .x{position:absolute;top:10px;right:12px;border:0;background:none;font-size:24px;color:#9a8d80;padding:6px 10px}'+
      '#gReelPick .k{font-size:12.5px;font-weight:800;color:#d2486b}'+
      '#gReelPick h3{margin:4px 0 14px;font-size:21px;color:#2b2720;letter-spacing:-.5px}'+
      '#gReelPick button.c{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1.5px solid #eadfce;background:#fff;border-radius:18px;padding:14px;margin-top:10px;font-family:inherit}'+
      '#gReelPick button.c.on{border-color:#f2a9c0;background:linear-gradient(135deg,#fff0f5,#fff8ec)}'+
      '#gReelPick .e{font-size:28px;line-height:1}'+
      '#gReelPick b{display:block;font-size:16px;color:#2b2720}'+
      '#gReelPick small{display:block;margin-top:2px;font-size:12px;color:#7d6f62}'+
      '#gReelPick .n{margin-top:12px;text-align:center;font-size:11.5px;color:#9a8d80}';
    doc.head.appendChild(s);
  }
  function card(){
    var m=doc.getElementById('match');if(!m||doc.getElementById('gReelLand'))return;
    css();
    var c=doc.createElement('div');c.id='gReelLand';
    c.innerHTML='<div class="k">💞 릴스 보고 오셨죠?</div>'+
      '<h3>우리 둘은 어떤 사이일까?<br>생년월일 두 개면 무료예요</h3>'+
      '<p>연락 스타일·싸울 때 반응·마음 표현 방식을 비교해 드려요.</p>'+
      '<ul><li>회원가입 없이</li><li>별명도 OK</li><li>태어난 시간 몰라도 OK</li></ul>';
    var form=m.querySelector('.formCard');
    if(form)form.parentNode.insertBefore(c,form);else m.appendChild(c);
    var a=doc.getElementById('aName');
    if(a&&!a.value)a.setAttribute('placeholder','내 이름 (별명도 OK)');
    var b=doc.getElementById('bName');
    if(b&&!b.value)b.setAttribute('placeholder','상대 이름 (별명도 OK)');
  }
  function toMatch(cp){
    try{if(typeof root.go==='function')root.go('match');}catch(_){}
    card();
    var sent=false;
    doc.addEventListener('click',function(e){
      var t=e.target&&e.target.closest&&e.target.closest('#match .ctaGold');
      if(t&&!sent){sent=true;track('reel_land_submit_'+cp)}
    },true);
  }
  function toSaju(){
    try{if(typeof root.go==='function'&&!doc.querySelector('#home.active'))root.go('home');}catch(_){}
    setTimeout(function(){try{if(typeof root.gjqFocus==='function')root.gjqFocus();}catch(_){}},150);
  }
  function pick(cp){
    css();
    var w=doc.createElement('div');w.id='gReelPick';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.innerHTML='<div class="bx"><button type="button" class="x" aria-label="닫기" data-x>×</button>'+
      '<div class="k">💞 릴스 보고 오셨죠?</div><h3>뭐부터 볼까요?</h3>'+
      '<button type="button" class="c on" data-p="match"><span class="e">💞</span><span><b>우리 둘 궁합 보기</b><small>생년월일 두 개 · 연락·싸움·표현 방식 비교</small></span></button>'+
      '<button type="button" class="c" data-p="saju"><span class="e">🍀</span><span><b>내 사주 먼저 보기</b><small>생년월일 하나 · 나는 어떤 사람일까</small></span></button>'+
      '<div class="n">회원가입 없이 무료 · 태어난 시간 몰라도 OK</div></div>';
    doc.body.appendChild(w);
    var done=function(){w.remove()};
    w.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('[data-p]');
      if(b){var p=b.getAttribute('data-p');track('reel_pick_'+p+'_'+cp);done();if(p==='match')toMatch(cp);else toSaju();return}
      if(e.target===w||(e.target.closest&&e.target.closest('[data-x]'))){track('reel_pick_close_'+cp);done()}
    });
  }
  function init(){
    var cp=campaign();if(!cp)return;
    if(!once('guiin_reel_land_'+cp))return;
    track('reel_land_'+cp);
    pick(cp);
  }
  if(doc.readyState==='complete')setTimeout(init,0);
  else root.addEventListener('load',function(){setTimeout(init,0)});
})(window);
