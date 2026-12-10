/* GUIIN · 우리 아이 기질 v1 — 2026-12-10
 * 부모가 아이 생년월일을 넣으면 기존 사주 엔진(GuiinSaju.calculate)으로 계산해 기질을 쉬운 말로 보여 준다.
 * - 무료: 타고난 기질, 강점 3가지, 이럴 때 칭찬해 주세요, 공유 카드
 * - 990원(KID_TEMPERAMENT, 이용권 kid_temperament): 공부 스타일·예민해질 때·친구 관계·진로 방향·채워 주면 좋은 놀이
 *   서버 /health 의 kidReportReady:true 일 때만 결제 버튼을 보인다(상품 줄이 DB에 없으면 버튼 없음).
 * - 사주 계산 로직은 바꾸지 않는다. 아이 생년월일은 무료 화면에서는 서버로 보내지 않는다(결제할 때만 명식 키를 만든다).
 * - 아이를 단정하지 않는다: 모든 문장은 '경향'과 '부모가 해 볼 일'로 쓴다. */
(function(root){
'use strict';
var KEY='guiin_kid_last_v1',RULE='paid-lifetime-resource-v1';
var HJ={'甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기','庚':'경','辛':'신','壬':'임','癸':'계'};
var EL_COLOR={목:'#3f8f5a',화:'#d4553a',토:'#b8862b',금:'#7c828c',수:'#2f6fa8'};

/* 일간별 아이 기질 */
var DM={
 갑:{img:'gap',el:'목',ani:'청설모',type:'곧게 자라는 새싹형',one:'하고 싶은 게 생기면 끝까지 밀고 나가는 아이',
  temper:'한번 마음먹은 일은 누가 말려도 해 보려는 힘이 있어요. 칭찬보다 "네가 정해 봐"라는 말에 더 신이 나고, 자기 몫이 생기면 책임감도 커져요. 대신 억지로 방향을 꺾으면 고집으로 버틸 수 있어요.',
  strong:'스스로 목표를 세우고 밀고 나가는 힘',praise:'결과보다 "끝까지 해낸 것"을 콕 집어 칭찬해 주세요. "네가 정한 대로 해냈네"가 가장 잘 통해요.',
  stress:'자기 방식이 막히면 말수가 줄고 고집이 세져요. 이때는 정답을 알려 주기보다 고를 수 있는 길을 두세 개 보여 주세요.',
  friend:'무리에서 앞장서는 역할을 자주 맡아요. 친구가 자기 뜻을 안 따라 주면 서운해할 수 있어서, "친구는 어떻게 하고 싶대?"를 물어보는 연습이 도움이 돼요.'},
 을:{img:'eul',el:'목',ani:'달팽이',type:'둘레를 살피는 덩굴형',one:'분위기를 금방 읽고 맞춰 주는 아이',
  temper:'처음 가는 곳에서는 조금 지켜본 뒤 움직여요. 주변 사람 기분을 빨리 알아채서 눈치가 빠르다는 말을 듣고, 친한 사람이 곁에 있을 때 훨씬 대담해져요.',
  strong:'사람과 분위기를 읽는 섬세한 감각',praise:'"친구 마음을 알아챘구나"처럼 배려한 순간을 짚어 주세요. 자기가 한 행동이 누군가에게 닿았다는 걸 알면 자신감이 커져요.',
  stress:'싫어도 싫다고 말을 못 하고 참다가 한꺼번에 울음이 터질 수 있어요. 평소에 "싫은 건 말해도 돼"를 자주 들려주세요.',
  friend:'한두 명과 깊게 친해지는 편이에요. 단짝이 생기면 안정되고, 단짝과 틀어지면 오래 마음에 담아 둬요.'},
 병:{img:'byeong',el:'화',ani:'병아리',type:'환하게 비추는 햇살형',one:'어디서든 분위기를 밝히는 아이',
  temper:'기분이 얼굴에 바로 드러나고, 좋아하는 일엔 온몸으로 반응해요. 사람들 앞에 서는 걸 겁내지 않고 칭찬을 받으면 더 크게 피어나요. 대신 관심이 금방 옮겨 가서 마무리가 약할 수 있어요.',
  strong:'사람들 앞에서 자기를 표현하는 용기',praise:'발표하거나 먼저 손든 순간을 크게 칭찬해 주세요. 그다음엔 "마지막까지 정리한 것"도 같이 칭찬해서 끝맺는 힘을 키워 주세요.',
  stress:'관심을 못 받는다고 느끼면 일부러 더 크게 행동하거나 떼를 써요. 짧게라도 눈을 맞추고 이야기를 들어 주는 시간이 가장 빨리 진정시켜요.',
  friend:'친구를 쉽게 사귀고 무리를 즐거워해요. 여러 친구와 두루 어울리지만, 서운한 말을 들으면 크게 상처받을 수 있어요.'},
 정:{img:'jeong',el:'화',ani:'반딧불이',type:'은은하게 빛나는 촛불형',one:'좋아하는 것에 조용히 깊게 빠지는 아이',
  temper:'겉으로는 차분해 보여도 속에 하고 싶은 게 많아요. 좋아하는 것 하나에 오래 집중하고, 가까운 사람을 세심하게 챙겨요. 마음에 상처가 나면 말 대신 혼자 삭이는 편이에요.',
  strong:'한 가지에 오래 몰입하는 집중력',praise:'"이걸 이렇게 오래 했어?"처럼 몰입한 시간을 알아봐 주세요. 결과물을 보여 줄 때 진지하게 봐 주는 것만으로도 큰 힘이 돼요.',
  stress:'속상한 걸 말로 안 하고 표정이 굳어요. "무슨 일 있어?"보다 같이 걷거나 그림 그리면서 옆에 있어 주면 먼저 이야기를 꺼내요.',
  friend:'마음 맞는 친구 몇 명과 오래 가요. 친구를 잘 챙기지만 그만큼 돌려받지 못하면 혼자 서운해해요.'},
 무:{img:'mu',el:'토',ani:'어린 곰',type:'든든하게 버티는 산형',one:'느긋하지만 한번 맡으면 묵직하게 해내는 아이',
  temper:'서두르지 않고 자기 속도로 움직여요. 낯선 변화엔 시간이 걸리지만, 익숙해지면 누구보다 꾸준해요. 친구들이 기대는 든든한 아이로 자라기 쉬워요.',
  strong:'흔들리지 않고 꾸준히 해내는 힘',praise:'"매일 했구나"처럼 꾸준함을 칭찬해 주세요. 빨리 한 것보다 오래 지킨 것을 알아주면 더 단단해져요.',
  stress:'갑자기 계획이 바뀌거나 재촉받으면 그 자리에 멈춰 버려요. 바뀌는 일정은 미리 알려 주고 준비할 시간을 주세요.',
  friend:'친구 수보다 오래 사귄 친구를 소중히 해요. 다툼이 생기면 크게 따지지 않고 묵묵히 넘어가는 편이에요.'},
 기:{img:'gi',el:'토',ani:'두더지',type:'차곡차곡 가꾸는 텃밭형',one:'꼼꼼하게 챙기고 돌보는 걸 좋아하는 아이',
  temper:'작은 것도 꼼꼼히 챙기고, 동생이나 친구를 돌보는 걸 좋아해요. 정리된 환경에서 마음이 편해지고, 해야 할 일을 차근차근 쌓아 가는 힘이 있어요.',
  strong:'꼼꼼하게 챙기고 돌보는 마음',praise:'"덕분에 도움이 됐어"처럼 챙겨 준 행동이 누군가에게 쓸모 있었다는 걸 말해 주세요.',
  stress:'걱정이 많아지면 같은 걸 여러 번 확인하거나 잠들기 어려워해요. 내일 할 일을 같이 적어 두면 마음이 놓여요.',
  friend:'친구를 잘 챙겨서 고마운 친구로 기억돼요. 다만 거절을 어려워해서 싫은 부탁도 들어줄 수 있어요.'},
 경:{img:'gyeong',el:'금',ani:'어린 호랑이',type:'단단하게 벼리는 강철형',one:'옳고 그름이 분명하고 승부욕이 강한 아이',
  temper:'좋고 싫음, 맞고 틀림이 분명해요. 몸을 움직이는 활동이나 이기고 지는 놀이에서 힘이 나고, 약속을 지키는 걸 중요하게 여겨요. 말투가 직설적이라 오해를 사기도 해요.',
  strong:'결단력과 몸으로 부딪혀 보는 용기',praise:'졌을 때 다시 도전한 순간을 칭찬해 주세요. "약속 지켰네"도 이 아이에게 아주 큰 칭찬이에요.',
  stress:'억울하다고 느끼면 크게 화를 내요. 먼저 "억울했구나"로 마음을 받아 준 다음 규칙을 이야기하면 금방 풀려요.',
  friend:'같이 뛰어노는 친구와 잘 맞아요. 규칙을 안 지키는 친구에게는 바로 말해서 다툼이 생기기도 해요.'},
 신:{img:'sin',el:'금',ani:'까치',type:'반짝이는 보석형',one:'예민한 감각으로 작은 차이를 알아채는 아이',
  temper:'옷감, 소리, 맛 같은 작은 차이를 잘 알아채요. 마음에 드는 것과 아닌 것이 분명하고, 잘하고 싶은 마음이 커서 실수에 속상해해요. 칭찬을 받으면 눈에 띄게 밝아져요.',
  strong:'작은 차이를 알아보는 섬세한 감각',praise:'"이 부분을 이렇게 신경 썼구나"처럼 디테일을 알아봐 주세요. 막연한 "잘했어"보다 구체적인 칭찬이 훨씬 잘 닿아요.',
  stress:'지적을 받으면 크게 상처받고 오래 기억해요. 고칠 점은 둘만 있을 때, 잘한 점 하나와 같이 말해 주세요.',
  friend:'취향이 맞는 친구를 골라 사귀어요. 친구의 말 한마디에 예민하게 반응할 수 있어요.'},
 임:{img:'im',el:'수',ani:'어린 고래',type:'넓게 흐르는 바다형',one:'호기심이 넓고 자유롭게 생각하는 아이',
  temper:'궁금한 게 많아서 "왜?"를 자주 물어요. 여러 가지를 두루 해 보고 싶어 하고, 틀에 갇히는 걸 답답해해요. 상상력이 커서 이야기를 지어내는 걸 좋아해요.',
  strong:'넓게 궁금해하고 새로 연결하는 생각',praise:'엉뚱한 질문이나 아이디어를 반겨 주세요. "그런 생각은 어떻게 했어?"라고 물어보면 생각이 더 커져요.',
  stress:'하라는 것만 계속 시키면 딴생각으로 빠지거나 몰래 다른 걸 해요. 할 일 사이에 자유 시간을 끼워 주세요.',
  friend:'여러 무리와 두루 어울리고, 새 친구를 사귀는 데 부담이 적어요. 한 무리에 오래 묶이는 건 답답해할 수 있어요.'},
 계:{img:'gye',el:'수',ani:'개구리',type:'조용히 스며드는 이슬비형',one:'말은 적어도 속으로 많이 느끼고 생각하는 아이',
  temper:'겉으론 조용해도 속으로 많은 걸 느끼고 오래 생각해요. 상상력과 직감이 좋고, 혼자만의 시간이 있어야 다시 힘이 나요. 마음을 여는 데 시간이 걸리지만 한번 열면 깊이 믿어요.',
  strong:'남이 못 보는 걸 느끼는 직감과 상상력',praise:'혼자 만든 이야기나 그림을 진지하게 들어 주세요. "네 생각 재미있다"는 말이 가장 큰 응원이에요.',
  stress:'자극이 많은 곳에 오래 있으면 쉽게 지쳐요. 조용한 공간에서 혼자 쉬는 시간을 꼭 챙겨 주세요.',
  friend:'조용한 친구 한두 명과 깊게 지내요. 큰 무리에서는 말없이 지켜보는 편이에요.'}
};

/* 가장 큰 기운(십성 묶음) → 배우는 방식 */
var GRP={
 비겁:{tag:'스스로 해 보는 아이',strong:'남이 시키기 전에 스스로 해 보려는 독립심',
  study:'설명을 오래 듣기보다 직접 해 보면서 배워요. 문제를 혼자 풀 시간을 먼저 주고, 막혔을 때만 도와주세요. 친구와 같이 하는 공부보다 자기 페이스로 하는 공부가 잘 맞아요.',
  career:['직접 이끄는 일(창업·팀장 역할)','몸과 기술을 쓰는 일(운동·기술 전문직)','자기 이름을 걸고 하는 일(프리랜서·작가)'],
  parent:'"엄마(아빠)가 해 줄게" 대신 "네가 해 볼래?"를 먼저 물어봐 주세요.'},
 식상:{tag:'표현이 많은 아이',strong:'말·그림·몸으로 생각을 꺼내는 표현력',
  study:'배운 걸 말로 설명하거나 그림으로 그려 볼 때 머리에 오래 남아요. 문제집만 푸는 것보다 "엄마한테 가르쳐 줘" 방식이 효과가 좋아요. 앉아 있는 시간은 짧게 여러 번 나누세요.',
  career:['만들고 표현하는 일(디자인·영상·글)','말로 전달하는 일(교육·방송·상담)','새것을 생각해 내는 일(기획·연구 개발)'],
  parent:'수다를 끊지 말고 끝까지 들어 주세요. 이 아이에겐 말하는 게 생각하는 거예요.'},
 재성:{tag:'손으로 해 보며 배우는 아이',strong:'눈앞의 것을 꼼꼼히 관찰하고 현실적으로 따지는 감각',
  study:'눈에 보이고 손에 잡히는 공부가 잘 맞아요. 수학은 실제 물건이나 돈 계산으로, 과학은 실험으로 풀면 금방 이해해요. "이걸 배우면 어디에 써?"에 답해 주면 동기가 생겨요.',
  career:['숫자와 자원을 다루는 일(경영·금융·회계)','사람과 물건을 연결하는 일(무역·마케팅)','손으로 결과를 만드는 일(요리·공예·건축)'],
  parent:'용돈 기입장, 장보기 심부름처럼 실제로 해 보는 경험을 자주 주세요.'},
 관성:{tag:'규칙이 편한 아이',strong:'약속과 규칙을 지키는 책임감',
  study:'정해진 시간·순서가 있을 때 집중을 잘해요. 계획표를 같이 만들고 체크하게 하면 스스로 지켜요. 칭찬 스티커처럼 눈에 보이는 성취 기록이 잘 통해요.',
  career:['기준을 지키고 관리하는 일(공무원·법·행정)','사람을 지키는 일(의료·안전)','조직을 이끄는 일(관리자·리더)'],
  parent:'규칙이 바뀔 땐 이유를 먼저 설명해 주세요. 이유를 알면 누구보다 잘 지켜요.'},
 인성:{tag:'듣고 생각하며 배우는 아이',strong:'듣고 읽은 것을 깊이 받아들이는 흡수력',
  study:'책을 읽거나 설명을 들으면서 차분히 이해하는 공부가 잘 맞아요. 이해될 때까지 시간이 조금 걸려도 한번 알면 오래 가요. 서두르게 하면 오히려 막혀요.',
  career:['배우고 가르치는 일(교사·연구자)','돌보고 도와주는 일(상담·복지·간호)','깊이 파고드는 일(학문·전문 자격)'],
  parent:'잠들기 전 책 읽어 주기나 그날 있었던 일 이야기 나누기가 이 아이에게 가장 좋은 공부예요.'}
};
var BAND={
 약:{t:'충전이 중요한 아이',d:'에너지를 아껴 쓰는 편이라 잠과 휴식이 충분해야 실력이 나와요. 일정이 빽빽하면 금방 지쳐요.'},
 중:{t:'균형이 좋은 아이',d:'혼자 하는 시간과 함께하는 시간을 고르게 잘 써요. 리듬만 잡아 주면 무리 없이 커요.'},
 강:{t:'에너지가 넘치는 아이',d:'힘이 남으면 짜증이나 고집으로 나와요. 하루 한 번은 몸으로 실컷 풀 시간을 주세요.'}
};
var LOW={목:{name:'나무(자라는 기운)',play:'식물 키우기, 숲길 산책, 새로운 것 배우기'},화:{name:'불(밝히는 기운)',play:'햇볕 아래 뛰어놀기, 발표·공연 놀이, 친구 초대하기'},
 토:{name:'흙(버티는 기운)',play:'규칙적인 식사·잠 시간, 요리 놀이, 흙·모래 놀이'},금:{name:'쇠(정리하는 기운)',play:'방 정리 게임, 악기 연습, 규칙 있는 운동'},
 수:{name:'물(생각하는 기운)',play:'물놀이, 독서, 조용히 쉬는 시간'}};
var STARS=[['문창귀인','글과 말로 배우는 감각이 있어요'],['학당귀인','배우는 자리에서 빛나는 복이 있어요'],['천을귀인','도와주는 어른을 잘 만나는 복이 있어요'],
 ['역마살','몸으로 움직이고 새 곳에 가 보며 커요'],['화개살','혼자 몰입하는 시간에 재능이 자라요'],['도화살','사람들 눈길을 끄는 표현력이 있어요']];

/* ---------- 계산 ---------- */
var state={chart:null,input:null,owned:false,ready:false,checking:false};
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(name,ev){try{root.__guiinTrack&&root.__guiinTrack.send(ev||'screen',name)}catch(_e){}}
function stemOf(c){var d=c&&c.pillars&&c.pillars.day;if(!d)return null;return HJ[d.stem]||d.stem}
function read(c){
  var st=stemOf(c),K=DM[st];if(!K)return null;
  var sh=null;try{sh=root.GuiinTenGodShare&&root.GuiinTenGodShare.share(c)}catch(_e){}
  var band=null;try{band=root.GuiinTenGodShare&&root.GuiinTenGodShare.band(c)}catch(_e){}
  var G=sh&&GRP[sh.top]?GRP[sh.top]:null,G2=sh&&sh.tie&&GRP[sh.second]?GRP[sh.second]:null;
  var el=c.elCount||{},els=['목','화','토','금','수'],low=els.slice().sort(function(a,b){return (el[a]||0)-(el[b]||0)})[0];
  var counts=(c.stars&&c.stars.counts)||{},stars=STARS.filter(function(s){return counts[s[0]]>0});
  return {st:st,K:K,G:G,G2:G2,top:sh&&sh.top,band:band,B:band&&BAND[band],low:low,L:LOW[low],stars:stars,branch:c.pillars.day.branch};
}
function josa(w,a,b){var c=String(w||'').charCodeAt(String(w||'').length-1);if(!(c>=0xAC00&&c<=0xD7A3))return w+a+'('+b+')';return w+((c-0xAC00)%28?a:b)}
function nameOf(){var n=(state.input&&state.input.name)||'';n=String(n).trim();return n&&n!=='사용자'?n:'우리 아이'}

/* ---------- 화면 ---------- */
function formHTML(){
  var I=state.input||{};
  return '<div class="kidIntro"><img src="star_dm_byeong.webp" alt="" width="72" height="72"><div><b>생일만 넣으면</b><br>타고난 기질과 칭찬 포인트를 쉬운 말로 알려 드려요</div></div><div class="formCard card kidForm">'
   +'<label for="kName">아이 이름(애칭도 괜찮아요)</label><input id="kName" autocomplete="off" maxlength="12" placeholder="예: 하늘이" value="'+esc(I.name&&I.name!=='사용자'?I.name:'')+'">'
   +'<div class="seg" id="kGender"><button type="button" data-v="여"'+(I.gender!=='남'?' class="on"':'')+'>여자아이</button><button type="button" data-v="남"'+(I.gender==='남'?' class="on"':'')+'>남자아이</button></div>'
   +'<div class="row3" style="margin-top:7px"><input id="kYear" type="number" min="1990" max="2100" inputmode="numeric" placeholder="년" value="'+esc(I.year||'')+'"><input id="kMonth" type="number" min="1" max="12" inputmode="numeric" placeholder="월" value="'+esc(I.month||'')+'"><input id="kDay" type="number" min="1" max="31" inputmode="numeric" placeholder="일" value="'+esc(I.day||'')+'"></div>'
   +'<div class="row2" style="margin-top:7px"><input id="kHour" type="number" min="0" max="23" inputmode="numeric" placeholder="시(모르면 비워 두기)" value="'+esc(I.hourUnknown?'':(I.hour!=null?I.hour:''))+'"><input id="kMin" type="number" min="0" max="59" inputmode="numeric" placeholder="분" value="'+esc(I.hourUnknown?'':(I.minute!=null?I.minute:''))+'"></div>'
   +'<div class="mobileHint"><b>양력 생일</b>로 넣어 주세요. 태어난 시간을 모르면 비워 둬도 돼요. 아이 생일은 이 기기에서만 계산하고, 무료로 볼 때는 서버로 보내지 않아요.</div>'
   +'<p class="formMsg" id="kidFormMsg" role="alert"></p>'
   +'<button type="button" class="ctaGold" id="kidSubmit">우리 아이 기질 보기 (무료) ›</button></div>';
}
function lockedHTML(R){
  var items=[['📚','공부 스타일','어떻게 가르칠 때 쏙쏙 들어가는지'],['🌧️','예민해질 때','짜증·울음이 날 때 빨리 진정시키는 법'],['🤝','친구 관계','어떤 친구와 잘 맞고 어디서 서운해하는지'],
   ['🧭','잘 맞는 진로 방향','타고난 힘이 살아나는 일 3가지'],['🌱','채워 주면 좋은 기운','부족한 기운을 채우는 놀이와 생활 습관']];
  var btn=state.ready?'<button type="button" class="ctaGold" id="kidBuy">전부 열기 · 990원 ›</button><p class="formMsg" id="kidPayMsg" role="status"></p><div class="kidPayNote">한 번 결제하면 이 아이 기질은 계속 다시 볼 수 있어요</div>'
    :'<div class="kidPayNote">상세 풀이는 곧 열려요. 지금은 무료 풀이를 먼저 보세요.</div>';
  return '<div class="card kidLocked"><div class="kidH">'+esc(nameOf())+' 기질, 더 자세히</div>'
   +items.map(function(x){return '<div class="kidLockRow"><span class="kidLockIco">🔒 '+x[0]+'</span><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div></div>'}).join('')
   +btn+'</div>';
}
function paidHTML(R){
  var G=R.G,K=R.K,sec=function(ico,t,body){return '<div class="kidSec"><div class="kidSecT">'+ico+' '+t+'</div>'+body+'</div>'};
  var out='';
  if(G)out+=sec('📚','공부 스타일','<p>'+esc(G.study)+'</p>'+(R.G2?'<p>'+esc(R.G2.study.split('. ')[0])+'.</p>':''));
  out+=sec('🌧️','예민해질 때','<p>'+esc(K.stress)+'</p>'+(R.B?'<p>'+esc(R.B.d)+'</p>':''));
  out+=sec('🤝','친구 관계','<p>'+esc(K.friend)+'</p>');
  if(G)out+=sec('🧭','잘 맞는 진로 방향','<ul>'+G.career.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p class="kidNote">아이가 좋아하는 것이 먼저예요. 방향을 정해 주는 게 아니라 경험해 볼 거리를 고르는 참고로 써 주세요.</p>');
  if(R.L)out+=sec('🌱','채워 주면 좋은 기운','<p>여덟 글자 중 <b>'+esc(R.L.name)+'</b>이 가장 적어요. 이런 놀이로 채워 주면 좋아요: '+esc(R.L.play)+'.</p>');
  if(G)out+=sec('💬','부모님께 한마디','<p>'+esc(G.parent)+'</p>');
  return '<div class="card kidPaid"><div class="kidH">'+esc(nameOf())+' 기질 상세</div>'+out+'</div>';
}
function resultHTML(){
  var c=state.chart,R=read(c);if(!R)return '<div class="card">계산 결과를 읽지 못했어요. 생일을 다시 확인해 주세요.</div>';
  var K=R.K,col=EL_COLOR[K.el]||'#2b2720',nm=esc(nameOf());
  var strengths=[K.strong];if(R.G)strengths.push(R.G.strong);
  if(R.stars.length)strengths.push(R.stars[0][1]);else if(R.B)strengths.push(R.B.t+' — '+R.B.d.split('. ')[0]);
  var h='<div class="card kidHero"><img src="star_dm_'+K.img+'.webp" alt="" width="120" height="120" loading="lazy">'
   +'<div class="kidMini">'+esc(josa(nameOf(),'은','는'))+' 이런 아이예요</div><div class="kidType" style="color:'+col+'">'+esc(K.type)+'</div>'
   +'<div class="kidOne">'+esc(K.one)+'</div>'
   +'<div class="kidChips"><span>'+esc(R.st+K.el)+' 일간</span>'+(R.G?'<span>'+esc(R.G.tag)+'</span>':'')+(R.B?'<span>'+esc(R.B.t)+'</span>':'')+'</div></div>'
   +'<div class="card kidSec1"><div class="kidSecT">🌱 타고난 기질</div><p>'+esc(K.temper)+'</p></div>'
   +'<div class="card kidSec1"><div class="kidSecT">✨ '+nm+'의 강점</div><ol>'+strengths.slice(0,3).map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol></div>'
   +'<div class="card kidSec1"><div class="kidSecT">👏 이럴 때 칭찬해 주세요</div><p>'+esc(K.praise)+'</p></div>';
  h+=state.owned?paidHTML(R):lockedHTML(R);
  h+='<div class="card kidShare"><div class="kidSecT">📸 '+nm+' 기질 카드</div><div class="kidSub">그림을 길게 눌러 저장한 뒤 가족 단톡방이나 인스타에 올려 보세요</div><div class="kidFrame"><span>카드를 그리는 중…</span></div></div>'
   +'<div class="kidMore"><button type="button" class="ctaGhost" id="kidAgain">다른 아이도 보기</button><button type="button" class="ctaGhost" id="kidMe">부모인 내 사주 보기 ›</button></div>'
   +'<p class="kidNote">사주는 아이를 판단하는 기준이 아니라, 아이를 더 잘 이해하기 위한 참고예요. 아이의 실제 모습과 다르면 아이 모습이 맞아요.</p>';
  return h;
}
function paint(){
  var v=$('kidView');if(!v)return;
  v.innerHTML=state.chart?resultHTML():formHTML();
  if(!state.chart){bindForm();return;}
  var b=$('kidBuy');if(b)b.addEventListener('click',buy);
  var a=$('kidAgain');if(a)a.addEventListener('click',function(){state.chart=null;state.owned=false;paint();window.scrollTo(0,0)});
  var m=$('kidMe');if(m)m.addEventListener('click',function(){if(typeof root.go==='function')root.go('saju')});
  drawCard();
}
function bindForm(){
  var g=$('kGender');if(g)g.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;[].forEach.call(g.querySelectorAll('button'),function(x){x.classList.toggle('on',x===t)})});
  var s=$('kidSubmit');if(s)s.addEventListener('click',submit);
}
function num(id){var el=$(id);var v=el&&String(el.value||'').trim();return v===''?null:Number(v)}
function submit(){
  var msg=$('kidFormMsg');if(msg)msg.textContent='';
  if(typeof root.GuiinSaju==='undefined'){if(msg)msg.textContent='사주 계산 모듈을 불러오지 못했어요. 새로고침 후 다시 해 주세요.';return}
  var gEl=document.querySelector('#kGender .on'),hour=num('kHour'),min=num('kMin'),unknown=hour==null;
  var inp={name:(($('kName')||{}).value||'').trim().slice(0,12)||'사용자',gender:gEl?gEl.getAttribute('data-v'):'여',calendar:'양력',year:num('kYear'),month:num('kMonth'),day:num('kDay'),hour:unknown?12:hour,minute:unknown?0:(min||0),hourUnknown:unknown};
  var bad=null;try{bad=typeof root.validateBirthInput==='function'?root.validateBirthInput(inp,{label:'아이 생년월일',calendar:'양력'}):null}catch(_e){}
  if(!bad&&(!inp.year||!inp.month||!inp.day))bad='생년월일을 모두 넣어 주세요.';
  if(bad){if(msg)msg.textContent=bad;return}
  var c=null;try{c=root.GuiinSaju.calculate(inp)}catch(e){if(msg)msg.textContent='계산하지 못했어요. 생일을 다시 확인해 주세요.';return}
  if(!c||!c.pillars||!c.pillars.day){if(msg)msg.textContent='계산하지 못했어요. 생일을 다시 확인해 주세요.';return}
  state.input=inp;state.chart=c;state.owned=false;root.__guiinKidChart=c;
  try{localStorage.setItem(KEY,JSON.stringify(inp))}catch(_e){}
  T('kid','birth_submit');paint();window.scrollTo(0,0);checkOwned();
}

/* ---------- 결제·이용권 ---------- */
async function kidKey(c){
  if(typeof root.guiinStableBirthResource!=='function'||typeof root.guiinSha256Hex!=='function')return null;
  return root.guiinSha256Hex(JSON.stringify({kind:'lifetime_saju',person:root.guiinStableBirthResource(c)})+'|'+RULE);
}
async function checkOwned(){
  var c=state.chart;if(!c||!state.ready||typeof root.guiinApi!=='function')return;
  try{
    try{await root.GuiinMemberData&&root.GuiinMemberData.ensureServerGuest&&root.GuiinMemberData.ensureServerGuest()}catch(_e){}
    var key=await kidKey(c);if(!key)return;
    var res=await root.guiinApi('/api/me/restore-summary',{method:'GET',cache:'no-store',headers:{'Accept':'application/json'}});
    var d=await res.json().catch(function(){return {}});
    var act=(d&&d.restore&&d.restore.activeEntitlements)||[];
    var owned=act.some(function(x){return x&&x.state==='ACTIVE'&&x.entitlement_type==='kid_temperament'&&String(x.resource_key||'')===key});
    if(c!==state.chart)return;
    if(owned!==state.owned){state.owned=owned;paint();}
  }catch(_e){}
}
function buy(){
  T('kid_buy','pay_open');
  var P=root.GuiinTossPayment;if(!P||typeof P.start!=='function'){var m=$('kidPayMsg');if(m)m.textContent='결제 모듈을 불러오지 못했어요. 새로고침 후 다시 해 주세요.';return}
  root.__guiinKidChart=state.chart;
  try{localStorage.setItem(KEY,JSON.stringify(state.input))}catch(_e){}
  P.start('KID_TEMPERAMENT','kidPayMsg','kidBuy');
}
function checkReady(){
  if(typeof root.guiinApi!=='function')return;
  try{root.guiinApi('/health',{method:'GET',headers:{'Accept':'application/json'}}).then(function(r){return r.json()}).then(function(d){
    var r=!!(d&&d.kidReportReady===true);if(r!==state.ready){state.ready=r;if(state.chart){paint();checkOwned();}}
  }).catch(function(){})}catch(_e){}
}

/* ---------- 공유 카드 (1080x1920) ---------- */
function cardImage(c,done){
  var R=read(c);if(!R)return;var K=R.K,W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var ctx=cv.getContext('2d'),F='"Apple SD Gothic Neo","Noto Sans KR",sans-serif',nm=nameOf();
  var lines=function(t,maxW){var out=[],line='';String(t).split(/\s+/).forEach(function(w){if(!w)return;var tt=line?line+' '+w:w;if(ctx.measureText(tt).width<=maxW||!line){line=tt}else{out.push(line);line=w}});if(line)out.push(line);return out};
  var draw=function(img){
    var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#f6e8cf');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.fillStyle='#2f5d46';ctx.font='800 40px '+F;ctx.fillText('☘ 귀인사주 · 우리 아이 기질 카드',W/2,240);
    ctx.fillStyle='#5c5446';ctx.font='700 48px '+F;ctx.fillText(josa(nm,'은','는'),W/2,350);
    ctx.fillStyle=EL_COLOR[K.el]||'#2b2720';var fs=92;ctx.font='900 '+fs+'px '+F;while(fs>56&&ctx.measureText(K.type).width>W-120){fs-=4;ctx.font='900 '+fs+'px '+F}ctx.fillText(K.type,W/2,470);
    if(img)ctx.drawImage(img,W/2-180,520,360,360);
    ctx.fillStyle='#2b2720';ctx.font='800 46px '+F;var y=960;lines(K.one,W-200).slice(0,2).forEach(function(l,i){ctx.fillText(l,W/2,y+i*64)});y+=150;
    ctx.textAlign='left';ctx.font='700 38px '+F;var list=[K.strong];if(R.G)list.push(R.G.strong);
    var ls=[];list.forEach(function(s){lines('· '+s,W-260).slice(0,2).forEach(function(l){ls.push(l)})});
    var bh=150+ls.length*56;ctx.fillStyle='#fff';ctx.strokeStyle='#e3c27a';ctx.lineWidth=4;ctx.fillRect(80,y,W-160,bh);ctx.strokeRect(80,y,W-160,bh);
    ctx.fillStyle='#a3541c';ctx.font='800 38px '+F;ctx.fillText('✨ 강점',120,y+70);
    ctx.fillStyle='#2b2720';ctx.font='700 38px '+F;ls.forEach(function(l,i){ctx.fillText(l,120,y+135+i*56)});
    ctx.textAlign='center';ctx.fillStyle='#2f5d46';ctx.font='900 50px '+F;ctx.fillText('우리 아이는 무슨 타입일까? 👀',W/2,H-330);
    ctx.fillStyle='#5c5446';ctx.font='700 40px '+F;ctx.fillText('gwiinsaju.com/#kid 에서 무료로',W/2,H-262);
    done(cv);
  };
  var im=new Image();im.onload=function(){draw(im)};im.onerror=function(){draw(null)};im.src='star_dm_'+K.img+'.webp';
}
function drawCard(){
  var f=document.querySelector('#kidView .kidFrame');if(!f||!state.chart)return;var c=state.chart;
  var go=function(){if(f.getAttribute('data-drawn'))return;f.setAttribute('data-drawn','1');
    try{cardImage(c,function(cv){if(c!==state.chart)return;var im=document.createElement('img');im.alt='우리 아이 기질 카드';im.src=cv.toDataURL('image/jpeg',0.86);f.innerHTML='';f.appendChild(im);T('kid_card_show','share')})}catch(_e){}};
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();go()}},{rootMargin:'300px'});io.observe(f)}else go();
}

/* ---------- 시작 ---------- */
function open(){
  if(!state.chart){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&!state.input)state.input=s}catch(_e){}}
  paint();T('kid');checkReady();if(state.chart)checkOwned();
}
root.guiinKidOpen=open;
/* 결제 끝나고 돌아왔을 때: 저장해 둔 아이 생일로 다시 계산하고 이용권을 확인한다 */
root.guiinKidRefresh=function(){
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&root.GuiinSaju){state.input=s;state.chart=root.GuiinSaju.calculate(s);root.__guiinKidChart=state.chart;}}catch(_e){}
  state.owned=false;paint();checkReady();setTimeout(checkOwned,300);
};
var css=document.createElement('style');css.id='GUIIN_KID_CSS';
css.textContent='#kidView .card{margin:12px 0;padding:16px;border-radius:18px}'
 +'.kidHero{text-align:center;background:linear-gradient(180deg,#fff7ec,#fff)!important;border:1px solid #f0d7b0}.kidHero img{display:block;margin:0 auto;width:120px;height:120px;object-fit:contain}'
 +'.kidMini{font-size:14px;color:#7a6a4a;font-weight:700;margin-top:4px}.kidType{font-size:26px;font-weight:900;margin:4px 0 6px;word-break:keep-all}.kidOne{font-size:16px;font-weight:800;color:#2b2720;line-height:1.5;word-break:keep-all}'
 +'.kidChips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:10px}.kidChips span{font-size:12.5px;font-weight:800;padding:5px 10px;border-radius:999px;background:#f4ead4;color:#5a4a2a}'
 +'.kidSecT{font-weight:900;font-size:16.5px;color:#2d200c;margin-bottom:6px}#kidView p{font-size:15px;line-height:1.75;color:#3a3226;margin:0 0 8px;word-break:keep-all}#kidView ol,#kidView ul{margin:0;padding-left:20px}#kidView li{font-size:15px;line-height:1.75;color:#3a3226}'
 +'.kidLocked{border:1px solid #ecd9ad;background:#fffaf0}.kidH{font-weight:900;font-size:17px;color:#3a2a08;margin-bottom:8px}.kidLockRow{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid #f1e5c8}'
 +'.kidLockIco{white-space:nowrap;font-size:14px}.kidLockRow b{display:block;font-size:15px;color:#2d200c}.kidLockRow small{display:block;font-size:13px;color:#7a6a4a;line-height:1.5}'
 +'.kidLocked .ctaGold{width:100%;margin-top:12px}.kidPayNote{font-size:12.5px;color:#7a6a4a;text-align:center;margin-top:8px}'
 +'.kidSec{padding:10px 0;border-top:1px solid #f1e5c8}.kidSec:first-of-type{border-top:0}.kidNote{font-size:12.5px!important;color:#7a6a4a!important}'
 +'.kidShare{text-align:center;background:#fffaf0;border:1px solid #ecd9ad}.kidSub{font-size:13.5px;color:#7a6a4a;margin-bottom:10px}.kidFrame{min-height:200px;display:flex;align-items:center;justify-content:center}.kidFrame img{width:100%;max-width:360px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.12);-webkit-touch-callout:default}'
 +'.kidMore{display:flex;gap:8px;margin:12px 0}.kidMore button{flex:1;min-height:46px;border-radius:14px;border:1px solid #d9cba8;background:#fff;font-weight:800;color:#3a2a08}'
 +'.kidForm .ctaGold{width:100%;margin-top:12px}.kidIntro{display:flex;gap:12px;align-items:center;margin:6px 2px 4px;font-size:15px;line-height:1.55;color:#3a3226}.kidIntro img{width:72px;height:72px;object-fit:contain;flex:none}.kidBanner{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0;padding:14px 16px;border-radius:18px;border:1px solid #f0d7b0;background:linear-gradient(90deg,#fff3df,#fffaf2);text-align:left;cursor:pointer}'
 +'.kidBanner img{width:54px;height:54px;object-fit:contain}.kidBanner b{display:block;font-size:16px;color:#2d200c}.kidBanner small{display:block;font-size:13px;color:#7a5a2a;margin-top:2px}.kidBanner em{margin-left:auto;font-style:normal;font-weight:900;color:#a3541c;font-size:14px;white-space:nowrap}';
(document.head||document.documentElement).appendChild(css);
/* #kid 주소로 바로 들어오면 이 파일보다 화면 전환이 먼저 일어난다 → 불러진 뒤 한 번 더 그린다 */
function boot(){var s=document.getElementById('kid');if(s&&s.classList.contains('active')&&!document.querySelector('#kidView > *'))open();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
