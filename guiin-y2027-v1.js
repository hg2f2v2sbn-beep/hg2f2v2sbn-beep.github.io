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
'.y27Gl{background:linear-gradient(160deg,#fff4e0,#fffdf8);border:1px solid #f0d7b0;border-radius:18px;padding:14px;margin:0 0 12px}',
'.y27GlT{font-size:13px;font-weight:900;color:#8a5a1c;margin-bottom:6px}',
'.y27GlL{font-size:16px;font-weight:800;line-height:1.6;color:#2b2622;margin:0 0 10px;word-break:keep-all}',
'.y27GlG{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
'.y27GlC{display:flex;flex-direction:column;align-items:flex-start;gap:2px;background:#fff;border:1px solid #f1e5c8;border-radius:14px;padding:10px 12px;text-align:left;cursor:pointer;min-height:72px}',
'.y27GlC i{font-style:normal;font-size:18px}.y27GlC small{font-size:12px;color:#8a7a5a;font-weight:700}.y27GlC b{font-size:18px;color:#2b2622}',
'.y27GlS{font-size:13px;font-weight:900;color:#5c4a22;margin:12px 0 6px}',
'.y27GlM{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}',
'.y27GlM button{border:1px solid #ead9b3;background:#fff;border-radius:12px;padding:9px 0;font-size:13.5px;font-weight:800;color:#4a3d22;min-height:40px}',
'.y27GlM button.on{background:#2f5d46;border-color:#2f5d46;color:#fff}',
'.y27Why{background:#fff;border:1px solid #eadfc8;border-radius:16px;margin:0 0 10px;overflow:hidden}',
'.y27Why>summary{list-style:none;cursor:pointer;padding:14px;font-weight:800;font-size:14.5px;color:#3a2f1c;display:flex;justify-content:space-between;gap:8px}',
'.y27Why>summary::-webkit-details-marker{display:none}.y27Why>summary span{flex:0 0 auto;font-size:12.5px;color:#a3741c}',
'.y27Why[open]>summary span{visibility:hidden}.y27Why>.y27Card,.y27Why>div{margin:0 10px 10px}',
'.y27G6{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}',
'.y27G6 div{background:#fff;border:1px solid #eadfc8;border-radius:12px;padding:9px 2px;text-align:center;font-size:11px;font-weight:800;line-height:1.35;word-break:keep-all}',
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
'.y27B4{grid-template-columns:repeat(2,1fr)}',
'.y27Area{border-top:1px dashed #eadfc8;padding-top:10px;margin-top:10px}.y27Area:first-of-type{border-top:0;margin-top:4px;padding-top:0}',
'.y27Area h5{margin:0 0 4px;font-size:14px;color:#2b2f63}.y27Area p{font-size:13.5px}',
'.y27Rows{margin-top:12px;display:grid;gap:8px}',
'.y27Row{border:1px solid #efe6d6;border-radius:12px;padding:10px 12px;background:#fffdf8}',
'.y27Row .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}.y27Row b{font-size:13.5px}.y27Row i{font-style:normal;color:#e8a317;letter-spacing:-1px;font-size:13px}',
'.y27Row p{font-size:13px!important;line-height:1.65}',
'.y27Ppl{margin-top:10px;font-size:13px;line-height:1.65;color:#3d3833;background:#f4f7f2;border-radius:12px;padding:10px 12px}',
'.y27Warn{margin-top:8px;font-size:13px;line-height:1.65;color:#5a2a22;background:#fff1ec;border:1px solid #f3cfc4;border-radius:12px;padding:10px 12px}.y27Warn b{color:#c0392b}',
'.y27Nav{display:flex;justify-content:space-between;margin-top:12px}.y27Nav button{border:1px solid #e3d7bd;background:#fff;border-radius:99px;padding:7px 14px;font-weight:800;font-size:13px;color:#2b2622;cursor:pointer}',
'.y27SamTop{margin:2px 0 8px}.y27SamBadge{display:inline-block;border-radius:99px;padding:4px 11px;font-size:12.5px;font-weight:900;background:#eef2ea;color:#2f5d46}',
'.y27Sam-now .y27SamBadge{background:#fde8e3;color:#b23a26}.y27Sam-next .y27SamBadge{background:#fff3d6;color:#8a5a00}',
'.y27SamWhy{font-size:12.5px;line-height:1.6;color:#5b5550;background:#faf6ee;border-radius:10px;padding:8px 10px;margin-bottom:8px}.y27SamWhy b{color:#2b2f63}',
'body.y27Active .guiinDemoBadge{display:none!important}',
'.y27Sum p{margin:0 0 10px!important;font-size:14px!important;line-height:1.8!important}.y27Sum p.lead{font-size:15.5px!important;font-weight:800;color:#2b2f63}',
'.y27Facts{display:flex;flex-direction:column;gap:5px;background:#f6f3fb;border-radius:12px;padding:10px 12px;margin:4px 0 12px;font-size:12.5px;line-height:1.5;color:#4a4560}.y27Facts .t{font-weight:900;color:#6b4fc4;font-size:12px}.y27Facts b{color:#2b2f63}',
'.y27Sample{display:block;margin:10px 0 0;text-align:center;border:1.5px solid #c9a35a;border-radius:14px;padding:11px 0;font-weight:900;font-size:14px;color:#2b2f63;background:#fffaf0;text-decoration:none}',
'.y27Pc{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 10px}',
'.y27Pc .pc{background:#faf6ee;border:1px solid #eadfc8;border-radius:12px;text-align:center;padding:6px 0 8px}',
'.y27Pc .pc small{display:block;font-size:11px;color:#8a8070;font-weight:700}.y27Pc .pc b{display:block;font-size:22px;line-height:1.25;color:#2b2622;font-family:"Noto Serif CJK KR",serif}.y27Pc .pc b i{display:block;font-style:normal;font-size:11px;color:#8a8070;font-family:inherit}',
'.y27Pc .pc b.g{margin:4px 5px;border-radius:10px;padding:3px 0 4px;color:#fff;font-size:24px}.y27Pc .pc b.g i{color:rgba(255,255,255,.92);font-weight:700}',
'.y27Pc .pc b.g목{background:#4b9a63}.y27Pc .pc b.g화{background:#df5e55}.y27Pc .pc b.g토{background:#c9974a}.y27Pc .pc b.g금{background:#eef0f2;color:#3c434a;box-shadow:inset 0 0 0 1px #c9cdd2}.y27Pc .pc b.g금 i{color:#5d656d}.y27Pc .pc b.g수{background:#2f5f8f}',
'.y27Pc .pc.me b.g:first-of-type{color:#fff}.y27Pc .pc.me b.g금:first-of-type{color:#3c434a}.y27Pc .pc.me{box-shadow:0 0 0 2px #c0392b inset}',
'.y27Pc .pc.me{background:#fff3ef;border-color:#e8b7a8}.y27Pc .pc.me b:first-of-type{color:#c0392b}.y27Pc .pc em{display:block;font-style:normal;font-size:10.5px;color:#c0392b;font-weight:800;margin-top:2px}',
'.y27Kv{display:flex;gap:10px;font-size:13px;line-height:1.55;padding:6px 0;border-bottom:1px dashed #eee}.y27Kv span{flex:none;width:64px;color:#8a8070;font-weight:700}.y27Kv b{font-weight:700;color:#2b2622}',
'.y27Eb{margin:8px 0 4px}.y27Eb .eb{display:flex;align-items:center;gap:8px;font-size:12px;margin:3px 0}.y27Eb .eb span{width:16px;font-weight:800}.y27Eb .eb i{flex:1;height:8px;background:#f0ebe1;border-radius:99px;overflow:hidden}.y27Eb .eb u{display:block;height:100%;border-radius:99px}.y27Eb .eb em{width:34px;text-align:right;font-style:normal;color:#8a8070}',
'.e목{background:#5fa84a}.e화{background:#e8553f}.e토{background:#c9974a}.e금{background:#9aa0a6}.e수{background:#4f8fd1}',
'.y27Sub{margin:12px 0 4px;font-weight:900;font-size:13.5px;color:#2b2f63}',
'.y27Hits{margin:0;padding-left:18px;font-size:13px;line-height:1.7;color:#3d3833}.y27Mut{font-size:13px;color:#777}',
'.y27Chart .y27Sam{margin-top:10px;border-top:1px dashed #eadfc8;padding-top:10px}',
'.y27Ai{margin-top:12px;background:#f6f3fb;border-radius:12px;padding:10px 12px}.y27Ai b{font-size:13.5px;color:#4b2fa0}.y27Ai div{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}.y27Ai button,.y27AiBig div button{border:1px solid #cfc3ef;background:#fff;color:#3b2a7a;border-radius:99px;padding:7px 11px;font-size:12.5px;font-weight:800;cursor:pointer}.y27Ai small{font-size:11px;color:#8a84a0}',
'.y27AiBig{background:#fff;border:2px solid #cfc3ef;border-radius:16px;padding:14px;margin-bottom:10px}.y27AiBig b{font-size:15.5px;color:#2b2f63}.y27AiBig p{font-size:13px;color:#555;line-height:1.6;margin:4px 0 8px}.y27AiBig div{display:flex;flex-wrap:wrap;gap:6px}',
'.glfFacts{background:#fffdf8;border:1px solid #eadfc8;border-radius:16px;padding:14px;margin:10px 0 14px}.glfFacts .gfT{font-weight:900;font-size:15px;margin-bottom:6px;color:#2b2622}',
'.gfLuck{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.gfLuck span{flex:none;border:1px solid #e3d7bd;border-radius:12px;padding:6px 9px;font-size:11.5px;text-align:center;background:#fff;color:#5b5550;line-height:1.35}.gfLuck span b{display:block;font-size:14px;color:#2b2622}.gfLuck span i{display:block;font-style:normal;font-size:10.5px;color:#999}.gfLuck span.on{background:#1e2147;border-color:#1e2147;color:#e4e0f6}.gfLuck span.on b{color:#f6dfa2}',
'.gfPast{margin:4px 0;padding-left:16px;font-size:13px;line-height:1.7;color:#4a4540}.gfPast li{margin-bottom:4px}.gfPast li.s{color:#2b2622;font-weight:600}.gfPast li b{color:#2b2f63}',
'.gfNote{font-size:12px;color:#8a8070;line-height:1.6;margin:6px 0 0}',
'.gfPast li small{color:#8a8070;font-weight:600}',
'.y27Plan{margin:0;padding-left:18px;font-size:13px;line-height:1.75;color:#3d3833}',
'.y27Br{margin:14px 0;padding:16px;border-radius:16px;background:linear-gradient(160deg,#fffaf0,#fff);border:1.5px solid #c9a35a}.y27BrT{font-weight:900;font-size:15px;color:#1e2147;margin-bottom:6px}.y27Br p{font-size:13.5px;line-height:1.7;color:#333;margin:0}.y27Br ul{margin:8px 0 10px;padding-left:18px;font-size:13px;line-height:1.7;color:#444}.y27Br small{display:block;text-align:center;font-size:11.5px;color:#888;margin-top:6px}',
'.y27Tags{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 4px}.y27Tags span{font-size:11.5px;border-radius:999px;padding:3px 9px;background:#f3f1ec;color:#555}.y27Tags b{font-weight:800}.y27Tags .tg{background:#e9f5ec;color:#1f5a43}.y27Tags .tp{background:#fdeef3;color:#9b2c55}.y27Tags .tb{background:#eaf1fb;color:#244b7a}.y27Tags .tr{background:#fdecea;color:#a3322a}',
'.y27Dir{margin-top:10px;font-size:12.5px;color:#5b4a1d;background:#fbf3df;border-radius:10px;padding:9px 11px;line-height:1.55}',
'.gxAcc{margin:14px 0 4px;padding:14px;border-radius:16px;background:#fff;border:1.5px solid #cfe3d3}.gxAccT{font-weight:900;font-size:16px;color:#1f5a43}.gxAccS{font-size:12px;color:#7a7468;margin:3px 0 8px}.gxAccR{padding:9px 0;border-top:1px dashed #e4ddcc;font-size:14px;line-height:1.65;color:#333}.gxAccR b{display:block;color:#1e2147;font-size:13.5px}.gxAccP{font-size:14px;line-height:1.75;color:#333;margin:6px 0 0}',
'.gxAccV{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:13px;color:#555}.gxAccV button{border:1px solid #cfe3d3;background:#f4faf5;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;color:#1f5a43}',
'.gxCalc{margin-top:12px;border-top:1px dashed #e4ddcc;padding-top:8px}.gxCalc summary{cursor:pointer;font-size:13px;font-weight:800;color:#5b4a1d}.gxCalc ul{margin:6px 0 0;padding-left:16px;font-size:12.5px;line-height:1.7;color:#555}',
'.gxTf{margin-top:6px}.gxTf button{padding:4px 10px;font-size:12px}.gxTf span{font-size:12px;color:#8a8070}',
'.gxRev{margin:14px 0;padding:14px;border-radius:16px;background:#fffaf0;border:1.5px solid #e9d7ad;text-align:center}.gxRev b{font-size:15px;color:#3b2a00}.gxStars{margin:8px 0}.gxStars button{border:0;background:none;font-size:30px;color:#e0b84a;padding:0 3px}.gxRev textarea{width:100%;box-sizing:border-box;min-height:64px;border:1px solid #e4dccd;border-radius:10px;padding:8px;font-size:14px;font-family:inherit}.gxRevGo{margin-top:8px;width:100%;border:0;border-radius:12px;background:#1f5a43;color:#fff;font-weight:800;font-size:14px;padding:11px}.gxRev small{display:block;margin-top:6px;font-size:11px;color:#8a8070}.gxRevMsg{margin:6px 0 0;font-size:12.5px;color:#a3322a}',
'.gxRevQ{background:linear-gradient(135deg,#fff8e6,#fff3f0);border-style:dashed}.gxRevQ small{display:block;font-size:12px;color:#8a7b60;margin-top:2px}.gxRevQ .gxStars button{font-size:34px}'+
'.gxRevList{margin:12px 0;padding:12px 14px;border-radius:14px;background:#fff;border:1px solid #eadfc8}.gxRevH{font-weight:800;font-size:13.5px;color:#3b2a00;margin-bottom:6px}.gxRevI{font-size:13px;line-height:1.6;color:#444;padding:5px 0;border-top:1px dashed #eee}.gxRevI span{color:#e0b84a;letter-spacing:-1px}',
'.gxAccTime{display:block;width:100%;margin-top:10px;border:1px dashed #c9a35a;background:#fbf3df;border-radius:12px;padding:10px;font-size:13px;font-weight:800;color:#6b4e12;text-align:left}.gxAccMore{display:block;width:100%;margin-top:8px;border:0;background:#1f5a43;color:#fff;border-radius:12px;padding:11px;font-size:13.5px;font-weight:800}',
'.y27Mup{margin-top:10px;font-size:12.5px;color:#5b4a1d;background:#fbf3df;border-radius:10px;padding:9px 11px;cursor:pointer}.y27Mup b{color:#1e2147}',
'.y27Bundle{display:block;margin:12px 0;padding:12px 14px;border-radius:14px;background:#fbf3df;border:1px dashed #c9a35a;cursor:pointer}.y27Bundle b{color:#1e2147}.y27Bundle span{display:block;font-size:12.5px;color:#555;margin-top:3px;line-height:1.5}.y27Bundle em{display:inline-block;margin-top:7px;font-style:normal;font-weight:900;font-size:12.5px;color:#7a5a12}',
'.y27Up{background:linear-gradient(120deg,#1e2147,#2b2f63);color:#fff;border-radius:14px;padding:12px;font-size:12.5px;line-height:1.5;display:flex;align-items:center;gap:8px;cursor:pointer}',
'.y27Up b{color:#f6dfa2}.y27Up span{flex:none;background:#f1c04d;color:#3b2a00;border-radius:10px;padding:7px 9px;font-weight:900;font-size:12px}',
'.y27Demo{background:#fff6dc;border:1px dashed #d9b45a;border-radius:12px;padding:8px 10px;font-size:12px;color:#6b5420;margin-bottom:10px;line-height:1.5}',
'.y27Wait{text-align:center;padding:40px 16px;color:#555;font-size:14px;line-height:1.7}',
'.y27Wait .sp{width:34px;height:34px;border:3px solid #e8dcc0;border-top-color:#1e2147;border-radius:50%;margin:0 auto 12px;animation:y27spin 1s linear infinite}',
'@keyframes y27spin{to{transform:rotate(360deg)}}',
'#resultView.gR1>.y27RStrip{order:1}.y27RStrip{display:flex;align-items:center;gap:10px;margin:10px 0;padding:11px 14px;border-radius:14px;background:linear-gradient(120deg,#1e2147,#3a2f63);color:#fff;cursor:pointer;font-size:13.5px;line-height:1.45}.y27RStrip b{color:#f5d27a}.y27RStrip .y27RsT{flex:1;min-width:0}.y27RStrip em{font-style:normal;flex:none;background:#f5d27a;color:#1e2147;font-weight:900;font-size:12.5px;border-radius:999px;padding:6px 10px}'+
'.y27Free{display:block;margin:10px 0;padding:12px 14px;border-radius:16px;background:linear-gradient(120deg,#1e2147,#30346b);border:1.5px solid #c9a35a;color:#fff;cursor:pointer}',
'.y27Free ul,.y27Tz ul{list-style:none;margin:8px 0 0;padding:0}.y27Free li,.y27Tz li{display:flex;gap:7px;align-items:flex-start;font-size:13px;line-height:1.5;margin:4px 0}.y27Free li i,.y27Tz li i{font-style:normal;flex:0 0 auto}.y27Free li{color:#ecebfa}.y27Free li b{color:#f6dfa2}.y27Free li.lk,.y27Tz li.lk{opacity:.75}',
'.y27Tz{margin:0 0 14px;padding:14px 16px;border-radius:16px;background:#fff;border:1.5px solid #c9a35a}.y27TzH{font-weight:900;font-size:14px;color:#1e2147}.y27Tz li{color:#333}.y27Tz li b{color:#1e2147}.y27TzN{font-size:11.5px;color:#888;margin-top:6px}',
'.y27Free b{color:#f6dfa2;font-size:15px}.y27Free span{display:block;font-size:12px;color:#e4e0f6;margin-top:3px}.y27Free em{display:inline-block;margin-top:8px;font-style:normal;font-weight:900;font-size:13px;background:#f1c04d;color:#3b2a00;border-radius:10px;padding:6px 10px}'
].join('\n');
function injectCSS(){if(doc.getElementById('y27Css'))return;var s=doc.createElement('style');s.id='y27Css';s.textContent=CSS;doc.head.appendChild(s);}

/* ---------- 예시 리포트 (demo.html 전용 · 1995.5.20 낮 12시 · 신해일주 · y27v2 형식) ---------- */
var DEMO={summary:'2027년은 한마디로 "어깨는 무거워지지만, 사람 덕에 버티고 올라서는 해"야. 해야 할 일과 기대가 한꺼번에 늘어나는데, 그걸 혼자가 아니라 사람과 함께 풀어 갈 때 올해의 운이 제대로 열려.\n\n명식으로 보면 이유가 분명해. 2027년의 천간 정화(丁)는 신금 일간에게 편관이야. 편관은 나를 단련시키는 압박과 책임이라, 회사에선 맡는 일이 커지고 평가받는 자리에 자주 서게 되고, 혼자 일한다면 마감과 약속이 빡빡해져. 지지 미토(未)는 편인으로 생각과 공부가 깊어지는 기운이고, 무엇보다 일지 해수와 미토가 반합을 이뤄. 내 생활의 중심 자리와 올해 기운이 손을 잡는다는 뜻이라, 혼자 버티기보다 사람을 통하면 돈과 기회가 훨씬 빨리 들어와. 여기에 태어난 해가 돼지띠라서 2027년은 삼재의 마지막 해, 날삼재야.\n\n상반기는 움직이는 때야. 2월(임인월)엔 재물과 인연이 함께 열리고 천을귀인 글자까지 들어와, 올해 첫 기회가 사람을 통해 와. 3월엔 재주가 돈으로 바뀌고, 6월(병오월)엔 일에서 인정받을 기회가 가장 커. 다만 5월(을사월)은 일지와 정면으로 부딪히는 충이 들어와 이사·이직·큰 계약을 서두르면 손해 보기 쉬워. 하반기는 지키고 다지는 때야. 7월엔 공부와 계약이 잘 풀리지만, 8월(무신월)과 10월엔 겁재가 들어와 사람 때문에 돈이 새기 쉬우니 지갑을 단단히 닫아 둬.\n\n올해는 "왜 나만 이렇게 바쁘지", "도와 달라고 하면 약해 보일까" 하는 마음이 자주 들 수 있어. 책임감이 강한 신금 일간이라 더 그래. 그런데 올해 운의 열쇠가 바로 거기에 있어. 혼자 다 해내려는 마음을 조금 내려놓고, 2월과 6월에 손 내미는 사람을 꼭 붙잡아. 삼재가 빠져나가는 해인 만큼, 올해 정리해 둔 것들이 2028년의 가벼운 출발이 돼.',
past:[{year:2024,ganji:'갑진',text:'2024년 갑진년은 정재·정인이 들어온 해인데 일지 해와 진토가 원진이었어. 수입은 안정됐지만 가까운 사람에게 서운한 일이 쌓였을 거야. \"내 마음을 몰라준다\"는 생각이 자주 들었을 거고, 특히 5월은 마음이 많이 흔들렸을 거야.'},{year:2025,ganji:'을사',text:'2025년 을사년은 사화가 일지·년지 해수와 정면으로 충한 해야. 이사·이직·관계 정리처럼 생활의 판이 흔들리는 일이 있었을 거야. 특히 4월과 5월은 버티느라 정말 힘들었을 거야. 그때의 변화가 2027년 봄 기회의 바탕이 돼.'},{year:2026,ganji:'병오',text:'2026년 병오년은 정관·편관이 동시에 들어와 책임과 평가가 확 늘어난 해야. 일이 몰리고 "나만 바쁘다"는 느낌이 컸을 거야. 특히 5월은 몸도 마음도 많이 지쳤을 거야. 2027년엔 그 책임이 사람의 도움으로 가벼워지기 시작해.'}],
chartText:'내 네 기둥으로 보면 2027년은 안쪽과 바깥쪽이 동시에 움직이는 해야. 년주와 일주의 해수가 모두 2027년 미토와 반합해서, 바깥 평판과 가장 가까운 관계 양쪽에서 사람을 통한 기회가 열려. 시주의 오화도 미토와 육합이라 미래 계획이나 후배·아랫사람 쪽에서 좋은 연결이 생겨. 대신 월주의 신금을 2027년 정화가 눌러서 직장과 생활 환경에서는 압박과 책임이 커져. 일간이 약한 편(신약)이라 혼자 모든 걸 감당하면 쉽게 지치기 때문에, 올해는 합이 들어오는 사람과 함께 움직이는 쪽이 확실히 유리해. 지금 갑신 대운(정재)은 돈을 차곡차곡 쌓는 10년이라, 2027년 봄에 들어오는 기회를 저축으로 연결하면 대운의 힘을 제대로 쓸 수 있어.',
yearFacts:{stem:'정',stemTg:'편관',branch:'미',branchTg:'편인',rel:['반합'],guiin:false,dayStem:'신',dayBranch:'해'},
areas:{money:'2027년 돈은 "혼자 벌기보다 연결해서 버는 해"야. 2월(임인월)과 3월(계묘월)에 재성이 들어와 소개·제안·부업처럼 사람을 통한 수입이 열려. 이때 들어온 제안은 바로 거절하지 말고 조건을 비교해 봐. 반대로 8월(무신월)과 10월(경술월)엔 겁재가 들어와 모임·경조사·빌려준 돈으로 지출이 커지기 쉬워. 올해 돈 관리 원칙은 하나야. 봄에 들어온 돈의 일부를 따로 떼어 두고, 가을엔 그 통장을 건드리지 않는 것이야.',
love:'연애운은 상반기가 확실히 좋아. 솔로라면 2월과 3월에 소개나 모임에서 말이 잘 통하는 사람을 만나기 쉽고, 12월엔 도화가 들어와 연말 모임에서 새로운 인연이 생기기 쉬워. 연애 중이라면 6월과 7월에 관계가 한 단계 깊어지는 이야기가 나오기 좋아. 다만 4월은 서운함이 쌓이기 쉽고 5월은 말이 날카로워지기 쉬워서, 이 두 달엔 결론을 내는 대화보다 마음을 듣는 대화가 필요해. 재회를 고민한다면 성급히 연락하기보다 여름 이후에 차분히 시도하는 편이 나아.',
work:'일에서는 "올해 맡은 일이 내 평판이 되는 해"야. 정미년의 편관 기운 때문에 책임과 평가가 늘지만, 그만큼 눈에 띌 기회도 많아. 가장 좋은 때는 6월(병오월)이야. 정관과 귀인 글자가 함께 들어와 승진·평가·좋은 자리 제안이 오기 쉬워. 이직을 생각한다면 봄에 정보를 모으고 6월 전후로 움직이는 게 좋고, 5월엔 충동적으로 그만두지 마. 7월부터는 공부·자격증으로 실력을 쌓기 좋은 흐름이야.',
doc:'문서·계약운은 여름부터 가을까지 꾸준히 좋아. 7월(정미월)엔 편인 기운과 합이 함께 들어와 시험·자격증·계약 서류가 잘 풀리고, 9월과 10월에도 공부와 문서 일이 순조로워. 반대로 5월엔 일정이 바뀌거나 조건이 뒤집히기 쉬우니 이사·전세 계약 같은 큰 서류는 피하는 게 좋아. 중요한 계약은 7월 이후에, 도장 찍기 전에 한 번 더 읽는 습관을 들여.'},
samjae:{branch:'해',tti:'돼지띠',group:'돼지·토끼·양띠',status:'now',label:'날삼재 · 삼재 마지막 해',period:'2025~2027년',note:'2028년 2월 4일(입춘)에 삼재가 끝나요',text:'1995년 을해년생, 돼지띠라서 2025년부터 2027년까지가 삼재 기간이고 2027년은 그 마지막 해인 날삼재야. 날삼재는 삼재가 빠져나가는 해라서 들어올 때보다 부담은 덜하지만, 끝나기 직전에 마무리가 흐트러지기 쉬워. 그래서 5월처럼 원래 조심할 달엔 이사·이직·큰 계약을 서두르지 않는 게 좋고, 빌려준 돈이나 미뤄 둔 일은 올해 안에 정리해 둬. 반대로 2028년 2월 4일 입춘이 지나면 삼재가 완전히 끝나서, 올해 정리해 둔 만큼 2028년에 가볍게 새로 시작할 수 있어.'},
best:{money:{month:2,pillar:'임인'},love:{month:2,pillar:'임인'},work:{month:6,pillar:'병오'},doc:{month:7,pillar:'정미'}},
caution:[{month:5,pillar:'을사',reason:'변동·이동이 생기기 쉬워 큰 결정은 한 번 더 살피는 달'},{month:8,pillar:'무신',reason:'나가는 돈이 늘기 쉬운 달'}],
plan:['2월과 3월엔 먼저 연락하고 먼저 제안해. 올해 돈과 인연이 가장 크게 열리는 때야.','5월엔 이사·이직·큰 계약을 미루고 정보만 모아.','8월과 10월엔 한 달 지출 한도를 정하고, 돈을 빌려주는 일은 정중히 거절해.','6월 평가나 면접이 있다면 5월부터 준비해 둬. 올해 일에서 가장 큰 기회야.'],
months:[
['새해 계획을 정리하는 달','1월은 새로 벌이기보다 올해 판을 짜는 달이야. 신축월의 비견이 들어와 내 기준과 고집이 또렷해지고, 편인 기운이 함께 와서 생각이 많아져. 예를 들어 하고 싶은 일이 여러 개라면 이 달에 두세 개로 줄이는 게 좋아. 계획을 머릿속에만 두지 말고 믿는 사람 한 명에게 말해 두면 실천이 훨씬 쉬워져.',[3,'큰돈이 들어오는 달은 아니야. 대신 한 해 예산을 짜기에 딱 좋아. 고정 지출과 구독료를 정리해 두면 봄에 들어오는 돈을 그대로 모을 수 있어. 예를 들어 매달 나가는 돈을 표로 한 번 정리해 두면, 2월에 돈이 들어왔을 때 어디에 둘지 바로 정할 수 있어.'],[3,'솔로라면 새 인연보다 기존 지인과의 연락이 편한 달이야. 연애 중이라면 올해 함께하고 싶은 일을 이야기해 봐. 큰 다툼은 없지만 고집이 세질 수 있어. 특히 오래 알던 친구에게 편하게 연락해 봐. 새로운 소개가 그쪽에서 이어지기 쉬워.'],[3,'새 일을 시작하기보다 배울 것을 정하고 기초를 다지는 달이야. 올해 따고 싶은 자격증이나 공부를 이 달에 정해 둬.'],[4,'공부 계획표, 자격증 접수 같은 서류 준비에 좋아. 시험 일정을 미리 확인해 두면 하반기가 편해.'],'비슷한 생각을 가진 친구와 이야기하면 힘이 나. 다만 경쟁심을 자극하는 사람과는 거리를 둬.','혼자 다 하려고 계획을 너무 크게 잡지 마. 1월에 세운 계획은 3개 이하로.','올해 목표를 세 줄로 적어 눈에 보이는 곳에 붙여 둬.',['정리','계획','기초'],['흰색 노트','깨끗한 책상']],
['돈과 인연이 같이 열리는 달','2월은 올해 가장 먼저 크게 열리는 달이야. 임인월의 인목이 신금 일간에게 정재이고, 일지 해와 합까지 해서 사람을 통한 돈과 인연이 동시에 들어와. 인목은 천을귀인 글자이기도 해서 도와주는 사람이 나타나기 쉬워. 예를 들어 지인의 소개로 일이 들어오거나, 모임에서 마음 맞는 사람을 만날 수 있어. 다만 상관 기운 때문에 말이 앞서기 쉬우니 약속은 꼭 확인해.',[5,'올해 재물운 최고의 달이야. 소개·부업·추가 일거리처럼 사람을 통한 수입이 열려. 들어온 제안은 바로 거절하지 말고 조건을 메모해 비교해 봐. 특히 오래 연락이 없던 지인에게서 일 이야기가 오면 반갑게 받아 봐. 올해 첫 큰 수입이 거기서 시작되기 쉬워.'],[4,'솔로라면 소개팅이나 모임에서 대화가 잘 통하는 사람을 만나기 쉬워. 연애 중이라면 함께하는 계획이 생기며 관계가 가까워져. 특히 지인의 소개는 웬만하면 한 번은 만나 봐. 올해 인연운이 가장 먼저 열리는 달이야.'],[4,'아이디어를 꺼내면 반응이 좋은 달이야. 회의나 제안서에서 먼저 의견을 내 봐.'],[3,'계약은 무난하지만 말로 한 약속이 어긋나기 쉬워. 중요한 조건은 꼭 문자나 메일로 남겨.'],'소개해 준 사람, 오래된 지인이 귀인이야. 먼저 연락하는 쪽이 이득이야.','기분 좋다고 지키지 못할 약속을 하지 마. 말한 것은 메모로 남겨.','좋은 제안이 오면 그 자리에서 답하지 말고 하루 생각한 뒤 조건을 맞춰 봐.',['시작','소개','표현','기회'],['초록색 소품','메모장','카페 창가 자리']],
['재주가 돈이 되는 달','3월은 내가 잘하는 일이 돈으로 바뀌는 달이야. 계묘월의 계수는 식신, 묘목은 편재라서 재능과 손재주가 수입으로 이어지는 흐름이야. 일지 해와 묘가 손잡아 사람과 함께할 때 결과가 커져. 예를 들어 미뤄 둔 부업이나 판매, 작은 프로젝트를 이 달에 시작하면 반응이 좋아. 완벽하게 준비될 때까지 기다리지 말고 작게라도 먼저 내놔.',[5,'부수입과 판매운이 좋은 달이야. 중고 판매, 외주, 부업처럼 내 손으로 버는 돈이 들어와. 다만 들어온 만큼 쓰기 쉬우니 절반은 바로 따로 떼어 둬. 예를 들어 안 쓰는 물건을 팔거나 주말 외주를 받는 것처럼 작게 시작해도 이 달엔 결과가 눈에 보여.'],[4,'편하게 웃는 자리에서 호감이 생기는 달이야. 솔로라면 취미 모임이 좋고, 연애 중이라면 같이 무언가를 만들거나 배우면 가까워져. 예를 들어 원데이 클래스나 운동 모임처럼 함께 웃을 일이 있는 자리에서 자연스럽게 가까워져.'],[3,'큰 평가보다는 작은 결과물을 먼저 보여 주는 게 좋아. 성과를 숫자나 사진으로 남겨 둬.'],[3,'판매 조건, 외주 계약서처럼 돈이 오가는 서류는 금액과 날짜를 꼭 확인해.'],'같이 일하자는 사람이 나타나기 쉬워. 역할과 몫을 처음부터 정하면 오래가.','들어온 돈을 바로 큰 지출로 쓰지 마. 4월까지는 모아 두는 게 좋아.','작게라도 먼저 내놔. 이 달엔 시작한 사람이 이겨.',['재능','판매','협력'],['연두색 옷','꽃 화분']],
['실속을 챙기고 서운함은 바로 푸는 달','4월은 돈은 안정적인데 마음이 쉽게 서운해지는 달이야. 갑진월의 갑목이 정재라 고정 수입은 탄탄해지지만, 일지 해와 진토가 원진이라 가까운 사람의 말 한마디를 오래 곱씹기 쉬워. 예를 들어 연인이나 가족의 무심한 말에 하루 종일 기분이 가라앉을 수 있어. 오해가 생기면 그날 바로 가볍게 풀어 둬. 서류나 계약은 꼼꼼히 보면 도움이 돼.',[4,'고정 수입을 다지기 좋은 달이야. 적금이나 자동이체 저축을 시작하면 오래 유지돼. 큰 투자보다 꾸준히 쌓는 쪽이 맞아. 예를 들어 자동이체로 월급의 10%만 따로 모아도 하반기 지출이 커지는 달을 버틸 힘이 생겨.'],[3,'서운함이 쌓이기 쉬운 달이야. 솔로라면 새 인연보다 나를 돌보는 데 집중해. 연애 중이라면 속마음을 쌓아 두지 말고 짧게라도 말해. 예를 들어 "왜 그 말을 했어?"보다 "그 말이 좀 서운했어"라고 말하면 다툼으로 번지지 않아.'],[3,'무난한 달이야. 새 일을 크게 벌이기보다 하던 일을 마무리하고 정리해.'],[4,'정인 기운이 들어와 문서 일이 잘 풀려. 미뤄 둔 서류, 보험·통신 계약 정리에 좋아.'],'도움을 주는 윗사람이 있어. 다만 말투에 예민해지기 쉬우니 감정은 한 박자 늦게 표현해.','감정이 올라온 상태로 답장하지 마. 한 시간 뒤에 보내도 늦지 않아.','서운한 일은 그날 안에 짧게 말하고 넘겨. 쌓아 두면 5월에 크게 터져.',['실속','저축','대화'],['갈색 지갑','다이어리']],
['큰 결정은 미루고 정보만 모으는 달','5월은 올해 가장 조심해야 할 달이야. 을사월의 사화가 일지 해수와 정면으로 부딪히는 충이라, 이사·이직·일정 변경처럼 생각지 못한 변동이 생기기 쉬워. 일에서는 정관 기운으로 책임을 맡을 기회가 오지만, 이 달에 서둘러 내린 결정은 나중에 뒤집히기 쉬워. 예를 들어 홧김에 회사를 그만두거나 급하게 집을 계약하는 일은 피해. 이 달은 정보를 모으고 결정은 6월 이후로 넘겨.',[3,'편재가 들어와 돈 이야기는 많지만, 큰돈이 오가는 결정은 다음 달로 미뤄도 손해가 없어. 투자 제안이나 급한 돈 부탁은 한 번 더 확인해. 특히 "지금 아니면 안 된다"는 투자 권유는 이 달엔 듣기만 하고 결정은 6월 이후로 넘겨.'],[2,'말이 날카로워지기 쉬운 달이야. 연애 중이라면 다툼이 생겼을 때 결론을 내기보다 마음부터 들어 줘. 솔로라면 급하게 시작하는 관계는 조심해. 특히 이 달에 내린 이별이나 고백 같은 큰 결정은 6월에 다시 생각해도 늦지 않아.'],[4,'새 역할이나 책임 있는 자리 제안이 오기 쉬워. 받는 건 좋지만, 조건은 6월에 다시 확인하고 확정해.'],[3,'조건이 바뀌거나 일정이 뒤집히기 쉬워. 이사·전세 계약, 큰 구매 계약은 가능하면 피해.'],'평소와 달리 부딪히는 사람이 생길 수 있어. 맞서기보다 한발 물러서는 쪽이 이득이야.','홧김에 그만두기, 급하게 계약하기, 큰돈 빌려주기. 이 세 가지는 이 달에 하지 마.','결정이 급하게 느껴질수록 일주일만 기다려 봐. 6월에 훨씬 좋은 조건이 보여.',['점검','유연함','기다림'],['물병','산책길']],
['일에서 인정받는 달','6월은 올해 일운이 가장 좋은 달이야. 병오월의 병화는 정관, 오화는 천을귀인 글자라 평가·승진·좋은 자리 제안이 오기 쉬워. 그동안 해 온 일이 윗사람 눈에 띄고, 도와주는 사람이 자연스럽게 나타나. 예를 들어 미뤄 둔 면접이나 발표가 있다면 이 달에 잡는 게 좋아. 책임이 커지는 만큼 일정은 여유 있게 잡아 둬.',[3,'성과가 보상으로 이어질 수 있는 달이야. 연봉 협상이나 성과 이야기를 꺼내기 좋아. 큰 지출은 없지만 축하 자리 비용은 미리 생각해 둬. 예를 들어 평가 시즌이라면 내가 한 일을 숫자로 정리해 가면 보상 이야기를 꺼내기가 훨씬 쉬워져.'],[4,'믿음직한 모습이 호감을 주는 달이야. 솔로라면 일로 만난 사람에게서 인연이 생기기 쉽고, 연애 중이라면 미래 이야기를 꺼내기 좋아. 예를 들어 함께 일하는 사람에게 호감이 생긴다면 이 달엔 천천히 다가가도 좋아.'],[5,'올해 최고의 일운이야. 면접·발표·평가·이직 제안 모두 이 달에 잡으면 유리해. 준비한 만큼 결과가 나와.'],[4,'공식 서류, 인사 관련 문서, 자격 신청에 좋은 달이야. 서명 전 조건만 한 번 확인해.'],'윗사람과 선배가 귀인이야. 도움을 받았다면 고마움을 바로 표현해.','일이 몰리면서 약속을 겹치게 잡기 쉬워. 일정표를 한눈에 보이게 관리해.','도움을 준 사람에게 고마움을 먼저 표현하면 다음 기회로 이어져.',['인정','책임','귀인'],['붉은색 포인트','단정한 옷차림']],
['배움과 계약이 잘 풀리는 달','7월은 공부와 문서 일이 가장 잘 풀리는 달이야. 정미월의 미토는 편인이고 일지 해와 반합이라, 시험·자격증·계약 서류가 순조롭게 진행돼. 해야 할 일은 여전히 많지만 그만큼 배우는 것도 많아. 예를 들어 미뤄 둔 자격증 공부나 강의를 이 달에 시작하면 끝까지 가기 쉬워. 혼자 고민하던 문제는 사람에게 물어보면 금방 풀려.',[3,'배움에 쓰는 돈은 아깝지 않은 달이야. 강의나 책에 쓰는 돈은 나중에 수입으로 돌아와. 충동구매만 조심해. 다만 강의·책 말고 기분 전환용 쇼핑이 늘기 쉬우니, 사고 싶은 건 장바구니에 하루 묵혀 둬.'],[4,'진지한 대화가 관계를 깊게 하는 달이야. 연애 중이라면 앞으로의 계획을 이야기해 봐. 솔로라면 공부 모임에서 인연이 생길 수 있어. 예를 들어 앞으로 1년의 계획, 사는 곳, 돈 이야기를 이 달에 꺼내면 관계가 단단해져.'],[4,'공부·자격증 시작하기 좋은 달이야. 일에서는 새로운 업무를 배우는 기회가 와.'],[4,'올해 문서·계약운 최고의 달이야. 시험 접수, 자격증, 이사·전세 계약, 중요한 계약은 이 달에 하면 유리해.'],'가르쳐 주는 사람, 선배가 귀인이야. 모르는 건 바로 물어봐.','공부를 여러 개 동시에 시작하지 마. 하나만 끝까지 가는 게 이 달의 핵심이야.','올해 하나만 배운다면 이 달에 시작해. 끝까지 갈 힘이 있는 달이야.',['공부','계약','집중'],['노란색 펜','도서관']],
['지갑을 지키는 달','8월은 사람 때문에 돈이 새기 쉬운 달이야. 무신월의 신금이 겁재라 친구·동료와 함께 쓰는 돈, 갑작스러운 경조사 지출이 늘어. 일지 해와 신금이 해(害)라서 가까운 사람과 돈 문제로 서운해지기도 쉬워. 예를 들어 "조금만 빌려줘", "같이 투자하자"는 이야기가 나오면 이 달엔 정중히 거절하는 게 좋아. 대신 문서와 공부 운은 괜찮아서 계획을 다듬기에는 좋아.',[2,'올해 지출 조심 1순위 달이야. 돈 빌려주기, 동업 제안, 같이 하는 투자는 모두 미뤄. 이 달 쓸 돈의 한도를 미리 정해 두면 대부분 막을 수 있어. 예를 들어 친구 결혼식, 동료 송별회처럼 피할 수 없는 지출은 미리 봉투 금액을 정해 두면 마음이 편해.'],[3,'친구 사이 경쟁심이나 질투가 생기기 쉬워. 연애 중이라면 돈 문제로 다투지 않게 데이트 비용 기준을 정해 둬. 특히 친구 연애와 비교하는 말은 연인에게 하지 마. 이 달엔 그 한마디가 크게 들려.'],[4,'계획서와 문서 정리에 집중하면 좋은 달이야. 하반기 목표를 다시 세우기 좋아.'],[4,'정인 기운으로 서류 일은 순조로워. 다만 보증, 공동 명의 같은 문서는 피해.'],'돈 이야기를 자주 꺼내는 사람과는 거리를 둬. 오래된 친구라도 마찬가지야.','돈 빌려주기와 보증, 공동 투자 제안. 이 달엔 모두 "다음에"로 넘겨.','이달 쓸 돈의 한도를 정하고 그 안에서만 움직여 봐.',['절약','정리','신중'],['흰색 지갑','가계부']],
['내 페이스를 찾는 달','9월은 생각이 많아지고 혼자 있는 시간이 필요해지는 달이야. 기유월의 기토가 편인이라 공부와 생각은 깊어지지만, 남과 비교하며 조급해지기도 쉬워. 예를 들어 SNS에서 남의 성과를 보고 마음이 흔들릴 수 있어. 남과 비교하기보다 내 속도로 한 걸음씩 가면 충분해. 쌓아 둔 공부나 기술을 정리하면 다음 기회의 밑바탕이 돼.',[3,'무리한 지출 없이 무난한 달이야. 8월에 줄인 지출 습관을 그대로 이어 가면 가을이 편해. 예를 들어 8월에 줄인 생활비 기준을 그대로 유지하면 연말에 남는 돈이 눈에 띄게 달라져.'],[3,'혼자만의 시간이 관계에도 도움이 되는 달이야. 연애 중이라면 서로의 시간을 존중해 줘. 솔로라면 서두르지 않아도 괜찮아. 예를 들어 연락이 줄어도 서운해하기보다 각자 할 일을 하는 시간으로 받아들이면 관계가 오래가.'],[4,'기술과 전문성을 다듬기 좋아. 포트폴리오나 경력 정리를 해 두면 연말에 쓸 일이 생겨.'],[4,'자격 시험, 서류 제출, 학업 관련 문서에 좋은 달이야. 마감 날짜만 놓치지 마.'],'조언을 해 주는 사람의 말은 듣되, 결정은 내가 해.','남과 비교해서 급하게 방향을 바꾸지 마.','비교가 시작되면 SNS를 잠시 쉬어 봐.',['집중','내 속도','전문성'],['은색 액세서리','조용한 카페']],
['나만의 선을 정하는 달','10월은 모임과 경조사, 사람 사이의 일로 돈이 나가기 쉬운 달이야. 경술월의 경금이 겁재라 사람을 챙기다 내 몫을 놓치기 쉬워. 예를 들어 부탁을 거절하지 못해 시간과 돈을 쓰고 나서 후회할 수 있어. 마음 가는 대로 다 챙기기보다 나에게 맞는 선을 정해 두면 편해. 서류나 공부처럼 혼자 하는 일은 차분히 잘 풀려.',[2,'모임 지출이 늘어. 한 달 모임 예산을 정해 둬. 큰 구매는 11월 이후로 미루는 게 좋아. 특히 단체 모임에서 "내가 낼게"를 먼저 말하지 마. 이 달엔 나눠 내는 쪽이 관계도 편해.'],[3,'거절해도 괜찮은 달이야. 솔직함이 오히려 관계를 지켜. 연애 중이라면 서로의 시간과 친구 관계에 대한 기준을 이야기해 봐. 예를 들어 "이번 주는 친구들 만나고 다음 주엔 우리 둘이 보자"처럼 기준을 정해 두면 다툼이 줄어.'],[3,'무난하지만 동료와 역할이 겹쳐 신경 쓰일 수 있어. 내 일의 범위를 분명히 해.'],[4,'자격·문서 일은 순조로워. 정인 기운이 받쳐 줘서 서류 심사나 시험 결과도 괜찮아.'],'부탁을 자주 하는 사람과는 선을 정해. 진짜 내 편은 거절해도 떠나지 않아.','부탁을 받으면 바로 "네"라고 하지 마. 하루 생각하고 답해도 늦지 않아.','부탁을 받으면 바로 답하지 말고 하루 생각해 봐.',['경계','절제','차분함'],['베이지색 머플러','산책']],
['나다움이 또렷해지는 달','11월은 내 생각과 감정이 더 선명해지는 달이야. 신해월이 일주와 같은 글자라, 내가 원하는 것과 원하지 않는 것이 분명해져. 하고 싶은 말이 많아지는데, 상관 기운이 함께 와서 표현은 시원하지만 날카롭게 들릴 수 있어. 예를 들어 회의에서 정확한 말을 했는데 분위기가 어색해질 수 있어. 한 해를 돌아보고 내년 방향을 정하기 좋은 달이야.',[3,'무난한 흐름이야. 연말 지출만 미리 살펴. 올해 들어온 돈과 나간 돈을 한 번 정리해 두면 내년 계획이 쉬워져. 예를 들어 올해 통장 흐름을 한 장으로 정리해 두면 내년 2월 기회를 놓치지 않아.'],[3,'솔직한 표현이 관계를 가깝게 하는 달이야. 다만 말의 온도는 조금 낮춰. 솔로라면 나를 잘 아는 사람과 다시 가까워질 수 있어. 특히 오랜만에 연락 온 예전 인연이 있다면 감정보다 지금 나에게 맞는 사람인지를 먼저 봐.'],[4,'아이디어 정리와 기획에 좋은 달이야. 내년 계획을 이 달에 미리 세워 두면 1월이 편해.'],[3,'무난해. 연말 정산 서류나 내년 계약 갱신 서류를 미리 챙겨 둬.'],'오래된 친구와의 대화가 힘이 돼. 날 잘 아는 사람의 조언을 들어.','맞는 말도 상대가 받아들일 수 있게 해. 말투 하나로 평가가 달라져.','올해 잘한 일 세 가지를 적어 봐. 다음 해의 자신감이 돼.',['표현','돌아보기','기획'],['남색 소품','일기장']],
['사람이 모이는 달','12월은 연말 모임 속에서 매력이 잘 드러나는 달이야. 임자월의 자수가 일지 해에게 도화라 새로운 인연이 생기기 쉽고, 식상 기운이 함께 와서 하는 일에서도 재주가 빛나. 예를 들어 연말 모임에서 처음 만난 사람과 대화가 길어지거나, 내 재능을 알아보는 사람이 생길 수 있어. 즐거운 자리가 많은 만큼 말실수만 조심하면 한 해를 기분 좋게 마무리할 수 있어.',[4,'재능으로 버는 돈이 들어오는 달이야. 연말 단기 일거리나 판매가 잘 돼. 다만 모임 비용도 같이 늘어나니 한도를 정해. 특히 연말 단기 일거리나 선물 판매처럼 재주를 쓰는 일은 제안이 오면 잡아.'],[4,'새로운 만남이 생기기 쉬운 달이야. 솔로라면 연말 모임은 웬만하면 빠지지 마. 연애 중이라면 함께 한 해를 정리하는 시간을 가져 봐. 특히 연말 모임에서 처음 만난 사람과의 대화가 길어진다면 연락처를 먼저 물어봐도 좋은 달이야.'],[4,'연말 성과를 정리해 보여 주기 좋은 달이야. 내년 목표를 윗사람과 미리 이야기해 둬.'],[3,'무난해. 내년 계약이나 갱신할 서류가 있다면 조건을 미리 비교해 둬.'],'처음 만난 사람이 내년의 귀인이 될 수 있어. 연락처를 주고받아.','술자리에서의 약속과 말실수를 조심해. 다음 날 기억나지 않는 약속은 하지 마.','고마운 사람에게 먼저 연락하면 내년의 귀인이 돼.',['만남','매력','마무리'],['검정색 코트','따뜻한 차']]
]};
function demoReading(){
  return {kind:'y2027',demo:true,summary:DEMO.summary,yearFacts:DEMO.yearFacts,chartText:DEMO.chartText,past:DEMO.past,areas:DEMO.areas,samjae:DEMO.samjae,best:DEMO.best,caution:DEMO.caution,plan:DEMO.plan,
    months:DEMO.months.map(function(x,i){var M=MONTHS[i];return {month:M[0],pillar:M[1],range:M[2],title:x[0],body:x[1],
      money:{level:x[2][0],text:x[2][1]},love:{level:x[3][0],text:x[3][1]},work:{level:x[4][0],text:x[4][1]},doc:{level:x[5][0],text:x[5][1]},
      people:x[6],caution:x[7],advice:x[8],keywords:x[9],items:x[10]};})};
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
    else{st.status=st.reading?'done':'error';st.error='잠시 점검 중이에요. 결제하신 리포트는 안전하게 보관돼 있으니 잠시 후 다시 열어 주세요.';}
  }finally{st.busy=false;paint();}
}

/* ---------- 그리기 ---------- */
function stars(n){n=Math.max(1,Math.min(5,Number(n)||3));return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n);}
function teaser(c){
  var P=c&&c.pillars;if(!P||!P.day||!P.day.stem)return null;
  var ds=P.day.stem,db=P.day.branch||'',t1=tenGod(ds,'정'),sj=samjaeC(P.year&&P.year.branch);
  var gm=MONTHS.filter(function(m){return (GUIIN[ds]||'').indexOf(m[1].charAt(1))>=0;}).map(function(m){return m[0]+'월';});
  var nm=String((c.input&&c.input.name)||'').trim().slice(0,10);
  return {who:(nm?nm+'님 · ':'')+ds+db+'일주',tg:t1,tgl:TGL[t1]||'',sj:sj,gm:gm};
}
function teaserRows(f){
  return '<li><i>☯️</i><span>2027년 정(丁)은 나에게 <b>'+esc(f.tg)+'</b> → <b>'+esc(f.tgl)+' 해</b></span></li>'+
   (f.sj?'<li><i>🌀</i><span>삼재: <b>'+esc(f.sj.label)+'</b></span></li>':'')+
   (f.gm.length?'<li><i>🍀</i><span>귀인 글자가 들어오는 달: <b>'+esc(f.gm.join('·'))+'</b></span></li>':'')+
   '<li class="lk"><i>🔒</i><span>연애운·돈이 들어오는 달이 <b>몇 월</b>인지 · 조심할 달 · 1~12월 풀이</span></li>';
}
function teaserHTML(c){var f=teaser(c);if(!f)return '';
  return '<div class="y27Tz"><div class="y27TzH">무료 미리보기 · '+esc(f.who)+'</div><ul>'+teaserRows(f)+'</ul><div class="y27TzN">위 내용은 내 사주팔자로 바로 계산한 결과예요. 나머지는 결제 후 열려요.</div></div>';}
function productHTML(c){
  var lk=MONTHS.slice(0,4).map(function(m){return '<div>'+m[0]+'월 🔒<small>'+m[1]+'월</small></div>';}).join('');
  return '<div class="y27Hero" role="img" aria-label="2027년 정미년 운세"></div><div class="y27W">'+(c?teaserHTML(c):'')+
  '<div class="y27St">2027년 운세, 이런 내용을 받아요</div>'+
  '<div class="y27G6"><div><i>📜</i>2027년<br>총운</div><div><i>💗</i>연애운·돈이<br>들어오는 달</div><div><i>⚠️</i>조심할 달<br>과 이유</div><div><i>📅</i>1월~12월<br>월별 운세</div><div><i>📄</i>문서·계약운<br>(시험·이사·계약)</div><div><i>🛑</i>달마다<br>꼭 조심할 것</div><div><i>🌀</i>삼재 확인<br>(들·눌·날삼재)</div><div><i>🍀</i>행운 키워드<br>·실천 조언</div></div>'+
  '<div class="y27St">무료 결과와 무엇이 다를까요?</div>'+
  '<div class="y27Cmp"><div class="f"><h4>무료 · 기본 사주</h4>✓ 기본 성향 요약<br>✓ 오행 밸런스<br>✓ 5년 중 큰 해 미리보기</div><div class="p"><h4>1,900원 · 2027년 운세</h4>✓ 2027 총운 + 분야별 흐름<br>✓ 좋은 달 · 조심할 달<br>✓ 1~12월 달마다 재물·연애·일·문서운<br>✓ 그 달 꼭 조심할 것<br>✓ 내 명식으로 삼재 확인</div></div>'+
  '<div class="y27St">월별 운세 미리보기</div><div class="y27Lk">'+lk+'</div>'+
  '<div class="y27Note">결제하면 내 사주 기준으로 12개월이 모두 열려요</div>'+
  '<a class="y27Sample" href="demo.html#y2027" data-y27-sample="1">📖 예시 리포트 먼저 보기 (무료) ›</a>'+
  '<div class="gxRevList" data-rv-list="YEAR_2027"></div>'+
  '<div class="y27Buy"><span class="once">1회 결제 · 구독 없음</span><div class="nm">귀인사주 2027년 운세</div><div class="pr">1,900원</div>'+
  '<label><input id="y27PayConsent" type="checkbox" onchange="window.setPaymentReadinessUI&&setPaymentReadinessUI()"><span>결제 후 디지털 콘텐츠 제공을 바로 시작하는 데 동의하며, 제공이 시작되면 청약철회가 제한될 수 있음을 확인했어요. <a href="refund.html" target="_blank" rel="noopener">환불정책</a>에 동의해요.</span></label>'+
  '<div id="y27PayReadiness" class="payReadiness">결제 상태 확인 중…</div>'+
  '<button type="button" id="y27PayBtn" class="y27Btn" data-y27-buy="1">🔓 2027년 내 운세 열기 · 1,900원</button><p id="y27PayMsg" class="y27Msg"></p></div>'+
  '<div class="y27Note">2027년 운세는 평생사주와 별도 상품이에요<br>사주 결과는 참고 정보이며 미래를 확정하지 않아요</div></div>';
}

/* ---------- 내 명식 블록 (화면에서 직접 계산 · 결제 전후 공통 근거) ---------- */
var HJ={'갑':'甲','을':'乙','병':'丙','정':'丁','무':'戊','기':'己','경':'庚','신':'辛','임':'壬','계':'癸','자':'子','축':'丑','인':'寅','묘':'卯','진':'辰','사':'巳','오':'午','미':'未','유':'酉','술':'戌','해':'亥'};
var TTI={자:'쥐',축:'소',인:'호랑이',묘:'토끼',진:'용',사:'뱀',오:'말',미:'양',신:'원숭이',유:'닭',술:'개',해:'돼지'};
var GUIIN={갑:'축미',무:'축미',경:'축미',을:'자신',기:'자신',병:'해유',정:'해유',신:'인오',임:'사묘',계:'사묘'};
function jo(w,a,b){var c=String(w).charCodeAt(String(w).length-1)-0xAC00;return w+((c>=0&&c<11172&&c%28!==0)?a:b);}
function pair(a,b,list){return list.some(function(p){return (p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a);});}
function relC(a,b){var o=[];if(!a||!b)return o;if(a===b){o.push('같은 글자');return o;}
  if(pair(a,b,['자축','인해','묘술','진유','사신','오미']))o.push('육합');
  if(['신자진','인오술','사유축','해묘미'].some(function(g){return g.indexOf(a)>=0&&g.indexOf(b)>=0;}))o.push('반합');
  if(pair(a,b,['자오','축미','인신','묘유','진술','사해']))o.push('충');
  if(pair(a,b,['인사','사신','인신','축술','술미','축미','자묘']))o.push('형');
  if(pair(a,b,['자유','축진','인해','묘오','사신','술미']))o.push('파');
  if(pair(a,b,['자미','축오','인사','묘진','신해','유술']))o.push('해');
  if(pair(a,b,['자미','축오','인유','묘신','진해','사술']))o.push('원진');return o;}
var BEL={자:'수',축:'토',인:'목',묘:'목',진:'토',사:'화',오:'화',미:'토',신:'금',유:'금',술:'토',해:'수'};
function gly(ch,isStem){var e=isStem?ELS[ch]:BEL[ch];return '<b class="g g'+(e||'')+'">'+(HJ[ch]||'')+'<i>'+ch+(e?' · '+e:'')+'</i></b>';}
var POS={year:['년주','사회·윗사람·바깥 평판'],month:['월주','직장·부모·생활 환경'],day:['일주','나 자신·배우자·가까운 관계'],hour:['시주','자녀·후배·미래 계획']};
function hitsC(P){var out=[];['year','month','day','hour'].forEach(function(k){var p=P[k];if(!p||!p.stem)return;var st=p.stem,br=p.branch,pn=POS[k][0],pm=POS[k][1];
  if(st==='임')out.push(pn+' 천간 '+jo(st,'과','와')+' 2027 천간 정이 합(정임합) → '+pm+' 쪽에서 묶이는 인연·계약이 생기기 쉬움');
  if((st==='경'||st==='신')&&k!=='day')out.push(pn+' 천간 '+jo(st,'을','를')+' 2027 천간 정화가 누름(화극금) → '+pm+' 쪽에 압박·책임이 생기기 쉬움');
  var r=relC(br,'미');if(r.length)out.push(pn+' 지지 '+jo(br,'과','와')+' 2027 지지 미가 '+r.join('·')+' → '+pm+'에 그 영향');
  if(['해','묘','미'].indexOf(br)>=0&&(k==='year'||k==='day'))out.push(pn+' 지지 '+br+' 기준으로 2027 미는 화개(공부·종교·예술·혼자만의 시간) 기운');});return out;}
function samjaeC(yb){if(!TTI[yb])return null;var G=[['해묘미','now','날삼재 · 삼재 마지막 해','2025~2027년','2028년 2월 4일(입춘)에 삼재가 끝나요'],['인오술','next','삼재 아님 · 2028년부터 들삼재','2028~2030년','2027년은 삼재 전 마지막 해예요'],['신자진','ended','삼재 끝남','2022~2024년','삼재가 끝나고 세 번째 해예요'],['사유축','none','삼재 아님','2031~2033년(다음 삼재)','당분간 삼재와 상관없어요']];
  var g=G.filter(function(x){return x[0].indexOf(yb)>=0;})[0];return {branch:yb,tti:TTI[yb]+'띠',group:g[0].split('').map(function(b){return TTI[b];}).join('·')+'띠',status:g[1],label:g[2],period:g[3],note:g[4]};}
var SAMJ_TXT={now:'2027년은 삼재가 빠져나가는 마지막 해야. 들어올 때보다 부담은 덜하지만 끝나기 직전에 마무리가 흐트러지기 쉬우니, 조심할 달에는 이사·이직·큰 계약을 서두르지 말고 빌려준 돈이나 미뤄 둔 일을 올해 안에 정리해 둬. 입춘이 지나면 가볍게 새로 시작할 수 있어.',next:'2027년은 삼재가 아니지만 2028년 입춘부터 들삼재가 시작돼. 큰 이사·계약·사업 확장은 가능하면 2027년 안에 마무리해 두면 삼재 3년을 훨씬 편하게 보낼 수 있어.',ended:'2024년에 삼재가 끝나서 2027년은 삼재 부담이 없는 해야. 미뤄 둔 도전이나 큰 결정을 하기에 마음이 가벼운 시기야.',none:'2027년은 삼재와 상관없는 해야. 삼재보다 월별 흐름과 조심할 달을 기준으로 움직이면 돼.'};
var DEMO_CHART={input:{name:'예시',year:1995,hourUnknown:false},pillars:{year:{stem:'을',branch:'해'},month:{stem:'신',branch:'사'},day:{stem:'신',branch:'해'},hour:{stem:'갑',branch:'오'}},elCount:{목:2.6,화:1.3,토:0.4,금:2.3,수:1.4},engine2:{strength:{grade:'약',label:'환경·계절의 영향을 크게 받는 편'}},luck:[{ko:'갑신',god:'정재',fromAge:26,toAge:35}]};
var X_ST=['갑','을','병','정','무','기','경','신','임','계'],X_BR=['자','축','인','묘','진','사','오','미','신','유','술','해'];
var X_SAENG={갑:'해',을:'오',병:'인',정:'유',무:'인',기:'유',경:'사',신:'자',임:'신',계:'묘'},X_STAGE=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
var X_MEAN={장생:'새로 시작하는 힘이 붙는 때',목욕:'감정과 관심이 바깥으로 흔들리는 때',관대:'자신감이 커지고 자리를 넓히는 때',건록:'내 힘으로 자리를 잡는 때',제왕:'힘이 가장 센 때(과욕 주의)',쇠:'힘을 노련하게 아껴 쓰는 때',병:'속도를 줄이고 몸과 일을 돌보는 때',사:'한 흐름을 마무리하고 정리하는 때',묘:'모아 두고 저장하는 때',절:'끊을 것을 끊고 새 판을 준비하는 때',태:'새 계획의 씨앗이 생기는 때',양:'준비한 것을 키우는 때'};
var X_YM={인:'신',오:'신',술:'신',신:'인',자:'인',진:'인',사:'해',유:'해',축:'해',해:'사',묘:'사',미:'사'},X_MC={갑:'사',을:'오',병:'신',정:'유',무:'신',기:'유',경:'해',신:'자',임:'인',계:'묘'},X_DH={인:'묘',오:'묘',술:'묘',사:'오',유:'오',축:'오',신:'유',자:'유',진:'유',해:'자',묘:'자',미:'자'};
function xStage(d,b){var s=X_SAENG[d];if(!s)return '';var si=X_BR.indexOf(s),bi=X_BR.indexOf(b),y=X_ST.indexOf(d)%2===0;return X_STAGE[y?(bi-si+12)%12:(si-bi+12)%12];}
function xGong(d,db){var i=X_ST.indexOf(d),j=X_BR.indexOf(db);if(i<0||j<0)return [];var st=(j-i+12)%12;return [X_BR[(st+10)%12],X_BR[(st+11)%12]];}
function monthTags(c,mo){var P=c&&c.pillars;if(!P||!P.day)return [];var d=P.day.stem,db=P.day.branch,mb=MONTHS[mo-1][1].charAt(1),t=[];
  if((GUIIN[d]||'').indexOf(mb)>=0)t.push(['g','🍀 천을귀인','도와주는 사람']);
  if(X_DH[db]===mb)t.push(['p','🌸 도화','매력·인연']);
  if(X_YM[db]===mb)t.push(['b','🏃 역마','이동·이사·변화']);
  if(X_MC[d]===mb)t.push(['b','📚 문창','시험·공부·서류']);
  var r=relC(db,mb);if(r.indexOf('충')>=0)t.push(['r','⚡ 일지 충','변동·부딪힘']);else if(r.indexOf('원진')>=0)t.push(['r','💢 일지 원진','서운함']);else if(r.indexOf('육합')>=0||r.indexOf('반합')>=0)t.push(['g','🤝 일지 합','사람과 손잡음']);
  if(xGong(d,db).indexOf(mb)>=0)t.push(['n','🌫 공망','결과는 한 번 더 확인']);
  var sg=xStage(d,mb);t.push(['n','12운성 '+sg+'('+({장생:'長生',목욕:'沐浴',관대:'冠帶',건록:'建祿',제왕:'帝旺',쇠:'衰',병:'病',사:'死',묘:'墓',절:'絶',태:'胎',양:'養'}[sg]||'')+')',({장생:'새 시작',목욕:'마음이 들뜸',관대:'자신감',건록:'자리 잡기',제왕:'힘 최고조',쇠:'노련하게',병:'속도 조절',사:'마무리·정리',묘:'모아 두기',절:'새 판 준비',태:'계획의 씨앗',양:'키우는 때'}[sg]||'')]);
  return t;}
function tagsHTML(t){return t.length?'<div class="y27Tags">'+t.map(function(x){return '<span class="t'+x[0]+'"><b>'+esc(x[1])+'</b>'+(x[2]?' '+esc(x[2]):'')+'</span>';}).join('')+'</div>':'';}
function chartHTML(c,rd){
  if(!c||!c.pillars||!c.pillars.day)return '';
  var P=c.pillars,ds=P.day.stem;
  var cols=[['hour','시주'],['day','일주'],['month','월주'],['year','년주']].map(function(x){var p=P[x[0]];
    if(!p||!p.stem)return '<div class="pc"><small>'+x[1]+'</small><b>?</b><b>?</b><em>시간 모름</em></div>';
    return '<div class="pc'+(x[0]==='day'?' me':'')+'"><small>'+x[1]+'</small>'+gly(p.stem,1)+gly(p.branch,0)+''+(x[0]==='day'?'<em>나(일간)</em>':'')+'</div>';}).join('');
  var el=c.elCount||{},ks=['목','화','토','금','수'],tot=ks.reduce(function(a,k){return a+Math.max(0,Number(el[k]||0));},0)||1;
  var bars=ks.map(function(k){var v=Math.max(0,Number(el[k]||0)),w=Math.round(v/tot*100);return '<div class="eb"><span>'+k+'</span><i><u class="e'+k+'" style="width:'+Math.max(3,w)+'%"></u></i><em>'+w+'%</em></div>';}).join('');
  var sorted=ks.slice().sort(function(a,b){return (el[b]||0)-(el[a]||0);});
  var st=c.engine2&&c.engine2.strength,age=c.input&&c.input.year?2027-Number(c.input.year):null;
  var lk=(c.luck||[]).filter(function(l){return age!=null&&l.fromAge<=age&&age<=l.toAge;})[0];
  var sj=rd&&rd.samjae||samjaeC(P.year&&P.year.branch),gi=(GUIIN[ds]||'').indexOf('미')>=0;
  var hits=(rd&&rd.hits&&rd.hits.length)?rd.hits:hitsC(P);
  var gm=MONTHS.filter(function(m){return (GUIIN[ds]||'').indexOf(m[1].charAt(1))>=0;}).map(function(m){return m[0]+'월';});
  return '<div class="y27Card y27Chart"><h4>🧾 내 사주팔자로 보는 2027</h4>'+
   '<div class="y27Pc">'+cols+'</div>'+
   '<div class="y27Kv"><span>일간</span><b>'+ds+'('+(HJ[ds]||'')+') '+({갑:'큰 나무',을:'풀·꽃',병:'태양',정:'촛불',무:'큰 산',기:'논밭',경:'바위·쇠',신:'보석',임:'바다',계:'빗물'}[ds]||'')+'</b></div>'+
   (st?'<div class="y27Kv"><span>강약</span><b>신'+esc(st.grade)+' · '+esc(st.label||'')+'</b></div>':'')+
   (lk?'<div class="y27Kv"><span>2027 대운</span><b>'+esc(lk.ko)+' 대운('+esc(lk.god||'')+') · '+lk.fromAge+'~'+lk.toAge+'세</b></div>':'')+
   '<div class="y27Kv"><span>오행</span><b>'+sorted[0]+' 기운이 가장 강하고 '+sorted[4]+' 기운이 가장 약해요</b></div>'+
   '<div class="y27Eb">'+bars+'</div>'+
   '<div class="y27Sub">2027 정미년과 내 네 기둥이 만나는 곳</div>'+
   (hits.length?'<ul class="y27Hits">'+hits.map(function(h){return '<li>'+esc(h)+'</li>';}).join('')+'</ul>':'<p class="y27Mut">일지 외에는 크게 부딪히거나 합하는 자리가 없어요. 흐름이 비교적 고른 해예요.</p>')+
   '<div class="y27Kv"><span>천을귀인</span><b>'+(gi?'2027년 미토가 내 귀인 글자예요 · 올해 도와주는 사람이 확실히 있어요':'2027년 미토는 내 귀인 글자는 아니에요')+(gm.length?' · 귀인 글자가 들어오는 달: <u>'+gm.join('·')+'</u>':'')+'</b></div>'+
   (function(){var d=P.day.stem,db=P.day.branch,sg=xStage(d,'미'),gm2=xGong(d,db),ym=X_YM[db],mc=X_MC[d],mo=function(b){return MONTHS.filter(function(m){return m[1].charAt(1)===b;}).map(function(m){return m[0]+'월';}).join('·');};
     return '<div class="y27Kv"><span>12운성</span><b>2027년은 내 일간에게 \''+sg+'\' · '+esc(X_MEAN[sg]||'')+'</b></div>'+
     '<div class="y27Kv"><span>공망</span><b>일주 공망 '+gm2.join('·')+(gm2.indexOf('미')>=0?' · 2027년이 공망 해예요(기대만큼 채워지는 데 시간이 걸려요)':' · 2027년은 공망 해가 아니에요')+(mo(gm2[0])||mo(gm2[1])?' · 공망 달: '+[mo(gm2[0]),mo(gm2[1])].filter(Boolean).join('·'):'')+'</b></div>'+
     '<div class="y27Kv"><span>역마·문창</span><b>이동·이사 달(역마): '+(mo(ym)||'없음')+' · 시험·서류 달(문창): '+(mo(mc)||'없음')+'</b></div>';})()+
   (rd&&rd.chartText?paras(rd.chartText):'')+
   (sj?'<div class="y27Sam y27Sam-'+esc(sj.status)+'"><div class="y27SamTop"><b>🌀 삼재</b> <span class="y27SamBadge">'+esc(sj.label)+'</span></div><div class="y27SamWhy">태어난 해 글자 <b>'+esc(sj.branch)+'</b>('+esc(sj.tti)+') → '+esc(sj.group)+'의 삼재는 <b>'+esc(sj.period)+'</b> · '+esc(sj.note)+'</div><p>'+esc(sj.text||SAMJ_TXT[sj.status]||'')+'</p></div>':'')+
   '</div>';
}
function aiQs(m){var r=[];var lv=function(o){return (o&&o.level)||3;};
  r.push(['💗 그 사람과 이 달','2027년 '+m.month+'월에 지금 마음에 둔(또는 만나는) 사람과 관계가 어떻게 흘러갈지 내 사주로 봐 주세요.']);
  if(lv(m.money)>=4)r.push(['💰 이 달 돈 기회','2027년 '+m.month+'월에 들어오는 돈 기회를 내 사주로 더 자세히 알려 주세요. 어떤 일을 잡으면 좋을까요?']);
  if(lv(m.money)<=2)r.push(['💸 지출 줄이는 법','2027년 '+m.month+'월에 돈이 새기 쉽다는데, 내 사주로 보면 특히 무엇을 조심해야 하나요?']);
  if(lv(m.love)>=4)r[0]=(['💗 인연 타이밍','2027년 '+m.month+'월에 인연운이 좋다는데, 어떤 사람을 어디서 만나기 쉬운지 알려 주세요.']);
  if(lv(m.love)<=2)r.push(['💬 관계 지키기','2027년 '+m.month+'월에 연인·가까운 사람과 다투지 않으려면 어떻게 하면 좋을까요?']);
  if(lv(m.work)>=4)r.push(['💼 이직·도전','2027년 '+m.month+'월에 이직하거나 새 일을 시작해도 괜찮을까요? 내 사주로 봐 주세요.']);
  if(lv(m.doc)>=4)r.push(['📄 계약·시험','2027년 '+m.month+'월에 계약·이사·시험을 진행해도 좋을까요?']);
  if(r.length<2)r.push(['🔮 이 달 내 고민','2027년 '+m.month+'월에 지금 제 고민을 내 사주 흐름으로 봐 주세요: ']);
  return r.slice(0,3);}

/* ---------- 명식 근거 대시보드 (평생사주·궁합 장문 공용) ---------- */
var TG10=['갑','을','병','정','무','기','경','신','임','계'],BR12=['자','축','인','묘','진','사','오','미','신','유','술','해'];
var MAINQ={자:'계',축:'기',인:'갑',묘:'을',진:'무',사:'병',오:'정',미:'기',신:'경',유:'신',술:'무',해:'임'};
var ELS={갑:'목',을:'목',병:'화',정:'화',무:'토',기:'토',경:'금',신:'금',임:'수',계:'수'};
function tenGod(d,o){var de=ELS[d],oe=ELS[o];if(!de||!oe)return '';var E=['목','화','토','금','수'],di=E.indexOf(de),oi=E.indexOf(oe),same=(TG10.indexOf(d)%2)===(TG10.indexOf(o)%2),k=(oi-di+5)%5;
  return [same?'비견':'겁재',same?'식신':'상관',same?'편재':'정재',same?'편관':'정관',same?'편인':'정인'][k];}
function ganjiOf(y){return TG10[((y-4)%10+10)%10]+BR12[((y-4)%12+12)%12];}
var RELM={충:'이사·이직·관계 정리 같은 큰 변동',육합:'새 인연·협력·계약이 묶이는 흐름',반합:'사람을 통한 기회와 협력',형:'말·서류·규칙에서 생기는 마찰',원진:'가까운 사이의 서운함과 감정 소모',파:'계획이 어긋나거나 미뤄지는 일',해:'믿던 일이 조금씩 틀어지는 일','같은 글자':'같은 패턴이 반복되며 내 성향이 강해지는 일'};
var TGL={비견:'내 힘으로 버티는',겁재:'경쟁과 지출이 늘어나는',식신:'재능과 여유가 드러나는',상관:'표현과 변화가 많은',편재:'큰돈과 기회가 오가는',정재:'수입이 안정되는',편관:'책임과 압박이 커지는',정관:'인정받고 자리가 생기는',편인:'공부와 생각이 깊어지는',정인:'도움과 문서가 들어오는'};
function hardMonths(d,db,ys){var BRS=['인','묘','진','사','오','미','신','유','술','해','자','축'],MON=[2,3,4,5,6,7,8,9,10,11,12,1],first=((TG10.indexOf(ys)%5)*2+2)%10,out=[];
  for(var i=0;i<12;i++){var ms=TG10[(first+i)%10],mb=BRS[i],rel=relC(db,mb),tg=tenGod(d,ms),tgb=tenGod(d,MAINQ[mb]);
    var sc=(rel.indexOf('충')>=0?3:0)+(rel.indexOf('형')>=0?1.5:0)+(rel.indexOf('원진')>=0?1.5:0)+((tg==='편관'||tg==='겁재')?1:0)+((tgb==='편관'||tgb==='겁재')?0.5:0);
    if(sc>=2.5)out.push({m:MON[i],sc:sc});}
  return out.sort(function(a,b){return b.sc-a.sc;}).slice(0,2).sort(function(a,b){return (a.m===1?13:a.m)-(b.m===1?13:b.m);}).map(function(x){return x.m+'월';});}
var PASTM={충:['이사·이직·관계 정리 같은 큰 변동이 있었을 거야','생활의 판이 한 번 크게 흔들렸겠다'],육합:['새 인연이나 협력, 계약이 묶였을 거야','누군가와 손잡고 일이 묶이는 해였어'],반합:['사람을 통해 기회가 들어왔을 거야','사람 덕에 길이 열린 순간이 있었겠다'],형:['말이나 서류, 규칙 때문에 부딪히는 일이 있었을 거야','서류나 규칙 문제로 속을 끓였겠다'],원진:['가까운 사람에게 서운한 일이 쌓여 마음고생을 했을 거야','가까운 사람 말 한마디가 오래 마음에 남았겠다'],파:['세워 둔 계획이 어긋나거나 미뤄졌을 거야','잘 짜 둔 계획이 한 번씩 틀어졌겠다'],해:['믿던 일이 조금씩 틀어져 속상했을 거야','믿었던 일이 슬쩍 어긋나 속이 상했겠다'],'같은 글자':['비슷한 일이 반복되며 내 고집이 세졌을 거야','같은 일이 되풀이되며 고집이 단단해졌겠다']};
var HARDV=[function(m){return '특히 '+m+'은 힘들었을 거야';},function(m){return m+'엔 유독 버거웠을 거야';},function(m){return m+'이 그해 제일 큰 고비였어';},function(m){return m+'엔 숨 돌릴 틈이 없었겠다';},function(m){return m+'은 마음이 많이 지쳐 있었을 때야';},function(m){return m+'은 혼자 버티느라 꽤 애썼겠다';}];
var GOODV=[function(m){return '그래도 '+m+'엔 한 번 삐끗했을 수 있는데 금방 회복했을 거야';},function(m){return m+'만 조금 숨이 찼고 나머지는 무난했을 거야';},function(m){return '좋은 흐름 속에서도 '+m+'엔 잠깐 마음이 흔들렸겠다';}];
var GOODW=['좋은 쪽 운이 받쳐 줘서 사람 덕을 봤을 거야','돈이나 일에서 숨통이 좀 트였겠다','노력한 만큼 인정받는 일이 있었을 거야','좋은 인연이나 도와주는 사람이 들어왔을 해야'];
var HARDR=[function(m){return '이 해에도 '+m+'이 고비였어';},function(m){return '이번에도 '+m+'엔 또 한 번 버거웠을 거야';},function(m){return '이상하게 '+m+'만 되면 일이 꼬였을 거야';},function(m){return m+'엔 늘 그렇듯 숨이 좀 찼겠다';}];
var PASTT={비견:'내 힘으로 버텨야 했던 해야',겁재:'경쟁과 지출이 많아 돈이 잘 안 모였던 해야',식신:'재능을 쓸 일이 많았던 해야',상관:'말과 표현이 많아지고 틀을 깨고 싶었던 해야',편재:'큰돈이 들고 나며 바빴던 해야',정재:'수입이 안정되고 실속을 챙긴 해야',편관:'책임과 압박이 커서 많이 지쳤던 해야',정관:'평가받고 자리가 바뀌는 일이 있었던 해야',편인:'생각이 많고 혼자 고민한 시간이 길었던 해야',정인:'도움을 받거나 공부·문서 일이 많았던 해야'};
function pastRows(P,years){var d=P.day&&P.day.stem,db=P.day&&P.day.branch;if(!d)return [];var mb=P.month&&P.month.branch,yb=P.year&&P.year.branch;
  var prev='',seed=(TG10.indexOf(d)+BR12.indexOf(db)+(yb?BR12.indexOf(yb):0))%6,k=0,r=0;
  return years.map(function(y,i){var g=ganjiOf(y),st=g.charAt(0),br=g.charAt(1),t1=tenGod(d,st),t2=tenGod(d,MAINQ[br]),rel=[];
    relC(db,br).forEach(function(r){rel.push(['일지',r]);});if(mb)relC(mb,br).forEach(function(r){rel.push(['월지',r]);});if(yb)relC(yb,br).forEach(function(r){rel.push(['년지',r]);});
    var pick=rel.filter(function(x){return ['충','원진','형'].indexOf(x[1])>=0;})[0]||rel[0],hm=hardMonths(d,db,st),hs=hm.join('·');
    var hard=!!(pick&&['충','원진','형'].indexOf(pick[1])>=0)||t1==='편관'||t1==='겁재';
    var good=!hard&&(['정재','편재','정관','정인','식신'].indexOf(t1)>=0||rel.some(function(x){return /합/.test(x[1]);}));
    var parts=[];if(PASTT[t1])parts.push(PASTT[t1]);
    if(pick&&PASTM[pick[1]])parts.push(pick[0]+'와 '+jo(pick[1],'이','가')+' 걸려 '+PASTM[pick[1]][(i+seed)%2]);
    else if(good)parts.push(GOODW[(seed+i)%GOODW.length]);
    if(hm.length){if(good)parts.push(GOODV[(seed+i)%GOODV.length](hs));else if(hs===prev){parts.push(HARDR[(seed+r)%HARDR.length](hs));r++;}else{parts.push(HARDV[(seed+k)%HARDV.length](hs));k++;}}
    prev=hs;
    return {y:y,g:g,t1:t1,t2:t2,rel:rel,tx:parts.join('. ')+'.',strong:hard,good:good};});}
root.guiinPastLabel=function(){try{var c=getChart();if(!c||!c.pillars||!c.pillars.day)return '';var y=new Date().getFullYear(),rows=pastRows(c.pillars,[y-5,y-4,y-3,y-2,y-1,y]);
  var h=rows.filter(function(r){return r.strong;}).length,g=rows.filter(function(r){return r.good;}).length;
  return h>=g+2?'지난 몇 년, 버티느라 애썼지':g>=h+2?'지난 몇 년, 흐름이 꽤 좋았어':'오르막과 내리막이 같이 온 몇 년';}catch(_){return '';}};
function pillarTable(c,label){var P=c.pillars||{};return (label?'<div class="y27Sub">'+esc(label)+'</div>':'')+'<div class="y27Pc">'+[['hour','시주'],['day','일주'],['month','월주'],['year','년주']].map(function(x){var p=P[x[0]];
  if(!p||!p.stem)return '<div class="pc"><small>'+x[1]+'</small><b>?</b><b>?</b><em>시간 모름</em></div>';
  var tg=x[0]==='day'?'나(일간)':tenGod(P.day.stem,p.stem);
  return '<div class="pc'+(x[0]==='day'?' me':'')+'"><small>'+x[1]+'</small>'+gly(p.stem,1)+gly(p.branch,0)+'<em>'+tg+'</em></div>';}).join('')+'</div>';}
function elBars(c){var el=c.elCount||{},ks=['목','화','토','금','수'],tot=ks.reduce(function(a,k){return a+Math.max(0,Number(el[k]||0));},0)||1;
  var srt=ks.slice().sort(function(a,b){return (el[b]||0)-(el[a]||0);});
  return '<div class="y27Kv"><span>오행</span><b>'+srt[0]+' 기운이 가장 강하고 '+srt[4]+' 기운이 가장 약해요</b></div><div class="y27Eb">'+ks.map(function(k){var v=Math.max(0,Number(el[k]||0)),w=Math.round(v/tot*100);return '<div class="eb"><span>'+k+'</span><i><u class="e'+k+'" style="width:'+Math.max(3,w)+'%"></u></i><em>'+w+'%</em></div>';}).join('')+'</div>';}
function sajuFacts(c){if(!c||!c.pillars||!c.pillars.day)return '';
  var P=c.pillars,ds=P.day.stem,st=c.engine2&&c.engine2.strength,now=new Date().getFullYear(),age=c.input&&c.input.year?now-Number(c.input.year):null;
  var luck=(c.luck||[]).slice(0,9),past=pastRows(P,[now-5,now-4,now-3,now-2,now-1]);
  return '<div class="glfFacts"><div class="gfT">🧾 이 해설의 근거 · 내 명식</div>'+pillarTable(c)+
   '<div class="y27Kv"><span>일간</span><b>'+ds+'('+(HJ[ds]||'')+') · '+(ELS[ds]||'')+' 기운</b></div>'+
   (st?'<div class="y27Kv"><span>강약</span><b>신'+esc(st.grade)+' · '+esc(st.label||'')+'</b></div>':'')+elBars(c)+
   (luck.length?'<div class="y27Sub">대운 흐름 (10년 단위)</div><div class="gfLuck">'+luck.map(function(l){var on=age!=null&&l.fromAge<=age&&age<=l.toAge;return '<span class="'+(on?'on':'')+'"><b>'+esc(l.ko)+'</b>'+esc(l.god||'')+'<i>'+l.fromAge+'~'+l.toAge+'세</i></span>';}).join('')+'</div>':'')+
   '<div class="y27Sub">🔍 지난 5년, 이랬을 거예요</div><ul class="gfPast">'+past.map(function(r){return '<li class="'+(r.strong?'s':'')+'"><b>'+r.y+' '+r.g+'</b> '+'<small> '+esc(r.t1)+'·'+esc(r.t2)+'</small><br>'+esc(r.tx)+'</li>';}).join('')+'</ul>'+
   '<p class="gfNote">굵게 표시된 해와 달이 내 명식에서 기운이 가장 크게 부딪힌 때예요. 아래 해설은 이 흐름을 바탕으로 썼어요.</p></div>';}
var SHAP={갑:'기',기:'갑',을:'경',경:'을',병:'신',신:'병',정:'임',임:'정',무:'계',계:'무'};
function compatFacts(m){if(!m||!m.a||!m.b||!m.a.pillars||!m.b.pillars)return '';
  var A=m.a,B=m.b,na=nameOf(A)||'나',nb=nameOf(B)||'상대',rows=[],K=[['year','년주'],['month','월주'],['day','일주'],['hour','시주']];
  K.forEach(function(ka){var pa=A.pillars[ka[0]];if(!pa||!pa.stem)return;K.forEach(function(kb){var pb=B.pillars[kb[0]];if(!pb||!pb.stem)return;var pri=(ka[0]==='day'?2:0)+(kb[0]==='day'?2:0);
    if(SHAP[pa.stem]===pb.stem)rows.push([pri+1,na+' '+ka[1]+' '+pa.stem+' ↔ '+nb+' '+kb[1]+' '+pb.stem+': 천간합 (끌림·묶임)']);
    relC(pa.branch,pb.branch).filter(function(r){return r!=='같은 글자';}).forEach(function(r){rows.push([pri+(r==='육합'||r==='충'?1:0),na+' '+ka[1]+' '+pa.branch+' ↔ '+nb+' '+kb[1]+' '+pb.branch+': '+r+' ('+({충:'부딪힘·변동',육합:'끌림·묶임',반합:'협력',형:'마찰',원진:'서운함',파:'어긋남',해:'틀어짐'}[r]||'')+')']);});});});
  rows.sort(function(x,y){return y[0]-x[0];});
  var dg=tenGod(A.pillars.day.stem,B.pillars.day.stem),dg2=tenGod(B.pillars.day.stem,A.pillars.day.stem);
  return '<div class="glfFacts"><div class="gfT">🧾 이 해설의 근거 · 두 사람의 명식</div>'+pillarTable(A,na)+pillarTable(B,nb)+
   '<div class="y27Kv"><span>일간 관계</span><b>'+esc(jo(nb,'은','는'))+' '+esc(na)+'에게 '+esc(dg)+(TGL[dg]?'('+TGL[dg].replace(/는$/,'')+'는 사람)':'')+', '+esc(jo(na,'은','는'))+' '+esc(nb)+'에게 '+esc(dg2)+(TGL[dg2]?'('+TGL[dg2].replace(/는$/,'')+'는 사람)':'')+'</b></div>'+
   '<div class="y27Sub">두 사람 글자 사이에 실제로 걸린 관계</div>'+(rows.length?'<ul class="gfPast">'+rows.slice(0,10).map(function(r){return '<li class="'+(r[0]>=3?'s':'')+'">'+esc(r[1])+'</li>';}).join('')+'</ul>':'<p class="gfNote">합·충·원진이 직접 걸리지 않아 오행과 십성 차이로 풀었어요.</p>')+
   '<div class="y27Sub">'+esc(na)+'</div>'+elBars(A)+'<div class="y27Sub">'+esc(nb)+'</div>'+elBars(B)+'</div>';}
root.guiinFactsHTML=function(kind){try{
  if(kind==='saju')return sajuFacts(typeof chart!=='undefined'?chart:null);
  if(kind==='compat')return compatFacts(typeof matchMeta!=='undefined'?matchMeta:null);}catch(e){console.warn('Y27_FACTS',e);}return '';};
function pastCard(rd,c){
  var list=(rd&&rd.past&&rd.past.length)?rd.past.map(function(x){return '<li class="s"><b>'+x.year+' '+esc(x.ganji||'')+'</b><br>'+esc(x.text)+'</li>';}).join(''):
    (c&&c.pillars?pastRows(c.pillars,[2024,2025,2026]).map(function(r){return '<li class="'+(r.strong?'s':'')+'"><b>'+r.y+' '+r.g+'</b><small> '+esc(r.t1)+'·'+esc(r.t2)+'</small><br>'+esc(r.tx)+'</li>';}).join(''):'');
  if(!list)return '';
  return '<div class="y27Card"><h4>🔍 지난 3년, 이랬을 거예요</h4><p class="gfNote" style="margin:0 0 8px">내 명식에 지난 해의 기운을 대 보면 그때 어떤 일이 있었는지 보여요. 2027 풀이도 같은 방법으로 계산했어요.</p><ul class="gfPast">'+list+'</ul></div>';}
var TGM={비견:'내 힘·독립',겁재:'경쟁·지출',식신:'재능·여유',상관:'표현·변화',편재:'큰돈·기회',정재:'안정된 수입',편관:'책임·평가·압박',정관:'인정·자리',편인:'공부·생각',정인:'도움·문서'};
function paras(t){return String(t||'').split(/\n{2,}|\n/).map(function(x){return x.trim();}).filter(Boolean).map(function(x,i){return '<p'+(i===0?' class="lead"':'')+'>'+esc(x)+'</p>';}).join('');}
function factsHTML(f){if(!f)return '';var c=[];
  if(f.stemTg)c.push('2027 천간 <b>정화</b> = 내게 <b>'+esc(f.stemTg)+'</b>'+(TGM[f.stemTg]?' ('+TGM[f.stemTg]+')':''));
  if(f.branchTg)c.push('2027 지지 <b>미토</b> = 내게 <b>'+esc(f.branchTg)+'</b>'+(TGM[f.branchTg]?' ('+TGM[f.branchTg]+')':''));
  if(f.dayBranch)c.push('내 일지 <b>'+esc(f.dayBranch)+'</b> ↔ 미: '+((f.rel&&f.rel.length)?'<b>'+esc(f.rel.join('·'))+'</b>':'특별한 합충 없음'));
  c.push(f.guiin?'2027년 미토는 내 <b>천을귀인</b> 글자':'2027년 미토는 천을귀인 글자 아님');
  return '<div class="y27Facts"><span class="t">내 명식 근거 (일간 '+esc(f.dayStem||'')+')</span>'+c.map(function(x){return '<span>'+x+'</span>';}).join('')+'</div>';}
function ownsLife(){try{return !!(root.GUIIN_VERIFIED_ENTITLEMENTS&&root.GUIIN_VERIFIED_ENTITLEMENTS.lifetimeSaju)||(typeof GUIIN_VERIFIED_ENTITLEMENTS!=='undefined'&&!!GUIIN_VERIFIED_ENTITLEMENTS.lifetimeSaju);}catch(_){return false;}}
function bridgeHTML(c,demo){
  if(!c||!c.pillars)return '';
  var age=c.input&&c.input.year?2027-Number(c.input.year):null,L=c.luck||[],i=-1;
  for(var k=0;k<L.length;k++){if(age!=null&&L[k].fromAge<=age&&age<=L[k].toAge){i=k;break;}}
  var lk=L[i],nx=L[i+1],own=!demo&&ownsLife();
  var head=lk?'2027년은 <b>'+esc(lk.ko)+' 대운('+esc(lk.god||'')+') '+lk.fromAge+'~'+lk.toAge+'세</b> 10년 가운데 한 해예요.':'2027년 한 해 운은 10년 단위 큰 흐름(대운) 위에서 움직여요.';
  var nxt=nx?' 한 해 운은 이 대운 위에서 움직이고, <b>'+nx.fromAge+'세 무렵부터는 '+esc(nx.ko)+' 대운('+esc(nx.god||'')+')</b>으로 큰 흐름이 바뀌어요.':'';
  return '<div class="y27Br"><div class="y27BrT">📍 1년 운 다음엔, 10년과 평생의 흐름</div><p>'+head+nxt+'</p>'+
   '<ul><li>지금 대운과 다음 대운, 10년씩 무엇이 달라지는지</li><li>타고난 재물 그릇과 돈이 들어오는 해</li><li>연애·결혼 패턴과 나와 잘 맞는 사람</li><li>나에게 맞는 일과 직업 방향</li></ul>'+
   '<button type="button" class="y27Btn" data-y27-up="bridge">'+(own?'내 평생사주에서 이어서 보기 ›':'평생사주 전체 풀이 보기 · 5,900원 ›')+'</button>'+
   (own?'':'<small>한 번 결제로 계속 다시 볼 수 있어요</small>')+'</div>';
}
/* 12/11 읽기 편한 화면: 결제 후 맨 위에 한 줄 총운·좋은 달·조심할 달·달 바로가기 */
function glanceHTML(rd,sel){
  var b=rd.best||{},line=String(rd.summary||'').replace(/<[^>]*>/g,'').split(/\n+/)[0]||'';var i=line.indexOf('. ');if(i>0)line=line.slice(0,i+1);
  var cell=function(ic,lb,o){return o&&o.month?'<button type="button" class="y27GlC" data-y27-m="'+o.month+'" data-y27-go="1"><i>'+ic+'</i><small>'+lb+'</small><b>'+o.month+'월</b></button>':'';};
  var ct=(rd.caution||[])[0];
  var cells=cell('💰','돈 들어오는 달',b.money)+cell('💗','인연 가까운 달',b.love)+cell('🚩','일 도전하기 좋은 달',b.work)+(ct&&ct.month?cell('⚠️','조심할 달',{month:ct.month}):'');
  return '<div class="y27Gl"><div class="y27GlT">한눈에 보기</div>'+(line?'<p class="y27GlL">'+esc(line)+'</p>':'')+
    (cells?'<div class="y27GlG">'+cells+'</div>':'')+
    '<div class="y27GlS">📅 달 바로가기</div><div class="y27GlM">'+[1,2,3,4,5,6,7,8,9,10,11,12].map(function(m){return '<button type="button" data-y27-m="'+m+'" data-y27-go="1"'+(m===sel?' class="on"':'')+'>'+m+'월</button>';}).join('')+'</div></div>';
}
function reportHTML(rd,c,sel){
  var ms=rd.months||[],cur=ms.filter(function(m){return m.month===sel;})[0]||ms[0]||{};
  var b=rd.best||{},nm=nameOf(c),A=rd.areas||{};
  var tabs=ms.map(function(m){return '<button type="button" data-y27-m="'+m.month+'" class="'+(m.month===cur.month?'on':'')+'">'+m.month+'월</button>';}).join('');
  var ct=(rd.caution||[]).map(function(x){return '<b>'+x.month+'월</b> '+esc(x.reason);}).join('<br>');
  function cell(ic,lb,o){return '<div>'+ic+' '+lb+'<b>'+(o&&o.month?o.month+'월':'-')+'</b>'+(o&&o.pillar?esc(o.pillar)+'월':'')+'</div>';}
  function area(ic,lb,t){return t?'<div class="y27Area"><h5>'+ic+' '+lb+'</h5><p>'+esc(t)+'</p></div>':'';}
  function row(ic,lb,o){o=o||{};if(!o.text)return '';return '<div class="y27Row"><div class="h"><b>'+ic+' '+lb+'</b><i>'+stars(o.level)+'</i></div><p>'+esc(o.text)+'</p></div>';}
  var hasDoc=!!(b.doc&&b.doc.month);
  return '<div class="y27Top"><div class="y27Img"></div><small>'+(nm?esc(nm)+'님을 위한 맞춤 리포트':'내 사주 맞춤 리포트')+'</small><h2>2027년 월별 운세</h2><small>정미년(丁未年)</small></div><div class="y27W">'+
  (rd.demo?'<div class="y27Demo">예시 리포트예요 (1995년 5월 20일 낮 12시생 · 신해일주). 실제로는 결제한 사람의 명식으로 새로 만들어져요.</div>':'')+
  glanceHTML(rd,cur.month)+
  '<div class="y27Card y27Sum"><h4>📜 2027년 총운</h4>'+factsHTML(rd.yearFacts)+paras(rd.summary)+
  '<div class="y27B3'+(hasDoc?' y27B4':'')+'">'+cell('💰','재물',b.money)+cell('💗','인연',b.love)+cell('🚩','일·도전',b.work)+(hasDoc?cell('📄','문서·계약',b.doc):'')+'</div>'+
  (ct?'<div class="y27Ct">⚠️ 조심할 달<br>'+ct+'</div>':'')+'</div>'+
  '<details class="y27Why"><summary>📜 이 운세의 근거 · 내 사주팔자와 지난 몇 년 <span>펼쳐 보기</span></summary>'+chartHTML(rd.demo?DEMO_CHART:c,rd)+pastCard(rd,rd.demo?DEMO_CHART:c)+'</details>'+
  bridgeHTML(rd.demo?DEMO_CHART:c,rd.demo)+
  ((rd.samjae&&!((rd.demo?DEMO_CHART:c)&&(rd.demo?DEMO_CHART:c).pillars))?'<div class="y27Card"><h4>🌀 2027년 삼재</h4><p>'+esc(rd.samjae.label+' · '+(rd.samjae.text||''))+'</p></div>':'')+
  ((A.money||A.love||A.work||A.doc)?'<div class="y27Card"><h4>🔎 2027년 분야별 흐름</h4>'+area('💰','재물운',A.money)+area('💗','연애·인연운',A.love)+(rd.demo?'':'<div class="y27Mup" data-y27-match="1">💞 마음에 둔 사람이 있다면, <b>두 사람 궁합</b>으로 2027년 둘의 흐름까지 확인해 봐요 ›</div>')+area('💼','일·직장운',A.work)+area('📄','문서·계약운',A.doc)+'<div class="y27Dir">🧭 2027년 이사 방위 참고 · 대장군 <b>동쪽</b> · 삼살 <b>서쪽</b> (전통적으로 이 방향으로 큰 이사·공사는 피한다고 봐요)</div></div>':'')+
  '<div class="y27St" style="margin:14px 0 8px">📅 달마다 자세히 보기</div>'+
  '<div class="y27Tabs" role="tablist">'+tabs+'</div>'+
  '<div class="y27Card"><div class="y27Mh"><h3>'+cur.month+'월 운세</h3><span>'+esc(cur.pillar)+'월 · '+esc(cur.range)+'</span></div>'+
  tagsHTML(monthTags(rd.demo?DEMO_CHART:c,cur.month))+'<div class="y27Q">“'+esc(cur.title)+'”</div><p>'+esc(cur.body)+'</p>'+
  '<div class="y27Rows">'+row('💰','재물운',cur.money)+row('💗','연애·인연운',cur.love)+row('💼','일·직장운',cur.work)+row('📄','문서·계약운',cur.doc)+'</div>'+
  (cur.people?'<div class="y27Ppl"><b>🤝 사람·관계</b> '+esc(cur.people)+'</div>':'')+
  (cur.caution?'<div class="y27Warn"><b>⚠️ 이 달 꼭 조심할 것</b><br>'+esc(cur.caution)+'</div>':'')+
  '<div class="y27Adv">💡 귀인의 조언 · '+esc(cur.advice)+'</div>'+
  '<div class="y27Kw">🍀 '+(cur.keywords||[]).map(function(k){return '<span>'+esc(k)+'</span>';}).join('')+((cur.items||[]).length?' · '+esc((cur.items||[]).join(', ')):'')+'</div>'+
  '<div class="y27Ai"><b>🔮 이 달, 귀인 AI에게 더 물어보기</b><div>'+aiQs(cur).map(function(q){return '<button type="button" data-y27-ai="'+esc(q[1])+'">'+esc(q[0])+'</button>';}).join('')+'</div><small>내 명식을 아는 AI가 이어서 답해 줘요 · 질문을 누르면 입력창에 채워져요</small></div>'+
  '<div class="y27Mup" data-y27-up="month">이 달 흐름이 왜 나에게 이렇게 오는지, 타고난 패턴은 <b>평생사주</b>에서 이어져요 ›</div>'+
  '<div class="y27Nav">'+(cur.month>1?'<button type="button" data-y27-m="'+(cur.month-1)+'">‹ '+(cur.month-1)+'월</button>':'<span></span>')+(cur.month<12?'<button type="button" data-y27-m="'+(cur.month+1)+'">'+(cur.month+1)+'월 ›</button>':'')+'</div></div>'+
  ((rd.plan||[]).length?'<div class="y27Card"><h4>🌱 2027년 운을 살리는 실천</h4><ol class="y27Plan">'+rd.plan.map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ol></div>':'')+
  '<div class="y27AiBig"><b>2027년, 지금 내 고민을 직접 물어보세요</b><p>리포트에서 본 내 명식 그대로, 귀인 AI가 "그래서 나는 어떻게 하면 좋은지"를 이어서 답해 줘요.</p><div>'+
  [['💗 이 사람과 잘 될까?','지금 만나는(또는 마음에 둔) 사람과 2027년에 잘 될 수 있을지, 몇 월이 중요한지 내 사주로 봐 주세요.'],['💼 이직 언제?','2027년에 이직이나 퇴사를 해도 괜찮을지, 몇 월이 가장 좋은지 내 사주로 봐 주세요.'],['💰 돈 모으는 법','2027년에 내 사주로 돈을 가장 잘 모으는 방법과 조심할 지출을 알려 주세요.'],['🏠 이사·계약','2027년에 이사나 큰 계약을 한다면 언제가 좋은지 알려 주세요.']].map(function(q){return '<button type="button" data-y27-ai="'+esc(q[1])+'">'+esc(q[0])+'</button>';}).join('')+
  '</div><button type="button" class="y27Btn" data-y27-ai="" style="margin-top:10px">귀인 AI 상담 시작하기 ›</button></div>'+
  (rd.demo?'':reviewBoxHTML('YEAR_2027'))+'<div class="y27Up" data-y27-up="bottom"><div><b>2027년 다음이 궁금하다면</b><br>평생사주 15편: 대운 10년 흐름 · 재물 그릇 · 연애·결혼 · 맞는 일</div><span>'+(!rd.demo&&ownsLife()?'이어서 보기 ›':'5,900원 ›')+'</span></div></div>';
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
    body.innerHTML=productHTML(c)+(st.error?'<p class="y27Note" style="color:#c0392b">'+esc(st.error)+'</p>':'');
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
  new MutationObserver(function(){var on=s.classList.contains('active');doc.body.classList.toggle('y27Active',on);if(on)paint();}).observe(s,{attributes:true,attributeFilter:['class']});
}
function stripHTML(){return '<div class="y27Img"></div><div class="y27Tx"><small>신년운세 · NEW</small><b>2027년 정미년 운세 · 1,900원</b><span>연애운·돈이 들어오는 달, 몇 월인지 알려 드려요</span></div><em>열어 보기 ›</em>';}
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
  /* 12/11 홈 정리: 평생사주·궁합 → 아이 기질 → 오늘의 운세·AI → 사랑과 인연 → 내 명식 귀인·신살.
     아이 기질 배너는 홈 밖에 붙어 있으면 이 안으로 옮긴다. 대운·사주관리·이용가이드 줄은 guiin-home-order-v1.js가 자주 묻는 질문 아래로 옮긴다. */
  var kid=v.querySelector(':scope > .kidBanner')||(doc.getElementById('home')&&doc.getElementById('home').querySelector(':scope > .kidBanner'));
  var after=null;
  [duo,kid,row,sec,stars].forEach(function(el){if(!el)return;var want=after?after.nextElementSibling:v.firstElementChild;if(want!==el)v.insertBefore(el,want);after=el;});
  var mini=v.querySelector(':scope > .hv2Mini');
  if(mini&&v.lastElementChild!==mini)v.appendChild(mini);
}
/* 12/20 신년운세 시즌: 무료 결과 만세력 표 바로 아래 한 줄 띠 (전체 카드는 화면 8장 아래라 거의 안 보였다) */
function ensureResultStrip(){
  if(IS_DEMO)return;
  var v=doc.getElementById('resultView'),ms=v&&v.querySelector(':scope > .manseSnapshot');
  var a=v&&v.querySelector(':scope > .y27RStrip');
  if(!ms){if(a)a.remove();return;}
  var c=getChart(),f=teaser(c);if(!f){if(a)a.remove();return;}
  var nyp=0;try{nyp=root.GuiinNewYear&&root.GuiinNewYear.phase?root.GuiinNewYear.phase():0;}catch(_){}
  var fk=personKey(c)+(nyp?'|ny'+nyp:'');
  if(!a){a=doc.createElement('div');a.className='y27RStrip';a.setAttribute('role','button');a.setAttribute('tabindex','0');a.setAttribute('data-y27-open','rstrip');T('y27_rstrip_show');}
  if(a.getAttribute('data-k')!==fk){a.setAttribute('data-k',fk);
    a.innerHTML='<span class="y27RsT">'+(nyp?(nyp===1?'🎍 내일부터 ':'🎍 새해 복 많이 받으세요! '):'🐑 ')+'2027년 정미년, 나에게는 <b>'+esc(f.tgl||f.tg)+' 해</b>'+(f.gm.length?' · 귀인 달 <b>'+esc(f.gm.join('·'))+'</b>':'')+'</span><em>열두 달 보기 ›</em>';}
  var at=ms,nx=ms.nextElementSibling;if(nx&&nx.classList.contains('guiinTimeNotice'))at=nx;
  if(at.nextElementSibling!==a)at.parentNode.insertBefore(a,at.nextSibling);
}
function ensureFreeCard(){
  if(IS_DEMO)return;
  var hooks=[].filter.call(doc.querySelectorAll('.gcvHook'),function(h){return h.offsetParent!==null||h.getClientRects().length;});
  var cards=doc.querySelectorAll('.y27Free'),h=hooks[0];
  if(!h){for(var i=0;i<cards.length;i++)cards[i].remove();return;}
  var d=cards[0];
  for(var k=1;k<cards.length;k++)cards[k].remove();
  if(!d){d=doc.createElement('div');d.className='y27Free';d.setAttribute('data-y27-open','result');d.setAttribute('role','button');T('y27_free_card');}
  var c=getChart(),f=teaser(c),fk=f?personKey(c):'none';
  if(d.getAttribute('data-k')!==fk){d.setAttribute('data-k',fk);
    d.innerHTML=f?'<b>'+esc(f.who)+'의 2027년</b><ul>'+teaserRows(f)+'</ul><em>내 2027년 열두 달 열기 · 1,900원 ›</em>':'<b>2027년, 연애운·돈은 몇 월에 들어올까?</b><span>내 명식으로 1~12월 재물·인연·일 흐름과 좋은 달 TOP 3를 풀어 드려요.</span><em>2027년 내 운세 · 1,900원 ›</em>';}
  /* 12/20: 장문 미리 보기 뒤 → '미리 찾은 것'(gcvHook) 바로 뒤로 (guiin-conv-v2 freeOrder와 같은 자리) */
  var after=(h.closest&&h.closest('#resultView'))?h:((h.parentNode&&h.parentNode.querySelector(':scope > .glfCard'))||h); /* 궁합 화면은 예전 자리 유지 */
  if(after.nextElementSibling!==d)after.parentNode.insertBefore(d,after.nextSibling);
}

/* ---------- 무료 결과: 지난 해 맞히기 + 같은 일주라도 다른 점 ---------- */
var TGM={비견:'내 방식대로 밀고 가는',겁재:'지기 싫어하고 승부욕이 강한',식신:'재능을 꾸준히 쓰는',상관:'말과 표현이 날카롭고 틀을 깨는',편재:'큰 판을 보고 움직이는',정재:'알뜰하고 계산이 정확한',편관:'책임을 떠안고 버티는',정관:'원칙과 체면을 지키는',편인:'생각이 깊고 혼자 파고드는',정인:'배우고 받아들이는 데 빠른'};
var ELM={목:['계획하고 키워 가려는 욕구','시작한 일을 끝까지 키워 가는 힘'],화:['표현하고 드러내려는 열정','사람 앞에서 나를 드러내는 힘'],토:['버티고 지키는 힘','중심을 잡고 버티는 힘'],금:['판단하고 끊어 내는 결단','딱 잘라 정리하는 힘'],수:['생각과 감수성','쉬면서 생각을 정리하는 힘']};
function rs(w){var k=String(w).charCodeAt(String(w).length-1)-0xAC00;return (k>=0&&k%28!==0)?'이':'';}
function sameIljuHTML(c){var P=c.pillars,d=P.day.stem,db=P.day.branch,el=c.elCount||{},ks=['목','화','토','금','수'];
  var srt=ks.slice().sort(function(a,b){return (el[b]||0)-(el[a]||0);}),hi=srt[0],lo=srt[4];
  var mt=P.month&&P.month.stem?tenGod(d,P.month.stem):'',ht=P.hour&&P.hour.stem?tenGod(d,P.hour.stem):'';
  /* 12/9: 엔진 5단계를 다른 상자와 같은 3단계로. 예전에는 '강'·'약'만 알아봐서 중약·중강이 '균형 잡힌 편'으로 잘못 나왔다 */
  var st=(root.GuiinTenGodShare&&root.GuiinTenGodShare.band(c))||(c.engine2&&c.engine2.strength&&c.engine2.strength.grade);
  var t='같은 '+d+db+'일주는 많아도 너는 달라. ';
  if(mt)t+='월주 천간이 '+P.month.stem+'('+mt+')'+rs(mt)+'라서 사회에서는 '+(TGM[mt]||'')+' 모습이 먼저 보이고, ';
  if(ht&&ht===mt)t+='시주 천간도 '+P.hour.stem+'('+ht+')'+rs(ht)+'라서 그 성향이 나이 들수록 더 짙어져. ';else if(ht)t+='시주 천간이 '+P.hour.stem+'('+ht+')'+rs(ht)+'라서 나이 들수록 '+(TGM[ht]||'')+' 쪽으로 무게가 실려. ';
  t+='오행은 '+hi+'이(가) 가장 많아서 '+ELM[hi][0]+'이(가) 크고, '+lo+'이(가) 가장 약해서 '+ELM[lo][1]+'을(를) 따로 채워야 해.';
  if(st==='강')t+=' 일간 힘은 신강 쪽이라 혼자 밀고 나가도 잘 버티는 편이야.';else if(st==='약')t+=' 일간 힘은 신약 쪽이라 혼자보다 사람과 환경의 도움을 받을 때 훨씬 잘 풀려.';else if(st)t+=' 일간 힘은 균형 잡힌 편이라 혼자 할 때와 함께할 때를 잘 골라 움직이면 돼.';
  t=t.replace(/([가-힣])이\(가\)/g,function(m,ch){var k=ch.charCodeAt(0)-0xAC00;return ch+((k>=0&&k%28!==0)?'이':'가');}).replace(/([가-힣])을\(를\)/g,function(m,ch){var k=ch.charCodeAt(0)-0xAC00;return ch+((k>=0&&k%28!==0)?'을':'를');});
  return t;}
function p2(n){return (n<10?'0':'')+n;}
function ro(t){var d=String(t).slice(-1);return t+('036'.indexOf(d)>=0?'으로':'로');}
function calcHTML(c){var I=c.input||{},K=c.calculation||{},src=I.sourceDateTime||I,rows=[];
  rows.push('입력: '+src.year+'.'+p2(src.month)+'.'+p2(src.day)+(I.hourUnknown?' · 시간 모름(대표 시각으로 계산)':' '+p2(src.hour)+':'+p2(src.minute||0))+' · '+(I.calendar||'양력')+(I.leapMonth?'(윤달)':''));
  var cc=I.clockCorrection;if(cc&&cc.corrected)rows.push(cc.label+' 보정: 태어난 날이 '+cc.label+' 기간이라 '+Math.abs(cc.shiftMinutes)+'분 '+(cc.shiftMinutes<0?'빼서':'더해')+' '+ro(p2(cc.corrected.hour)+':'+p2(cc.corrected.minute))+' 계산했어');
  var tc=K.trueSolarCorrection;if(tc&&I.effectiveDateTime)rows.push('진태양시 보정: '+Math.abs(Math.round(tc.totalMinutes))+'분 '+(tc.totalMinutes<0?'당겨서':'늦춰서')+' '+ro(p2(I.effectiveDateTime.hour)+':'+p2(I.effectiveDateTime.minute))+' 계산했어');else if(!I.hourUnknown)rows.push('진태양시 보정: 끔 (한국 표준시 그대로) · 입력 화면에서 켤 수 있어');
  rows.push('자시 기준: '+(K.dayBoundary||'23:00 다음 일주 적용'));
  rows.push('연주는 입춘, 월주는 절기(절입 시각) 기준으로 나눴어');
  if(c.startAgeText)rows.push('대운 시작: '+c.startAgeText+' · '+(c.forward?'순행':'역행'));
  (K.boundaryDiagnostics||[]).forEach(function(d){if(d&&d.text)rows.push('⚠️ '+d.text);});
  return '<details class="gxCalc"><summary>🧮 이 사주는 이렇게 계산했어</summary><ul>'+rows.map(function(r){return '<li>'+esc(r)+'</li>';}).join('')+'</ul></details>';}
function accHTML(c){
  var nowY=new Date().getFullYear(),rows=pastRows(c.pillars,[nowY-2,nowY-1,nowY]);
  var pick=rows.filter(function(r){return r.strong;}).slice(-2);if(pick.length<2)pick=rows.slice(-2);pick=pastRows(c.pillars,pick.map(function(r){return r.y;}));
  var unk=!!(c.input&&c.input.hourUnknown);
  return '<div class="gxAccT">🔍 지난 해, 이랬을 거야</div><p class="gxAccS">내 사주팔자에 그해 기운을 대 보고 계산했어. 맞는지 확인해 봐.</p>'+
   pick.map(function(r){return '<div class="gxAccR"><b>'+r.y+' '+esc(r.g)+'년</b><span>'+esc(r.tx)+'</span></div>';}).join('')+
   '<div class="gxAccT" style="margin-top:14px">🧬 같은 일주라도 너는 이래</div><p class="gxAccP">'+esc(sameIljuHTML(c))+'</p>'+
   (unk?'<button type="button" class="gxAccTime" data-gx-time="1">⏰ 태어난 시간을 넣으면 시주까지 더해져 더 정확해져 ›</button>':'')+
   calcHTML(c)+'<p class="gxAccS" style="margin-top:10px">지난 5년 전체 흐름과 앞으로 10년은 평생사주에서 이어서 풀어 줘.</p>';
}
function ensureTraitFb(){var li=doc.querySelectorAll('#resultView > .gptrCard .gptrList > li:not(.lock)');
  for(var i=0;i<li.length&&i<4;i++){if(li[i].querySelector('.gxTf'))continue;var d=doc.createElement('div');d.className='gxAccV gxTf';d.setAttribute('data-gx-fb','trait'+(i+1));d.innerHTML='<span>내 얘기 같아?</span><button type="button" data-v="yes">👍 맞아</button><button type="button" data-v="no">🤔 아니야</button>';li[i].appendChild(d);}}
function ensureAcc(){
  if(IS_DEMO)return;var c=getChart();var card=doc.querySelector('#resultView > .gptrCard');
  var boxes=doc.querySelectorAll('.gxAcc'),box=null;for(var i=0;i<boxes.length;i++){if(card&&boxes[i].parentNode===card&&!box)box=boxes[i];else boxes[i].remove();}
  if(!c||!c.pillars||!c.pillars.day||!card){if(box)box.remove();return;}
  var k=personKey(c);
  if(!box){box=doc.createElement('div');box.className='gxAcc';T('gx_acc_show');}
  if(box.getAttribute('data-k')!==k){box.setAttribute('data-k',k);box.innerHTML=accHTML(c);}
  var buy=card.querySelector(':scope > .gptrBuy');
  if(buy){if(buy.previousElementSibling!==box)card.insertBefore(box,buy);}else if(box.parentNode!==card||card.lastElementChild!==box)card.appendChild(box);
}

/* ---------- 실제 구매자 후기 (작성: 구매 완료자만 · 공개: 운영자 승인분만 · 가짜 후기 없음) ---------- */
var RV_NAME={YEAR_2027:'2027년 운세',LIFETIME_SAJU:'평생사주',PREMIUM_COMPAT:'궁합'};
function rvDone(p){try{return localStorage.getItem('guiin_rev_'+p)==='1';}catch(_){return false;}}
function reviewBoxHTML(p){if(IS_DEMO||!RV_NAME[p]||rvDone(p))return '';
  return '<div class="gxRev" data-rv-product="'+p+'" data-rating="0"><b>'+RV_NAME[p]+' 풀이, 어땠어요?</b><div class="gxStars">'+[1,2,3,4,5].map(function(n){return '<button type="button" data-rv-star="'+n+'" aria-label="별 '+n+'개">☆</button>';}).join('')+'</div><textarea maxlength="120" placeholder="한 줄 후기를 남겨 주세요 (선택 · 120자)"></textarea><button type="button" class="gxRevGo" data-rv-send="1">후기 남기기</button><small>이름·연락처 없이 별점과 글만 저장돼요. 운영자 확인 후 다른 분들께 보여요.</small><p class="gxRevMsg"></p></div>';}
root.guiinReviewBoxHTML=reviewBoxHTML;
/* 12/22 후기: 긴 풀이 끝까지 읽는 사람이 적어 3번째 칸 뒤에 별점만 받는 짧은 칸을 둔다. 별을 누르면 바로 저장, 한 줄은 그다음 선택 */
function reviewQuickHTML(p){if(IS_DEMO||!RV_NAME[p]||rvDone(p))return '';
  return '<div class="gxRev gxRevQ" data-rv-product="'+p+'" data-rating="0" data-rv-quick="1"><b>여기까지 읽어 보니 어때요?</b><div class="gxStars">'+[1,2,3,4,5].map(function(n){return '<button type="button" data-rv-star="'+n+'" aria-label="별 '+n+'개">☆</button>';}).join('')+'</div><small>별만 눌러도 바로 전달돼요 · 이름·연락처 없이 저장돼요</small><p class="gxRevMsg"></p></div>';}
root.guiinReviewQuickHTML=reviewQuickHTML;
function rvPost(pc,rt,tx){return typeof root.guiinApi==='function'?root.guiinApi('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({product:pc,rating:rt,text:String(tx||'').slice(0,120)})}).then(function(r){return r.json().then(function(j){return [r.status,j];},function(){return [r.status,null];});}):Promise.reject(new Error('no_api'));}
function rvErr(code){return code===403?'구매 확인이 안 돼서 저장하지 못했어요.':(code===401?'잠시 후 다시 눌러 주세요.':'저장하지 못했어요. 잠시 후 다시 눌러 주세요.');}
var rvIO=null;
function rvWatch(){try{if(!root.IntersectionObserver)return;if(!rvIO)rvIO=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var b=e.target;rvIO.unobserve(b);T('rv_seen_'+b.getAttribute('data-rv-product')+(b.hasAttribute('data-rv-quick')?'_q':'_end'));});},{threshold:0.6});
  doc.querySelectorAll('.gxRev:not([data-rv-obs])').forEach(function(b){b.setAttribute('data-rv-obs','1');rvIO.observe(b);});}catch(_){}}
var RV_CACHE={};
function rvLoad(p,el){
  if(RV_CACHE[p]){rvPaint(el,RV_CACHE[p]);return;}
  if(RV_CACHE[p+'_busy'])return;RV_CACHE[p+'_busy']=1;
  var f=typeof root.guiinApi==='function'?root.guiinApi('/api/reviews?product='+encodeURIComponent(p),{method:'GET',headers:{'Accept':'application/json'}}):Promise.reject();
  f.then(function(r){return r.json();}).then(function(j){RV_CACHE[p]=j&&j.ok?j:{count:0};doc.querySelectorAll('[data-rv-list="'+p+'"]').forEach(function(x){rvPaint(x,RV_CACHE[p]);});}).catch(function(){RV_CACHE[p]={count:0};});
}
function rvPaint(el,j){if(el.getAttribute('data-rv-done'))return;el.setAttribute('data-rv-done','1');
  if(!j||!j.count||!(j.items||[]).length){el.innerHTML='';el.style.display='none';return;}
  el.style.display='';el.innerHTML='<div class="gxRevH">⭐ '+(j.avg||'')+' · 실제 구매자 후기 '+j.count+'개</div>'+j.items.slice(0,3).map(function(it){return '<div class="gxRevI"><span>'+'★★★★★'.slice(0,it.rating)+'</span> '+esc(it.body)+'</div>';}).join('');}
function ensureReviews(){
  var ps=doc.getElementById('premiumSheet'),pp=ps&&ps.querySelector('.premiumPanel');
  if(pp&&!pp.querySelector('[data-rv-list]')){var d=doc.createElement('div');d.className='gxRevList';d.setAttribute('data-rv-list','LIFETIME_SAJU');var pl=pp.querySelector('.payList');if(pl)pl.parentNode.insertBefore(d,pl.nextSibling);else pp.appendChild(d);}
  doc.querySelectorAll('[data-rv-list]:not([data-rv-done])').forEach(function(el){if(IS_DEMO){el.style.display='none';return;}rvLoad(el.getAttribute('data-rv-list'),el);});
}
/* 2026-12-06: 평생사주 결제창에서 바로 나가는 사람용 — 1,900원 2027 운세 안내 (이미 산 사람·데모엔 숨김) */
function ensureDownsell(){
  var ps=doc.getElementById('premiumSheet'),btn=ps&&doc.getElementById('premiumPayBtn');if(!btn)return;
  var box=ps.querySelector('.y27Down'),c=getChart(),st=c&&c.pillars?ST[personKey(c)]:null,hide=IS_DEMO||(st&&st.status==='done');
  if(hide){if(box)box.remove();return;}
  if(!box){box=doc.createElement('button');box.type='button';box.className='y27Down';box.setAttribute('data-y27-open','psheet');
    box.style.cssText='display:block;width:100%;margin:10px 0 2px;padding:12px 14px;border:1.5px dashed #c9a85a;border-radius:14px;background:#fffaf0;color:#5a4320;font-size:14px;line-height:1.5;text-align:left;cursor:pointer';
    box.innerHTML='<b style="font-size:14.5px">부담된다면 2027년 운세만 1,900원 ›</b><br><span style="font-size:12.5px;color:#7a6440">내년 연애운·돈 들어오는 달 · 조심할 달 · 1~12월 월별 운세</span>';}
  if(box.previousElementSibling!==btn)btn.parentNode.insertBefore(box,btn.nextSibling);
  if(ps.classList.contains('on'))T('psheet_y27_show');
}
var tick=0;
function shortPh(){var i=doc.getElementById('gjqBirth');if(i&&!IS_DEMO&&/8자리/.test(i.placeholder||''))i.placeholder='생년월일 예) 19980315';}
function sweep(){tick=0;try{shortPh();ensureScreen();ensureStrip();ensureDuoUp();ensureFreeCard();ensureResultStrip();ensureAcc();ensureReviews();rvWatch();ensureDownsell();doc.querySelectorAll('.gxTf').forEach(function(x){x.remove();});}catch(e){console.warn('Y27_SWEEP',e);}}
function schedule(){if(tick)return;tick=setTimeout(sweep,120);}

doc.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target:null;if(!t)return;
  var o=t.closest('[data-y27-open]');if(o){e.preventDefault();if(o.classList.contains('y27Down')){try{root.closePremiumPay&&root.closePremiumPay();}catch(_){}}T('y27_open_'+o.getAttribute('data-y27-open'));ensureScreen();go('y2027');try{root.scrollTo(0,0);}catch(_){}return;}
  if(t.closest('[data-y27-back]')){go('home');return;}
  if(t.closest('[data-y27-sample]')){T('y27_sample_click');return;}
  if(t.closest('[data-y27-home]')){go('home');setTimeout(function(){var n=doc.getElementById('gjqName');if(n)n.focus();},200);return;}
  var m=t.closest('[data-y27-m]');if(m){var c=getChart(),k=IS_DEMO?'demo':personKey(c);SEL[k]=Number(m.getAttribute('data-y27-m'))||1;var fromNav=!!t.closest('.y27Nav')||m.hasAttribute('data-y27-go');paint();if(fromNav){var tb=doc.querySelector('#y27Body .y27Tabs');if(tb){var gy=function(){var y=tb.getBoundingClientRect().top+(root.scrollY||0)-96;root.scrollTo(0,Math.max(0,y));};gy();setTimeout(gy,250);}}try{var on=doc.querySelector('#y27Body .y27Tabs .on');if(on)on.scrollIntoView({inline:'center',block:'nearest'});}catch(_){}return;}
  var aq=t.closest('[data-y27-ai]');if(aq){var q=aq.getAttribute('data-y27-ai')||'';T('y27_ai_q');if(IS_DEMO){go('ask');}else{go('ask');}setTimeout(function(){try{if(q&&typeof root.guiinFillQuestion==='function')root.guiinFillQuestion(q);else{var i=doc.getElementById('askQ');if(i&&q){i.value=q;i.focus();}}}catch(_){}},350);return;}
  var sb=t.closest('[data-rv-star]');if(sb){var bx=sb.closest('.gxRev'),n=+sb.getAttribute('data-rv-star');bx.setAttribute('data-rating',n);bx.querySelectorAll('[data-rv-star]').forEach(function(b){b.textContent=(+b.getAttribute('data-rv-star')<=n)?'★':'☆';b.classList.toggle('on',+b.getAttribute('data-rv-star')<=n);});
    if(bx.hasAttribute('data-rv-quick')&&!bx.getAttribute('data-rv-busy')){var qp=bx.getAttribute('data-rv-product'),qm=bx.querySelector('.gxRevMsg');bx.setAttribute('data-rv-busy','1');if(qm)qm.textContent='보내는 중…';
      rvPost(qp,n,'').then(function(a){bx.removeAttribute('data-rv-busy');
        if(a[0]===200&&a[1]&&a[1].ok){try{localStorage.setItem('guiin_rev_'+qp,'1');}catch(_){}T('gx_review_q_'+qp+'_'+n);
          doc.querySelectorAll('.gxRev[data-rv-product="'+qp+'"]:not([data-rv-quick])').forEach(function(o){o.remove();});
          bx.removeAttribute('data-rv-quick');bx.innerHTML='<b>고마워요! 별점이 전달됐어요 🙏</b><textarea maxlength="120" placeholder="한 줄 남겨 주면 처음 오는 분들께 큰 도움이 돼요 (선택 · 120자)"></textarea><button type="button" class="gxRevGo" data-rv-send="1">한 줄 후기 남기기</button><small>운영자 확인 후 다른 분들께 보여요.</small><p class="gxRevMsg"></p>';}
        else if(qm)qm.textContent=rvErr(a[0]);
      }).catch(function(){bx.removeAttribute('data-rv-busy');if(qm)qm.textContent=rvErr(0);});}
    return;}
  var rs=t.closest('[data-rv-send]');if(rs){var bx2=rs.closest('.gxRev'),pc=bx2.getAttribute('data-rv-product'),rt=+bx2.getAttribute('data-rating'),msg=bx2.querySelector('.gxRevMsg');
    if(!rt){msg.textContent='별점을 먼저 골라 주세요.';return;}
    rs.disabled=true;msg.textContent='보내는 중…';
    var tx=(bx2.querySelector('textarea')||{}).value||'';
    var go2=typeof root.guiinApi==='function'?root.guiinApi('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({product:pc,rating:rt,text:tx.slice(0,120)})}):Promise.reject(new Error('no_api'));
    go2.then(function(r){return r.json().then(function(j){return [r.status,j];});}).then(function(a){
      if(a[0]===200&&a[1]&&a[1].ok){try{localStorage.setItem('guiin_rev_'+pc,'1');}catch(_){}T('gx_review_'+pc+'_'+rt);bx2.innerHTML='<b>고마워요! 후기가 잘 전달됐어요 🙏</b>';}
      else{rs.disabled=false;msg.textContent=a[0]===403?'구매 확인이 안 돼서 저장하지 못했어요.':(a[0]===404?'후기 기능은 곧 열려요. 잠시 후 다시 시도해 주세요.':'저장하지 못했어요. 잠시 후 다시 시도해 주세요.');}
    }).catch(function(){rs.disabled=false;msg.textContent='저장하지 못했어요. 잠시 후 다시 시도해 주세요.';});return;}
  var fb=t.closest('[data-gx-fb] button');if(fb){var w=fb.parentNode;T('gx_fb_'+w.getAttribute('data-gx-fb')+'_'+fb.getAttribute('data-v'));var cu=getChart(),unk=!!(cu&&cu.input&&cu.input.hourUnknown);w.innerHTML='<span>'+(fb.getAttribute('data-v')==='yes'?'고마워! 그 흐름으로 앞으로도 풀어 줄게':(unk?'알려 줘서 고마워. 태어난 시간을 넣으면 더 정확해져':'알려 줘서 고마워. 시 경계 근처라면 입력 화면에서 진태양시 보정을 켜 봐'))+'</span>';return;}
  if(t.closest('[data-gx-time]')){T('gx_time_click');go('saju');setTimeout(function(){var h=doc.getElementById('hour');if(h)h.focus();},250);return;}
  if(t.closest('[data-y27-match]')){T('y27_to_match');go('match');try{root.scrollTo(0,0);}catch(_){}return;}
  var up=t.closest('[data-y27-up]');if(up){T('y27_up_'+(up.getAttribute('data-y27-up')||'x'));if(IS_DEMO){go('home');return;}var cc=getChart();if(!cc||!cc.pillars){go('home');setTimeout(function(){var n=doc.getElementById('gjqName');if(n)n.focus();},200);return;}var own=ownsLife();go('result');try{root.scrollTo(0,0);}catch(_){}if(!own)setTimeout(function(){try{root.openPremiumPay&&root.openPremiumPay();}catch(_){}} ,250);return;}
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
  if(/[?&#]y2027\b/.test(location.href)){T(IS_DEMO?'y27_deeplink_demo':'y27_deeplink');setTimeout(function(){ensureScreen();go('y2027');try{root.scrollTo(0,0);}catch(_){}},IS_DEMO?400:900);}
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
