/* 12/13 궁합 결과 관계 유형 카드 (공유·초대 개선 4단계)
 * 이미 계산된 궁합 근거(두 사람 일간 오행의 상생·상극·같은 오행, 일간 천간합, 일지 육합, 오행 분포 차이)로만 정한다.
 * 같은 두 사주는 항상 같은 유형. 점수는 기존 궁합 지수를 그대로 쓰고 새 점수를 만들지 않는다.
 * 관계의 성공·실패를 단정하지 않는다. 카드·이미지에 이름·생년월일을 넣지 않는다. */
(function(root){
  'use strict';
  var doc=root.document;
  var HJ={'甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기','庚':'경','辛':'신','壬':'임','癸':'계'};
  var EL={갑:'목',을:'목',병:'화',정:'화',무:'토',기:'토',경:'금',신:'금',임:'수',계:'수'};
  var GEN={목:'화',화:'토',토:'금',금:'수',수:'목'};
  var CTRL={목:'토',토:'수',수:'화',화:'금',금:'목'};
  var HAP={갑:'기',기:'갑',을:'경',경:'을',병:'신',신:'병',정:'임',임:'정',무:'계',계:'무'};
  var NAT={목:'나무',화:'불',토:'흙',금:'쇠',수:'물'};
  /* [이름, 한 줄, 키워드 3, 색(배경, 글자, 버튼)] */
  var R={
    pull:['강하게 끌리는 인연','처음부터 서로에게 자연스럽게 눈이 가는 조합',['끌림','첫인상','설렘'],['#fdeaf0','#9b2c55','#c0406e']],
    grow:['서로를 성장시키는 인연','한 사람이 다른 사람의 힘을 살려 주는 조합',['함께성장','응원','상생'],['#eaf5ec','#1f5a43','#1f6b45']],
    ease:['친구처럼 편안한 인연','말하지 않아도 리듬이 비슷해 편안한 조합',['편안함','공감','친구같은'],['#e8f2fa','#1d4a6e','#2f6a99']],
    fill:['서로에게 없는 부분을 채워주는 인연','서로 다른 강점이 빈자리를 메워 주는 조합',['보완','다름의매력','역할분담'],['#f8f0de','#6b4b1c','#9a6b25']],
    tune:['다른 듯 닮아가는 인연','처음엔 다르지만 맞춰 갈수록 닮아 가는 조합',['조율','배움','닮아감'],['#efedf6','#4a4470','#5f5799']]
  };
  /* 12/28 관계별로 보기: 점수는 기존 궁합 지수(m.love/personality/money/future)를 그대로 쓴다. 새 계산 없음 */
  var REL=[
    {k:'love',n:'연인',ic:'💞',m:'love',lab:'연애·끌림'},
    {k:'friend',n:'친구',ic:'🤝',m:'personality',lab:'성격·대화'},
    {k:'work',n:'직장·동업',ic:'💼',m:'money',lab:'돈·생활'},
    {k:'family',n:'가족',ic:'🏠',m:'future',lab:'오래 맞춰 가기'}
  ];
  var RL={
    friend:{pull:'만나면 금방 친해지는 사이. 같이 있으면 분위기가 살아나요.',grow:'서로 응원해 주는 친구. 힘들 때 먼저 떠오르는 사이예요.',ease:'말 안 해도 통하는 편한 친구. 오래 가는 사이예요.',fill:'성격은 달라도 서로 모르는 걸 알려 주는 친구예요.',tune:'처음엔 어색해도 겪을수록 깊어지는 친구예요.'},
    work:{pull:'아이디어가 잘 붙는 사이. 일을 처음 시작할 때 힘이 나요.',grow:'한 사람이 이끌고 한 사람이 받쳐 주면 성과가 나는 조합이에요.',ease:'일하는 속도가 비슷해 손발이 잘 맞아요. 역할을 나누면 더 좋아요.',fill:'잘하는 일이 달라 역할 분담이 잘 되는 조합이에요.',tune:'방식이 달라 처음엔 부딪혀도, 규칙을 정해 두면 오래 갈 수 있어요.'},
    family:{pull:'정이 깊고 서로 챙기는 사이예요.',grow:'한쪽이 다른 쪽을 키워 주는 사이. 고마움을 말로 표현하면 더 좋아요.',ease:'닮은 점이 많아 편하지만, 서로를 당연하게 여기지 않는 게 중요해요.',fill:'서로 다른 점이 집안의 빈자리를 채워 줘요.',tune:'생각이 달라 부딪힐 때가 있지만 대화할수록 가까워져요.'}
  };
  var lastM=null,curRel='love';
  function relOf(k){for(var i=0;i<REL.length;i++)if(REL[i].k===k)return REL[i];return REL[0]}
  function relScore(r){var v=lastM&&Number(lastM[r.m]);return isFinite(v)&&v>0?Math.round(v):null}
  function relLine(r,t){return r.k==='love'?t.line:((RL[r.k]||{})[t.key]||'')}
  function relBody(r,t){var sc=relScore(r);
    return '<div class="gRelRelHead">'+r.ic+' '+esc(j(r.n,'으로','로'))+' 보면'+(sc?' <b>'+sc+'점</b>':'')+'</div>'+
      '<p class="gRelRelLine">'+esc(relLine(r,t))+'</p>'+(sc?'<div class="gRelRelSub">'+esc(r.lab)+' 지수 기준</div>':'');}
  function relHTML(t){
    return '<div class="gRelRel" data-polish-skip="1"><div class="gRelRelKick">관계별로 보기 · 친구·동료·가족도 볼 수 있어요</div>'+
      '<div class="gRelRelTabs" role="tablist">'+REL.map(function(r){return '<button type="button" role="tab" data-rel="'+r.k+'" aria-selected="'+(r.k==='love')+'"'+(r.k==='love'?' class="on"':'')+' onclick="guiinRelTab(\''+r.k+'\')">'+r.ic+' '+esc(r.n)+'</button>'}).join('')+'</div>'+
      '<div class="gRelRelBody">'+relBody(REL[0],t)+'</div></div>';
  }
  function relCss(){
    if(doc.getElementById('gRelRelCss'))return;var st=doc.createElement('style');st.id='gRelRelCss';
    st.textContent='.gRelRel{margin:14px 0 12px;padding:12px;border-radius:14px;background:rgba(255,255,255,.75);text-align:left}'+
      '.gRelRelKick{font-size:12.5px;font-weight:800;color:var(--gr-ink,#333);margin-bottom:8px}'+
      '.gRelRelTabs{display:flex;gap:6px;flex-wrap:wrap}.gRelRelTabs button{flex:1 1 auto;min-height:38px;padding:0 10px;border-radius:999px;border:1.5px solid var(--gr-btn,#666);background:#fff;color:var(--gr-ink,#333);font-weight:800;font-size:13px;cursor:pointer}'+
      '.gRelRelTabs button.on{background:var(--gr-btn,#666);color:#fff}'+
      '.gRelRelBody{margin-top:10px}.gRelRelHead{font-size:15px;font-weight:900;color:var(--gr-ink,#333)}.gRelRelHead b{color:#c0392b}'+
      '.gRelRelLine{margin:4px 0 0;font-size:14px;line-height:1.55;color:#3d3830;word-break:keep-all}.gRelRelSub{margin-top:2px;font-size:11.5px;color:#7a7364}';
    doc.head.appendChild(st);
  }
  /* 12/28 관계 궁합 상세(990원): 친구·직장·가족 탭 아래에 상세/잠금을 붙인다 */
  function extra(k){try{return root.GuiinRelCompat&&k!=='love'?root.GuiinRelCompat.html(k)||'':''}catch(_){return ''}}
  root.guiinRelTab=function(k,quiet){
    var t=last;if(!t)return;var r=relOf(k);curRel=r.k;
    var box=doc.querySelector('.gRel .gRelRel');if(!box)return;
    box.querySelectorAll('[data-rel]').forEach(function(b){var on=b.getAttribute('data-rel')===r.k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
    var body=box.querySelector('.gRelRelBody');if(body)body.innerHTML=relBody(r,t)+extra(r.k);
    var send=doc.querySelector('.gRel .gRelSend');if(send){var bn=send.getAttribute('data-bn')||'상대방';send.textContent='💌 '+bn+'님에게 우리 '+(r.k==='love'?'':r.n+' ')+'궁합 보내기';}
    if(!quiet)track('rel_tab_'+r.k);
  };
  /* 받침에 따라 조사 고르기 (과/와, 이/가, 을/를, 은/는) */
  function j(w,a,b){var c=String(w).charCodeAt(String(w).length-1);var has=c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0;return w+(has?a:b);}
  function stem(c){var d=c&&c.pillars&&c.pillars.day;if(!d)return null;var s=d.stemH||d.stem;return HJ[s]||s;}
  function typeOf(a,b,m){
    var sa=stem(a),sb=stem(b);if(!EL[sa]||!EL[sb])return null;
    var ea=EL[sa],eb=EL[sb],q=(m&&m.q)||{},dist=Number(m&&m.distance||0),key,why;
    if(HAP[sa]===sb){key='pull';why=j(sa+ea,'과','와')+' '+j(sb+eb,'은','는')+' 천간합 — 두 일간이 서로를 끌어당기는 짝이에요.';}
    else if(q.dayRel==='육합'){key='pull';why='두 사람의 일지가 육합 — 생활 속에서 자연스럽게 손발이 맞는 짝이에요.';}
    else if(GEN[ea]===eb||GEN[eb]===ea){var g=GEN[ea]===eb?[sa+ea,sb+eb,NAT[ea],NAT[eb]]:[sb+eb,sa+ea,NAT[eb],NAT[ea]];key='grow';why=j(g[0],'과','와')+' '+g[1]+': '+j(g[2],'이','가')+' '+j(g[3],'을','를')+' 살려 주는 상생 관계예요.';}
    else if(ea===eb){key='ease';why='두 사람 모두 '+NAT[ea]+'('+ea+') 일간 — 기질의 결이 같아 편안한 관계예요.';}
    else if(dist>=60||q.oppositeTemp){key='fill';why=j(sa+ea,'과','와')+' '+j(sb+eb,'은','는')+' 서로 다른 기운 — 한쪽에 부족한 오행을 다른 쪽이 갖고 있어요.';}
    else{key='tune';why=j(sa+ea,'과','와')+' '+j(sb+eb,'은','는')+' 서로를 조이는 상극 관계 — 부딪히며 맞춰 갈수록 닮아 가는 짝이에요.';}
    var r=R[key];
    return {key:key,name:r[0],line:r[1],keywords:r[2],color:r[3],why:why,score:m&&m.score,caution:q.dayRel==='충'?'일지 충이 있어 생활 리듬이 다를 때는 서운함이 크게 느껴질 수 있어요.':''};
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
  function track(n){try{root.__guiinTrack&&root.__guiinTrack.send('share',n)}catch(_){}}
  var last=null,lastA=null,lastB=null;
  function cardHTML(a,b,m){
    var t=typeOf(a,b,m);last=t;lastM=m||null;lastA=a;lastB=b;curRel='love';if(!t)return '';try{setTimeout(function(){root.GuiinRelCompat&&root.GuiinRelCompat.reset()},0)}catch(_){}var bn=esc((b&&b.input&&b.input.name)||'상대방');relCss();
    setTimeout(function(){prep(t)},300);
    return '<section class="gRel card" style="--gr-bg:'+t.color[0]+';--gr-ink:'+t.color[1]+';--gr-btn:'+t.color[2]+'" data-grel="'+t.key+'">'+
      '<div class="gRelKick">우리의 인연 유형</div><h3 class="gRelName">'+esc(t.name)+'</h3>'+
      '<div class="gRelTags">'+t.keywords.map(function(k){return '<span>#'+esc(k)+'</span>'}).join('')+'</div>'+
      '<p class="gRelLine">“'+esc(t.line)+'”</p><p class="gRelWhy">'+esc(t.why)+(t.caution?'<br><small>'+esc(t.caution)+'</small>':'')+'</p>'+
      relHTML(t)+
      '<button type="button" class="gRelBtn gRelSend" data-bn="'+bn+'" onclick="guiinRelSend(\'card\')">💌 '+bn+'님에게 우리 궁합 보내기</button>'+
      '<button type="button" class="gRelBtn gRelSave" onclick="guiinRelSave()">📸 인스타 스토리에 올리기</button>'+
      '<div class="gRelNote">관계의 결말을 정하는 점수가 아니라, 두 사주가 만나는 방식에 대한 참고 해석이에요.</div></section>';
  }
  /* ---------- 이미지 1080×1920 ---------- */
  var art=null;
  function loadArt(cb){if(art&&art.complete&&art.naturalWidth)return cb(art);var im=new Image();im.onload=function(){art=im;cb(im)};im.onerror=function(){cb(null)};im.src='guiin-compat-friends.webp';}
  function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function draw(t,img){
    var W=1080,H=1920,cv=doc.createElement('canvas');cv.width=W;cv.height=H;var ctx=cv.getContext('2d'),F='"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif',cx=W/2;
    var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fffaf0');g.addColorStop(.55,t.color[0]);g.addColorStop(1,'#fffaf0');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';
    ctx.fillStyle='#2f5d46';ctx.font='800 38px '+F;ctx.fillText('귀인사주 · 우리 궁합',cx,190);
    if(img){var iw=620,ih=Math.round(iw*img.naturalHeight/img.naturalWidth);if(ih>560){ih=560;iw=Math.round(ih*img.naturalWidth/img.naturalHeight)}ctx.save();rr(ctx,cx-iw/2,250,iw,ih,48);ctx.clip();ctx.drawImage(img,cx-iw/2,250,iw,ih);ctx.restore();}
    var y=900;
    ctx.fillStyle='#5c5446';ctx.font='700 42px '+F;ctx.fillText('우리의 인연 유형은',cx,y);
    y+=118;ctx.fillStyle=t.color[1];var fs=t.name.length>11?84:(t.name.length>9?96:110);ctx.font='900 '+fs+'px '+F;
    if(t.name.length>11){var parts=t.name.split(' '),half=Math.ceil(parts.length/2);ctx.fillText(parts.slice(0,half).join(' '),cx,y);y+=fs+14;ctx.fillText(parts.slice(half).join(' '),cx,y);}else ctx.fillText(t.name,cx,y);
    if(t.score>=80){y+=110;ctx.fillStyle='#c0392b';ctx.font='900 92px '+F;ctx.fillText('♥ '+t.score+'점',cx,y);ctx.fillStyle='#7a7364';ctx.font='600 30px '+F;ctx.fillText('귀인사주 참고 궁합 지수',cx,y+50);y+=50;}
    y+=100;ctx.font='800 36px '+F;
    var tags=t.keywords.map(function(k){return '#'+k}),pad=28,gap=18,ws=tags.map(function(k){return ctx.measureText(k).width+pad*2}),tot=ws.reduce(function(a,b){return a+b},0)+gap*(tags.length-1),x=cx-tot/2;
    tags.forEach(function(k,i){ctx.fillStyle='rgba(255,255,255,.9)';rr(ctx,x,y-50,ws[i],66,33);ctx.fill();ctx.fillStyle=t.color[1];ctx.fillText(k,x+ws[i]/2,y);x+=ws[i]+gap;});
    y+=110;ctx.fillStyle='#3d3830';ctx.font='600 40px '+F;ctx.fillText('“'+t.line+'”',cx,y);
    var by=H-250;ctx.fillStyle=t.color[2];rr(ctx,cx-330,by-70,660,100,50);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='800 40px '+F;ctx.fillText('우리는 어떤 인연일까?',cx,by);
    ctx.fillStyle='#4a453c';ctx.font='700 38px '+F;ctx.fillText('gwiinsaju.com · 우리 궁합 보기',cx,by+110);
    return cv;
  }
  var cache={};
  function prep(t,cb){if(!t)return;var k=t.key+':'+t.score;if(cache[k]){cb&&cb(cache[k]);return}loadArt(function(img){draw(t,img).toBlob(function(b){if(b){cache[k]=b;cb&&cb(b)}},'image/png')})}
  root.guiinRelImage=function(cb){var t=last;if(!t)return cb(null);loadArt(function(img){cb(draw(t,img),t)})};
  root.guiinRelSave=function(){
    var t=last;if(!t)return;track('rel_save_story');
    var k=t.key+':'+t.score,name='gwiinsaju-compat-'+t.key+'.png';
    var go=function(b){deliver(b,name)};
    if(cache[k])return go(cache[k]);prep(t,go);
  };
  function deliver(blob,name){
    if(root.guiinInstaDirect&&root.guiinInstaDirect(blob,function(){fallback(blob,name)},'rel'))return;
    fallback(blob,name);
  }
  function fallback(blob,name){
    var ua=navigator.userAgent||'',inApp=/Instagram|NAVER|KAKAOTALK|FBAN|FBAV|Line\//i.test(ua),file=null;try{file=new File([blob],name,{type:'image/png'})}catch(_){}
    if(!inApp&&file&&navigator.canShare&&navigator.canShare({files:[file]})){track('rel_share_open');navigator.share({files:[file]}).then(function(){track('rel_share_done')}).catch(function(e){if(e&&e.name==='AbortError'){track('rel_share_cancel');return}view(blob)});return}
    if(inApp||/iPhone|iPad|Android/i.test(ua))return view(blob);
    var a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;doc.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
  }
  function view(blob){
    var old=doc.getElementById('guiinImgView');if(old)old.remove();
    var url=URL.createObjectURL(blob),w=doc.createElement('div');w.id='guiinImgView';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(15,18,16,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
    var ig=/Instagram/i.test(navigator.userAgent||'');
    w.innerHTML='<div style="color:#fff;font-weight:800;font-size:16px;text-align:center;line-height:1.5;margin-bottom:10px">그림을 길게 눌러 "사진에 저장"을 눌러 주세요</div><img alt="우리 궁합 카드" style="max-width:100%;max-height:64vh;border-radius:12px;-webkit-touch-callout:default"><div style="color:#e9e4d6;font-size:13.5px;text-align:center;line-height:1.6;margin-top:10px">저장한 뒤 인스타그램 → 스토리 → 사진 선택에서 올리면 돼요</div>'+
      (ig?'<button type="button" data-ig style="margin-top:10px;min-height:48px;padding:0 22px;border-radius:999px;border:0;background:linear-gradient(45deg,#f9a03f,#d6336c,#7b3fe4);color:#fff;font-weight:900;font-size:15px">저장했으면 스토리 카메라 열기 ›</button>':'')+
      '<button type="button" data-close style="margin-top:12px;min-height:44px;padding:0 28px;border-radius:999px;border:0;background:#fff;color:#222;font-weight:800">닫기</button>';
    w.querySelector('img').src=url;var close=function(){w.remove();URL.revokeObjectURL(url)};
    w.querySelector('[data-close]').addEventListener('click',close);w.addEventListener('click',function(e){if(e.target===w)close()});
    var bi=w.querySelector('[data-ig]');if(bi)bi.addEventListener('click',function(){track('rel_open_insta');location.href='instagram://story-camera'});
    doc.body.appendChild(w);
  }
  /* ---------- 결과 보내기 (이름·생일 없이 유형과 점수만) ---------- */
  root.guiinRelSend=async function(src){
    var t=last;if(!t)return;
    var R0=relOf(curRel),rs=relScore(R0),isL=R0.k==='love';
    var info={title:'우리는 '+t.name+' | 귀인사주',text:(isL?'우리 궁합은 「'+t.name+'」'+(t.score>=80?' ♥'+t.score+'점':'')+'이래 💞\n“'+t.line+'”\n너희는 어떤 인연이야? 두 사람 생일만 넣으면 돼요 👀':'우리 '+R0.n+' 궁합'+(rs?' '+rs+'점':'')+'이래 '+R0.ic+'\n“'+relLine(R0,t)+'”\n너도 친구·동료랑 궁합 봐 봐. 두 사람 생일만 넣으면 돼요 👀'),url:'https://gwiinsaju.com/?utm_source=share&utm_medium=compat&utm_campaign='+t.key+(isL?'':'_'+R0.k)+'#match'};
    track('rel_send_open');if(!isL)track('rel_send_rel_'+R0.k);if(src)track('rel_send_open_'+String(src).slice(0,8));
    try{if(root.guiinShareSheet&&root.guiinShareSheet({title:info.title,text:info.text,url:info.url,kind:'rel',kakaoTitle:isL?'우리 궁합은 「'+t.name+'」이래 💞':'우리 '+R0.n+' 궁합'+(rs?' '+rs+'점':'')+'이래 '+R0.ic,button:'우리 궁합 보기'}))return;}catch(_){}
    try{
      if(navigator.share){await navigator.share(info);track('rel_send_done');return}
      if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(info.text+'\n'+info.url);track('rel_send_copy');toast('문구와 주소를 복사했어요. 붙여 넣어 보내 주세요.');return}
      root.prompt('아래 주소를 복사해 주세요.',info.url);
    }catch(e){if(e&&e.name==='AbortError'){track('rel_send_cancel');return}try{await navigator.clipboard.writeText(info.text+'\n'+info.url);track('rel_send_copy');toast('문구와 주소를 복사했어요.')}catch(_){root.prompt('아래 주소를 복사해 주세요.',info.url)}}
  };
  function toast(m){try{if(typeof root.guiinMiniToast==='function')return root.guiinMiniToast(m)}catch(_){}}
  root.GuiinCompatType={of:typeOf,TYPES:R,cur:function(){return last?{t:last,m:lastM,a:lastA,b:lastB,rel:curRel}:null}};
  root.guiinCompatTypeHTML=cardHTML;
})(typeof window!=='undefined'?window:globalThis);
