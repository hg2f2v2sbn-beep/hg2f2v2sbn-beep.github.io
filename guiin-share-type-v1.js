/* 12/13 사주 유형 카드 (공유·초대 개선 2단계)
 * 유형 = 일간(태어난 날의 천간) 10가지 + 세부 성향 = 가장 큰 십성 무리(GuiinTenGodShare, 평생사주 장문과 같은 계산).
 * 같은 사주는 항상 같은 유형이 나온다. 무작위·점수 없음. 사주 계산 자체는 건드리지 않는다.
 * 카드·저장 이미지에는 이름·생년월일·태어난 시간·네 기둥을 넣지 않는다. */
(function(root){
  'use strict';
  var doc=root.document;
  var HJ={'甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기','庚':'경','辛':'신','壬':'임','癸':'계'};
  /* 일간별 유형: [이름, 오행, 비유, 한 줄, 키워드 2개, 링크 slug] — 비유는 공유 문구(GUIIN_SHARE_DM)와 같다 */
  var T={
    갑:['자유로운 개척자','목','쭉쭉 뻗어 나가는 큰 나무','남이 안 간 길도 먼저 걸어가 길을 내는 사람',['추진력','정직함'],'gap'],
    을:['부드러운 카리스마','목','어디서든 뿌리내리는 덩굴','겉은 말랑해도 속은 꺾이지 않는 사람',['유연함','끈기'],'eul'],
    병:['환하게 빛나는 주인공','화','모두를 비추는 한낮의 해','있는 것만으로 분위기가 밝아지는 사람',['밝음','솔직함'],'byeong'],
    정:['따뜻한 낭만가','화','한 사람을 오래 비추는 촛불','마음 준 사람을 오래, 깊게 챙기는 사람',['다정함','집중력'],'jeong'],
    무:['흔들리지 않는 중심','토','듬직하게 버티는 큰 산','흔들려도 중심을 잡아 주는 사람',['듬직함','포용력'],'mu'],
    기:['다정한 보호자','토','무엇이든 키워 내는 밭','곁에 있는 사람을 조용히 키워 내는 사람',['세심함','실속'],'gi'],
    경:['타고난 승부사','금','결단이 빠른 단단한 쇠','정하면 끝까지 밀고 가는 사람',['결단력','의리'],'gyeong'],
    신:['고독한 완벽주의자','금','섬세하게 빛나는 보석','자기 기준이 분명하고 디테일에 강한 사람',['완벽주의','섬세함'],'sin'],
    임:['조용한 전략가','수','깊고 넓은 바다','큰 그림을 보고 흐름을 읽는 사람',['큰그림','지혜'],'im'],
    계:['섬세한 관찰자','수','조용히 스며드는 빗물','말없이 마음을 알아채는 사람',['감수성','공감력'],'gye']
  };
  /* 가장 큰 십성 무리 → 세부 성향 (1·2위가 3%p 이내면 '고르게 섞인') */
  var M={비겁:['자기 중심이 단단한','주관뚜렷'],식상:['표현력이 넘치는','표현력'],재성:['현실 감각이 뛰어난','현실감각'],관성:['책임감이 강한','책임감'],인성:['생각이 깊은','생각깊음'],_tie:['기운이 고르게 섞인','균형감']};
  /* 오행별 파스텔 (배경, 진한 글자색, 버튼색) */
  var C={목:['#eaf5ec','#1f5a43','#1f6b45'],화:['#fdeceb','#8a2f3a','#b5475a'],토:['#f8f0de','#6b4b1c','#9a6b25'],금:['#efedf6','#4a4470','#5f5799'],수:['#e8f2fa','#1d4a6e','#2f6a99']};

  function stemOf(c){var d=c&&c.pillars&&c.pillars.day;if(!d)return null;var s=d.stemH||d.stem;return HJ[s]||s;}
  function typeOf(c){
    var st=stemOf(c),t=T[st];if(!t)return null;
    var sh=null;try{sh=root.GuiinTenGodShare&&root.GuiinTenGodShare.share(c)}catch(_){}
    var m=sh?(sh.tie?M._tie:M[sh.top]):null;
    return build(st,sh?(sh.tie?'_tie':sh.top):null);
  }
  /* 12/13: 유형 키(예: eul.gs) — 이름·생일 없이 유형만으로 같은 카드를 다시 그릴 수 있게 */
  var MC={비겁:'bg',식상:'ss',재성:'jc',관성:'gs',인성:'is',_tie:'tie'},MCR={};Object.keys(MC).forEach(function(k){MCR[MC[k]]=k});
  function build(st,mk){
    var t=T[st];if(!t)return null;var m=mk?M[mk]:null;
    return {stem:st,name:t[0],el:t[1],metaphor:t[2],line:t[3],sub:m?m[0]+' '+t[0]:t[0],keywords:[t[4][0],t[4][1]].concat(m?[m[1]]:[]),slug:t[5],color:C[t[1]],top:mk&&mk!=='_tie'?mk:null,tie:mk==='_tie',key:t[5]+(mk?'.'+MC[mk]:'')};
  }
  function fromKey(key){
    var m=String(key||'').match(/^([a-z]+)(?:\.([a-z]+))?$/);if(!m)return null;
    var st=null;Object.keys(T).forEach(function(k){if(T[k][5]===m[1])st=k});
    if(!st)return null;if(m[2]&&!MCR[m[2]])return null;return build(st,m[2]?MCR[m[2]]:null);
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
  function track(name){try{root.__guiinTrack&&root.__guiinTrack.send('share',name)}catch(_){}}
  function cur(){try{return (typeof chart!=='undefined'&&chart&&chart.pillars)?chart:root.chart}catch(_){return root.chart}}

  function cardHTML(c){
    var t=typeOf(c);if(!t)return '';
    setTimeout(function(){prep(t)},300);
    return '<section class="gType" style="--gt-bg:'+t.color[0]+';--gt-ink:'+t.color[1]+';--gt-btn:'+t.color[2]+'" data-gtype="'+t.slug+'">'+
      '<div class="gTypeKick">나의 사주 유형 · '+esc(t.stem+t.el)+' 일간</div>'+
      '<img class="gTypeImg" src="home-today-penguin.webp" alt="" width="132" height="132" loading="lazy">'+
      '<h3 class="gTypeName">'+esc(t.name)+'</h3>'+
      '<div class="gTypeSub">'+esc(t.sub)+'</div>'+
      '<div class="gTypeTags">'+t.keywords.map(function(k){return '<span>#'+esc(k)+'</span>'}).join('')+'</div>'+
      '<p class="gTypeLine">“'+esc(t.line)+'”<br><small>'+esc(t.metaphor)+' 같은 사주</small></p>'+
      '<button type="button" class="gTypeBtn gTypeSave" onclick="guiinTypeSave(\'story\')">📸 인스타 스토리에 올리기</button>'+
      '<button type="button" class="gTypeBtn gTypeSend" onclick="guiinTypeSend()" style="background:#FEE500;color:#191919;border:0">💬 친구는 어떤 유형일까? 보내기</button>'+
      '<button type="button" class="gTypePost" onclick="guiinTypeSave(\'post\')">이미지로 저장 (게시글용 4:5)</button>'+
      '<div class="gTypeNote">유형은 일간과 가장 강한 십성으로 정해져요 · 같은 사주는 항상 같은 유형</div>'+
    '</section>';
  }

  /* ---------- 저장 이미지 (1080×1920 스토리 / 1080×1350 게시글) ---------- */
  var penguin=null;
  function loadPenguin(cb){
    if(penguin&&penguin.complete&&penguin.naturalWidth)return cb(penguin);
    var im=new Image();im.onload=function(){penguin=im;cb(im)};im.onerror=function(){cb(null)};im.src='home-today-penguin.webp';
  }
  function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function drawCard(t,W,H,img){
    var cv=doc.createElement('canvas');cv.width=W;cv.height=H;var ctx=cv.getContext('2d'),F='"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';
    var story=H>1500,s=story?1:0.8,cx=W/2;
    var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fffaf0');g.addColorStop(.55,t.color[0]);g.addColorStop(1,'#fffaf0');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    var y=story?190:120;
    ctx.fillStyle='#2f5d46';ctx.font='800 '+Math.round(38*s)+'px '+F;ctx.fillText('☘ 귀인사주 · MY SAJU TYPE',cx,y);
    var isz=Math.round((story?560:430));y+=story?50:30;
    if(img){ctx.save();ctx.fillStyle='rgba(255,255,255,.75)';rr(ctx,cx-isz/2-20,y-10,isz+40,isz+20,60);ctx.fill();ctx.restore();ctx.drawImage(img,cx-isz/2,y,isz,isz);}
    y+=isz+(story?110:80);
    ctx.fillStyle='#5c5446';ctx.font='700 '+Math.round(42*s)+'px '+F;ctx.fillText('나의 사주 유형은',cx,y);
    y+=story?120:95;
    ctx.fillStyle=t.color[1];var fs=t.name.length>8?(story?104:86):(story?120:98);ctx.font='900 '+fs+'px '+F;ctx.fillText(t.name,cx,y);
    y+=story?78:62;
    ctx.fillStyle='#4a453c';ctx.font='700 '+Math.round(40*s)+'px '+F;ctx.fillText(t.sub===t.name?t.metaphor+' 같은 사주':t.sub,cx,y);
    /* 키워드 3개 */
    y+=story?90:70;ctx.font='800 '+Math.round(36*s)+'px '+F;
    var tags=t.keywords.map(function(k){return '#'+k}),pad=28*s,gap=18,ws=tags.map(function(k){return ctx.measureText(k).width+pad*2}),tot=ws.reduce(function(a,b){return a+b},0)+gap*(tags.length-1),x=cx-tot/2,th=Math.round(66*s);
    tags.forEach(function(k,i){ctx.fillStyle='rgba(255,255,255,.9)';rr(ctx,x,y-th+16*s,ws[i],th,th/2);ctx.fill();ctx.fillStyle=t.color[1];ctx.fillText(k,x+ws[i]/2,y);x+=ws[i]+gap;});
    y+=story?120:90;
    ctx.fillStyle='#3d3830';ctx.font='600 '+Math.round(40*s)+'px '+F;ctx.fillText('“'+t.line+'”',cx,y);
    if(story&&t.sub!==t.name){y+=70;ctx.fillStyle='#6b6457';ctx.font='600 34px '+F;ctx.fillText(t.metaphor+' 같은 사주',cx,y);}
    /* 아래 */
    var by=H-(story?250:170);
    ctx.fillStyle=t.color[2];rr(ctx,cx-330*s,by-70*s,660*s,100*s,50*s);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='800 '+Math.round(40*s)+'px '+F;ctx.fillText('너는 어떤 사주 유형이야?',cx,by);
    ctx.fillStyle='#4a453c';ctx.font='700 '+Math.round(38*s)+'px '+F;ctx.fillText('gwiinsaju.com · 내 사주 유형 확인하기',cx,by+(story?110:85));
    return cv;
  }
  root.guiinTypeImage=function(kind,cb,tt){
    var t=tt||typeOf(cur());if(!t)return cb&&cb(null);
    loadPenguin(function(img){cb(drawCard(t,1080,kind==='post'?1350:1920,img),t)});
  };
  /* 공유창은 버튼을 누른 그 순간에 열어야 해서(아이폰), 스토리 그림을 미리 만들어 둔다 */
  var cache={};
  function prep(t,cb){
    if(!t)return;var k=t.key+':story';if(cache[k]){cb&&cb(cache[k]);return}
    root.guiinTypeImage('story',function(cv){if(!cv)return;cv.toBlob(function(b){if(b){cache[k]=b;cb&&cb(b)}},'image/png')},t);
  }
  function env(){var ua=navigator.userAgent||'';return {kakao:/KAKAOTALK/i.test(ua),insta:/Instagram/i.test(ua),inApp:/Instagram|NAVER|KAKAOTALK|FBAN|FBAV|Line\//i.test(ua),mobile:/iPhone|iPad|Android/i.test(ua),android:/Android/i.test(ua)}}
  function storyUrl(t){return 'https://gwiinsaju.com/?mystory='+t.key+'&utm_source=self&utm_medium=story_ext#home'}
  root.guiinTypeSave=function(kind,tt){
    var t=tt||typeOf(cur());if(!t){try{root.go&&root.go('saju')}catch(_){}return;}
    track(kind==='post'?'type_save_post':'type_save_story');
    var name='gwiinsaju-type-'+t.slug+(kind==='post'?'-post':'-story')+'.png';
    if(kind!=='post'&&cache[t.key+':story'])return deliver(cache[t.key+':story'],name,true,t);
    root.guiinTypeImage(kind,function(cv){if(!cv)return;cv.toBlob(function(b){if(b)deliver(b,name,kind!=='post',t)},'image/png')},t);
  };
  /* 12/14: 아이폰은 '인스타 스토리에 올리기'를 누르면 카드 그림을 복사하고 바로 인스타 스토리 카메라를 연다.
   * 인스타가 열리면 '스티커 추가(붙여넣기)' 안내가 떠서 카드가 바로 들어간다. 복사가 안 되거나 인스타가 안 열리면 기존 방식(공유창·저장)으로. */
  function isIOS(){var ua=navigator.userAgent||'';return /iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)}
  function hint(msg){
    var old=doc.getElementById('gIgHint');if(old)old.remove();
    var h=doc.createElement('div');h.id='gIgHint';h.setAttribute('role','status');
    h.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:100001;max-width:340px;width:calc(100% - 32px);background:rgba(20,20,20,.92);color:#fff;border-radius:16px;padding:14px 16px;font-size:14.5px;font-weight:700;line-height:1.5;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.3)';
    h.textContent=msg;doc.body.appendChild(h);setTimeout(function(){if(h.parentNode)h.remove()},6000);
  }
  root.guiinInstaDirect=function(blob,onFail,tag){
    tag=tag||'story';
    if(!isIOS()||!blob||!navigator.clipboard||!navigator.clipboard.write||typeof root.ClipboardItem!=='function')return false;
    var item;try{item=new root.ClipboardItem({'image/png':blob})}catch(_){return false}
    navigator.clipboard.write([item]).then(function(){
      track(tag+'_direct_copy');
      hint('카드를 복사했어요 ✨ 인스타가 열리면 위에 뜨는 "스티커 추가"를 눌러 주세요');
      var left=false,onHide=function(){if(doc.visibilityState==='hidden')left=true};
      doc.addEventListener('visibilitychange',onHide);
      setTimeout(function(){location.href='instagram://story-camera'},400);
      setTimeout(function(){doc.removeEventListener('visibilitychange',onHide);if(!left){track(tag+'_direct_noapp');onFail&&onFail()}},2600);
    }).catch(function(){track(tag+'_direct_copy_fail');onFail&&onFail()});
    return true;
  };
  function deliver(blob,name,story,t){
    var e=env(),file=null;try{file=new File([blob],name,{type:'image/png'})}catch(_){}
    if(story&&root.guiinInstaDirect(blob,function(){fallback(blob,name,story,t)},'story'))return;
    fallback(blob,name,story,t);
  }
  function fallback(blob,name,story,t){
    var e=env(),file=null;try{file=new File([blob],name,{type:'image/png'})}catch(_){}
    if(!e.inApp&&file&&navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file]}).then(function(){track(story?'story_share_done':'type_save_shared')}).catch(function(err){
        if(err&&err.name==='AbortError'){track('story_share_cancel');return}
        show(blob,story,t);
      });
      track(story?'story_share_open':'type_save_open');return;
    }
    if(e.inApp||e.mobile){show(blob,story,t);return}
    var a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;doc.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
  }
  root.guiinTypeOpenExternal=function(key){
    var t=fromKey(key);if(!t)return;track('story_open_external');
    var u=storyUrl(t);
    if(env().android)location.href='intent://'+u.replace(/^https:\/\//,'')+'#Intent;scheme=https;action=android.intent.action.VIEW;end';
    else location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(u);
  };
  root.guiinTypeOpenInsta=function(){track('story_open_insta');location.href='instagram://story-camera';};
  function show(blob,story,t){
    var e=env(),extra='';
    if(story&&t&&e.kakao)extra='<button type="button" data-ext style="margin-top:10px;min-height:48px;padding:0 22px;border-radius:999px;border:0;background:#fee500;color:#191600;font-weight:900;font-size:15px">사파리·크롬에서 바로 스토리에 올리기 ›</button>';
    else if(story&&e.insta)extra='<button type="button" data-ig style="margin-top:10px;min-height:48px;padding:0 22px;border-radius:999px;border:0;background:linear-gradient(45deg,#f9a03f,#d6336c,#7b3fe4);color:#fff;font-weight:900;font-size:15px">저장했으면 스토리 카메라 열기 ›</button>';
    var old=doc.getElementById('guiinImgView');if(old)old.remove();
    var url=URL.createObjectURL(blob),w=doc.createElement('div');w.id='guiinImgView';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(15,18,16,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
    w.innerHTML='<div style="color:#fff;font-weight:800;font-size:16px;text-align:center;line-height:1.5;margin-bottom:10px">그림을 길게 눌러 "사진에 저장"을 눌러 주세요</div>'+
      '<img alt="귀인사주 사주 유형 카드" style="max-width:100%;max-height:'+(story?'66vh':'60vh')+';border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.4);-webkit-touch-callout:default;user-select:auto">'+
      '<div style="color:#e9e4d6;font-size:13.5px;text-align:center;line-height:1.6;margin-top:10px">'+(story?'저장한 뒤 인스타그램 → 스토리 → 사진 선택에서 올리면 돼요':'저장한 사진을 친구에게 보내거나 인스타에 올려 보세요')+'</div>'+
      extra+'<button type="button" data-close style="margin-top:12px;min-height:44px;padding:0 28px;border-radius:999px;border:0;background:#fff;color:#222;font-weight:800">닫기</button>';
    w.querySelector('img').src=url;
    var close=function(){w.remove();URL.revokeObjectURL(url)};
    w.querySelector('[data-close]').addEventListener('click',close);
    var bx=w.querySelector('[data-ext]');if(bx)bx.addEventListener('click',function(){root.guiinTypeOpenExternal(t.key)});
    var bi=w.querySelector('[data-ig]');if(bi)bi.addEventListener('click',function(){root.guiinTypeOpenInsta()});w.addEventListener('click',function(e){if(e.target===w)close()});
    doc.body.appendChild(w);
  }

  /* ---------- 링크 보내기 ---------- */
  function shareText(t){return '나는 「'+t.name+'」 유형이래 · '+t.metaphor+' 같은 사주 ✨\n“'+t.line+'”\n너는 어떤 사주 유형이야? 생일만 넣으면 30초 👀';}
  root.guiinTypeShareInfo=function(c){var t=typeOf(c||cur());if(!t)return null;return {title:'나는 '+t.name+' | 귀인사주',text:shareText(t),url:'https://gwiinsaju.com/s-'+t.slug+'?utm_source=share&utm_medium=type',
    /* 12/26 카톡 카드: 12/18~25 6명이 보냈지만 받은 친구가 들어온 기록 0 → 받는 사람에게 묻는 제목 + '나도 무료로 보기' 버튼 */
    kakaoTitle:'나는 「'+t.name+'」 나왔어. 너는 무슨 유형이야? 🤔',kakaoDesc:'“'+t.line+'” · 생일만 넣으면 30초, 무료로 나와'};};
  root.guiinTypeSend=async function(){
    var info=root.guiinTypeShareInfo();if(!info)return;
    track('type_send_open');
    try{if(root.guiinShareSheet&&root.guiinShareSheet({title:info.title,text:info.text,url:info.url,kind:'type',kakaoTitle:info.kakaoTitle,kakaoDesc:info.kakaoDesc,button:'나도 무료로 보기'}))return;}catch(_){}
    try{
      if(navigator.share){await navigator.share(info);track('type_send_done');return}
      if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(info.text+'\n'+info.url);track('type_send_copy');toast('문구와 주소를 복사했어요. 친구에게 붙여 넣어 보내 주세요.');return}
      root.prompt('아래 주소를 복사해 주세요.',info.url);
    }catch(e){
      if(e&&e.name==='AbortError'){track('type_send_cancel');return}
      try{await navigator.clipboard.writeText(info.text+'\n'+info.url);track('type_send_copy');toast('문구와 주소를 복사했어요.')}catch(_){root.prompt('아래 주소를 복사해 주세요.',info.url)}
    }
  };
  function toast(m){try{if(typeof root.guiinMiniToast==='function')return root.guiinMiniToast(m)}catch(_){}try{guiinMiniToast(m)}catch(_){}}

  /* ---------- 12/13 3단계: 공유 링크로 들어온 사람 전용 첫 화면 ----------
   * s-○○ 페이지 → /?utm_source=share&utm_medium=type&utm_campaign=<slug>&from=type-<slug>#home
   * 예전 링크(utm_medium=dm)도 같은 화면. 초대 링크(?inv=)와 이미 사주를 본 사람에게는 띄우지 않는다. */
  var SLUG={};Object.keys(T).forEach(function(k){SLUG[T[k][5]]=k});
  function landSlug(){
    try{var q=new URLSearchParams(location.search);if(q.get('inv'))return null;
      var f=q.get('from')||'',m=f.match(/^type-([a-z]+)$/);if(m&&SLUG[m[1]])return m[1];
      if(q.get('utm_source')==='share'&&/^(dm|type)$/.test(q.get('utm_medium')||'')&&SLUG[q.get('utm_campaign')])return q.get('utm_campaign');
    }catch(_){}return null;
  }
  function landSeen(sl){try{var k='guiin_land_type_'+sl;if(sessionStorage.getItem(k))return true;sessionStorage.setItem(k,'1')}catch(_){}return false;}
  function landShow(sl){
    var st=SLUG[sl],t=T[st],col=C[t[1]];if(!t)return;
    var old=doc.getElementById('gLandSheet');if(old)old.remove();
    var w=doc.createElement('div');w.id='gLandSheet';w.className='gInvSheet gLand';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.style.setProperty('--gl-ink',col[1]);w.style.setProperty('--gl-btn',col[2]);w.style.setProperty('--gl-bg',col[0]);
    w.innerHTML='<div class="gInvBox"><button type="button" class="gInvX" aria-label="닫기" data-x>×</button>'+
      '<div class="gInvKick">💌 친구가 보낸 사주 유형</div>'+
      '<div class="gLandType"><img src="home-today-penguin.webp" alt="" width="96" height="96"><div><small>친구는</small><b>'+esc(t[0])+'</b><span>'+esc(t[2])+' 같은 사주</span></div></div>'+
      '<h3>친구의 사주 유형을 확인했어요.<br>당신은 어떤 유형인가요?</h3>'+
      '<input id="gLandBirth" inputmode="numeric" autocomplete="bday" maxlength="10" placeholder="생년월일 8자리 (예: 19980315)">'+
      '<div class="gInvSeg" id="gLandG"><button type="button" class="on" data-v="여">여성</button><button type="button" data-v="남">남성</button></div>'+
      '<div class="gInvMsg" id="gLandMsg"></div>'+
      '<button type="button" class="gInvGo" id="gLandGo">무료로 내 유형 보기 ›</button>'+
      '<button type="button" class="gLandCompat" id="gLandCompat">친구랑 궁합도 보기</button>'+
      '<div class="gInvNote">회원가입 없이 30초 · 태어난 시간은 몰라도 돼요</div></div>';
    doc.body.appendChild(w);doc.body.classList.add('gInvOpen');
    var close=function(){w.remove();doc.body.classList.remove('gInvOpen')};
    w.querySelector('[data-x]').addEventListener('click',function(){track('land_type_close');close()});
    w.addEventListener('click',function(e){if(e.target===w){track('land_type_close');close()}});
    w.querySelectorAll('#gLandG button').forEach(function(b){b.addEventListener('click',function(){w.querySelectorAll('#gLandG button').forEach(function(x){x.classList.toggle('on',x===b)})})});
    w.querySelector('#gLandCompat').addEventListener('click',function(){track('land_type_compat');close();try{root.go&&root.go('match')}catch(_){}});
    w.querySelector('#gLandGo').addEventListener('click',function(){
      var raw=String(doc.getElementById('gLandBirth').value||'').replace(/\D/g,''),msg=doc.getElementById('gLandMsg');
      var y=+raw.slice(0,4),mo=+raw.slice(4,6),d=+raw.slice(6,8),dt=new Date(y,mo-1,d),now=new Date();
      if(raw.length!==8||y<1900||dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d||dt>now){msg.textContent='생년월일 8자리를 정확히 넣어 주세요. 예) 19980315';return}
      var g=(w.querySelector('#gLandG .on')||{}).getAttribute?w.querySelector('#gLandG .on').getAttribute('data-v'):'여';
      track('land_type_submit');close();
      try{
        root.go&&root.go('saju');
        var set=function(id,v){var e=doc.getElementById(id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};
        set('year',y);set('month',mo);set('day',d);set('hour','');set('minute','');
        var hu=doc.getElementById('hourUnknown');if(hu&&!hu.checked){hu.checked=true;hu.dispatchEvent(new Event('change',{bubbles:true}))}
        var gb=doc.querySelector('#genderSeg button[data-v="'+g+'"]');if(gb&&!gb.classList.contains('on'))gb.click();
        var cs=doc.querySelector('#calendarSeg button[data-v="양력"]');if(cs&&!cs.classList.contains('on'))cs.click();
        if(typeof root.submitSaju==='function')root.submitSaju();
      }catch(_){}
    });
    track('land_type_view');
  }
  function landInit(){
    var sl=landSlug();if(!sl)return;
    var hasChart=false;try{var c=cur();hasChart=!!(c&&c.pillars)}catch(_){}
    if(hasChart||landSeen(sl))return;
    setTimeout(function(){if(!doc.getElementById('gInvSheet'))landShow(sl)},600);
  }
  /* 12/13: 카톡 안에서 '사파리·크롬에서 올리기'로 넘어온 경우 — 유형 키만 받아(이름·생일 없음) 공유창 버튼 하나만 보여 준다 */
  function myStoryInit(){
    var key=null;try{key=new URLSearchParams(location.search).get('mystory')}catch(_){}
    var t=fromKey(key);if(!t)return;
    try{var q=new URLSearchParams(location.search);q.delete('mystory');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q.toString():'')+location.hash)}catch(_){}
    var w=doc.createElement('div');w.id='gMyStory';w.className='gInvSheet gLand';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.style.setProperty('--gl-ink',t.color[1]);w.style.setProperty('--gl-btn',t.color[2]);w.style.setProperty('--gl-bg',t.color[0]);
    w.innerHTML='<div class="gInvBox"><button type="button" class="gInvX" aria-label="닫기" data-x>×</button>'+
      '<div class="gInvKick">📸 내 사주 유형 카드</div><h3>「'+esc(t.name)+'」 카드를<br>인스타 스토리에 올려 보세요</h3>'+
      '<div class="gMyPrev"><img alt="사주 유형 카드 미리보기"></div>'+
      '<button type="button" class="gInvGo" data-go>📸 인스타 스토리에 올리기</button>'+
      '<div class="gInvNote">공유창에서 Instagram → 스토리를 누르면 돼요</div></div>';
    doc.body.appendChild(w);doc.body.classList.add('gInvOpen');
    var close=function(){w.remove();doc.body.classList.remove('gInvOpen')};
    w.querySelector('[data-x]').addEventListener('click',close);
    prep(t,function(b){var im=w.querySelector('.gMyPrev img');if(im)im.src=URL.createObjectURL(b)});
    w.querySelector('[data-go]').addEventListener('click',function(){root.guiinTypeSave('story',t)});
    track('story_external_view');
  }
  root.GuiinTypeFromKey=fromKey;
  if(doc.readyState==='complete')myStoryInit();else root.addEventListener('load',myStoryInit);
  root.guiinLandType=landShow;
  if(doc.readyState==='complete')landInit();else root.addEventListener('load',landInit);

  root.GuiinType={of:typeOf,cardHTML:cardHTML,TYPES:T};
  root.guiinTypeCardHTML=cardHTML;
  /* 기존 '스토리 카드' 버튼도 같은 유형 카드로 (이미지 디자인 하나로 통일) */
  root.guiinSaveStoryCard=function(){root.guiinTypeSave('story')};

  /* 12/16: '넌 이런 사람이야' 무료 성격 칸 바로 아래에 친구 유형 물어보기 버튼(카톡 공유 창으로 연결).
     맨 아래 유형 카드까지 내려가는 손님이 거의 없어서, 공감하는 순간에 보내기를 보여 준다. 이름·생일은 보내지 않는다. */
  (function(){
    var seen=false;
    function place(){
      var res=doc.getElementById('result');if(!res)return;
      var g=res.querySelector('.gptrCard .gptrGlance');if(!g||!g.parentNode)return;
      if(g.parentNode.querySelector('.gTypeAsk'))return;
      var t=typeOf(cur());if(!t)return;
      /* 12/20: 바로 아래 '보내면 열려요' 칸과 노란 버튼이 두 개 겹쳐 보였다. 잠긴 칸이 있으면 이 버튼 하나로 합친다(보내면 그 칸도 열림) */
      var unl=g.parentNode.querySelector('[data-gptr-unlock]');
      var box=doc.createElement('div');box.className='gTypeAsk';
      box.style.cssText='margin:12px 0 6px;padding:14px 14px 12px;border-radius:16px;background:#fffbe6;border:1px solid #f3e3a0;text-align:center';
      box.innerHTML='<div style="font-size:14px;line-height:1.5;color:#3a3128;font-weight:800">나는 「'+esc(t.name)+'」 유형 😳<br><span style="font-weight:700;color:#6d6259">친구는 어떤 유형일까?</span></div>'
        +'<button type="button" style="margin-top:10px;width:100%;min-height:48px;border:0;border-radius:12px;background:#FEE500;color:#191919;font-weight:900;font-size:15px">💬 친구한테 보내서 비교하기</button>'
        +(unl?'<div style="margin-top:7px;font-size:13px;font-weight:800;color:#7a5a12">🎁 보내면 아래 🔒 칸 하나가 바로 열려요</div>':'')
        +'<div style="margin-top:6px;font-size:12px;color:#8a7f75">이름·생년월일은 보내지 않아요</div>';
      box.querySelector('button').addEventListener('click',function(){track('type_ask_tap');var u=res.querySelector('.gptrCard [data-gptr-unlock]');if(u){u.click();return;}try{root.guiinTypeSend()}catch(_){}});
      if(unl){var ub=unl.querySelector('b');if(ub)ub.textContent='👆 위 버튼으로 친구에게 보내면 열려요';}
      /* 실제로 화면에 보였는지 따로 센다 (type_ask_seen은 상자를 만든 시점이라 실제보다 많이 잡힘) */
      try{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){track('type_ask_view');io.disconnect();}})},{threshold:0.6});io.observe(box);}catch(_){}
      g.parentNode.insertBefore(box,g.nextSibling);
      if(!seen){seen=true;track('type_ask_seen');}
    }
    function start(){
      var res=doc.getElementById('result');if(!res)return;
      var pending=false;
      new MutationObserver(function(){if(pending)return;pending=true;setTimeout(function(){pending=false;place()},120)}).observe(res,{childList:true,subtree:true});
      place();
    }
    if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});else start();
  })();
})(typeof window!=='undefined'?window:globalThis);
