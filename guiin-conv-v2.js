/* 귀인사주 결과 화면 → 평생사주 결제 전환 보완 v2
 * 1) 첫 화면(만세력 카드 위)에 "내 사주에서 미리 찾은 것" 요약 + 결제 버튼
 * 2) 잠긴 항목의 "평생사주에서 열려"를 무엇을 알려 주는지 구체적으로 바꾸고, 누르면 결제로 연결
 * 3) 결제 버튼 아래에 안심 문구
 * 미결제 화면에서만 동작하고, 결제가 확인되면 1)은 사라짐. */
(function(root){
  'use strict';
  var doc=root.document;if(!doc)return;
  var UNPAID='[data-gptr-buy],.premiumPreview,[data-glf-buy="saju"]';
  var BTNS='[data-gptr-buy],[data-glf-buy="saju"],.premiumLock button';
  var LOCK={
    '잘 맞는 일':'아래에 1편 무료로 열어 뒀어요 ↓',
    '지금 대운':'지금 10년이 어떤 시기인지, 언제 바뀌는지',
    '잘 맞는 사람':'어떤 사람을 만나야 편하고 잘 풀리는지',
    '감정 패턴':'지치고 우울해질 때 왜 그런지, 푸는 법',
    '이럴 때 답답해':'내가 유독 답답해지는 순간과 이유'
  };
  var TRUST='결제하면 바로 열려요 · 한 번 결제로 이 사주는 계속 다시 볼 수 있어요';

  function T(n){try{root.__guiinTrack&&root.__guiinTrack.once('screen',n);}catch(_e){}}
  function buy(src,compat){
    T(src);
    try{
      if(typeof root.guiinPaymentCenterStart==='function'){root.guiinPaymentCenterStart(compat?'PREMIUM_COMPAT':'LIFETIME_SAJU');return;}
      var f=compat?root.openCompatPay:root.openPremiumPay;if(typeof f==='function')f();
    }catch(_e){}
  }
  function nameOf(){
    try{if(typeof root.currentName==='function'){var n=root.currentName();if(n)return String(n);}}catch(_e){}
    return '';
  }

  function fromIlju(){
    try{var o=JSON.parse(sessionStorage.getItem('gwi_from_ilju')||'null');if(o&&/^[가-힣]{2}$/.test(o.day||'')){var cd='';try{cd=String((typeof chart!=='undefined'&&chart&&chart.pillars&&chart.pillars.day&&chart.pillars.day.ko)||'');}catch(_e){}if(cd&&cd!==o.day)return null;return {day:o.day,topic:String(o.topic||'').slice(0,30)};}}catch(_e){}
    return null;
  }
  function hook(v){
    var old=v.querySelector(':scope > .gcvHook');
    var peek=v.querySelector('.glfCard .glfPeek'),IL0=fromIlju();
    if(!peek&&!IL0){if(old)old.remove();return;}
    if(old)return;
    var anchor=v.querySelector(':scope > .manseSnapshot');if(!anchor)return;
    var rows=peek?peek.querySelectorAll('.glfPeekRow'):[];if(!rows.length&&!IL0)return;
    var box=doc.createElement('section');box.className='gcvHook';
    var nm=nameOf(),IL=fromIlju();
    if(IL){
      box.classList.add('gcvIlju');
      var k=doc.createElement('p');k.className='gcvK';k.textContent='📌 '+IL.day+'일주'+(IL.topic?' · '+IL.topic:'')+' 보고 오셨죠?';box.appendChild(k);
      var hh=doc.createElement('b');hh.className='gcvH';hh.textContent='게시물에서 본 건 내 사주 중 딱 2글자예요';box.appendChild(hh);
      var ex=doc.createElement('p');ex.className='gcvX';ex.textContent='같은 '+IL.day+'일주라도 나머지 글자에 따라 연애가 풀리는 해, 돈이 붙는 해가 사람마다 달라요. '+(rows.length?(nm?nm+'님':'내')+' 사주 전체로 계산해 보니:':'평생사주에서는 '+(nm?nm+'님':'내')+' 사주 전체로 그 시기를 연도까지 짚어 드려요.');box.appendChild(ex);
    }else{
      var h=doc.createElement('b');h.className='gcvT';h.textContent='🔍 '+(nm?nm+'님 ':'내 ')+'사주에서 미리 찾은 것';box.appendChild(h);
    }
    for(var i=0;i<rows.length&&i<2;i++){
      var c=rows[i].cloneNode(true);c.className='gcvRow';
      var em=c.querySelector('em');if(em)em.remove();
      box.appendChild(c);
    }
    if(rows.length){var s=doc.createElement('p');s.className='gcvS';s.textContent='그게 정확히 언제인지, 그때 뭘 하면 좋은지는 평생사주에서 알려 줘요.';box.appendChild(s);}
    var b=doc.createElement('button');b.type='button';b.className='gcvGo';b.textContent=rows.length?'언제인지 전부 열기 · 5,900원 ›':'내 시기 전부 열기 · 5,900원 ›';
    b.addEventListener('click',function(){buy(IL?'rilju_buy':'rtop_buy');});
    box.appendChild(b);
    anchor.parentNode.insertBefore(box,anchor);
    T(IL?'rilju_show':'rtop_show');
  }

  function locks(v){
    var li=v.querySelectorAll('.gptrCard li.lock');
    for(var i=0;i<li.length;i++){
      var x=li[i];if(x.getAttribute('data-gcv'))continue;
      var k=(x.querySelector('b')||{}).textContent||'';
      var p=x.querySelector('p');
      if(p&&LOCK[k.trim()])p.textContent='🔒 '+LOCK[k.trim()];
      x.setAttribute('data-gcv','1');x.setAttribute('role','button');x.tabIndex=0;
      var go=(k.trim()==='잘 맞는 일')?function(){var sm=doc.querySelector('#resultView > .gcvSample');if(sm){try{sm.scrollIntoView({behavior:'smooth',block:'start'});}catch(_e){sm.scrollIntoView();}T('rlock_sample');}else buy('rlock_buy');}:function(){buy('rlock_buy');};
      x.addEventListener('click',go);
      x.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
    }
  }

  function trust(v){
    var bs=v.querySelectorAll(BTNS);
    for(var i=0;i<bs.length;i++){
      var b=bs[i],n=b.nextElementSibling;
      if(n&&n.classList.contains('gcvTrust'))continue;
      var p=doc.createElement('p');p.className='gcvTrust';p.textContent=TRUST;
      b.insertAdjacentElement('afterend',p);
    }
  }

  /* 만세력 표를 펼친 사람에게: 이 글자들이 언제 움직이는지로 연결 */
  function manse(v){
    var m=v.querySelector(':scope > .manseSnapshot'),btn=v.querySelector(':scope > .gMsBtn'),old=v.querySelector(':scope > .gcvManse');
    var open=m&&btn&&m.dataset.gms==='1'&&!m.classList.contains('gMsFold');
    if(!open){if(old)old.remove();return;}
    if(old)return;
    var box=doc.createElement('section');box.className='gcvManse';
    box.innerHTML='<b class="gcvMT">📜 이 글자들이 언제 움직이는지 궁금하다면</b><p class="gcvMS"></p><button type="button" class="gcvGo"></button>';
    box.querySelector('.gcvMS').textContent='만세력은 내 사주의 재료예요. 지금 대운과 올해·내년 세운이 이 글자들과 만나서 언제 돈이 붙고 언제 연애가 풀리는지는 평생사주에서 연도별로 풀어 드려요.';
    var g=box.querySelector('.gcvGo');g.textContent='내 대운·세운 풀이 열기 · 5,900원 ›';
    g.addEventListener('click',function(){buy('rmanse_buy');});
    btn.insertAdjacentElement('afterend',box);T('rmanse_show');
  }

  /* 궁합 결과: 점수 바로 아래에 두 사람 사주에서 찾은 것 + 7,900원 */
  var C_UNPAID='.premiumPreview,[data-glf-buy="compat"]',C_BTNS='[data-glf-buy="compat"],.premiumLock button';
  var C_TRUST='결제하면 바로 열려요 · 한 번 결제로 이 궁합은 계속 다시 볼 수 있어요';
  function compatHook(v){
    var old=v.querySelector(':scope > .gcvHook');
    var peek=v.querySelector('.glfCard .glfPeek');
    if(!peek){if(old)old.remove();return;}
    if(old)return;
    var anchor=v.querySelector(':scope > .matchHero');if(!anchor)return;
    var rows=peek.querySelectorAll('.glfPeekRow');if(!rows.length)return;
    var box=doc.createElement('section');box.className='gcvHook gcvPair';
    var h=doc.createElement('b');h.className='gcvT';h.textContent='💞 두 사람 사주에서 미리 찾은 것';box.appendChild(h);
    for(var i=0;i<rows.length&&i<2;i++){var c=rows[i].cloneNode(true);c.className='gcvRow';var em=c.querySelector('em');if(em)em.remove();box.appendChild(c);}
    var s=doc.createElement('p');s.className='gcvS';s.textContent='점수보다 중요한 건 시기예요. 둘이 언제 가까워지고 언제 부딪히는지, 그때 어떻게 하면 좋은지는 프리미엄 궁합에서 알려 줘요.';box.appendChild(s);
    var b=doc.createElement('button');b.type='button';b.className='gcvGo';b.textContent='두 사람 시기 전부 열기 · 7,900원 ›';
    b.addEventListener('click',function(){buy('ctop_buy',true);});box.appendChild(b);
    anchor.insertAdjacentElement('afterend',box);T('ctop_show');
  }
  function compatTrust(v){
    var bs=v.querySelectorAll(C_BTNS);
    for(var i=0;i<bs.length;i++){var b=bs[i],n=b.nextElementSibling;if(n&&n.classList.contains('gcvTrust'))continue;
      var p=doc.createElement('p');p.className='gcvTrust';p.textContent=C_TRUST;b.insertAdjacentElement('afterend',p);}
  }
  function applyCompat(){
    var v=doc.getElementById('matchView');if(!v)return;
    if(!v.querySelector(C_UNPAID)){var o=v.querySelector(':scope > .gcvHook');if(o)o.remove();return;}
    try{compatHook(v);}catch(_e){}
    try{compatTrust(v);}catch(_e){}
  }

  /* 무료 맛보기: 유료 해설 14개 중 '나에게 맞는 일'을 실제 내 명식으로 한 편 통째로 보여 주고,
   * 이 깊이로 돈·연애 시기까지 열리는 걸 결제로 연결한다. 시기(연·월)는 여기서 보여 주지 않는다. */
  var SAMPLE_SHOW=4;
  /* 11/29 무료 성향 카드 (표현 계층).
   * 계산 엔진은 건드리지 않고, 이미 계산된 값만 읽는다: 십성 분포(GuiinAnswers._census), 일간 힘(engine2.strength),
   * 일지(배우자 자리) 본기 십성, 성별. 유료 풀이 문장은 쓰지 않고, 시기 예측 없이 '성향'만 말한다. */
  var TR={
    moneyTop:{'비겁':['돈은 내 손으로 직접 벌어야 마음이 놓이는 편이에요.','사람 챙기고 체면 지키느라 나가는 돈이 커지기 쉬워요.'],
      '식상':['재주와 실력을 팔아서 돈을 만드는 편이에요.','하고 싶은 일에 먼저 쓰고 계산은 나중에 하는 버릇이 있어요.'],
      '재성':['돈 감각이 빠르고 돈 되는 기회를 잘 알아보는 편이에요.','벌이는 일이 많아지면 관리가 느슨해질 수 있어요.'],
      '관성':['정해진 틀 안에서 안정적으로 버는 쪽이 잘 맞는 편이에요.','책임감 때문에 남 대신 떠안는 지출이 생기기 쉬워요.'],
      '인성':['돈보다 배움과 마음의 안정을 먼저 챙기는 편이에요.','돈 얘기를 미루다가 받을 몫을 놓치는 일이 생길 수 있어요.']},
    loveDay:{'비견':'연인을 친구처럼 대등하게 대하는 연애를 해요.','겁재':'좋아하면 적극적으로 밀어붙이고, 질투도 솔직하게 드러나는 편이에요.',
      '식신':'챙겨 주고 먹이고 편하게 해 주는 연애를 해요.','상관':'표현이 풍부하고 감정이 얼굴과 말에 바로 드러나는 연애를 해요.',
      '편재':'같이 돌아다니고 노는 재미를 중요하게 여기는 연애를 해요.','정재':'현실적이고 한결같이 챙기는 연애를 해요.',
      '편관':'강하게 끌리는 사람에게 빠지고, 관계에 긴장감이 있는 편이에요.','정관':'예의와 책임을 중요하게 여기는 진지한 연애를 해요.',
      '편인':'혼자만의 시간이 꼭 필요하고, 마음을 천천히 여는 편이에요.','정인':'보살핌을 주고받으면서 안정감을 찾는 연애를 해요.'},
    loveCare:{'비겁':'다툴 때 고집 대결이 되지 않게 한발 물러서는 게 관계를 지켜 줘요.','식상':'서운할 때 말이 먼저 나가서 상처를 줄 수 있으니, 한 박자 쉬고 말하는 게 좋아요.',
      '재성':'상대를 내 계획대로 맞추려 하면 부딪히기 쉬워요.','관성':'참고 참다가 한 번에 터지기 쉬우니, 서운한 건 그때그때 말하는 게 좋아요.',
      '인성':'마음은 깊은데 표현을 미루는 편이라, 상대가 모를 수 있어요.'},
    workTop:{'비겁':'내 방식대로 움직일 수 있는 자리에서 힘이 나요.','식상':'만들고 표현하고 알려 주는 일에서 실력이 잘 드러나요.',
      '재성':'성과가 숫자로 바로 보이는 일, 사람과 돈을 같이 다루는 일이 잘 맞아요.','관성':'체계와 규칙이 있는 곳에서 신뢰를 쌓아 올라가는 방식이 잘 맞아요.',
      '인성':'배우고 분석하고 한 분야를 깊게 파는 일이 잘 맞아요.'},
    workSecond:{'비겁':'추진력','식상':'아이디어와 말솜씨','재성':'현실 감각','관성':'책임감','인성':'꼼꼼한 준비성'},
    workTier:{'강':'혼자 끌고 가는 힘이 커서, 결정권이 있을 때 성과가 잘 나요.','중':'혼자서도 함께서도 무난해서, 역할이 분명할 때 가장 편해요.','약':'좋은 팀과 환경을 만나면 실력이 훨씬 잘 나오는 편이에요.'}
  };
  function traitRows(c){
    var A=root.GuiinAnswers;if(!A||!A._census||!c||!c.pillars||!c.pillars.day)return null;
    var C=A._census(c);if(!C||!C.top)return null;
    var st=c.engine2&&c.engine2.strength,sc=st&&(st.score!=null?st.score:st.total),tier=(root.GuiinTenGodShare&&root.GuiinTenGodShare.band(c))||(sc==null?'중':sc>=60?'강':sc<=42?'약':'중');
    var tierW={'강':'강한 편','중':'중간','약':'약한 편'}[tier];
    var lvl=function(p){return p>=30?'많은 편':p>=12?'보통':p>0?'적은 편':'거의 없음';};
    var g=C.gods||{},jj=(g['정재']||0),pj=(g['편재']||0);
    /* 돈 */
    var m=TR.moneyTop[C.top]||TR.moneyTop['비겁'],money=m[0];
    var jp=C.pct['재성']||0;
    if(jp===0)money+=' 원국에 재성(돈의 기운)이 거의 없어서, 돈을 목표로 쫓기보다 하는 일의 결과로 따라오게 만드는 쪽이 편해요.';
    else if(jj>pj*1.3)money+=' 재성 중에서도 정재가 더 많아서, 크게 한 번보다 꾸준히 쌓고 모으는 방식이 맞아요.';
    else if(pj>jj*1.3)money+=' 재성 중에서도 편재가 더 많아서, 모으기보다 굴리고 움직이면서 돈을 만드는 방식이 맞아요.';
    else money+=' 모으는 힘과 굴리는 힘이 비슷하게 있어서, 생활비와 굴리는 돈을 나눠 두면 잘 맞아요.';
    money+=' '+m[1];
    if(tier==='약'&&jp>=25)money+=' 일간 힘에 비해 돈의 기운이 커서, 버는 것보다 지키는 습관이 더 중요해요.';
    else if(tier==='강'&&jp<12)money+=' 일간 힘은 충분해서, 그 힘을 돈 되는 곳에 쓰는 연습이 필요해요.';
    var moneyEv='근거 · 가장 많은 기운 '+C.top+' · 재성 '+lvl(jp)+(jp?' ('+(jj>pj*1.3?'정재 위주':pj>jj*1.3?'편재 위주':'정재·편재 비슷')+')':'')+' · 일간 힘 '+tierW;
    /* 연애 */
    var dh=(c.pillars.day.hidden||[]).filter(function(h){return h.role==='본기';})[0]||(c.pillars.day.hidden||[])[0];
    var dg=dh&&dh.god,love=(dg&&TR.loveDay[dg])||'';
    var male=c.input&&/남/.test(String(c.input.gender||'')),star=male?'재성':'관성',sp=C.pct[star]||0;
    if(sp===0)love+=' 원국에 연애 상대를 뜻하는 '+star+'이 거의 없어서, 기다리기보다 사람 많은 곳에 직접 나가는 쪽이 인연을 만나기 쉬워요.';
    else if(sp>=30)love+=' 연애 상대를 뜻하는 '+star+'이 많은 편이라, 사람이 잘 따르는 대신 선택이 어려울 때가 있어요.';
    love+=' '+(TR.loveCare[C.top]||'');
    var loveEv='근거 · 배우자 자리(일지 '+c.pillars.day.branch+') '+(dg||'-')+' · '+star+' '+lvl(sp)+' · 가장 많은 기운 '+C.top;
    /* 일 */
    var work=(TR.workTop[C.top]||'')+' 여기에 '+C.second+' 기운이 받쳐 줘서 '+(function(w){var ch=w.charCodeAt(w.length-1);return w+((ch>=0xAC00&&ch<=0xD7A3&&(ch-0xAC00)%28)?'이':'가');})(TR.workSecond[C.second]||'장점')+' 무기가 돼요. '+TR.workTier[tier];
    var workEv='근거 · 가장 많은 기운 '+C.top+' · 두 번째 '+C.second+' · 일간 힘 '+tierW;
    return [['돈을 벌고 쓰는 방식',money,moneyEv],['연애 스타일과 주의할 점',love.trim(),loveEv],['일하는 방식',work,workEv]];
  }
  function traits(v){
    var pt=v.querySelector(':scope > .gptrCard');if(!pt)return;
    var old=v.querySelector(':scope > .gcvTraits');if(old)return;
    var c=null;try{c=(typeof chart!=='undefined')?chart:null;}catch(_e){}
    var R=null;try{R=traitRows(c);}catch(_e){R=null;}if(!R)return;
    var e=function(x){return String(x==null?'':x).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch];});};
    var sec=doc.createElement('section');sec.className='gcvTraits';
    sec.innerHTML='<div class="gcvTrMini">무료 · 내 명식으로 본 성향</div><h3>돈·연애·일, 나는 이런 편이에요</h3>'
      +R.map(function(r){return '<div class="gcvTrRow"><b>'+e(r[0])+'</b><p>'+e(r[1])+'</p><span>'+e(r[2])+'</span></div>';}).join('')
      +'<small class="gcvTrNote">타고난 성향이에요. 언제 돈과 인연이 들어오는지 같은 시기는 평생사주에서 따로 짚어 줘요.</small>';
    v.insertBefore(sec,pt.nextSibling);T('rtraits_show');
  }
  function sample(v){
    var card=v.querySelector(':scope > .glfCard');
    var old=v.querySelector(':scope > .gcvSample');
    if(!card||!card.querySelector('[data-glf-buy="saju"]')){if(old)old.remove();return;}
    if(old)return;
    var A=root.GuiinAnswers,c=null;try{c=(typeof chart!=='undefined')?chart:null;}catch(_e){}
    if(!A||!c)return;
    var rows;try{rows=A.build(c)||[];}catch(_e){return;}
    var w=null;for(var i=0;i<rows.length;i++)if(rows[i].id==='ans-work'){w=rows[i];break;}
    if(!w)return;
    var ps=(w.paragraphs||[]).map(function(x){return String(x||'').trim();}).filter(Boolean)
      .filter(function(x){return !/^결론부터 말하면/.test(x);});
    if(ps.length<2)return;
    var nm=nameOf();
    var box=doc.createElement('section');box.className='gcvSample';
    var k=doc.createElement('p');k.className='gcvSK';k.textContent='🎁 평생사주 15개 이야기 중 1편 무료로 열어 드려요';box.appendChild(k);
    var h=doc.createElement('h3');h.className='gcvSH';h.textContent=(nm?nm+'님에게':'나에게')+' 맞는 일';box.appendChild(h);
    if(w.answer){var a=doc.createElement('p');a.className='gcvSA';a.textContent=String(w.answer);box.appendChild(a);}
    var body=doc.createElement('div');body.className='gcvSB';
    ps.forEach(function(x,j){var p=doc.createElement('p');p.textContent=x;if(j>=SAMPLE_SHOW)p.hidden=true;body.appendChild(p);});
    box.appendChild(body);
    if(ps.length>SAMPLE_SHOW){
      var more=doc.createElement('button');more.type='button';more.className='gcvSM';more.textContent='계속 읽기 ▾ ('+(ps.length-SAMPLE_SHOW)+'문단 더)';
      more.addEventListener('click',function(){var hs=body.querySelectorAll('p[hidden]');for(var j=0;j<hs.length;j++)hs[j].hidden=false;more.remove();T('rsample_more');});
      box.appendChild(more);
    }
    var nx=doc.createElement('div');nx.className='gcvSN';
    nx.innerHTML='<b>이런 깊이로 나머지 13편이 이어져요</b><span>💰 돈이 붙는 해와 달</span><span>💞 연애·결혼운이 들어오는 해</span><span>🧭 지금 대운과 앞으로 10년</span><span>🤝 곁에 두면 좋은 사람</span>';
    box.appendChild(nx);
    var b=doc.createElement('button');b.type='button';b.className='gcvGo';b.textContent='나머지 13편 전부 열기 · 5,900원 ›';
    b.addEventListener('click',function(){buy('rsample_buy');});box.appendChild(b);
    var tr=doc.createElement('p');tr.className='gcvTrust';tr.textContent=TRUST;box.appendChild(tr);
    card.parentNode.insertBefore(box,card);
    T('rsample_show');
  }

  /* 평생사주 결제창: 내 사주에서 찾은 것을 결제창 위에 다시 보여 주고,
   * 동의 체크 없이 흐린 결제 버튼을 누르면 동의 칸을 짚어 준다. (11/25 결제창 연 8명 중 7명 이탈) */
  function sheetMine(){
    var sh=doc.getElementById('premiumSheet');if(!sh)return;
    var old=sh.querySelector('.gcvMine');if(old)old.remove();
    var rv=doc.getElementById('resultView');if(!rv)return;
    var peek=rv.querySelector('.glfCard .glfPeek');if(!peek)return;
    var rows=peek.querySelectorAll('.glfPeekRow');if(!rows.length)return;
    var price=sh.querySelector('.price');if(!price)return;
    var nm=nameOf();
    var box=doc.createElement('div');box.className='gcvMine';
    var h=doc.createElement('b');h.className='gcvMineT';h.textContent='📌 '+(nm?nm+'님':'내')+' 사주에서 이미 찾은 것';box.appendChild(h);
    for(var i=0;i<rows.length&&i<2;i++){var c=rows[i].cloneNode(true);c.className='gcvMineR';var em=c.querySelector('em');if(em)em.remove();box.appendChild(c);}
    var s=doc.createElement('p');s.className='gcvMineS';s.textContent='결제하면 그게 정확히 몇 년 몇 월인지, 그때 뭘 하면 좋은지 바로 열려요.';box.appendChild(s);
    price.insertAdjacentElement('afterend',box);
    T('psheet_mine');
  }
  function nudgeConsent(){
    var c=doc.getElementById('premiumPayConsent');if(!c||c.checked)return;
    var lab=c.closest('label');if(!lab)return;
    lab.classList.remove('gcvNudge');void lab.offsetWidth;lab.classList.add('gcvNudge');
    try{lab.scrollIntoView({block:'center',behavior:'smooth'});}catch(_e){}
    T('psheet_noconsent_tap');
  }
  function sheetStart(){
    var sh=doc.getElementById('premiumSheet');if(!sh||sh.getAttribute('data-gcv'))return;
    sh.setAttribute('data-gcv','1');
    var was=sh.classList.contains('on');
    if(root.MutationObserver)new MutationObserver(function(){var on=sh.classList.contains('on');if(on&&!was)sheetMine();was=on;}).observe(sh,{attributes:true,attributeFilter:['class']});
    /* 흐린(disabled) 버튼은 클릭이 안 잡혀서, CSS로 클릭을 통과시킨 뒤 버튼 자리를 눌렀는지 본다 */
    sh.addEventListener('click',function(e){
      var b=doc.getElementById('premiumPayBtn');if(!b||!b.disabled)return;
      var r=b.getBoundingClientRect();
      if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)nudgeConsent();
    });
    doc.addEventListener('change',function(e){if(e.target&&e.target.id==='premiumPayConsent'&&e.target.checked)T('psheet_consent');},true);
  }

  /* 무료 화면 정리 (11/27)
   * - '한눈에 보는 나'의 '돈과 연애가 들어오는 해' 줄: 연도와 직업 이름을 그대로 알려 줘서 맨 위 요약과 겹치고 결제 이유를 없앰 → 무료에선 뺀다
   * - 십성 비율(비겁 43% / 31% / 32%)이 화면마다 다른 계산으로 달라 보여서, 무료 화면 문장에서는 비율 숫자만 뺀다 (만세력 표의 오행 %는 그대로) */
  /* 11/29 B단계: 무료 결과에서 '나 얘기다' 싶은 요약을 먼저, 어려운 만세력 표는 접어서 뒤로.
   * 순서: 한눈에 보는 나(gptrCard) → 2027~ 요약(gcvHook) → 장문 해설 미리 보기 → 무료 1편 → (AI 질문) → 만세력(접힘) → 나머지 */
  function freeOrder(v){
    var hook=v.querySelector(':scope > .gcvHook'),pt=v.querySelector(':scope > .gptrCard'),ms=v.querySelector(':scope > .manseSnapshot');
    /* 11/29 요구사항: 성격·강점·약점·재물·연애·직업(한눈에 보는 나) → 2027년 요약(미리 찾은 것) → 평생사주 미리 보기 순서 */
    var trc=v.querySelector(':scope > .gcvTraits'),anchor=trc||pt;
    if(trc&&pt&&pt.nextElementSibling!==trc)v.insertBefore(trc,pt.nextSibling);
    if(hook&&anchor&&anchor.nextElementSibling!==hook)v.insertBefore(hook,anchor.nextSibling);
    /* 12/20 신년운세 시즌: 2027 무료 카드(y27Free)를 '미리 찾은 것' 바로 아래로 올린다 (예전엔 장문 미리 보기 뒤, 화면 10장 아래라 연 사람 444명 중 6명).
       guiin-y2027-v1.js ensureFreeCard도 같은 자리(gcvHook 바로 뒤)를 쓴다 */
    var y27=v.querySelector(':scope > .y27Free');if(hook&&y27&&hook.nextElementSibling!==y27)v.insertBefore(y27,hook.nextSibling);
    var glfA=(hook&&y27&&hook.nextElementSibling===y27)?y27:hook;
    var glf=v.querySelector(':scope > .glfCard');if(glfA&&glf&&glfA.nextElementSibling!==glf)v.insertBefore(glf,glfA.nextSibling);
    /* 12/04: 사주 조회하면 만세력 표가 맨 먼저 보이게 — 접지 않고 '읽는 방식' 바로 아래(한눈에 보는 나 위)로 */
    if(ms){
      ms.classList.remove('gfFold','gfShut');ms.removeAttribute('data-gcv-fold');
      var omb=v.querySelector(':scope > .gcvManseMore');if(omb)omb.remove();
      var rt=v.querySelector(':scope > .guiinReadingTools');
      var top=rt?rt.nextElementSibling:v.firstElementChild;
      if(top!==ms)v.insertBefore(ms,top);
      /* 12/18: 절기 경계 안내는 항상 만세력 표 바로 아래 (index.html uncertainty와 같은 규칙) */
      var tn=v.querySelector(':scope > .guiinTimeNotice');if(tn&&ms.nextElementSibling!==tn)ms.after(tn);
    }
    /* D단계: AI 추천 질문(기존 '조금 더 물어보고 싶다면' 카드)을 맨 아래에서 무료 맛보기 바로 뒤로.
       버튼은 기존 openTailQuestion으로 입력창만 채우고, 보내기는 사용자가 직접 눌러야 해서 이용권이 차감되지 않음 */
    var tq=v.querySelector(':scope > .tailQuestions'),sm0=v.querySelector(':scope > .gcvSample');
    if(tq&&sm0&&sm0.nextElementSibling!==tq)v.insertBefore(tq,sm0.nextSibling);
    if(tq&&!tq.getAttribute('data-gcv-t')){tq.setAttribute('data-gcv-t','1');tq.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('button'))T('ai_q_result');});}
  }
  function freeTidy(v){
    var li=v.querySelectorAll('.gptrCard .gptrList > li:not(.lock)');
    for(var i=0;i<li.length;i++){var b=li[i].querySelector('b');if(b&&/돈과 연애가 들어오는 해/.test(b.textContent))li[i].remove();}
    var G='(비겁|식상|재성|관성|인성)';
    var R1=new RegExp(G+'([이가]) \\d+%로 ','g'),R2=new RegExp(G+' ?\\(\\d+%\\)','g'),R3=new RegExp('('+G+'(?:\\+'+G+')?) \\d+%','g');
    var w=doc.createTreeWalker(v,4,null),n,list=[];
    while((n=w.nextNode()))if(/\d+%/.test(n.nodeValue)&&!(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('.manseSnapshot')))list.push(n);
    list.forEach(function(t){var o=t.nodeValue,x=o.replace(R1,'$1$2 ').replace(R2,'$1').replace(R3,'$1');if(x!==o)t.nodeValue=x;});
  }

  var busy=false;
  function apply(){
    busy=false;
    try{applyCompat();}catch(_e){}
    var v=doc.getElementById('resultView');if(!v)return;
    if(!v.querySelector(UNPAID)){
      v.classList.remove('gcvFree');
      var o=v.querySelector(':scope > .gcvHook');if(o)o.remove();
      return;
    }
    try{hook(v);}catch(_e){}
    try{locks(v);}catch(_e){}
    try{trust(v);}catch(_e){}
    try{manse(v);}catch(_e){}
    try{sample(v);}catch(_e){}
    try{freeTidy(v);}catch(_e){}
    try{traits(v);}catch(_e){}
    try{freeOrder(v);}catch(_e){}
    v.classList.add('gcvFree');
  }
  function schedule(){if(busy)return;busy=true;setTimeout(apply,150);}
  function start(){
    try{sheetStart();}catch(_e){}
    var v=doc.getElementById('resultView');
    if(v&&root.MutationObserver)new MutationObserver(schedule).observe(v,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    var mv=doc.getElementById('matchView');
    if(mv&&root.MutationObserver)new MutationObserver(schedule).observe(mv,{childList:true,subtree:true});
    schedule();
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(typeof window!=='undefined'?window:this);
