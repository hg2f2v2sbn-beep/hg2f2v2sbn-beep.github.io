/* 12/28 990원 손님 → 평생사주 안내
 * 아이 기질·관계 궁합 상세를 연 사람에게 풀이 맨 아래에서 '내 평생사주 전체 풀이(5,900원)'를 안내한다.
 * 가격·결제는 기존 guiinPaymentCenterStart('LIFETIME_SAJU')(=openPremiumPay)를 그대로 쓴다. 이미 산 사람에게는 안 보인다. */
(function(root){
  'use strict';
  var doc=root.document;
  function T(n){try{root.__guiinTrack&&root.__guiinTrack.send('screen','lifeup_'+n)}catch(_){}}
  function owns(){try{return typeof root.hasPremiumLifetime==='function'&&root.hasPremiumLifetime()}catch(_){return false}}
  function css(){
    if(doc.getElementById('gLifeUpCss'))return;var s=doc.createElement('style');s.id='gLifeUpCss';
    s.textContent='.gLifeUp{margin:14px 0 4px;padding:16px;border-radius:16px;background:linear-gradient(135deg,#fff7e0,#ffefd0);border:1px solid #f0d79a;text-align:left}'+
      '.gLifeUp .k{font-size:12px;font-weight:800;color:#a2700f}.gLifeUp h4{margin:4px 0 6px;font-size:17px;color:#2b2106;word-break:keep-all}'+
      '.gLifeUp ul{margin:0 0 10px;padding-left:18px;font-size:13.5px;line-height:1.6;color:#4a3f2a}'+
      '.gLifeUp button{display:block;width:100%;min-height:48px;border:0;border-radius:14px;background:#2b2106;color:#ffe39a;font-weight:900;font-size:15px;cursor:pointer}'+
      '.gLifeUp small{display:block;margin-top:6px;text-align:center;font-size:12px;color:#7a6a4a}';
    doc.head.appendChild(s);
  }
  var LEAD={kid:'아이 기질을 봤다면, 이번엔 엄마·아빠 차례예요',rel:'관계를 봤다면, 이번엔 나 자신을 깊게 볼 차례예요'};
  function html(src){
    if(owns())return '';
    css();
    return '<div class="gLifeUp" data-lifeup="'+(src==='kid'?'kid':'rel')+'"><div class="k">'+(LEAD[src]||LEAD.rel)+'</div>'+
      '<h4>내 평생사주 전체 풀이</h4><ul><li>타고난 성격과 잘 맞는 일</li><li>돈이 모이는 방식과 조심할 시기</li><li>연애·결혼 흐름과 10년 대운</li></ul>'+
      '<button type="button" data-lifeup-go="'+(src==='kid'?'kid':'rel')+'">내 평생사주 열어 보기 ›</button><small>14개 항목 장문 해설 · 한 번 결제하면 계속 다시 볼 수 있어요</small></div>';
  }
  doc.addEventListener('click',function(e){
    var b=e.target&&e.target.closest&&e.target.closest('[data-lifeup-go]');if(!b)return;
    T('tap_'+b.getAttribute('data-lifeup-go'));
    try{if(typeof root.guiinPaymentCenterStart==='function'){root.guiinPaymentCenterStart('LIFETIME_SAJU');return}}catch(_){}
    try{root.go&&root.go('saju')}catch(_){}
  });
  var seen={};
  root.GuiinLifeUpsell={html:function(src){var h=html(src);if(h&&!seen[src]){seen[src]=1;T('view_'+src)}return h}};
})(typeof window!=='undefined'?window:globalThis);
