/* 12/11 AI 상담: 무료 질문을 다 쓰면 대화창 안에서 바로 클로버를 고르고 결제창을 연다.
   (지갑 화면을 한 번 더 거치지 않게. 가격·상품·결제 처리는 기존 openPaySheet 그대로) */
(function(){
  'use strict';
  var doc=document;
  /* 12/15: 서버가 받는 이벤트(screen)로 기록. name: ai_upsell_seen_(이유), ai_upsell_tap_(3|6), ai_upsell_more */
  function track(name){try{window.__guiinTrack&&window.__guiinTrack.send('screen','ai_upsell_'+name)}catch(_){}}
  function remaining(){
    try{
      var A=GUIIN_SERVER_ACCOUNTING; /* eslint-disable-line no-undef */
      if(A&&A.authoritative)return Math.max(0,Number(A.free&&A.free.remaining||0))+Math.max(0,Number(A.wallet&&A.wallet.available||0));
    }catch(_){}
    try{return Math.max(0,(typeof GUIIN_FREE_AI_LIMIT==='number'?GUIIN_FREE_AI_LIMIT:0)-freeUsed())+Math.max(0,Number(wallet&&wallet.coins||0));}catch(_){} /* eslint-disable-line no-undef */
    return null;
  }
  function css(){
    if(doc.getElementById('gxAiUpCss'))return;
    var s=doc.createElement('style');s.id='gxAiUpCss';
    s.textContent='.gxAiUp{margin:12px 4px 6px;padding:16px;border-radius:16px;background:#fffaf0;border:1.5px solid #e8d7a8;box-shadow:0 4px 14px rgba(120,90,30,.10)}'+
      '.gxAiUp b.t{display:block;font-size:15px;color:#2b2720;line-height:1.45;word-break:keep-all}'+
      '.gxAiUp p{margin:4px 0 12px;font-size:13px;color:#6b6252;line-height:1.5;word-break:keep-all}'+
      '.gxAiUp .row{display:flex;gap:8px}'+
      '.gxAiUp .row button{flex:1;min-height:58px;border-radius:12px;border:1.5px solid #2f5d46;background:#fff;color:#2f5d46;font-weight:800;font-size:14px;line-height:1.3;cursor:pointer}'+
      '.gxAiUp .row button.main{background:#2f5d46;color:#fff}'+
      '.gxAiUp .row button small{display:block;font-weight:600;font-size:11.5px;opacity:.85}'+
      '.gxAiUp .more{display:block;margin:10px auto 0;border:0;background:none;color:#7a705e;font-size:12.5px;text-decoration:underline;cursor:pointer}';
    doc.head.appendChild(s);
  }
  function buy(uses,price){
    track('tap_'+uses);
    try{window.guiinSaveConsultReturn&&window.guiinSaveConsultReturn();}catch(_){}
    if(typeof openPaySheet==='function'){openPaySheet(uses,price);return;} /* eslint-disable-line no-undef */
    try{go('wallet');}catch(_){} /* eslint-disable-line no-undef */
  }
  function show(reason){
    var box=doc.getElementById('msgs');if(!box)return null;
    css();
    var old=box.querySelectorAll('.gxAiUp');for(var i=0;i<old.length;i++)old[i].remove();
    var card=doc.createElement('div');card.className='gxAiUp';card.setAttribute('data-polish-skip','1');
    card.innerHTML='<b class="t">'+(reason==='empty'?'AI 상담은 클로버로 이용해요 🍀':'이어서 물어보려면 클로버가 필요해요 🍀')+'</b>'+
      '<p>질문 1번에 클로버 1개, 산 날부터 30일 동안 쓸 수 있어요.</p>'+
      '<div class="row"><button type="button" class="main" data-u="3" data-p="1100">3번 묻기<small>1,100원</small></button>'+
      '<button type="button" data-u="6" data-p="1990">6번 묻기<small>1,990원</small></button></div>'+
      '<button type="button" class="more">다른 이용권 보기</button>';
    card.querySelectorAll('.row button').forEach(function(b){b.onclick=function(){buy(Number(b.getAttribute('data-u')),Number(b.getAttribute('data-p')));};});
    card.querySelector('.more').onclick=function(){track('more');try{window.guiinSaveConsultReturn&&window.guiinSaveConsultReturn();}catch(_){} try{go('wallet');}catch(_){}}; /* eslint-disable-line no-undef */
    box.appendChild(card);
    try{box.scrollTop=box.scrollHeight;}catch(_){}
    track('seen_'+(reason||'done'));
    return card;
  }
  window.guiinAiUpsell=show;

  /* 답변이 끝난 뒤 남은 질문이 0이면 한 번 띄운다 */
  var timer=null,shownFor=0;
  function check(){
    var box=doc.getElementById('msgs');if(!box)return;
    if(box.querySelector('.aiWaitDots'))return;
    try{if(guiinAISending)return;}catch(_){} /* eslint-disable-line no-undef */
    var bots=box.querySelectorAll('.bubble.bot').length;if(!bots||bots===shownFor)return;
    if(box.querySelector('.gxAiUp'))return;
    var go2=function(){var r=remaining();if(r===0){shownFor=bots;show('done');}};
    try{if(typeof guiinRefreshServerState==='function'){guiinRefreshServerState({silent:true}).then(go2,go2);return;}}catch(_){} /* eslint-disable-line no-undef */
    go2();
  }
  function arm(){
    var box=doc.getElementById('msgs');if(!box||box.__gxAiUpObs)return;
    box.__gxAiUpObs=true;
    new MutationObserver(function(){clearTimeout(timer);timer=setTimeout(check,1500);}).observe(box,{childList:true});
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',arm);else arm();
  setTimeout(arm,2000);
})();
