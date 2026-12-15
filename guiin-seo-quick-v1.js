/* 12/15 검색 유입 글(천을귀인·2027 운세·띠별·일주·만세력 등)에 생년월일 입력칸을 바로 넣는다.
   지금까지 이 글들은 "내 사주 보기" 링크만 있어서, 네이버로 들어온 사람 중 생일을 넣은 사람이 거의 없었다.
   입력하면 oheng.html과 같은 방식(/?oy=..#saju)으로 홈에 넘겨서 자동 입력·자동 계산한다. 생년월일은 저장하지 않는다. */
(function(){
  'use strict';
  var doc=document,root=window;
  if(root.__guiinSeoQuick)return;root.__guiinSeoQuick=1;
  var path=(location.pathname||'/').replace(/^\//,'').replace(/\.html$/,'')||'home';
  var COPY=[
    [/^cheon-eul-gwiin$/,'내 사주에 천을귀인 있을까?','생년월일만 넣으면 귀인·신살까지 무료로 바로 보여 줘요'],
    [/^(dohwa|hwagae|yeokma)-sal$/,'내 사주에도 있을까?','생년월일만 넣으면 내 신살을 무료로 바로 찾아 줘요'],
    [/^2027-tti/,'띠 말고, 내 생일로 보는 2027년','같은 띠라도 생일에 따라 달라요 · 무료로 바로 보기'],
    [/^202[67]-fortune$/,'내 생일로 보는 2027년 흐름','생년월일만 넣으면 내 사주 기준으로 무료로 바로 보여 줘요'],
    [/^ilju/,'내 일주는 뭘까?','생년월일만 넣으면 내 일주와 사주 전체를 무료로 바로 보여 줘요'],
    [/^manse$/,'내 만세력 바로 뽑기','생년월일만 넣으면 네 기둥 여덟 글자를 무료로 바로 계산해요'],
    [/^today$/,'내 사주로 보는 오늘','생년월일만 넣으면 오늘 일진과 내 사주를 무료로 비교해요'],
    [/./,'내 사주 무료로 바로 보기','생년월일만 넣으면 바로 계산해요']
  ];
  var c=COPY[COPY.length-1];for(var i=0;i<COPY.length;i++){if(COPY[i][0].test(path)){c=COPY[i];break;}}
  function track(n){try{root.__guiinTrack&&root.__guiinTrack.send('screen','seoq_'+n)}catch(_){}}
  var HOURS=[['','모름'],['23','자시 · 밤 11시~자정'],['0','자시 · 자정~새벽 1시'],['1','축시 · 1~3시'],['3','인시 · 3~5시'],['5','묘시 · 5~7시'],['7','진시 · 7~9시'],['9','사시 · 9~11시'],['11','오시 · 11~13시'],['13','미시 · 13~15시'],['15','신시 · 15~17시'],['17','유시 · 17~19시'],['19','술시 · 19~21시'],['21','해시 · 21~23시']];
  var css='.gsq{margin:16px 0 18px;padding:16px 15px 15px;border-radius:20px;background:linear-gradient(160deg,#fffdf6,#f3f8ee);border:1.5px solid #cfe3c6;box-shadow:0 6px 18px rgba(31,107,71,.08);font-family:inherit}'
   +'.gsq h2{margin:0 0 3px!important;font-size:19px!important;line-height:1.35;color:#1f5c3f!important;letter-spacing:-.02em;border:0!important;padding:0!important}'
   +'.gsq .s{margin:0 0 12px;font-size:13px;line-height:1.5;color:#5d6b60}'
   +'.gsq .seg{display:flex;gap:6px;margin-bottom:8px}.gsq .seg button{flex:1;padding:9px 0;border-radius:12px;border:1.5px solid #d9e6d2;background:#fff;color:#5d6b60;font-size:14px;font-weight:800}'
   +'.gsq .seg button.on{border-color:#2f7d55;background:#eaf5e4;color:#1f5c3f}'
   +'.gsq .r3{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:6px;margin-bottom:8px}'
   +'.gsq input,.gsq select{width:100%;box-sizing:border-box;padding:11px 10px;border-radius:12px;border:1.5px solid #d9e6d2;background:#fff;font-size:16px;color:#222;-webkit-appearance:none;appearance:none}'
   +'.gsq input:focus,.gsq select:focus{outline:none;border-color:#2f7d55}'
   +'.gsq .lp{display:none;align-items:center;gap:6px;font-size:13px;color:#5d6b60;margin:-2px 0 8px}.gsq .lp input{width:18px;height:18px;padding:0}'
   +'.gsq .go{display:block;width:100%;margin-top:10px;padding:15px 0;border:0;border-radius:15px;background:linear-gradient(135deg,#2f7d55,#1f6b47);color:#fff;font-size:17px;font-weight:900;box-shadow:0 6px 16px rgba(31,107,71,.25)}'
   +'.gsq .m{min-height:0;margin-top:6px;font-size:13px;color:#c0392b}.gsq .n{margin-top:8px;font-size:11.5px;color:#8a948c;text-align:center}';
  function el(t,cls,html){var e=doc.createElement(t);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
  function build(){
    if(doc.querySelector('.gsq'))return;
    var h1=doc.querySelector('main h1, article h1, h1');if(!h1)return;
    var st=el('style');st.textContent=css;doc.head.appendChild(st);
    var box=el('section','gsq');box.setAttribute('aria-label','생년월일로 내 사주 보기');
    var hs=HOURS.map(function(h){return '<option value="'+h[0]+'">'+h[1]+'</option>';}).join('');
    box.innerHTML='<h2>'+c[1]+'</h2><p class="s">'+c[2]+'</p>'
      +'<div class="seg" data-k="g"><button type="button" class="on" data-v="여">여성</button><button type="button" data-v="남">남성</button></div>'
      +'<div class="seg" data-k="cal"><button type="button" class="on" data-v="양력">양력</button><button type="button" data-v="음력">음력</button></div>'
      +'<div class="r3"><input type="number" inputmode="numeric" placeholder="출생년도" min="1900" max="2100" aria-label="출생년도" data-f="y"><input type="number" inputmode="numeric" placeholder="월" min="1" max="12" aria-label="월" data-f="m"><input type="number" inputmode="numeric" placeholder="일" min="1" max="31" aria-label="일" data-f="d"></div>'
      +'<label class="lp"><input type="checkbox" data-f="leap">윤달이에요</label>'
      +'<select aria-label="태어난 시간" data-f="h"><option value="" disabled selected hidden>태어난 시간 (몰라도 돼요)</option>'+hs+'</select>'
      +'<button type="button" class="go">무료로 내 사주 보기 ›</button><div class="m" role="alert"></div>'
      +'<p class="n">입력한 생년월일은 계산에만 쓰고 이 글에는 저장하지 않아요.</p>';
    var after=h1,nx=h1.nextElementSibling;
    if(nx&&/\bnote\b/.test(nx.className||''))after=nx;
    after.parentNode.insertBefore(box,after.nextSibling);
    var top=doc.querySelector('.topCta');if(top)top.style.display='none';
    var segs={};box.querySelectorAll('.seg').forEach(function(s){segs[s.getAttribute('data-k')]=s;s.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;s.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);});if(s.getAttribute('data-k')==='cal')box.querySelector('.lp').style.display=b.getAttribute('data-v')==='음력'?'flex':'none';});});
    var f=function(k){return box.querySelector('[data-f="'+k+'"]');};
    var touched=false;box.addEventListener('focusin',function(){if(!touched){touched=true;track('focus_'+path.slice(0,20));}});
    box.querySelector('.go').addEventListener('click',function(){
      var y=+f('y').value,m=+f('m').value,d=+f('d').value,h=f('h').value,msg=box.querySelector('.m');msg.textContent='';
      if(!(y>=1900&&y<=2100&&m>=1&&m<=12&&d>=1&&d<=31)){msg.textContent='생년월일을 정확히 넣어 주세요. (예: 1995 / 5 / 12)';return;}
      var q=new URLSearchParams({oy:String(y),om:String(m),od:String(d),ocal:segs.cal.querySelector('.on').getAttribute('data-v'),og:segs.g.querySelector('.on').getAttribute('data-v'),utm_source:'seo',utm_medium:'quick',utm_campaign:path.slice(0,40)});
      if(h!=='')q.set('oh',h);if(f('leap').checked)q.set('oleap','1');
      track('go_'+path.slice(0,20));
      setTimeout(function(){location.href='/?'+q.toString()+'#saju';},120);
    });
    track('seen_'+path.slice(0,20));
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',build);else build();
})();
