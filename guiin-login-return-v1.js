/* 로그인 후 보던 화면으로 돌아가기 — 12/31
 * 지금까지는 로그인을 마치면 항상 마이페이지로 갔다. 사주·궁합·AI 상담을 보다가 로그인하면 보던 곳을 잃었다.
 * - 화면이 바뀔 때마다 마지막 화면 이름만 기록한다(개인정보 없음, 30분 동안만 유효).
 * - 로그인 완료 지점에서 guiinAfterLoginScreen()으로 돌아갈 화면을 고른다. 고를 수 없으면 예전처럼 마이페이지.
 * 로그인 방식·세션 저장·결제는 건드리지 않는다. */
(function(root){
  'use strict';
  var doc=root.document,KEY='guiin_return_screen_v1',TTL=30*60*1000;
  var SKIP={login:1,signup:1,loginComplete:1,paymentResult:1};
  /* 새로 불러와도 스스로 그려지는 화면만 */
  var SAFE={home:1,saju:1,match:1,today:1,ask:1,kid:1,mypage:1,wallet:1,history:1,payments:1,yearLuck:1,result:1,matchResult:1};
  function save(id){
    if(!id||SKIP[id]||!SAFE[id])return;
    try{localStorage.setItem(KEY,JSON.stringify({id:id,at:Date.now()}))}catch(_){}
  }
  function read(){
    try{var v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&v.id&&Date.now()-(+v.at||0)<TTL)return v.id}catch(_){}
    return '';
  }
  function filled(id){var e=doc.getElementById(id);return !!(e&&e.innerHTML.trim())}
  root.guiinAfterLoginScreen=function(){
    var id=read();
    if(!id||!SAFE[id])return 'mypage';
    var el=doc.getElementById(id);
    if(!el||!el.classList.contains('screen'))return 'mypage';
    /* 결과 화면은 계산해 둔 명식이 있을 때만(없으면 빈 화면이 된다) */
    var hasChart=false,hasMatch=false;
    try{hasChart=typeof chart!=='undefined'&&!!(chart&&chart.pillars)}catch(_){}
    try{hasMatch=typeof matchAnalysis!=='undefined'&&!!matchAnalysis}catch(_){}
    if(id==='result'&&!(hasChart&&filled('resultView')))return 'home';
    if(id==='matchResult'&&!(hasMatch&&filled('matchView')))return 'match';
    return id;
  };
  root.guiinAfterLoginLabel=function(id){return id==='mypage'?'마이페이지로':'보던 화면으로'};
  function current(){var a=doc.querySelector('.screen.active');return a&&a.id}
  function start(){
    save(current());
    /* go()로 바뀌는 화면은 바로 기록(연달아 바뀌어도 놓치지 않게) */
    var orig=root.go;
    if(typeof orig==='function'&&!orig.__guiinLR){
      var w=function(){var r=orig.apply(this,arguments);save(current());return r};
      w.__guiinLR=true;for(var k in orig)if(Object.prototype.hasOwnProperty.call(orig,k))w[k]=orig[k];root.go=w;
    }
    var last=current();
    new MutationObserver(function(list){
      /* 화면이 연달아 바뀌어도 거쳐 간 화면을 순서대로 기록한다 */
      list.forEach(function(m){var t=m.target;if(t&&t.classList&&t.classList.contains('screen')&&t.classList.contains('active')&&t.id!==last){last=t.id;save(t.id)}});
    })
      .observe(doc.body,{subtree:true,attributes:true,attributeFilter:['class']});
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);else start();
})(window);
