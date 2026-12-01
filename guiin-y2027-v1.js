/* GUIIN · 2027년 운세 1,900원 (YEAR_2027) v1 — 2026-12-01
 * - 홈: 입력 영역을 줄이고, 2027 배너(한 줄형)를 넣고, 평생사주·궁합 카드를 위로 올린다.
 * - #y2027 화면: 결제 전 = 상품 소개 / 결제 후 = 서버(/api/reading/longform kind:y2027)가 만든 리포트.
 * - 결제 전 브라우저에는 리포트 본문을 보내지 않는다. 월 이름·월주(공개 달력 정보)만 보여 준다.
 * - demo.html: 결제 없이 예시 리포트(1995.5.20 낮 12시, 신해일주)를 보여 준다. 실제 결과가 아님을 표시한다.
 */
(function(root){
'use strict';
var doc=root.document;if(!doc)return;
var IS_DEMO=/\/demo\.html$/.test(location.pathname)||root.GUIIN_DEMO_MODE===true;
var MONTHS=[[1,'신축','1/5 ~ 2/3'],[2,'임인','2/4 ~ 3/5'],[3,'계묘','3/6 ~ 4/4'],[4,'갑진','4/5 ~ 5/5'],[5,'을사','5/6 ~ 6/5'],[6,'병오','6/6 ~ 7/6'],[7,'정미','7/7 ~ 8/7'],[8,'무신','8/8 ~ 9/7'],[9,'기유','9/8 ~ 10/7'],[10,'경술','10/8 ~ 11/6'],[11,'신해','11/7 ~ 12/6'],[12,'임자','12/7 ~ 1/5']];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function T(n){try{root.__guiinTrack&&root.__guiinTrack.once&&root.__guiinTrack.once('screen',n);}catch(_){}}
function getChart(){try{return typeof chart!=='undefined'?chart:null;}catch(_){return null;}}
function nameOf(c){var n=c&&((c.input&&c.input.name)||c.name);return n?String(n).slice(0,12):'';}
function go(id){if(typeof root.go==='function')root.go(id);}

/* ---------- style ---------- */
var CSS=[
'.y27Strip{position:relative;display:flex;align-items:center;gap:10px;margin:10px 0;padding:12px 12px 12px 14px;border-radius:18px;background:linear-gradient(120deg,#1e2147,#30346b);border:1.5px solid #c9a35a;color:#fff;cursor:pointer;overflow:hidden;box-shadow:0 4px 14px rgba(30,33,71,.18)}',
'.y27Strip .y27Img{position:absolute;right:0;top:0;bottom:0;width:42%;background:url(y27-sheep.webp) right center/auto 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 45%);mask:linear-gradient(90deg,transparent,#000 45%);opacity:.9}',
'.y27Strip .y27Tx{position:relative;flex:1;min-width:0}',
'.y27Strip small{display:inline-block;background:#f2d58e;color:#3b2a00;font-size:10.5px;font-weight:800;border-radius:99px;padding:2px 8px}',
'.y27Strip b{display:block;margin-top:5px;font-size:16px;color:#f6dfa2;letter-spacing:-.3px;word-break:keep-all}',
'.y27Strip span{display:block;font-size:11.5px;color:#e4e0f6;margin-top:2px;word-break:keep-all}',
'.y27Strip em{position:relative;flex:none;font-style:normal;background:linear-gradient(180deg,#ffe08a,#f1c04d);color:#3b2a00;font-weight:900;font-size:12.5px;border-radius:12px;padding:9px 11px;box-shadow:0 2px 0 #b88a1f;white-space:nowrap}',
/* 홈 입력 영역 압축 */
'#home>#guiinJourney.gjHero{padding:14px 14px 12px}',
'#guiinJourney.gjHero .gjKick{font-size:11px;padding:3px 9px}',
'#guiinJourney.gjHero .gjTx h3{font-size:18px!important;line-height:1.35;margin:6px 0 0}',
'#guiinJourney.gjHero .gjTx p{display:none}',
'#home #guiinJourney .gjQuick{display:grid!important;grid-template-columns:1fr 1.55fr;gap:7px;margin-top:10px;flex-direction:initial}',
'#home #guiinJourney .gjQuick>*{width:auto!important;max-width:none!important;min-width:0}',
'#home #guiinJourney .gjQuick input{height:42px!important;min-height:0!important;margin:0!important;font-size:14px!important;padding:0 12px!important}',
'#home #guiinJourney .gjQuick .gjqSeg{grid-column:1/2;height:42px;margin:0!important}',
'#home #guiinJourney .gjQuick .gjqSeg button{min-height:0!important;height:100%;font-size:13px}',
'#home #guiinJourney .gjQuick .gjMain{grid-column:2/3;height:42px!important;min-height:0!important;margin:0!important;font-size:14.5px!important}',
'#home #guiinJourney .gjQuick .gjqMsg{grid-column:1/-1}',
'#home #guiinJourney .gjQuick .gjqMsg:empty{display:none}',
'#home #guiinJourney .gjQuick .gjqNote{grid-column:1/-1;margin:2px 0 0!important;font-size:11.5px!important;line-height:1.5}',
'#home #guiinJourney .gjQuick .gjqNote br{display:none}',
'#home #guiinJourney .gjQuick .gjqNote .gjqFree::after{content:" · "}',
'#guiinJourney .gjLinks{margin-top:6px!important}',
'#guiinJourney .gjLinks a{font-size:12px!important}',
'body.y27On #guiinJourney .gj27{display:none!important}',
/* 화면 */
'#y2027{background:#faf6ee}',
'#y27Body{padding:0 0 96px}',
'.y27Buy label input{width:18px!important;height:18px!important;min-height:0!important;flex:none;margin:2px 0 0!important;padding:0!important;accent-color:#f1c04d;-webkit-appearance:checkbox;appearance:checkbox}',
'.y27Hero{height:0;padding-bottom:34.2%;background:url(y27-hero.webp) center/100% auto no-repeat;border-radius:0 0 18px 18px}',
'.y27W{padding:14px}',
'.y27St{text-align:center;font-weight:900;font-size:16px;margin:18px 0 10px;color:#2b2622}',
'.y27G6{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
'.y27G6 div{background:#fff;border:1px solid #eadfc8;border-radius:14px;padding:10px 4px;text-align:center;font-size:12px;font-weight:800;line-height:1.35;word-break:keep-all}',
'.y27G6 i{display:block;font-style:normal;font-size:20px;margin-bottom:4px}',
'.y27Cmp{display:grid;grid-template-columns:1fr 1.25fr;gap:8px}',
'.y27Cmp>div{border-radius:14px;padding:12px;font-size:12px;line-height:1.8}',
'.y27Cmp .f{background:#fff;border:1px solid #e4e0da;color:#666}',
'.y27Cmp .p{background:linear-gradient(140deg,#1e2147,#30346b);border:2px solid #c9a35a;color:#fff}',
'.y27Cmp h4{margin:0 0 4px;font-size:13px}.y27Cmp .p h4{color:#f6dfa2}',
'.y27Lk{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}',
'.y27Lk div{background:#fff;border:1px solid #eadfc8;border-radius:12px;text-align:center;padding:8px 0;font-size:13px;font-weight:800}',
'.y27Lk small{display:block;font-size:10.5px;color:#999;font-weight:600}',
'.y27Note{font-size:11.5px;color:#777;text-align:center;margin-top:8px;line-height:1.5}',
'.y27Buy{margin-top:16px;background:linear-gradient(140deg,#1e2147,#30346b);border:2px solid #c9a35a;border-radius:18px;padding:16px;color:#fff}',
'.y27Buy .nm{font-size:16px;font-weight:900}.y27Buy .pr{font-size:28px;font-weight:900;color:#f6dfa2}',
'.y27Buy .once{float:right;border:1px solid #f6dfa2;border-radius:99px;font-size:11px;padding:4px 8px;margin-top:6px;color:#f6dfa2}',
'.y27Buy label{display:flex;gap:8px;align-items:flex-start;font-size:11.5px;line-height:1.5;color:#e9e5f7;margin:10px 0 6px}',
'.y27Buy label a{color:#f6dfa2}',
'.y27Buy .payReadiness{font-size:11px;color:#cfc9e8;margin:0 0 8px}',
'.y27Btn{display:block;width:100%;border:0;text-align:center;background:linear-gradient(180deg,#ffe08a,#f1c04d);color:#3b2a00;font-weight:900;border-radius:14px;padding:13px 0;font-size:15px;box-shadow:0 3px 0 #b88a1f;cursor:pointer}',
'.y27Btn:disabled{opacity:.55}',
'.y27Msg{font-size:12px;color:#ffd9d2;margin:8px 0 0;min-height:0}',
'.y27Top{position:relative;background:linear-gradient(120deg,#1e2147,#2b2f63);color:#fff;padding:18px 16px 22px;overflow:hidden;border-radius:0 0 18px 18px}',
'.y27Top .y27Img{position:absolute;right:0;top:0;height:100%;width:50%;background:url(y27-sheep.webp) right center/auto 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 35%);mask:linear-gradient(90deg,transparent,#000 35%)}',
'.y27Top>*{position:relative}.y27Top small{color:#d9d3f2;font-size:12px}.y27Top h2{margin:4px 0 2px;font-size:23px;color:#f6dfa2}',
'.y27Card{background:#fff;border:1px solid #eadfc8;border-radius:16px;padding:14px;margin-bottom:10px}',
'.y27Card h4{margin:0 0 6px;font-size:15px}.y27Card p{margin:0;font-size:13.5px;line-height:1.7;color:#3d3833}',
'.y27B3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}',
'.y27B3 div{background:#fbf6ea;border-radius:12px;text-align:center;padding:8px 0;font-size:11.5px;font-weight:700}',
'.y27B3 b{display:block;font-size:19px;color:#7a2e3a}',
'.y27Ct{margin-top:8px;background:#fff4f1;border-radius:12px;padding:8px 10px;font-size:12px;line-height:1.7}.y27Ct b{color:#c0392b}',
'.y27Tabs{display:flex;gap:5px;overflow-x:auto;margin:4px 0 10px;padding-bottom:2px;-webkit-overflow-scrolling:touch}',
'.y27Tabs button{flex:none;border:1px solid #e3d7bd;border-radius:99px;padding:6px 11px;font-size:12.5px;font-weight:800;background:#fff;color:#2b2622;cursor:pointer}',
'.y27Tabs .on{background:#1e2147;color:#fff;border-color:#1e2147}',
'.y27Mh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.y27Mh h3{margin:0;font-size:21px}.y27Mh span{font-size:12px;color:#888}',
'.y27Q{font-weight:900;color:#2b2f63;margin:8px 0 6px;font-size:15px}',
'.y27R3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}',
'.y27R3 div{border:1px solid #eee;border-radius:12px;padding:8px 6px;font-size:11.5px;text-align:center;line-height:1.45;word-break:keep-all}',
'.y27R3 b{display:block;font-size:12.5px}.y27R3 i{font-style:normal;color:#e8a317;display:block;letter-spacing:-1px}',
'.y27Adv{margin-top:10px;background:#1e2147;color:#fff;border-radius:12px;padding:10px;font-size:12.5px;line-height:1.6}',
'.y27Kw{margin-top:8px;font-size:12px;line-height:1.9}.y27Kw span{display:inline-block;background:#fbf1d6;border-radius:99px;padding:2px 9px;margin:0 3px 0 0;font-weight:800;color:#7a5b10}',
'.y27Plan{margin:0;padding-left:18px;font-size:13px;line-height:1.75;color:#3d3833}',
'.y27Up{background:linear-gradient(120deg,#1e2147,#2b2f63);color:#fff;border-radius:14px;padding:12px;font-size:12.5px;line-height:1.5;display:flex;align-items:center;gap:8px;cursor:pointer}',
'.y27Up b{color:#f6dfa2}.y27Up span{flex:none;background:#f1c04d;color:#3b2a00;border-radius:10px;padding:7px 9px;font-weight:900;font-size:12px}',
'.y27Demo{background:#fff6dc;border:1px dashed #d9b45a;border-radius:12px;padding:8px 10px;font-size:12px;color:#6b5420;margin-bottom:10px;line-height:1.5}',
'.y27Wait{text-align:center;padding:40px 16px;color:#555;font-size:14px;line-height:1.7}',
'.y27Wait .sp{width:34px;height:34px;border:3px solid #e8dcc0;border-top-color:#1e2147;border-radius:50%;margin:0 auto 12px;animation:y27spin 1s linear infinite}',
'@keyframes y27spin{to{transform:rotate(360deg)}}',
'.y27Free{display:block;margin:10px 0;padding:12px 14px;border-radius:16px;background:linear-gradient(120deg,#1e2147,#30346b);border:1.5px solid #c9a35a;color:#fff;cursor:pointer}',
'.y27Free b{color:#f6dfa2;font-size:15px}.y27Free span{display:block;font-size:12px;color:#e4e0f6;margin-top:3px}.y27Free em{display:inline-block;margin-top:8px;font-style:normal;font-weight:900;font-size:13px;background:#f1c04d;color:#3b2a00;border-radius:10px;padding:6px 10px}'
].join('\n');
function injectCSS(){if(doc.getElementById('y27Css'))return;var s=doc.createElement('style');s.id='y27Css';s.textContent=CSS;doc.head.appendChild(s);}

/* ---------- 예시 리포트 (demo.html 전용 · 1995.5.20 낮 12시 · 신해일주) ---------- */
var DEMO={summary:'2027년은 책임과 역할이 커지는 해예요. 정미년의 정화는 신금 일간에게 편관이라 해야 할 일이 늘고 평가받는 자리에 서기 쉬워요. 대신 일지 해와 2027년의 미가 손잡는 흐름이라, 사람을 통해 돈과 기회가 이어지기 쉬워요. 봄(2~3월)에 돈과 인연이 함께 열리고 6월엔 일에서 인정받을 기회가 커져요. 5월과 8월엔 큰 결정과 지출을 한 번 더 살피면 좋아요.',
best:{money:{month:2,pillar:'임인'},love:{month:2,pillar:'임인'},work:{month:6,pillar:'병오'}},
caution:[{month:5,pillar:'을사',reason:'변동·이동이 생기기 쉬워 큰 결정은 한 번 더 살피는 달'},{month:8,pillar:'무신',reason:'나가는 돈이 늘기 쉬운 달'}],
plan:['좋은 달(2·3·6월)에는 먼저 제안하고 움직여 보세요.','5월과 8월에는 큰 결정과 지출을 미루고 정보를 모으세요.','한 달에 한 번, 고마운 사람에게 먼저 연락해 귀인운을 넓히세요.'],
months:[
[3,3,3,'새해 계획을 정리하는 달','같은 기운이 겹쳐 내 기준이 또렷해지는 달이에요. 새로운 걸 벌이기보다 올해 하고 싶은 일을 정리하고 필요한 공부를 고르기 좋아요. 계획을 한 사람에게 말해 두면 실천이 쉬워져요.','큰 지출보다 한 해 예산을 짜기 좋아요','익숙한 사람과의 대화가 편안해요','배울 것을 정하고 기초를 다지는 달','올해 목표를 세 줄로 적어 눈에 보이는 곳에 두세요.',['정리','계획','기초'],['흰색 노트','깨끗한 책상']],
[5,4,4,'새로운 흐름이 시작되는 달','머릿속에만 있던 계획이 말과 행동으로 나오기 시작하는 달이에요. 일지와 합이 들어오고 귀인 글자도 함께 와서, 주변의 소개나 좋은 정보가 돈과 인연으로 이어지기 쉬워요. 다만 말이 앞서면 약속이 어긋날 수 있으니 확인을 한 번 더 하세요.','수입 기회가 열려요. 제안은 꼭 들어 보세요','소개·모임에서 말이 잘 통하는 사람을 만나기 쉬워요','아이디어를 꺼내면 반응이 좋아요','좋은 제안이 오면 바로 거절하지 말고 조건을 메모해 비교해 보세요.',['시작','소개','표현','기회'],['초록색 소품','메모장','카페 창가 자리']],
[5,4,3,'재주가 돈이 되는 달','내가 잘하는 일이 자연스럽게 성과와 수입으로 이어지는 흐름이에요. 일지 해와 묘가 손잡아 사람과 함께할 때 결과가 커져요. 부업이나 판매, 작은 프로젝트를 시작하기 좋은 때예요.','부수입·판매운이 좋아요','편하게 웃는 자리에서 호감이 생겨요','작은 결과물을 먼저 보여 주세요','완벽하게 준비될 때까지 기다리지 말고 작게라도 먼저 내놓아 보세요.',['재능','판매','협력'],['연두색 옷','꽃 화분']],
[4,3,3,'실속을 챙기는 달','들어오는 돈은 안정적이지만 마음이 쉽게 서운해질 수 있는 달이에요. 가까운 사람의 말 한마디를 오래 곱씹기 쉬우니, 오해가 생기면 그날 바로 풀어 두세요. 서류나 계약은 꼼꼼히 보면 도움이 돼요.','고정 수입을 다지기 좋아요. 저축 시작 추천','서운한 마음은 쌓기 전에 가볍게 말해요','문서·계약 일을 처리하기 좋아요','감정이 올라올 땐 답장을 한 시간 미뤄 보세요.',['실속','저축','대화'],['갈색 지갑','다이어리']],
[3,2,4,'변화가 들어오는 달','일지와 부딪히는 기운이 들어와 이동이나 일정 변경, 생각지 못한 일이 생기기 쉬워요. 일에서는 책임을 맡을 기회가 오지만, 큰 결정은 서두르지 말고 한 번 더 살피세요. 말투가 날카로워지기 쉬우니 부드럽게 말하는 연습이 필요해요.','큰돈이 오가는 결정은 다음 달로 미뤄도 괜찮아요','다툼이 생기면 결론보다 마음부터 들어 주세요','새 역할 제안이 오기 쉬워요','이사·이직·투자는 정보를 모으는 달로 쓰고, 결정은 6월 이후로 미뤄 보세요.',['점검','유연함','여유'],['물병','산책길']],
[3,4,5,'일에서 인정받는 달','정관과 귀인 글자가 함께 들어와 평가나 승진, 좋은 자리 제안이 오기 쉬운 달이에요. 그동안 해 온 일이 눈에 띄고 윗사람의 도움을 받기 쉬워요. 책임이 늘어나는 만큼 일정은 여유 있게 잡아 두세요.','성과가 보상으로 이어질 수 있어요','믿음직한 모습이 호감을 줘요','중요한 발표·면접에 좋은 달','도움을 준 사람에게 고마움을 먼저 표현하면 다음 기회로 이어져요.',['인정','책임','귀인'],['붉은색 포인트','단정한 옷차림']],
[3,4,4,'배움이 힘이 되는 달','해야 할 일이 많지만 그만큼 배우는 것도 많은 달이에요. 혼자 고민하던 문제를 공부나 자격증으로 풀어 가기 좋아요. 사람과 함께하면 짐이 가벼워지니 도움을 요청하세요.','배움에 쓰는 돈은 아깝지 않아요','진지한 대화가 관계를 깊게 해요','공부·자격증 시작하기 좋아요','올해 하나만 배운다면 이 달에 시작해 보세요.',['공부','집중','협력'],['노란색 펜','도서관']],
[2,3,4,'지갑을 지키는 달','주변 사람과 함께 쓰는 돈이나 갑작스러운 지출이 늘기 쉬운 달이에요. 돈을 빌려주거나 함께 투자하자는 이야기는 조심하세요. 대신 문서와 공부 운은 괜찮아서 계획을 다듬기에는 좋아요.','돈 빌려주기·동업 제안은 신중히','친구 사이 경쟁심은 내려놓으세요','계획서·문서 정리에 집중하면 좋아요','이달 쓸 돈의 한도를 미리 정하고 그 안에서만 움직여 보세요.',['절약','정리','신중'],['흰색 지갑','가계부']],
[3,3,4,'내 페이스를 찾는 달','생각이 많아지고 혼자 있는 시간이 필요해지는 달이에요. 남과 비교하기보다 내 속도로 한 걸음씩 가면 충분해요. 쌓아 둔 공부나 기술을 정리하면 다음 기회의 밑바탕이 돼요.','무리한 지출 없이 무난해요','혼자만의 시간도 관계에 도움이 돼요','기술·전문성을 다듬기 좋아요','비교가 시작되면 SNS를 잠시 쉬어 보세요.',['집중','내 속도','전문성'],['은색 액세서리','조용한 카페']],
[2,3,3,'나만의 선을 정하는 달','모임과 경조사, 사람 사이의 일로 돈이 나가기 쉬운 달이에요. 마음 가는 대로 다 챙기기보다 나에게 맞는 선을 정해 두면 편해요. 서류나 공부처럼 혼자 하는 일은 차분히 잘 풀려요.','모임 지출이 늘어요. 한도를 정해 두세요','거절해도 괜찮아요. 솔직함이 관계를 지켜요','자격·문서 일은 순조로워요','부탁을 받으면 바로 답하지 말고 하루 생각해 보세요.',['경계','절제','차분함'],['베이지색 머플러','산책']],
[3,3,4,'나다움이 또렷해지는 달','일지와 같은 기운이 들어와 내 생각과 감정이 더 선명해지는 달이에요. 하고 싶은 말이 많아지니, 표현은 하되 상대의 속도도 살피면 좋아요. 한 해를 돌아보고 내년 방향을 정하기 좋아요.','무난한 흐름. 연말 지출만 살피세요','솔직한 표현이 관계를 가깝게 해요','아이디어 정리·기획에 좋아요','올해 잘한 일 세 가지를 적어 보세요. 다음 해의 자신감이 돼요.',['표현','돌아보기','기획'],['남색 소품','일기장']],
[4,4,4,'사람이 모이는 달','연말 모임과 만남 속에서 매력이 잘 드러나는 달이에요. 새로운 인연이 생기기 쉽고, 하는 일에서도 재주가 빛나요. 즐거운 자리가 많은 만큼 말실수만 조심하면 한 해를 기분 좋게 마무리할 수 있어요.','재능으로 버는 돈이 들어와요','새로운 만남이 생기기 쉬운 달','연말 성과를 정리해 보여 주세요','고마운 사람에게 먼저 연락하면 내년의 귀인이 돼요.',['만남','매력','마무리'],['검정색 코트','따뜻한 차']]
]};
function demoReading(){
  return {kind:'y2027',demo:true,summary:DEMO.summary,best:DEMO.best,caution:DEMO.caution,plan:DEMO.plan,
    months:DEMO.months.map(function(x,i){var M=MONTHS[i];return {month:M[0],pillar:M[1],range:M[2],title:x[3],body:x[4],money:{level:x[0],text:x[5]},love:{level:x[1],text:x[6]},work:{level:x[2],text:x[7]},advice:x[8],keywords:x[9],items:x[10]};})};
}

/* ---------- 서버 ---------- */
function payloadFor(c){
  if(typeof root.guiinChartPayload!=='function')return null;
  var p=root.guiinChartPayload(c);p.consultation_kind='personal';return {chart:p,name:nameOf(c)};
}
async function call(peek){
  if(typeof root.guiinEnsurePaidResourceSnapshot!=='function'||typeof root.guiinApi!=='function')throw new Error('not_ready');
  var ctx=await root.guiinEnsurePaidResourceSnapshot('YEAR_2027');
  var body={kind:'y2027',chartSnapshotId:ctx.chartSnapshotId,peek:!!peek};
  if(!peek){var p=payloadFor(getChart());if(!p)throw new Error('chart_missing');body.chart=p.chart;body.name=p.name;}
  var ctl=new AbortController(),t=setTimeout(function(){ctl.abort();},175000);
  try{
    var res=await root.guiinApi('/api/reading/longform',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
    var data=await res.json().catch(function(){return {};});
    if(res.status===402)return {locked:true};
    if(res.status===202||data.pending)return {pending:true};
    if(!res.ok)throw new Error(data.error||('HTTP '+res.status));
    if(data.missing)return {missing:true};
    return {reading:data.reading};
  }finally{clearTimeout(t);}
}
function personKey(c){var I=(c&&c.input)||{};return [I.year,I.month,I.day,I.hour,I.minute,I.gender,I.calendar].join('.');}
var ST={};
async function load(key){
  var st=ST[key]||(ST[key]={});
  if(st.busy)return;st.busy=true;st.error=null;if(!st.reading)st.status='checking';paint();
  try{
    var gen=false,tries=0;
    while(true){
      var r=await call(!gen);
      if(r.locked){st.status='locked';break;}
      if(r.reading){st.reading=r.reading;st.status='done';break;}
      if(r.missing){gen=true;st.status='making';paint();continue;}
      if(r.pending){st.status='making';paint();if(++tries>25)throw new Error('timeout');await new Promise(function(ok){setTimeout(ok,8000);});gen=false;continue;}
      break;
    }
  }catch(e){
    var m=String(e&&e.message||e);
    if(/paid_resource_input_required|chart_missing/.test(m)){st.status='nochart';}
    else{st.status=st.reading?'done':'error';st.error='리포트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';}
  }finally{st.busy=false;paint();}
}

/* ---------- 그리기 ---------- */
function stars(n){n=Math.max(1,Math.min(5,Number(n)||3));return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n);}
function productHTML(){
  var lk=MONTHS.slice(0,4).map(function(m){return '<div>'+m[0]+'월 🔒<small>'+m[1]+'월</small></div>';}).join('');
  return '<div class="y27Hero" role="img" aria-label="2027년 정미년 운세"></div><div class="y27W">'+
  '<div class="y27St">2027년 운세, 이런 내용을 받아요</div>'+
  '<div class="y27G6"><div><i>📜</i>2027년<br>총운</div><div><i>🏆</i>좋은 달 TOP 3<br><span style="font-weight:600;color:#888">재물·인연·일</span></div><div><i>⚠️</i>조심할 달<br>과 이유</div><div><i>📅</i>1월~12월<br>월별 운세</div><div><i>⭐</i>달마다<br>별점·조언</div><div><i>🍀</i>행운 키워드<br>·아이템</div></div>'+
  '<div class="y27St">무료 결과와 무엇이 다를까요?</div>'+
  '<div class="y27Cmp"><div class="f"><h4>무료 · 기본 사주</h4>✓ 기본 성향 요약<br>✓ 오행 밸런스<br>✓ 5년 중 큰 해 미리보기</div><div class="p"><h4>1,900원 · 2027년 운세</h4>✓ 2027 총운과 핵심 흐름<br>✓ 좋은 달 TOP 3 · 조심할 달<br>✓ 1~12월 월별 상세 풀이<br>✓ 달마다 재물·인연·일 별점</div></div>'+
  '<div class="y27St">월별 운세 미리보기</div><div class="y27Lk">'+lk+'</div>'+
  '<div class="y27Note">결제하면 내 사주 기준으로 12개월이 모두 열려요</div>'+
  '<div class="y27Buy"><span class="once">1회 결제 · 구독 없음</span><div class="nm">귀인사주 2027년 운세</div><div class="pr">1,900원</div>'+
  '<label><input id="y27PayConsent" type="checkbox" onchange="window.setPaymentReadinessUI&&setPaymentReadinessUI()"><span>결제 후 디지털 콘텐츠 제공을 바로 시작하는 데 동의하며, 제공이 시작되면 청약철회가 제한될 수 있음을 확인했어요. <a href="refund.html" target="_blank" rel="noopener">환불정책</a>에 동의해요.</span></label>'+
  '<div id="y27PayReadiness" class="payReadiness">결제 상태 확인 중…</div>'+
  '<button type="button" id="y27PayBtn" class="y27Btn" data-y27-buy="1">🔓 2027년 내 운세 열기 · 1,900원</button><p id="y27PayMsg" class="y27Msg"></p></div>'+
  '<div class="y27Note">🎁 평생사주(5,900원)를 이미 구매했다면 추가 결제 없이 바로 열려요<br>사주 결과는 참고 정보이며 미래를 확정하지 않아요</div></div>';
}
function reportHTML(rd,c,sel){
  var ms=rd.months||[],cur=ms.filter(function(m){return m.month===sel;})[0]||ms[0]||{};
  var b=rd.best||{},nm=nameOf(c);
  var tabs=ms.map(function(m){return '<button type="button" data-y27-m="'+m.month+'" class="'+(m.month===cur.month?'on':'')+'">'+m.month+'월</button>';}).join('');
  var ct=(rd.caution||[]).map(function(x){return '<b>'+x.month+'월</b> '+esc(x.reason);}).join('<br>');
  function cell(ic,lb,o){return '<div>'+ic+' '+lb+'<b>'+(o&&o.month?o.month+'월':'-')+'</b>'+(o&&o.pillar?esc(o.pillar)+'월':'')+'</div>';}
  function r3(ic,lb,o){o=o||{};return '<div><b>'+ic+' '+lb+'</b><i>'+stars(o.level)+'</i>'+esc(o.text||'')+'</div>';}
  return '<div class="y27Top"><div class="y27Img"></div><small>'+(nm?esc(nm)+'님을 위한 맞춤 리포트':'내 사주 맞춤 리포트')+'</small><h2>2027년 월별 운세</h2><small>정미년(丁未年)</small></div><div class="y27W">'+
  (rd.demo?'<div class="y27Demo">예시 리포트예요 (1995년 5월 20일 낮 12시생 · 신해일주). 실제로는 결제한 사람의 명식으로 새로 만들어져요.</div>':'')+
  '<div class="y27Card"><h4>📜 2027년 총운</h4><p>'+esc(rd.summary)+'</p>'+
  '<div class="y27B3">'+cell('💰','재물',b.money)+cell('💗','인연',b.love)+cell('🚩','일·도전',b.work)+'</div>'+
  (ct?'<div class="y27Ct">⚠️ 조심할 달<br>'+ct+'</div>':'')+'</div>'+
  '<div class="y27Tabs" role="tablist">'+tabs+'</div>'+
  '<div class="y27Card"><div class="y27Mh"><h3>'+cur.month+'월 운세</h3><span>'+esc(cur.pillar)+'월 · '+esc(cur.range)+'</span></div>'+
  '<div class="y27Q">“'+esc(cur.title)+'”</div><p>'+esc(cur.body)+'</p>'+
  '<div class="y27R3">'+r3('💰','재물',cur.money)+r3('💗','인연',cur.love)+r3('💼','일',cur.work)+'</div>'+
  '<div class="y27Adv">💡 귀인의 조언 · '+esc(cur.advice)+'</div>'+
  '<div class="y27Kw">🍀 '+(cur.keywords||[]).map(function(k){return '<span>'+esc(k)+'</span>';}).join('')+((cur.items||[]).length?' · '+esc((cur.items||[]).join(', ')):'')+'</div></div>'+
  ((rd.plan||[]).length?'<div class="y27Card"><h4>🌱 2027년 운을 살리는 실천</h4><ol class="y27Plan">'+rd.plan.map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ol></div>':'')+
  '<div class="y27Up" data-y27-up="1"><div>2028~2031년과 인생 전체 흐름은<br><b>평생사주</b>에서 이어서 볼 수 있어요</div><span>평생사주 보기 ›</span></div></div>';
}
function waitHTML(t){return '<div class="y27Top"><div class="y27Img"></div><small>내 사주 맞춤 리포트</small><h2>2027년 월별 운세</h2></div><div class="y27Wait"><div class="sp"></div>'+t+'</div>';}
var SEL={};
function paint(){
  var body=doc.getElementById('y27Body');if(!body)return;
  var scr=doc.getElementById('y2027');if(!scr||!scr.classList.contains('active'))return;
  if(IS_DEMO){var k0='demo';body.innerHTML=reportHTML(demoReading(),null,SEL[k0]||1);T('y27_demo_show');return;}
  var c=getChart();
  if(!c||!c.pillars){body.innerHTML=productHTML()+'<div class="y27W"><div class="y27Card"><p>먼저 생년월일로 <b>무료 사주</b>를 봐 주세요. 그 명식으로 2027년 운세를 만들어 드려요.</p><button type="button" class="y27Btn" style="margin-top:10px" data-y27-home="1">무료 사주 먼저 보기 ›</button></div></div>';lockBuy(true);T('y27_page_nochart');return;}
  var key=personKey(c),st=ST[key]||{};
  if(!st.status){load(key);st=ST[key]||{};}
  if(st.status==='done'&&st.reading){body.innerHTML=reportHTML(st.reading,c,SEL[key]||1);T('y27_report_show');return;}
  if(st.status==='locked'||st.status==='error'||st.status==='nochart'){
    body.innerHTML=productHTML()+(st.error?'<p class="y27Note" style="color:#c0392b">'+esc(st.error)+'</p>':'');
    T('y27_page');try{root.setPaymentReadinessUI&&root.setPaymentReadinessUI();}catch(_){}
    return;
  }
  body.innerHTML=st.status==='making'?waitHTML('내 명식으로 2027년 열두 달을 계산하고 있어요.<br>30초~1분 정도 걸려요. 화면을 닫아도 저장돼요.'):waitHTML('결제 내역을 확인하고 있어요…');
}
function lockBuy(on){var b=doc.getElementById('y27PayBtn');if(b&&on)b.disabled=true;}

/* ---------- 홈 배너 · 무료 결과 카드 · 화면 ---------- */
function ensureScreen(){
  if(doc.getElementById('y2027'))return;
  var home=doc.getElementById('home');if(!home||!home.parentNode)return;
  var s=doc.createElement('section');s.id='y2027';s.className='screen';
  s.innerHTML='<div class="topbar"><button class="ghost" type="button" aria-label="뒤로" data-y27-back="1"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><div class="brand"><div class="brandline">2027년 정미년 운세</div></div><button class="ghost" type="button"></button></div><div id="y27Body"></div>';
  home.parentNode.insertBefore(s,home.nextSibling);
  new MutationObserver(function(){if(s.classList.contains('active'))paint();}).observe(s,{attributes:true,attributeFilter:['class']});
}
function stripHTML(){return '<div class="y27Img"></div><div class="y27Tx"><small>신년운세 · NEW</small><b>2027년 정미년 운세 · 1,900원</b><span>내 사주로 보는 월별 운세 · 좋은 달 TOP 3</span></div><em>열어 보기 ›</em>';}
function ensureStrip(){
  var home=doc.getElementById('home');if(!home)return;
  var j=doc.getElementById('guiinJourney'),anchor=j||home.querySelector('.profilebar')||home.querySelector('.topbar');if(!anchor||!anchor.parentNode)return;
  var a=home.querySelector('.y27Strip');
  if(a){if(anchor.nextElementSibling!==a)anchor.parentNode.insertBefore(a,anchor.nextSibling);return;}
  a=doc.createElement('div');a.className='y27Strip';a.setAttribute('role','button');a.setAttribute('tabindex','0');a.setAttribute('data-y27-open','home');a.innerHTML=stripHTML();
  anchor.parentNode.insertBefore(a,anchor.nextSibling);
  doc.body.classList.add('y27On');T('y27_banner_show');
}
function ensureDuoUp(){
  if(IS_DEMO)return;
  var v=doc.getElementById('gHomeV2');if(!v)return;
  var row=v.querySelector(':scope > .hv5Row'),duo=v.querySelector(':scope > .hv2Duo'),stars=v.querySelector(':scope > .hv5Stars'),sec=v.querySelector(':scope > .gtSec');
  /* 순서: 오늘의 운세·AI → 평생사주·궁합 → 내 명식 귀인·신살 → … → 사랑과 인연(맨 아래) */
  var after=row||null;
  [duo,stars].forEach(function(el){if(!el)return;var want=after?after.nextElementSibling:v.firstElementChild;if(want!==el)v.insertBefore(el,want);after=el;});
  if(sec&&v.lastElementChild!==sec)v.appendChild(sec);
}
function ensureFreeCard(){
  if(IS_DEMO)return;
  var hooks=[].filter.call(doc.querySelectorAll('.gcvHook'),function(h){return h.offsetParent!==null||h.getClientRects().length;});
  var cards=doc.querySelectorAll('.y27Free'),h=hooks[0];
  if(!h){for(var i=0;i<cards.length;i++)cards[i].remove();return;}
  var d=cards[0];
  for(var k=1;k<cards.length;k++)cards[k].remove();
  if(!d){d=doc.createElement('div');d.className='y27Free';d.setAttribute('data-y27-open','result');d.setAttribute('role','button');
    d.innerHTML='<b>2027년, 몇 월에 움직일까?</b><span>내 명식으로 1~12월 재물·인연·일 흐름과 좋은 달 TOP 3를 풀어 드려요.</span><em>2027년 내 운세 · 1,900원 ›</em>';T('y27_free_card');}
  if(h.nextElementSibling!==d)h.parentNode.insertBefore(d,h.nextSibling);
}
var tick=0;
function shortPh(){var i=doc.getElementById('gjqBirth');if(i&&!IS_DEMO&&/8자리/.test(i.placeholder||''))i.placeholder='생년월일 예) 19980315';}
function sweep(){tick=0;try{shortPh();ensureScreen();ensureStrip();ensureDuoUp();ensureFreeCard();}catch(e){console.warn('Y27_SWEEP',e);}}
function schedule(){if(tick)return;tick=setTimeout(sweep,120);}

doc.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target:null;if(!t)return;
  var o=t.closest('[data-y27-open]');if(o){e.preventDefault();T('y27_open_'+o.getAttribute('data-y27-open'));ensureScreen();go('y2027');try{root.scrollTo(0,0);}catch(_){}return;}
  if(t.closest('[data-y27-back]')){go('home');return;}
  if(t.closest('[data-y27-home]')){go('home');setTimeout(function(){var n=doc.getElementById('gjqName');if(n)n.focus();},200);return;}
  var m=t.closest('[data-y27-m]');if(m){var c=getChart(),k=IS_DEMO?'demo':personKey(c);SEL[k]=Number(m.getAttribute('data-y27-m'))||1;paint();return;}
  if(t.closest('[data-y27-up]')){T('y27_up_lifetime');if(IS_DEMO){go('home');return;}go('result');setTimeout(function(){try{root.openPremiumPay&&root.openPremiumPay();}catch(_){}} ,250);return;}
  if(t.closest('[data-y27-buy]')){
    if(IS_DEMO){var mm=doc.getElementById('y27PayMsg');if(mm)mm.textContent='데모 화면에서는 결제가 되지 않아요.';return;}
    T('y27_buy');var P=root.GuiinTossPayment;if(P&&typeof P.start==='function')P.start('YEAR_2027','y27PayMsg','y27PayBtn');
  }
},true);
doc.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.getAttribute&&e.target.getAttribute('data-y27-open')){e.preventDefault();e.target.click();}});
doc.addEventListener('change',function(e){if(e.target&&e.target.id==='y27PayConsent'&&e.target.checked)T('y27_consent');},true);

/* 결제 완료 후 돌아오면 다시 확인 */
root.guiinY27Refresh=function(){var c=getChart();if(c){var k=personKey(c);delete ST[k];}paint();};
function boot(){
  injectCSS();sweep();
  var mo=new MutationObserver(schedule);mo.observe(doc.body,{childList:true,subtree:true});
  if(IS_DEMO&&/[?&#]y2027\b/.test(location.href))setTimeout(function(){go('y2027');},400);
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
