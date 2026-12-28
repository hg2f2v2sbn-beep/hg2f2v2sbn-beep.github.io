/* 12/28 관계 궁합 상세 990원 (REL_COMPAT, 이용권 rel_compat)
 * - 궁합 결과 '관계별로 보기'의 친구·직장·동업·가족 탭 아래에 붙는다. 한 번 결제하면 같은 두 사람의 세 관계가 모두 열린다.
 * - 프리미엄 궁합(5,900원)을 산 두 사람이면 추가 결제 없이 열린다.
 * - 서버 /health 의 relCompatReady 가 true 일 때만 결제 버튼과 잠금 미리보기를 보여 준다(상품 준비 전에는 아무것도 안 보임).
 * - 풀이는 이미 계산된 궁합 근거(두 일간 오행, 인연 유형, 궁합 지수, 일지 관계, 연도 흐름)로만 만든다. 새 점수 계산 없음.
 * - 결제·환불·가격은 기존 결제 모듈(GuiinTossPayment)과 서버가 그대로 처리한다. */
(function(root){
  'use strict';
  var doc=root.document;
  var HJ={'甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기','庚':'경','辛':'신','壬':'임','癸':'계'};
  var EL={갑:'목',을:'목',병:'화',정:'화',무:'토',기:'토',경:'금',신:'금',임:'수',계:'수'};
  var GEN={목:'화',화:'토',토:'금',금:'수',수:'목'};
  var CTRL={목:'토',토:'수',수:'화',화:'금',금:'목'};
  var T={
    목:{w:'시작하고 키우는',talk:'앞으로의 계획과 새 아이디어',hurt:'자기 계획이 가볍게 넘겨질 때',role:'새 일을 열고 방향을 잡는 역할',gift:'의욕과 방향',job:'교육·기획·새 프로젝트',say:'“네 계획 좋다, 응원할게”'},
    화:{w:'표현하고 밝히는',talk:'요즘 느낀 감정과 재미있는 이야기',hurt:'말했는데 반응 없이 넘어갈 때',role:'사람을 모으고 알리는 역할',gift:'활기와 표현',job:'홍보·콘텐츠·사람 만나는 일',say:'“고마워, 덕분에 즐거웠어”'},
    토:{w:'지키고 이어 주는',talk:'현실적인 생활과 일정 이야기',hurt:'약속이 자주 바뀔 때',role:'일정·돈·살림을 챙기는 역할',gift:'안정과 믿음',job:'운영·관리·부동산·살림',say:'“늘 챙겨 줘서 든든해”'},
    금:{w:'정리하고 결정하는',talk:'기준과 옳고 그름에 대한 이야기',hurt:'애매하게 말을 돌릴 때',role:'기준을 세우고 마무리하는 역할',gift:'결단과 정리',job:'재무·계약·기술·품질 관리',say:'“네 말이 맞았어”'},
    수:{w:'생각하고 살피는',talk:'깊은 고민과 속마음',hurt:'생각할 틈 없이 재촉받을 때',role:'정보를 모으고 전략을 짜는 역할',gift:'지혜와 유연함',job:'연구·분석·유통·온라인 일',say:'“천천히 생각해도 돼”'}
  };
  var NAT={목:'나무',화:'불',토:'흙',금:'쇠',수:'물'};
  var SEC={
    friend:[['🤝','어떻게 친해지나'],['💬','잘 통하는 이야기 · 조심할 말'],['🌧️','서운해지는 순간'],['🌱','오래 가는 친구가 되는 법']],
    work:[['🧩','역할 나누기'],['💰','돈·계약에서 조심할 것'],['⚡','부딪힐 때 푸는 법'],['🚀','같이 하면 잘 되는 일']],
    family:[['🎁','서로에게 주는 것'],['🌀','자주 생기는 오해'],['🗣️','이 말 한마디면 풀려요'],['🏠','오래 맞춰 가는 법']]
  };
  var RELN={friend:'친구',work:'직장·동업',family:'가족'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
  function j(w,a,b){var c=String(w).charCodeAt(String(w).length-1);var has=c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0;return w+(has?a:b);}
  function track(n){try{root.__guiinTrack&&root.__guiinTrack.send('screen','relc_'+n)}catch(_){}}
  function stem(c){var d=c&&c.pillars&&c.pillars.day;if(!d)return null;var s=d.stemH||d.stem;return HJ[s]||s;}
  function cur(){try{return root.GuiinCompatType&&root.GuiinCompatType.cur?root.GuiinCompatType.cur():null}catch(_){return null}}
  function nm(c,d){var n=c&&c.input&&String(c.input.name||'').trim();return n||d;}

  /* ---------- 풀이 만들기 (같은 두 사람이면 항상 같은 글) ---------- */
  function facts(){
    var c=cur();if(!c||!c.t||!c.a||!c.b)return null;
    var sa=stem(c.a),sb=stem(c.b);if(!EL[sa]||!EL[sb])return null;
    var ea=EL[sa],eb=EL[sb],q=(c.m&&c.m.q)||{};
    var dir=GEN[ea]===eb?'a2b':GEN[eb]===ea?'b2a':CTRL[ea]===eb?'actrl':CTRL[eb]===ea?'bctrl':ea===eb?'same':'other';
    var y27=null;try{if(typeof guiinYearSignalV5==='function'){var A=guiinYearSignalV5(c.a,2027),B=guiinYearSignalV5(c.b,2027);if(A&&B)y27={A:A,B:B,la:guiinYearLabelV5(A.topKey),lb:guiinYearLabelV5(B.topKey),same:A.topKey===B.topKey,tension:Number(A.tension||0)+Number(B.tension||0)}}}catch(_){} /* eslint-disable-line no-undef */
    return {t:c.t,m:c.m||{},q:q,a:nm(c.a,'나'),b:nm(c.b,'상대'),ea:ea,eb:eb,ta:T[ea],tb:T[eb],dir:dir,y27:y27};
  }
  /* 두 사람 기운이 같으면 '둘 다'로 한 번만 말한다 */
  function both(f,fa,fb){return f.ea===f.eb?fb:fa}
  function score(f,k){var v=Number(f.m&&f.m[k]);return isFinite(v)&&v>0?Math.round(v):null}
  function flowLine(f){
    var A=f.a,B=f.b;
    if(f.dir==='a2b')return j(A,'이','가')+' '+B+'의 힘을 살려 주는 흐름('+NAT[f.ea]+'→'+NAT[f.eb]+')이에요.';
    if(f.dir==='b2a')return j(B,'이','가')+' '+A+'의 힘을 살려 주는 흐름('+NAT[f.eb]+'→'+NAT[f.ea]+')이에요.';
    if(f.dir==='actrl')return j(A,'이','가')+' '+B+'를 다잡아 주는 흐름('+NAT[f.ea]+'이 '+NAT[f.eb]+'을 다스림)이라, 말투가 세지면 '+j(B,'이','가')+' 눌린다고 느낄 수 있어요.';
    if(f.dir==='bctrl')return j(B,'이','가')+' '+A+'를 다잡아 주는 흐름('+NAT[f.eb]+'이 '+NAT[f.ea]+'을 다스림)이라, 말투가 세지면 '+j(A,'이','가')+' 눌린다고 느낄 수 있어요.';
    if(f.dir==='same')return '두 사람 모두 '+NAT[f.ea]+' 기운이라 생각하는 방식이 닮았어요.';
    return '두 사람의 기운이 서로 다른 방향이라, 각자 잘하는 게 뚜렷하게 나뉘어요.';
  }
  function y27Line(f,who){
    var y=f.y27;if(!y)return '';
    if(y.same)return '2027년엔 두 사람 모두 「'+y.la+'」 흐름이 커서 같은 방향으로 움직이기 좋아요'+(who?' — '+who:'')+'.';
    return '2027년엔 '+j(f.a,'은','는')+' 「'+y.la+'」, '+j(f.b,'은','는')+' 「'+y.lb+'」 흐름이 커요. 관심사가 갈리는 해라 서로의 바쁜 이유를 먼저 물어봐 주세요.';
  }
  function body(rel){
    var f=facts();if(!f)return null;var k=f.t.key,A=f.a,B=f.b,ta=f.ta,tb=f.tb,ch=f.q.dayRel==='충',hap=f.q.dayRel==='육합';
    if(rel==='friend'){
      var s=score(f,'personality');
      return [
        ({pull:'처음 만났을 때부터 서로 눈에 들어오는 사이예요. 대화가 빨리 붙어서 금방 친해져요.',grow:'한 사람이 다른 사람을 챙기면서 가까워지는 사이예요. 고민을 털어놓을 때 더 친해져요.',ease:'말하지 않아도 리듬이 비슷해서, 자주 안 만나도 만나면 어제 본 것처럼 편한 사이예요.',fill:'처음엔 "나랑 좀 다르네" 싶다가, 서로 모르는 세계를 알려 주면서 친해지는 사이예요.',tune:'처음엔 어색하거나 부딪혀도, 같이 겪은 일이 쌓일수록 깊어지는 사이예요.'})[k]+' '+flowLine(f),
        both(f,j(A,'은','는')+' '+j(ta.talk,'을','를')+', '+j(B,'은','는')+' '+j(tb.talk,'을','를')+' 좋아해요. 둘이 번갈아 꺼내면 대화가 오래 가요. 조심할 건 — '+j(A,'은','는')+' '+ta.hurt+', '+j(B,'은','는')+' '+tb.hurt+' 서운해해요.',
          '두 사람 모두 '+j(ta.talk,'을','를')+' 좋아해서 이야깃거리가 끊이지 않아요. 조심할 건 — 둘 다 '+ta.hurt+' 서운해해요. 같은 걸로 서운해하니, 한 사람이 먼저 알아채 주면 금방 풀려요.'),
        (ch?'두 사람 일지가 충이라 생활 리듬(연락 시간·약속 잡는 방식)이 달라요. 답이 늦는 걸 "관심 없음"으로 읽지 않는 게 중요해요. ':hap?'일지가 육합이라 생활 속 호흡은 잘 맞아요. 대신 너무 편해져서 고마움을 말하지 않게 되는 순간이 서운함의 시작이에요. ':'')+
        ({pull:'가까운 만큼 기대도 커서, 약속을 가볍게 바꾸면 크게 서운해질 수 있어요.',grow:'챙겨 주는 쪽만 계속 챙기면 지쳐요. 받는 쪽이 먼저 연락하는 날을 만들어 주세요.',ease:'너무 닮아서 둘 다 먼저 연락하지 않고 기다리는 때가 생겨요.',fill:'생각이 달라 "왜 저렇게 하지?" 싶은 순간이 있어요. 다름을 지적하기보다 물어봐 주세요.',tune:'의견이 갈릴 때 둘 다 물러서지 않으면 서운함이 오래 가요. 하루 뒤에 다시 얘기해 보세요.'})[k],
        '① '+(s&&s>=82?'지금처럼 편하게, 다만 생일·중요한 날은 꼭 챙기기':'한 달에 한 번은 얼굴 보고 이야기하기')+' ② '+both(f,j(A,'은','는')+' '+B+'에게 '+tb.say+', '+j(B,'은','는')+' '+A+'에게 '+ta.say+'를 말해 주기','서로에게 '+ta.say+'를 자주 말해 주기')+' ③ '+(f.ea===f.eb?'비슷한 취미를 같이 하나 만들기':'서로의 관심사에 한 번씩 따라가 보기')+'. '+y27Line(f,'같이 계획을 세우기 좋은 해')
      ];
    }
    if(rel==='work'){
      var mo=score(f,'money');
      var lead=f.dir==='a2b'?j(A,'이','가')+' 판을 깔고 '+j(B,'이','가')+' 성과를 내는':f.dir==='b2a'?j(B,'이','가')+' 판을 깔고 '+j(A,'이','가')+' 성과를 내는':f.dir==='actrl'?j(A,'이','가')+' 기준을 잡고 '+j(B,'이','가')+' 실행하는':f.dir==='bctrl'?j(B,'이','가')+' 기준을 잡고 '+j(A,'이','가')+' 실행하는':'각자 맡은 일을 따로 끝내고 합치는';
      return [
        both(f,A+' — '+ta.role+'. '+B+' — '+tb.role+'. 두 사람은 '+lead+' 방식이 잘 맞아요. ','두 사람 모두 '+ta.role+'에 강해서 역할이 겹칠 수 있어요. 한 사람은 앞에서, 한 사람은 뒤에서 챙기는 식으로 처음부터 나눠 두세요. ')+flowLine(f),
        (mo&&mo>=85?'돈 감각이 비슷한 편이에요. 그래도 금액·정산 날짜는 처음부터 글로 남겨 두면 오래 가요.':mo&&mo>=75?'돈 감각이 크게 다르진 않지만, 쓰는 곳의 우선순위가 달라요. 공동 비용은 한도를 정해 두세요.':'돈을 보는 감각 차이가 큰 편이에요. 동업·공동 투자라면 지분·정산·빠지는 조건을 계약서로 먼저 정하세요.')+' '+(f.ea==='토'||f.eb==='토'?'흙(토) 기운이 있는 쪽이 장부를 맡으면 안정적이에요.':f.ea==='금'||f.eb==='금'?'쇠(금) 기운이 있는 쪽이 계약·마감 확인을 맡으면 깔끔해요.':'정산은 둘 중 꼼꼼한 쪽이 맡고, 한 달에 한 번 같이 확인하세요.'),
        ({pull:'아이디어가 잘 붙는 만큼 일이 커지기 쉬워요. 부딪히면 "지금 할 일 1개"로 줄여서 다시 정하세요.',grow:'도와주는 쪽이 "내가 다 했다"고 느끼는 순간 갈등이 나요. 역할과 공을 처음부터 나눠 적어 두세요.',ease:'속도가 비슷해 편하지만, 둘 다 같은 걸 놓칠 수 있어요. 바깥 사람에게 한 번씩 점검받으세요.',fill:'일하는 방식이 달라 답답할 수 있어요. 결과만 맞추고 과정은 각자 방식대로 두면 덜 부딪혀요.',tune:'방식이 부딪히면 감정 대신 숫자·기한으로 이야기하세요. 규칙을 정해 두면 오히려 오래 가요.'})[k]+(ch?' 일지 충이 있어 일하는 시간대·리듬이 달라요. 연락 가능한 시간을 정해 두세요.':''),
        both(f,A+' 쪽 강점은 '+ta.job+', '+B+' 쪽 강점은 '+tb.job+'. 두 강점을 합친 일을 같이 하면 잘 돼요. ','두 사람 모두 '+ta.job+' 쪽이 강해요. 같은 분야를 깊게 파는 일을 같이 하면 잘 돼요. ')+y27Line(f,'함께 시작하기 좋은 해')
      ];
    }
    if(rel==='family'){
      var fu=score(f,'future');
      return [
        both(f,j(A,'은','는')+' '+B+'에게 '+j(ta.gift,'을','를')+', '+j(B,'은','는')+' '+A+'에게 '+j(tb.gift,'을','를')+' 줘요. ','두 사람은 서로에게 '+j(ta.gift,'을','를')+' 주고받아요. 닮은 만큼 서로의 마음을 잘 알아요. ')+flowLine(f),
        both(f,j(A,'은','는')+' '+ta.hurt+', '+j(B,'은','는')+' '+tb.hurt+' 마음이 상해요.','두 사람 모두 '+ta.hurt+' 마음이 상해요.')+' 가족이라 "말 안 해도 알겠지" 하고 넘기는 게 가장 큰 오해의 시작이에요.'+(ch?' 일지 충이 있어 생활 습관(잠·식사·정리)이 달라 부딪히기 쉬워요.':''),
        both(f,A+'에게는 '+ta.say+', '+B+'에게는 '+tb.say+'. 이 한마디가 긴 설명보다 먼저 마음을 풀어 줘요.','서로에게 '+ta.say+'. 둘 다 같은 말에 마음이 풀리는 사이예요.'),
        (fu&&fu>=82?'오래 함께할수록 편해지는 사이예요. ':fu&&fu>=72?'시간이 지날수록 맞춰지는 사이예요. ':'노력한 만큼 가까워지는 사이예요. ')+({pull:'정이 깊어 서로 걱정이 많아요. 걱정을 잔소리 대신 "도와줄 거 있어?"로 바꿔 보세요.',grow:'한쪽이 계속 주는 관계가 되기 쉬워요. 받는 쪽이 고마움을 표현하면 균형이 맞아요.',ease:'닮아서 편하지만 서로를 당연하게 여기기 쉬워요. 작은 일에도 고맙다고 말해 주세요.',fill:'서로 다른 점이 집안의 빈자리를 채워요. 역할을 정해 두면 다툼이 줄어요.',tune:'생각이 달라 부딪힐 때가 있지만 대화할수록 가까워져요. 결론보다 이유를 먼저 들어 주세요.'})[k]+' '+y27Line(f,'가족 계획을 같이 세우기 좋은 해')
      ];
    }
    return null;
  }

  /* ---------- 상태 ---------- */
  var st={key:null,owned:false,checking:false,checkFailed:false,ready:false,readyAt:0};
  function premiumOwned(){try{return typeof root.hasPremiumCompat==='function'&&root.hasPremiumCompat()}catch(_){return false}}
  function css(){
    if(doc.getElementById('gRelcCss'))return;var s=doc.createElement('style');s.id='gRelcCss';
    s.textContent='.gRelc{margin-top:12px;padding-top:10px;border-top:1px dashed rgba(0,0,0,.15)}'+
      '.gRelcSec{margin:10px 0 0}.gRelcSec b{display:block;font-size:14px;color:var(--gr-ink,#333)}.gRelcSec p{margin:3px 0 0;font-size:13.5px;line-height:1.6;color:#3d3830;word-break:keep-all}'+
      '.gRelcLock{display:flex;gap:8px;align-items:center;margin:7px 0;font-size:13.5px;color:#5a5346}.gRelcLock span{flex:none}'+
      '.gRelcPeek{max-height:4.8em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)}'+
      '.gRelcBuy{display:block;width:100%;margin-top:10px;min-height:50px;border-radius:14px;border:0;background:#f6c544;color:#2b2106;font-weight:900;font-size:15.5px;cursor:pointer}'+
      '.gRelcNote{margin-top:6px;font-size:12px;color:#7a7364;text-align:center;line-height:1.5}.gRelcMsg{min-height:0;margin:6px 0 0;font-size:13px;color:#8a3b12;text-align:center}'+
      '.gRelcRe{display:block;margin:8px auto 0;border:0;background:none;color:#7a705e;font-size:12.5px;text-decoration:underline;cursor:pointer}'+
      '.gRelcOwned{font-size:12px;color:#1f6b45;font-weight:800;margin-bottom:2px}';
    doc.head.appendChild(s);
  }
  function detailHTML(rel){
    if(!RELN[rel])return '';
    var secs=body(rel);if(!secs)return '';
    css();
    var titles=SEC[rel];
    if(st.owned)return '<div class="gRelc" data-relc="'+rel+'"><div class="gRelcOwned">✓ '+esc(RELN[rel])+' 궁합 상세</div>'+secs.map(function(p,i){return '<div class="gRelcSec"><b>'+titles[i][0]+' '+esc(titles[i][1])+'</b><p>'+esc(p)+'</p></div>'}).join('')+'<div class="gRelcNote">관계의 결말을 정하는 풀이가 아니라, 두 사주가 만나는 방식에 대한 참고 해석이에요.</div>'+lifeUp()+'</div>';
    if(!st.ready)return '';
    var btn=st.checking?'<div class="gRelcNote" role="status">결제 내역을 확인하고 있어요…</div>'
      :'<button type="button" class="gRelcBuy" id="relBuy" data-relbuy="'+rel+'">🔓 친구·직장·가족 상세 모두 열기 · 990원</button><p class="gRelcMsg" id="relPayMsg" role="status"></p><div class="gRelcNote">한 번 결제하면 이 두 사람의 세 관계 상세가 모두 열리고, 다시 볼 수 있어요</div>'+
       '<button type="button" class="gRelcRe" data-relcheck="1">'+(st.checkFailed?'결제 내역을 확인하지 못했어요 · 다시 확인 (추가 결제 없음)':'이미 결제했어요 · 결제 내역 다시 확인')+'</button>';
    return '<div class="gRelc" data-relc="'+rel+'"><div class="gRelcSec"><b>'+titles[0][0]+' '+esc(titles[0][1])+'</b><p class="gRelcPeek">'+esc(secs[0])+'</p></div>'+
      titles.slice(1).map(function(x){return '<div class="gRelcLock"><span>🔒 '+x[0]+'</span><b>'+esc(x[1])+'</b></div>'}).join('')+btn+'</div>';
  }
  function lifeUp(){try{return root.GuiinLifeUpsell?root.GuiinLifeUpsell.html('rel'):''}catch(_){return ''}}
  function repaint(){
    var c=cur();if(!c||!c.rel||!RELN[c.rel])return;
    try{root.guiinRelTab&&root.guiinRelTab(c.rel,true)}catch(_){}
  }
  var seq=0;
  async function pairKey(){try{if(typeof guiinPaidResourceKey==='function')return await guiinPaidResourceKey('PREMIUM_COMPAT')}catch(_){}return null} /* eslint-disable-line no-undef */
  var OWNKEY='guiin_relc_owned_v1';
  function cacheGet(){try{var a=JSON.parse(localStorage.getItem(OWNKEY)||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}
  function cacheSet(k,yes){try{var a=cacheGet().filter(function(x){return x!==k});if(yes)a.unshift(k);localStorage.setItem(OWNKEY,JSON.stringify(a.slice(0,30)))}catch(_){}}
  async function checkOwned(){
    var my=++seq,key=await pairKey();if(my!==seq)return;
    st.key=key;
    if(premiumOwned()){st.owned=true;st.checking=false;repaint();return}
    if(!key||typeof root.guiinApi!=='function'){st.checking=false;repaint();return}
    if(cacheGet().indexOf(key)>=0){st.owned=true;repaint()}
    st.checking=!st.owned;st.checkFailed=false;if(st.checking)repaint();
    var waits=[0,1500,3500];
    for(var i=0;i<waits.length;i++){
      if(waits[i])await new Promise(function(r){setTimeout(r,waits[i])});
      if(my!==seq)return;
      try{
        try{await root.GuiinMemberData&&root.GuiinMemberData.ensureServerGuest&&root.GuiinMemberData.ensureServerGuest()}catch(_){}
        var res=await root.guiinApi('/api/me/restore-summary',{method:'GET',cache:'no-store',headers:{'Accept':'application/json'}});
        if(!res.ok)throw new Error('HTTP '+res.status);
        var d=await res.json();if(!d||!d.restore)throw new Error('bad');
        var act=d.restore.activeEntitlements||[];
        var owned=act.some(function(x){return x&&x.state==='ACTIVE'&&(x.entitlement_type==='rel_compat'||x.entitlement_type==='premium_compat')&&String(x.resource_key||'')===key});
        if(my!==seq)return;
        cacheSet(key,owned);st.owned=owned;st.checking=false;repaint();
        if(owned){track('owned');afterPay()}
        return;
      }catch(_){}
    }
    if(my!==seq)return;st.checking=false;st.checkFailed=!st.owned;repaint();
  }
  function checkReady(){
    if(Date.now()-st.readyAt<300000||typeof root.guiinApi!=='function')return;
    st.readyAt=Date.now();
    try{root.guiinApi('/health',{method:'GET',headers:{'Accept':'application/json'}}).then(function(r){return r.json()}).then(function(d){
      var r=!!(d&&d.relCompatReady===true);if(r!==st.ready){st.ready=r;repaint()}
    }).catch(function(){})}catch(_){}
  }
  var AFTER='guiin_relc_after_pay';
  function afterPay(){
    var rel=null;try{rel=sessionStorage.getItem(AFTER);sessionStorage.removeItem(AFTER)}catch(_){}
    if(!rel||!RELN[rel])return;
    setTimeout(function(){try{root.guiinRelTab&&root.guiinRelTab(rel);var el=doc.querySelector('.gRel .gRelRel');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})}catch(_){}},300);
  }
  function buy(rel){
    track('buy_'+rel);
    var P=root.GuiinTossPayment;if(!P||typeof P.start!=='function'){var m=doc.getElementById('relPayMsg');if(m)m.textContent='결제 모듈을 불러오지 못했어요. 새로고침 후 다시 해 주세요.';return}
    try{sessionStorage.setItem(AFTER,rel)}catch(_){}
    P.start('REL_COMPAT','relPayMsg','relBuy');
  }
  doc.addEventListener('click',function(e){
    var b=e.target&&e.target.closest&&e.target.closest('[data-relbuy],[data-relcheck]');if(!b)return;
    if(b.hasAttribute('data-relbuy'))return buy(b.getAttribute('data-relbuy'));
    track('recheck');checkOwned();
  });
  var shown={};
  root.GuiinRelCompat={
    /* 궁합 결과가 새로 그려질 때 */
    reset:function(){st.owned=false;st.checking=false;st.checkFailed=false;st.key=null;shown={};checkReady();checkOwned();},
    refresh:function(){checkReady();checkOwned();},
    html:function(rel){var h=detailHTML(rel);if(h&&!shown[rel]){shown[rel]=1;track((st.owned?'view_':'lock_')+rel)}return h;},
    state:function(){return {owned:st.owned,ready:st.ready,checking:st.checking}},
    _body:body
  };
  root.guiinRelCompatRefresh=function(){root.GuiinRelCompat.refresh()};
})(typeof window!=='undefined'?window:globalThis);
