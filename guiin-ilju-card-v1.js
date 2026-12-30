/* 12/30 내 일주 카드: 인스타 '일주별' 릴스를 보고 들어온 사람이 결과 맨 위에서 바로 내 일주를 찾게.
   - 결과(전체 풀이 탭) '읽는 방식' 줄 위에 한 장. 일주 이름 + 릴스와 같은 기준(일지)의 한 줄 4개
   - 공유하기(내 일주 문구 + 사이트 주소) · 애인 일주 보기(궁합 화면)
   - 사주 계산은 그대로, 이미 계산된 chart.pillars.day 만 읽는다 */
(function(root){
'use strict';
if(!root.document)return;
var EM={자:'🐭',축:'🐮',인:'🐯',묘:'🐰',진:'🐲',사:'🐍',오:'🐴',미:'🐑',신:'🐵',유:'🐔',술:'🐶',해:'🐷'};
/* 릴스(일지 기준)와 같은 문장 */
var L={
 자:['아무렇지 않은 척하고 밤에 혼자 프로필 정독','연락은 안 하는데 스토리는 1등으로 봄','말은 하는데 눈을 안 마주침','“네 마음 다 알아”'],
 축:['말수가 확 줄고 답장이 단답으로 바뀜','말없이 챙겨 줌, 필요한 걸 먼저 갖다 줌','갑자기 존댓말을 씀','“늘 고마워, 다 네 덕분이야”'],
 인:['“누구야?” 그 자리에서 바로 물어봄','대놓고 직진, 밥 먹자고 먼저 말함','그 자리에서 바로 말함, 대신 뒤끝은 없음','“역시 너밖에 없다”'],
 묘:['서운한 티를 은근히 냄, 이모티콘이 사라짐','그 사람 앞에서만 목소리가 작아짐','아무 말 없이 조용히 자리를 피함','“오늘 진짜 예쁘다(멋지다)”'],
 진:['자존심에 참고 참다가 한 번에 터짐','기억에 남을 큰 거 한 방을 준비함','목소리 톤이 한 단계 낮아짐','“네가 제일 대단해”'],
 사:['촉으로 먼저 알고 조용히 확인부터 함','지나가듯 한 말까지 전부 기억함','웃으면서 할 말은 다 함','“나는 너만 믿어”'],
 오:['얼굴에 다 써 있음, 연락이 폭탄처럼 옴','눈빛에서 다 들킴, 숨기기 불가능','얼굴이 빨개지고 말이 빨라짐','“보고 싶어, 지금 갈게”'],
 미:['삐져서 말을 안 함, 달래 주면 금방 풀림','간식·작은 선물로 마음을 표현함','읽고 답장을 안 함','“밥은 먹었어?”'],
 신:['농담처럼 떠봄 “걔랑 많이 친해?”','괜히 장난 걸고 놀리면서 말 붙임','비꼬는 농담이 갑자기 늘어남','“너랑 있을 때가 제일 재밌어”'],
 유:['그 사람 단점을 콕 집어서 말함','갑자기 외모 관리가 늘어남','잘잘못을 1번부터 정리해서 말함','“너 센스 진짜 좋다”'],
 술:['내 사람 지키기 모드, 옆에 딱 붙어 있음','그 사람 일이면 무조건 편들어 줌','두 번은 참지만 세 번째엔 선을 그음','“내 편은 너 하나야”'],
 해:['안 하는 척하다가 결국 “나만 봐” 한마디','고민 들어 주다가 정이 들어 버림','혼자 울고 다음 날 괜찮은 척함','“괜찮아, 내가 있잖아”']
};
var LAB=['😤 질투할 때','💘 짝사랑할 때','🔥 진짜 화났을 때','💬 제일 듣고 싶은 말'];
var URL_SHARE='https://gwiinsaju.com/?utm_source=share&utm_medium=social&utm_campaign=ilju_card';
function trk(n,once){try{var t=root.__guiinTrack;if(!t)return;once?t.once('share',n):t.send('share',n);}catch(_e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
function day(){try{var c=(typeof chart!=='undefined'?chart:null)||root.chart;var d=c&&c.pillars&&c.pillars.day;return d&&d.ko&&L[d.branch]?d:null;}catch(_e){return null;}}
function tabNow(){try{return typeof currentTab!=='undefined'?currentTab:'summary';}catch(_e){return 'summary';}}
function css(){if(root.document.getElementById('giljuCss'))return;var s=root.document.createElement('style');s.id='giljuCss';
 s.textContent='#giljuCard{box-sizing:border-box;width:100%;margin:8px 0 10px;padding:12px 12px 10px;border-radius:16px;background:linear-gradient(170deg,#fff7ef,#fdf0dc);border:1.5px solid #ecd3a6}'
 +'#giljuCard .gjT{display:flex;align-items:center;gap:12px}#giljuCard .gjE{font-size:30px;line-height:1}#giljuCard .gjK{font-size:12px;font-weight:800;color:#b7791f}#giljuCard .gjN{font-size:18px;font-weight:900;color:#2b2720;letter-spacing:-.5px}'
 +'#giljuCard ul{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:6px}#giljuCard li{background:#fff;border-radius:11px;padding:7px 9px}#giljuCard li b{display:block;font-size:11px;color:#9a6b1f;margin-bottom:2px}#giljuCard li span{font-size:13px;font-weight:700;color:#2b2720;line-height:1.35}'
 +'#giljuCard .gjF{font-size:11px;color:#8a7b60;margin-top:8px}#giljuCard .gjB{display:flex;gap:8px;margin-top:10px}#giljuCard .gjB button{flex:1;border:0;border-radius:12px;padding:9px 6px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}'
 +'#giljuCard .gjS{background:#FEE500;color:#191919}#giljuCard .gjM{background:#2f5d46;color:#fff}#giljuCard .gjMsg{font-size:12px;color:#2f5d46;margin-top:6px;min-height:0}';
 root.document.head.appendChild(s);}
function html(d){var b=d.branch,l=L[b];
 return '<div class="gjT"><div class="gjE">'+EM[b]+'</div><div><div class="gjK">내 일주 한눈에</div><div class="gjN">'+esc(d.ko)+'일주 · '+esc(b)+' 일주</div></div></div>'
 +'<ul>'+l.map(function(t,i){return '<li><b>'+LAB[i]+'</b><span>'+esc(t)+'</span></li>'}).join('')+'</ul>'
 +'<div class="gjF">※ 일지(태어난 날 아래 글자) 기준 경향 · 자세한 건 아래 풀이에서</div>'
 +'<div class="gjB"><button type="button" class="gjS" data-gilju="share">내 일주 공유하기</button><button type="button" class="gjM" data-gilju="match">애인 일주랑 궁합 ›</button></div><div class="gjMsg" id="giljuMsg"></div>';}
var lastKey='';
function enhance(){
 var d=root.document,view=d.getElementById('resultView'),el=d.getElementById('giljuCard');
 var dy=day(),m=view&&view.querySelector(':scope > .guiinReadingTools');
 if(!view||!dy||!m||tabNow()!=='summary'||!view.querySelector(':scope > .manseSnapshot')){if(el)el.remove();lastKey='';return;}
 css();
 if(!el){el=d.createElement('div');el.id='giljuCard';el.setAttribute('data-polish-skip','1');}
 if(lastKey!==dy.ko){el.innerHTML=html(dy);lastKey=dy.ko;trk('ilju_card_seen',true);}
 /* 공유 한 줄(gptrTopShare)이 있으면 그 위, 없으면 '읽는 방식' 줄 위 */
 var anchor=d.getElementById('gptrTopShare');if(!anchor||anchor.parentNode!==view)anchor=m;
 if(el.nextElementSibling!==anchor||el.parentNode!==view)view.insertBefore(el,anchor);
 try{var o=root.getComputedStyle(m).order;if(el.style.order!==o)el.style.order=o;}catch(_e){}
}
function msg(t){var e=root.document.getElementById('giljuMsg');if(e)e.textContent=t;}
function share(){var dy=day();if(!dy)return;var l=L[dy.branch];
 var text='나는 '+dy.ko+'일주 '+EM[dy.branch]+'\n질투할 때: '+l[0]+'\n듣고 싶은 말: '+l[3]+'\n\n너는 무슨 일주야? 생년월일만 넣으면 무료로 나와 👇';
 trk('ilju_card_share');
 try{if(root.navigator&&root.navigator.share){root.navigator.share({title:'내 일주',text:text,url:URL_SHARE}).catch(function(){});return;}}catch(_e){}
 var all=text+'\n'+URL_SHARE;
 try{root.navigator.clipboard.writeText(all).then(function(){msg('복사했어요. 카톡·인스타에 붙여 넣어 보내 주세요.');},function(){msg(all);});}catch(_e){msg(all);}
}
function match(){trk('ilju_card_match');try{if(typeof root.go==='function'){root.go('match');root.scrollTo&&root.scrollTo(0,0);return;}}catch(_e){}root.location.hash='#match';}
function onClick(e){var b=e.target&&e.target.closest?e.target.closest('[data-gilju]'):null;if(!b)return;e.preventDefault();if(b.getAttribute('data-gilju')==='share')share();else match();}
if(root.MutationObserver){
 var pending=false,mo=new root.MutationObserver(function(){if(pending)return;pending=true;root.requestAnimationFrame(function(){pending=false;try{enhance();}catch(_e){}});});
 var start=function(){try{mo.observe(root.document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});root.document.addEventListener('click',onClick);enhance();}catch(_e){}};
 if(root.document.body)start();else root.document.addEventListener('DOMContentLoaded',start);
}
root.GuiinIljuCard={refresh:enhance,version:'ilju-card-v1'};
})(typeof globalThis!=='undefined'?globalThis:this);
