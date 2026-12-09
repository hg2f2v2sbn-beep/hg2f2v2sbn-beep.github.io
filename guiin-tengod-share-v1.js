/* 십성 비율과 일간 힘을 한 곳에서 계산한다 (2026-12-09).
 * 그동안 화면의 상자마다 다른 방식으로 세어서 같은 사주인데 '가장 큰 기운'과 '일간 힘'이 상자마다 다르게 적혔다
 * (무작위 사주 3,000개 중 약 33%에서 가장 큰 기운이, 2,000개 중 약 21%에서 일간 힘이 서로 달랐다).
 *
 * 가장 큰 기운: guiin-interpretation-v4-b3.js(인물 해석, 평생사주 장문과 같은 방식)의 vectorOf와 같은 계산.
 *   천간(일간 제외) + 지지 속 글자(지장간) 비율, 태어난 달에 무게를 더 준다. 시간 모름이면 시주는 뺀다.
 * 일간 힘: 엔진이 계산한 5단계(c.engine2.strength.grade)를 그대로 3단계 말로 옮긴다.
 *   약·중약 → '약', 중간 → '중', 중강·강 → '강'.
 * 사주 계산(기둥·오행·대운) 자체는 바꾸지 않는다. */
(function(root){
  'use strict';
  var GR=['비겁','식상','재성','관성','인성'];
  var G2={비견:'비겁',겁재:'비겁',식신:'식상',상관:'식상',편재:'재성',정재:'재성',편관:'관성',정관:'관성',편인:'인성',정인:'인성'};
  var W={year:{s:1,h:.6},month:{s:1.3,h:1.5},day:{s:0,h:1.2},hour:{s:1,h:.8}};
  /* 1·2위 차이가 이 값(%p) 이하면 '나란히'로 본다 */
  var TIE=3;
  function vector(c){
    var v={비겁:0,식상:0,재성:0,관성:0,인성:0};
    ['year','month','day','hour'].forEach(function(k){
      var p=c&&c.pillars&&c.pillars[k];if(!p)return;
      if(k==='hour'&&c.input&&c.input.hourUnknown)return;
      if(W[k].s&&G2[p.god])v[G2[p.god]]+=W[k].s;
      (p.hidden||[]).forEach(function(h){if(G2[h.god])v[G2[h.god]]+=(+h.weight||0)*W[k].h;});
    });
    return v;
  }
  function share(c){
    var v=vector(c),tot=0;GR.forEach(function(g){tot+=v[g];});
    if(!tot)return null;
    var pct={};GR.forEach(function(g){pct[g]=Math.round(v[g]*100/tot);});
    var ord=GR.slice().sort(function(a,b){return v[b]-v[a]||GR.indexOf(a)-GR.indexOf(b);});
    return {pct:pct,ord:ord,top:ord[0],second:ord[1],low:ord[4],thin:ord[4],tie:pct[ord[0]]-pct[ord[1]]<=TIE};
  }
  function band(c){
    var s=c&&c.engine2&&c.engine2.strength,g=s&&String(s.grade||'');
    if(!g)return null;
    if(/약/.test(g))return '약';
    if(/강/.test(g))return '강';
    return '중';
  }
  root.GuiinTenGodShare={share:share,band:band,TIE:TIE};
})(typeof window!=='undefined'?window:globalThis);
