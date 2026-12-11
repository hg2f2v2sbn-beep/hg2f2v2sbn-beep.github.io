/**
 * 귀인사주 — 만세력 결과 표시 모듈
 * 기존 GuiinSaju.calculate() 결과만 시각화한다.
 */
(function(root, factory){
  if(typeof module === "object" && module.exports) module.exports = factory();
  else root.GuiinManse = factory();
})(typeof self !== "undefined" ? self : this, function(){
  "use strict";

  const ELS=["목","화","토","금","수"];
  const EL_CLASS={목:"wood",화:"fire",토:"earth",금:"metal",수:"water"};
  const STEM_NAME={갑:"갑목",을:"을목",병:"병화",정:"정화",무:"무토",기:"기토",경:"경금",신:"신금",임:"임수",계:"계수"};

  function esc(v){
    return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  }
  function pct(c){
    const total=Object.values((c&&c.elCount)||{}).reduce((s,n)=>s+(+n||0),0)||1;
    /* 표시용 반올림: 원본 elCount 는 그대로 두고, 합계가 100%가 되도록 소수 큰 항목부터 1씩 올림(최대잉여법). 계산 로직에는 쓰지 않는다. */
    const raw=ELS.map((e,i)=>{const x=((((c&&c.elCount)||{})[e])||0)/total*100;return {e,i,x,n:Math.floor(x+1e-9)};});
    let left=100-raw.reduce((s,r)=>s+r.n,0);
    raw.slice().sort((a,b)=>(b.x-b.n)-(a.x-a.n)||a.i-b.i).slice(0,Math.max(0,left)).forEach(r=>r.n++);
    const out={}; raw.forEach(r=>out[r.e]=r.n); return out;
  }
  function orderedElements(c){ return Object.entries(pct(c)).sort((a,b)=>b[1]-a[1]); }
  function ageNow(input, now){
    now=now||new Date();
    let age=now.getFullYear()-(+input.year||now.getFullYear());
    const m=now.getMonth()+1,d=now.getDate();
    if(m < +input.month || (m===+input.month && d < +input.day)) age--;
    return Math.max(0,age);
  }
  function currentLuck(c,when){
    /* 현재 대운: 출생 시각부터 지금까지 경과한 정확한 시간으로 선택한다(index.html·guiin-fortune-v2와 같은 기준). */
    try{
      const rows=c&&c.luck||[];if(!rows.length)return null;
      const i=c.input||{},h=i.hourUnknown?12:Number(i.hour??12),mi=i.hourUnknown?0:Number(i.minute??0);
      const birth=Date.UTC(Number(i.year),Number(i.month||1)-1,Number(i.day||1),Number.isFinite(h)?h:12,Number.isFinite(mi)?mi:0)-9*3600000;
      let ref=when instanceof Date?when:new Date();
      if(typeof when==="number"&&when!==new Date().getFullYear())ref=new Date(Date.UTC(when,6,1));
      const age=(ref.getTime()-birth)/(365.2425*86400000);
      for(let n=0;n<rows.length;n++){
        const r=rows[n],start=Number(r.fromAgeExact??r.fromAge),next=Number(rows[n+1]?.fromAgeExact??rows[n+1]?.fromAge),legacy=Number(r.toAgeExact??r.toAge),end=Number.isFinite(next)?next:legacy;
        if(Number.isFinite(start)&&Number.isFinite(end)&&age>=start&&age<end)return r;
      }
      return rows.find(x=>age>=Number(x.fromAge)&&age<=Number(x.toAge))||rows[0]||null;
    }catch(_e){return (c&&c.luck||[])[0]||null;}
  }
  function birthLine(c){
    const i=c.input||{};
    const time=i.hourUnknown ? "시간 모름" : `${String(i.hour??0).padStart(2,"0")}:${String(i.minute??0).padStart(2,"0")}`;
    return `${i.year}.${String(i.month).padStart(2,"0")}.${String(i.day).padStart(2,"0")} ${time} · ${i.calendar||"양력"} · ${i.gender||""}`;
  }
  function hiddenText(p){
    if(!p || !Array.isArray(p.hidden) || !p.hidden.length) return "-";
    return p.hidden.map(x=>`${x.stemH}${x.stem}·${x.god}`).join(" ");
  }
  function stage(c,key){ return (c.twelveStages||{})[key]||"-"; }
  /* ---- 12/04 만세력 항목 추가: 천간 합충, 지지 형충회합, 공망, 오행 갯수, 천을귀인·공망 안내, 대운·세운·월운 ---- */
  const PK={year:"년",month:"월",day:"일",hour:"시"};
  const NOBLE={0:[1,7],4:[1,7],6:[1,7],1:[0,8],5:[0,8],2:[11,9],3:[11,9],7:[2,6],8:[3,5],9:[3,5]};
  const BR_H=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
  const EL_H={목:"木",화:"火",토:"土",금:"金",수:"水"};
  function relChips(c,key,layer){
    const out=[];
    ((c&&c.relations)||[]).forEach(r=>{
      if(!r||r.layer!==layer)return;
      if(r.members){
        if(r.members.some(m=>m.key===key)){
          const others=r.members.filter(m=>m.key!==key).map(m=>PK[m.key]).filter(Boolean);
          out.push(`${r.type}${others.length?"·"+[...new Set(others)].join(""):""}`);
        }
        return;
      }
      if(r.aKey===key)out.push(`${r.type.replace("천간","")}·${PK[r.bKey]||""}`);
      else if(r.bKey===key)out.push(`${r.type.replace("천간","")}·${PK[r.aKey]||""}`);
    });
    return [...new Set(out)];
  }
  function chipsHTML(list){
    if(!list.length)return '<span class="pillarStarNone">-</span>';
    return `<div class="pillarStarList">${list.map(x=>`<span class="manseRelChip">${esc(x)}</span>`).join("")}</div>`;
  }
  function voidMarks(c,key,p){
    const v=(c&&c.extras&&c.extras.void)||{},out=[];
    if(!p)return out;
    if(key!=="year"&&(v.year||[]).includes(p.branchH))out.push("[年]공망");
    if(key!=="day"&&(v.day||[]).includes(p.branchH))out.push("[日]공망");
    return out;
  }
  function infoLine(c){
    const v=(c&&c.extras&&c.extras.void)||{},parts=[];
    if(v.year||v.day)parts.push(`공망 [年]${(v.year||[]).join("")} [日]${(v.day||[]).join("")}`);
    const nb=NOBLE[c&&c.dayMaster&&c.pillars&&c.pillars.day?c.pillars.day.stemIndex:-1];
    if(nb)parts.push(`천을귀인 ${nb.map(i=>BR_H[i]).join("")}`);
    const mc=c&&c.extras&&c.extras.monthCommander;
    if(mc)parts.push(`월령 ${mc.stemH}`);
    const cnt=c&&c.extras&&c.extras.simpleElementCount;
    const cntText=cnt?ELS.map(e=>`${EL_H[e]} ${cnt[e]}`).join(" · "):"";
    return `<div class="manseInfoLine">${cntText?`<div><b>오행 갯수</b> ${esc(cntText)}</div>`:""}${parts.length?`<div>${esc(parts.join(" · "))}</div>`:""}</div>`;
  }

  /* 표에서 눈여겨볼 것: 원국에 실제로 있는 합충·공망만 쉬운 말로 풀어 준다. AI 풀이 요청에도 같은 문장을 근거로 넘긴다. */
  const AREA={year:"년주(부모·윗사람·어린 시절)",month:"월주(일·사회·형제)",day:"일주(나 자신·배우자 자리)",hour:"시주(자녀·아랫사람·말년)"};
  const AREA_S={year:"부모·윗사람",month:"일·직장",day:"나와 배우자",hour:"자녀·말년"};
  const REL_TEXT={
    "천간합":"마음이 끌려 묶이는 사이야. 정 한번 주면 쉽게 못 끊어.",
    "천간충":"생각과 말이 정면으로 부딪혀. 겉으로 티 나게 싸우고 바로 결론 보려는 쪽이야.",
    "육합":"조용히 붙는 인연이야. 말 안 해도 챙겨 주고, 은근히 기대게 돼.",
    "충":"흔들고 뒤집는 힘이야. 이사·이직·관계 정리 같은 큰 변화가 이 자리에서 터지기 쉬워.",
    "형":"마찰과 조정이야. 같은 문제로 몇 번 부딪히고 나서야 규칙이 잡혀.",
    "해":"티 안 나게 서운함이 쌓이는 사이야. 작은 섭섭함을 넘기면 나중에 한꺼번에 터져.",
    "파":"한 번 깨지고 다시 짜이는 관계야. 처음 계획대로 가기보다 중간에 판이 바뀌어.",
    "원진":"미운 정이야. 가까울수록 사소한 게 거슬리고, 그래도 끊지는 못해.",
    "귀문":"촉이 예민해지는 자리야. 생각이 많고 밤에 잡생각이 꼬리를 물기 쉬워.",
    "삼합":"세 글자가 한 기운으로 뭉쳐서 그 오행 힘이 확 커져.",
    "반합":"두 글자가 한 기운으로 뭉치기 시작해. 그 오행 성향이 생각보다 세게 나와.",
    "방합":"같은 계절 기운이 모여서 그 오행 쪽으로 확 쏠려."
  };
  function readNotes(c){
    const out=[];
    try{
      const rels=((c&&c.relations)||[]).slice().sort((a,b)=>{const d=x=>(x.aKey==="day"||x.bKey==="day"||(x.members||[]).some(m=>m.key==="day"))?0:1;return d(a)-d(b);});
      const groups=new Map();
      rels.forEach(r=>{
        if(!r||!REL_TEXT[r.type])return;
        let key,where,text=REL_TEXT[r.type];
        if(r.members){
          key=r.type+(r.name||"");
          where=[...new Set(r.members.map(m=>m.key))].map(k=>AREA_S[k]).join("·")+(r.name?` (${r.name})`:"");
          const el=(String(r.name||"").match(/([목화토금수])[국방]/)||[])[1];
          if(el&&r.type!=="삼합")text=text.replace("그 오행",el+" 기운");
        }else{
          key=r.aKey+"|"+r.bKey+"|"+r.layer;
          where=`${AREA_S[r.aKey]}↔${AREA_S[r.bKey]} (${r.a}${r.b} `;
        }
        if(!groups.has(key))groups.set(key,{where,types:[],texts:[],pair:!r.members});
        const g=groups.get(key);if(!g.types.includes(r.type)){g.types.push(r.type);g.texts.push(text);}
      });
      const said=new Set();
      groups.forEach(g=>{
        const head=g.pair?`${g.where}${g.types.join("·")})`:g.where,combo=g.types.join("·");
        const body=said.has(combo)?`앞에서 말한 ${combo}가 여기에도 한 번 더 걸려. 두 자리에서 같은 패턴이 반복되니까 체감이 더 커.`:g.texts.join(" ");
        said.add(combo);
        out.push({type:combo,text:`${head}: ${body}`});
      });
      const v=(c&&c.extras&&c.extras.void)||{};
      ["year","month","day","hour"].forEach(k=>{
        const p=c.pillars[k];if(!p)return;
        const hit=(k!=="year"&&(v.year||[]).includes(p.branchH))||(k!=="day"&&(v.day||[]).includes(p.branchH));
        if(hit){const first=!out.some(x=>x.type==="공망");out.push({type:"공망",text:first?`${AREA[k]}에 공망: 이 자리에 거는 기대가 자꾸 비어. 붙잡을수록 허전하고, 힘 빼고 대할 때 오히려 채워져.`:`${AREA[k]}도 공망이야. 여기서도 마음 쏟은 만큼 돌아오지 않는 느낌이 들 수 있어.`});}
      });
      const mc=c&&c.extras&&c.extras.monthCommander;
      if(mc)out.push({type:"월령",text:`태어난 달을 실제로 맡은 글자(월령)는 ${mc.stemH}(${mc.stem})${("갑을병정무기경신임계".indexOf(mc.stem)>=0&&/[을병정신임]/.test(mc.stem))?"이야":"야"}. 같은 달에 태어나도 절기 뒤 며칠째냐에 따라 이 글자가 달라져.`});
    }catch(_e){}
    return out;
  }
  function notesHTML(c){
    const n=readNotes(c);if(!n.length)return "";
    return `<div class="manseNotes"><b class="manseNotesT">📌 내 표에서 눈여겨볼 것</b><ul>${n.slice(0,8).map(x=>`<li><em>${esc(x.type)}</em>${esc(x.text)}</li>`).join("")}</ul></div>`;
  }
  const FLOW_CACHE=new WeakMap();
  function flowRows(c){
    try{
      if(FLOW_CACHE.has(c))return FLOW_CACHE.get(c);
      const E=(typeof self!=="undefined"&&self.GuiinSaju)||(typeof window!=="undefined"&&window.GuiinSaju);
      if(!E||typeof E.flowForDate!=="function")return null;
      const now=new Date(Date.now()+9*3600000),Y=now.getUTCFullYear(),M=now.getUTCMonth()+1;
      const ds=c.pillars.day.stemIndex,opt={dayBoundary:(c.input&&c.input.dayBoundary)||"23"};
      const seun=[];for(let y=Y;y<Y+10;y++){const f=E.flowForDate(y,6,15,ds,12,0,opt);seun.push({label:y+"년",p:f.pillars.year,god:f.gods.year,on:y===Y});}
      const wolun=[];for(let i=0;i<12;i++){const yy=Y+Math.floor((M-1+i)/12),mm=(M-1+i)%12+1;const f=E.flowForDate(yy,mm,20,ds,12,0,opt);wolun.push({label:(yy!==Y?"'"+String(yy).slice(2)+" ":"")+mm+"월",p:f.pillars.month,god:f.gods.month,on:i===0});}
      const out={seun,wolun,Y};FLOW_CACHE.set(c,out);return out;
    }catch(_e){return null;}
  }
  function strip(title,items){
    if(!items||!items.length)return "";
    return `<div class="manseFlow"><div class="manseFlowT">${esc(title)}</div><div class="manseFlowRow">${items.map(x=>`<div class="manseFlowCell${x.on?" on":""}"><small>${esc(x.label)}</small><em>${esc(x.god||"")}</em><b class="${EL_CLASS[x.p.stemEl]||""}">${esc(x.p.stemH)}</b><b class="${EL_CLASS[x.p.branchEl]||""}">${esc(x.p.branchH)}</b></div>`).join("")}</div></div>`;
  }
  function luckFlow(c){
    const lk=currentLuck(c);
    const daeun=((c&&c.luck)||[]).map(r=>({label:(r.fromAge!=null?r.fromAge+"세":""),p:r,god:r.god,on:lk&&lk.ko===r.ko&&lk.fromAge===r.fromAge}));
    const f=flowRows(c);
    return `<div class="manseFlowWrap">${strip(`대운 (대운수 ${esc(c.startAge??"-")} · ${c.forward?"순행":"역행"})`,daeun)}${f?strip("세운",f.seun)+strip("월운 (이번 달부터)",f.wolun):""}</div>`;
  }

  /* 자좌 12운성: 각 기둥의 천간을 기준으로 그 기둥 지지를 본 값 (다른 만세력 앱의 괄호 값) */
  function selfStage(p){
    try{
      const E=(typeof self!=="undefined"&&self.GuiinSaju)||(typeof window!=="undefined"&&window.GuiinSaju);
      if(!p||!E||typeof E.twelveStage!=="function")return "";
      return E.twelveStage(p.stemIndex,p.branchIndex)||"";
    }catch(_e){return "";}
  }

  function pillarStars(c,key){
    const hits=(c&&c.stars&&Array.isArray(c.stars.hits))?c.stars.hits.filter(h=>h&&h.pillar===key):[];
    const grouped=new Map();
    hits.forEach(h=>{
      if(!grouped.has(h.name)) grouped.set(h.name,{name:h.name,bases:new Set()});
      grouped.get(h.name).bases.add(h.basis||"기준표");
    });
    const order=new Map(((c&&c.stars&&Array.isArray(c.stars.catalogue))?c.stars.catalogue:[]).map((x,i)=>[x.name,i]));
    return [...grouped.values()]
      .map(x=>({name:x.name,count:x.bases.size,bases:[...x.bases]}))
      .sort((a,b)=>(order.get(a.name)??999)-(order.get(b.name)??999)||a.name.localeCompare(b.name,"ko"));
  }

  function pillarStarsHTML(c,key){
    const rows=pillarStars(c,key);
    if(!rows.length) return '<span class="pillarStarNone">-</span>';
    return `<div class="pillarStarList">${rows.map(x=>
      `<span class="pillarStarName" title="${esc(x.bases.join(" / "))}">${esc(x.name)}${x.count>1?`×${x.count}`:""}</span>`
    ).join("")}</div>`;
  }

  function ensureStarRowStyles(){
    if(typeof document==="undefined" || document.getElementById("guiin-pillar-star-style")) return;
    const style=document.createElement("style");
    style.id="guiin-pillar-star-style";
    style.textContent=`
      .manseRow.starRow .manseLabel{font-size:6.9px;line-height:1.2;padding:7px 2px}
      .manseRow.starRow .manseCell{padding:7px 2px;display:flex;align-items:flex-start;justify-content:center;min-height:54px}
      .pillarStarList{display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:3px 2px;width:100%}
      .pillarStarName{display:inline-block;font-size:6.4px;line-height:1.22;color:#6f4e8f;background:#f5effb;border:1px solid #eee2f8;border-radius:6px;padding:2px 3px;word-break:keep-all;white-space:nowrap}
      .pillarStarNone{font-size:7px;color:#b3aea7}
.manseRelChip{display:inline-block;font-size:7.4px;line-height:1.25;padding:2px 4px;border-radius:6px;background:#fff4d6;color:#6b4e12;white-space:nowrap}
      .manseRow.relRow .manseCell{padding:6px 2px;display:flex;align-items:flex-start;justify-content:center}
      .manseRow.relRow .manseLabel{font-size:7px;line-height:1.2}
      .manseInfoLine{margin-top:6px;padding:7px 8px;border-radius:10px;background:#faf6ee;font-size:10.5px;line-height:1.6;color:#4d4438;text-align:center}
      .manseInfoLine b{color:#7b5a00;margin-right:4px}
      .manseNotes{margin-top:10px;padding:11px 12px;border-radius:12px;background:#fffaf0;border:1px solid #efdcb8}
      .manseNotesT{display:block;font-size:12.5px;color:#7a5a20;margin-bottom:6px}
      .manseNotes ul{margin:0;padding:0;list-style:none}
      .manseNotes li{font-size:12.5px;line-height:1.6;color:#3b3428;padding:5px 0;border-top:1px dashed #efdcbc;word-break:keep-all}
      .manseNotes li:first-child{border-top:0}
      .manseNotes li em{font-style:normal;font-weight:800;color:#9a6a1c;margin-right:5px}
      .manseFlowWrap{margin-top:12px}
      .manseFlow{margin-top:8px}
      .manseFlowT{font-size:11.5px;font-weight:800;color:#315342;margin:0 2px 5px}
      .manseFlowRow{display:flex;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:3px;scrollbar-width:none}
      .manseFlowRow::-webkit-scrollbar{display:none}
      .manseFlowCell{flex:0 0 46px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px;border:1px solid #ece3d3;border-radius:10px;background:#fff}
      .manseFlowCell.on{border-color:#c79a3a;background:#fff6dc;box-shadow:0 0 0 1px #c79a3a inset}
      .manseFlowCell small{font-size:9px;color:#8a8070}
      .manseFlowCell em{font-style:normal;font-size:8.5px;color:#6b5d4b}
      .manseFlowCell b{font-size:17px;line-height:1.1;font-weight:800}
      .manseFlowCell b.wood{color:#4b9a63}.manseFlowCell b.fire{color:#df5e55}.manseFlowCell b.earth{color:#b88a3c}.manseFlowCell b.metal{color:#737d88}.manseFlowCell b.water{color:#427eaa}
      .manseStarNote{font-size:7px;line-height:1.45;color:#9b958d;text-align:left;margin-top:6px;padding:0 3px}
      @media(max-width:360px){
        .pillarStarName{font-size:6px;padding:2px}
        .manseRow.starRow .manseCell{min-height:50px}
      }
    `;
    document.head.appendChild(style);
  }

  function keyFacts(c){
    const ord=orderedElements(c), lk=currentLuck(c);
    return [
      ["일간",`${c.dayMaster.hanja} ${STEM_NAME[c.dayMaster.stem]||c.dayMaster.stem}`],
      ["일주",c.pillars.day.ko],
      ["월령",`${c.pillars.month.branch}월 · ${c.pillars.month.branchH}`],
      ["현재 대운",lk?`${lk.ko} · ${lk.god}`:"확인 필요"],
      ["신살·귀인",`${(c.stars&&c.stars.total)||0}개`],
      ["오행 포인트",`${ord[0][0]} ${ord[0][1]}% · ${ord[ord.length-1][0]} ${ord[ord.length-1][1]}%`]
    ];
  }

  function elementBars(c){
    const p=pct(c);
    return `<div class="manseElements">${ELS.map(e=>`
      <div class="manseEl">
        <div class="manseElTop"><b>${e}</b><span>${p[e]}%</span></div>
        <div class="manseElBar"><i class="${EL_CLASS[e]}" style="width:${p[e]}%"></i></div>
      </div>`).join("")}</div>`;
  }

  function table(c){
    const cols=[
      ["year","년주",c.pillars.year],
      ["month","월주",c.pillars.month],
      ["day","일주",c.pillars.day],
      ["hour","시주",c.pillars.hour]
    ];
    return `<div class="manseTableWrap">
      <div class="manseTable" role="table" aria-label="${esc((c.input.name||"사용자")+"님의 사주 원국")}">
        <div class="manseRow manseHead" role="row">
          <div class="manseLabel" role="columnheader">구분</div>
          ${cols.map(([k,label,p])=>`<div class="manseCell ${k==="day"?"dayCol":""}" role="columnheader">
            <b>${label}</b><small>${p?esc(p.ko):(k==="hour"?"시간 모름":"-")}</small>
          </div>`).join("")}
        </div>
        <div class="manseRow" role="row">
          <div class="manseLabel" role="rowheader">천간</div>
          ${cols.map(([k,label,p])=>p?`<div class="manseCell ${k==="day"?"dayCol":""}">
            <strong class="bigChar ${EL_CLASS[p.stemEl]||""}">${esc(p.stemH)}</strong>
            <span>${esc(p.stem)} · ${esc(p.stemEl)}</span>
            <small>${esc(p.god||"-")}</small>
          </div>`:(k==="hour"?`<div class="manseCell empty hourUnk"><strong class="bigChar">?</strong><small>시간 모름</small></div>`:`<div class="manseCell empty">-</div>`)).join("")}
        </div>
        <div class="manseRow relRow" role="row">
          <div class="manseLabel" role="rowheader">간 합충</div>
          ${cols.map(([k,label,p])=>`<div class="manseCell ${k==="day"?"dayCol":""}">${p?chipsHTML(relChips(c,k,"천간")):"-"}</div>`).join("")}
        </div>
        <div class="manseRow" role="row">
          <div class="manseLabel" role="rowheader">지지</div>
          ${cols.map(([k,label,p])=>p?`<div class="manseCell ${k==="day"?"dayCol":""}">
            <strong class="bigChar ${EL_CLASS[p.branchEl]||""}">${esc(p.branchH)}</strong>
            <span>${esc(p.branch)} · ${esc(p.branchEl)}</span>
            <small>${esc(p.animal||"")}</small>
          </div>`:(k==="hour"?`<div class="manseCell empty hourUnk"><strong class="bigChar">?</strong><small>시간 모름</small></div>`:`<div class="manseCell empty">-</div>`)).join("")}
        </div>
        <div class="manseRow relRow" role="row">
          <div class="manseLabel" role="rowheader">형충회합</div>
          ${cols.map(([k,label,p])=>`<div class="manseCell ${k==="day"?"dayCol":""}">${p?chipsHTML(relChips(c,k,"지지")):"-"}</div>`).join("")}
        </div>
        <div class="manseRow slim" role="row">
          <div class="manseLabel" role="rowheader">공망</div>
          ${cols.map(([k,label,p])=>`<div class="manseCell ${k==="day"?"dayCol":""}"><small>${esc(voidMarks(c,k,p).join(" ")||"-")}</small></div>`).join("")}
        </div>
        <div class="manseRow slim" role="row">
          <div class="manseLabel" role="rowheader">12운성</div>
          ${cols.map(([k,label,p])=>{const own=selfStage(p);return `<div class="manseCell ${k==="day"?"dayCol":""}"><b>${esc(stage(c,k))}</b>${own?`<small title="각 기둥 천간 기준(자좌)">(${esc(own)})</small>`:""}</div>`;}).join("")}
        </div>
        <div class="manseRow slim" role="row">
          <div class="manseLabel" role="rowheader">납음</div>
          ${cols.map(([k,label,p])=>{const n=p&&c.extras&&c.extras.nayin&&c.extras.nayin[k];return `<div class="manseCell ${k==="day"?"dayCol":""}"><small>${esc(n||"-")}</small></div>`;}).join("")}
        </div>
        <div class="manseRow hiddenStemRow" role="row">
          <div class="manseLabel" role="rowheader">지장간</div>
          ${cols.map(([k,label,p])=>`<div class="manseCell ${k==="day"?"dayCol":""}"><small>${esc(hiddenText(p))}</small></div>`).join("")}
        </div>
        <div class="manseRow starRow" role="row">
          <div class="manseLabel" role="rowheader">신살</div>
          ${cols.map(([k])=>`<div class="manseCell ${k==="day"?"dayCol":""}">${pillarStarsHTML(c,k)}</div>`).join("")}
        </div>
      </div>
      ${infoLine(c)}
      <div class="manseStarNote">※ 현재 공식화한 ${(c.stars&&c.stars.supportedCount)||38}/${(c.stars&&c.stars.catalogCount)||50}종 중 원국에서 실제 성립한 신살·귀인을 기둥별로 모두 표시합니다. 같은 별이 같은 기둥에서 다른 기준으로 겹치면 ×2처럼 표시합니다.</div>
    </div>`;
  }

  function summarySentence(c){
    const ord=orderedElements(c), top=ord[0], low=ord[ord.length-1], lk=currentLuck(c);
    return `${esc(c.input.name||"사용자")}님의 기준점은 <b>${esc(c.dayMaster.hanja)} ${esc(STEM_NAME[c.dayMaster.stem]||c.dayMaster.stem)}</b>입니다. `+
      `월령은 <b>${esc(c.pillars.month.branch)}월</b>, 오행에서는 <b>${top[0]} ${top[1]}%</b>가 가장 크게 드러나고 <b>${low[0]} ${low[1]}%</b>가 상대적으로 작습니다. `+
      `${lk?`현재는 <b>${esc(lk.ko)} 대운(${esc(lk.god)})</b> 구간으로 계산됩니다. `:""}`+
      `아래 해석은 이 표의 일간·월령·오행·십신·지장간·관계·대운을 연결해서 읽습니다.`;
  }

  function render(c, opts){
    opts=opts||{};
    const title=opts.title||`${c.input.name||"사용자"}님의 만세력`;
    return `<section class="manseSnapshot">
      <div class="manseProfile card">
        <div class="manseProfileTop">
          <div>
            <div class="manseEyebrow">${esc(opts.eyebrow||"내 사주 원국")}</div>
            <h2>${esc(title)}</h2>
            <p>${esc(birthLine(c))}</p>
          </div>
          <div class="dayMasterBadge">
            <small>나를 나타내는 일간</small>
            <strong>${esc(c.dayMaster.hanja)}</strong>
            <span>${esc(STEM_NAME[c.dayMaster.stem]||c.dayMaster.stem)}</span>
          </div>
        </div>
        <div class="manseFacts">${keyFacts(c).map(([k,v])=>`<div class="manseFact"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
      </div>
      <div class="manseChartCard card">
        <div class="manseSectionHead"><div><span>사주팔자</span><h3>네 기둥을 먼저 확인해요</h3></div><small>일주가 ‘나’의 중심입니다.</small></div>
        ${table(c)}
        ${c.input&&c.input.hourUnknown?`<div class="manseHourNote">출생시간을 몰라서 <b>시주(태어난 시간 기둥)</b>는 비워 두고 세 기둥으로 풀었어요. 시간을 알게 되면 <button type="button" onclick="try{go('saju')}catch(e){}">시간 넣고 다시 보기 ›</button></div>`:""}
        ${notesHTML(c)}
        ${luckFlow(c)}
        ${elementBars(c)}
        <div class="manseReadGuide">${summarySentence(c)}</div>
      </div>
    </section>`;
  }

  function renderCompact(c, label){
    const ord=orderedElements(c), lk=currentLuck(c);
    return `<div class="pairManse card">
      <div class="pairManseHead"><div><span>${esc(label||"명식")}</span><h3>${esc(c.input.name||"사용자")}님의 만세력</h3></div>
      <b>${esc(c.dayMaster.hanja)} ${esc(STEM_NAME[c.dayMaster.stem]||c.dayMaster.stem)}</b></div>
      <p class="pairBirth">${esc(birthLine(c))}</p>
      ${table(c)}
      <div class="pairFacts">
        <span>월령 <b>${esc(c.pillars.month.branch)}월</b></span>
        <span>강한 오행 <b>${ord[0][0]} ${ord[0][1]}%</b></span>
        <span>현재 대운 <b>${lk?esc(lk.ko):"-"}</b></span>
        <span>신살·귀인 <b>${(c.stars&&c.stars.total)||0}개</b></span>
      </div>
    </div>`;
  }

  function renderPair(a,b){
    return `<section class="compatManseBlock">
      <div class="compatManseIntro card">
        <span>두 사람 원국 비교</span>
        <h2>궁합 설명 전에 각자의 사주부터 봅니다.</h2>
        <p>궁합은 점수부터 정하는 것이 아니라, 두 사람의 일간·월령·오행·십신과 원국 관계를 각각 확인한 뒤 서로 겹쳐 읽습니다.</p>
      </div>
      ${renderCompact(a,"나")}
      ${renderCompact(b,"상대방")}
    </section>`;
  }

  ensureStarRowStyles();
  return {esc,pct,currentLuck,keyFacts,table,readNotes,flowRows,elementBars,render,renderCompact,renderPair,pillarStars,pillarStarsHTML};
});
