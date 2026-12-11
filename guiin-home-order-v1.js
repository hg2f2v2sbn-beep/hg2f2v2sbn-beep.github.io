/* 홈 화면 정리 (12/11)
 * 홈은 여러 모듈이 각자 덩어리를 붙여서 10개 넘는 덩어리가 비슷한 무게로 이어졌다.
 * 내용과 기능은 그대로 두고, 이미 그려진 덩어리의 "순서"만 다시 맞춘다.
 * 덩어리 순서는 guiin-y2027-v1.js ensureDuoUp, 여기는 숨김·결제 안내·아래 메뉴 이동만 맡는다.
 *  1 입력칸(guiinJourney) → 2 2027 배너 → 3 평생사주·궁합 → 4 아이 기질 → 5 오늘의 운세·AI 상담
 *  → 6 사랑과 인연(궁합 칸은 3과 겹쳐서 숨김) → 7 귀인·신살(사주를 넣은 뒤에만)
 *  → 8 자주 묻는 질문(+ 짧은 결제 안내) → 9 대운·사주관리·이용가이드 → 10 사주 풀이 가이드
 * 실패해도 기존 홈이 그대로 보이도록 모든 단계를 try로 감싼다. */
(function(){
'use strict';
var CSS=
'#home .hoMeta{margin:12px 2px 0;font-size:13px;line-height:1.55;color:#6b6457;word-break:keep-all}'+
'#home .hoMeta button{border:0;background:none;padding:0;margin-left:4px;font:inherit;font-weight:800;color:#24684a;text-decoration:underline;cursor:pointer}'+
'#home .hoHide,#home #gThemeHome .gtCard.hoHide,#home #gHomeV2 .hv2Card.hoHide{display:none!important}'+
'#gHomeV2 .kidBanner{margin:14px 0 0}'+
'#home .hoMini{margin:14px 0 0}'+
'#home #gThemeHome .gtGrid.hoThree{grid-template-columns:repeat(3,minmax(0,1fr))!important}';
function $(s,r){return (r||document).querySelector(s)}
function hasChart(){try{return typeof chart!=='undefined'&&chart&&chart.pillars?true:false}catch(_e){return false}}
function stars(){try{var s=$('#gHomeV2 .hv5Stars');if(s)s.classList.toggle('hoHide',!hasChart())}catch(_e){}}
function order(){
 var home=document.getElementById('home'),w=document.getElementById('gHomeV2');if(!home||!w)return false;
 try{
  // 덩어리 순서는 guiin-y2027-v1.js의 ensureDuoUp이 3초마다 맞춘다(여기서 또 옮기면 서로 다툰다)
  var theme=document.getElementById('gThemeHome'),duo=$(':scope>.hv2Duo',w);
  if(theme){var c=$('[data-gt="compat"]',theme);var card=c&&(c.closest('.gtCard')||c);if(card){card.classList.add('hoHide');var g=card.parentNode;if(g&&g.classList)g.classList.add('hoThree')}}
  // 8 결제 안내는 짧게 줄여 자주 묻는 질문 아래로
  var faq=$(':scope>.ghFaq',home),meta=$(':scope>.hv2Meta',w);
  if(meta&&faq&&!$('.hoMeta',faq)){var m=document.createElement('p');m.className='hoMeta';m.innerHTML='무료로 먼저 보고, 마음에 들 때만 결제해요.<button type="button" data-ho-pay>상품·이용권 안내 ›</button>';faq.appendChild(m);meta.classList.add('hoHide')}
  // 9 대운·사주관리·이용가이드는 질문 다음으로
  var mini=$('.hv2Mini',home);
  if(mini&&faq&&faq.nextElementSibling!==mini){mini.classList.add('hoMini');faq.after(mini);
   // 원래 클릭 처리기는 #gHomeV2에 붙어 있으므로 밖으로 옮긴 뒤에도 같은 동작을 하게 한다
   if(!mini.getAttribute('data-ho-bound')){mini.setAttribute('data-ho-bound','1');mini.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-hv2]');if(!b)return;var k=b.getAttribute('data-hv2');try{if(k==='year'){if(window.renderYearLuck)renderYearLuck();go('yearLuck')}else if(k==='manage')go('manage');else if(k==='guide')go('guide')}catch(_e){}})}}
  stars();
  return !!(duo&&theme&&faq);
 }catch(e){try{console.warn('[home-order]',e)}catch(_){}return true}
}
function boot(){
 try{var st=document.createElement('style');st.id='guiinHomeOrderCss';st.textContent=CSS;document.head.appendChild(st)}catch(_e){}
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-ho-pay]')){try{go('paymentInfo')}catch(_e){}}});
 // 다른 모듈이 늦게(최대 5초) 덩어리를 붙이므로 몇 번 다시 맞춘다
 var n=0,iv=setInterval(function(){n++;var done=order();if((done&&n>=24)||n>40)clearInterval(iv)},250);
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-guiin-nav="home"],[onclick*="go(\'home\')"]'))setTimeout(function(){order()},350)},true);
 window.addEventListener('pageshow',function(){setTimeout(order,350)});
 // 사주를 넣거나 바꾸면 귀인·신살 칸을 보이거나 숨긴다
 try{var nm=document.getElementById('homeName');if(nm)new MutationObserver(stars).observe(nm,{childList:true,characterData:true,subtree:true})}catch(_e){}
 setInterval(stars,2000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0)});else setTimeout(boot,0);
})();
