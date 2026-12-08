// 사주 엔진 회귀 테스트 — 독립 기준 데이터(saju-ref.json)와 대조. 네트워크·운영 API 사용 없음.
// 기준 데이터: saju-ref-generate.py (astropy 태양 황경 절입 시각, korean-lunar-calendar 일진·음력 변환)
const path=require('path');
const E=require(path.join(__dirname,'..','saju-engine.js'));
const R=require('./saju-ref.json');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);if(!c)fail++;};
const BR=['자','축','인','묘','진','사','오','미','신','유','술','해'];
const map={315:2,345:3,15:4,45:5,75:6,105:7,135:8,165:9,195:10,225:11,255:0,285:1};
const calc=(y,m,d,h,mi,extra={})=>E.calculate({name:'t',gender:'남',calendar:'양력',year:y,month:m,day:d,hour:h,minute:mi,hourUnknown:false,dayBoundary:'00',...extra});
const add=(s,min)=>{const t=new Date(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10),+s.slice(11,13),+s.slice(14,16),+s.slice(17,19))+min*60000);return [t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate(),t.getUTCHours(),t.getUTCMinutes()]};

// 1) 월주 절입 경계: 절입 2분 전 → 이전 달, 2분 후 → 다음 달 (입력이 분 단위라 ±1분은 허용 범위 밖으로 두지 않음)
{let n=0;const bad=[];let ip=0;const ipBad=[];
 for(const j of R.jie){const after=map[j.tg],before=(after+11)%12;
  for(const [off,exp] of [[-2,before],[2,after]]){const a=add(j.kst,off),c=calc(...a);n++;
   if(c.pillars.month.branchIndex!==exp)bad.push(`${j.kst} ${off>0?'+':''}${off}분 ${c.pillars.month.ko}≠${BR[exp]}`);
   if(j.tg===315){ip++;const y=a[0],expY=(((off<0?y-1:y)-4)%12+12)%12;if(c.pillars.year.branchIndex!==expY)ipBad.push(`${j.kst} ${off}분 ${c.pillars.year.ko}`);}}}
 ok(bad.length===0,`월주 절입 경계 ±2분 ${n}건 불일치 ${bad.length}`+(bad.length?' 예: '+bad.slice(0,3).join(', '):''));
 ok(ipBad.length===0,`년주 입춘 경계 ±2분 ${ip}건 불일치 ${ipBad.length}`+(ipBad.length?' 예: '+ipBad.slice(0,3).join(', '):''));}

// 2) 일주: 1901~2049 무작위 1,500일
{const bad=[];for(const d of R.days){const c=calc(d.y,d.m,d.d,12,0);const ref=d.gapja[2].replace('일','');if(c.pillars.day.ko!==ref)bad.push(`${d.y}-${d.m}-${d.d} ${c.pillars.day.ko}≠${ref}`);}
 ok(bad.length===0,`일주 ${R.days.length}건 불일치 ${bad.length}`+(bad.length?' 예: '+bad.slice(0,3).join(', '):''));}

// 3) 음력→양력(윤달 포함)
{const bad=[];for(const l of R.lunar){try{const s=E.lunarToSolar(l.y,l.m,l.d,l.leap);const iso=`${s.year}-${String(s.month).padStart(2,'0')}-${String(s.day).padStart(2,'0')}`;if(iso!==l.solar)bad.push(`${l.y}/${l.m}/${l.d}${l.leap?'윤':''} ${iso}≠${l.solar}`)}catch(e){bad.push(`${l.y}/${l.m}/${l.d} 오류 ${e.message.slice(0,40)}`)}}
 ok(bad.length===0,`음력→양력 ${R.lunar.length}건 불일치 ${bad.length}`+(bad.length?' 예: '+bad.slice(0,3).join(', '):''));}

// 4) 대운 방향·시작 나이(절입 간격 ÷ 3일), 서머타임 기간(1986~89) 제외
{const T=R.jie.map(j=>Date.UTC(+j.kst.slice(0,4),+j.kst.slice(5,7)-1,+j.kst.slice(8,10),+j.kst.slice(11,13),+j.kst.slice(14,16),+j.kst.slice(17,19))).sort((a,b)=>a-b);
 let n=0;const bad=[];
 for(let i=0;i<400;i++){const y=1965+(i*7)%80,m=1+(i*5)%12,d=1+(i*11)%28,h=(i*3)%24,mi=(i*13)%60;if(y>=1986&&y<=1989)continue;const g=i%2?'여':'남';
  const c=E.calculate({name:'t',gender:g,calendar:'양력',year:y,month:m,day:d,hour:h,minute:mi,hourUnknown:false,dayBoundary:'00'});
  const b=Date.UTC(y,m-1,d,h,mi),yang=c.pillars.year.stemIndex%2===0,fwd=(yang&&g==='남')||(!yang&&g==='여');
  const ref=fwd?T.find(t=>t>b):[...T].reverse().find(t=>t<=b);if(!ref)continue;const age=Math.abs(ref-b)/86400000/3;n++;
  if(c.forward!==fwd||Math.abs(age-c.startAgeExact)>0.02)bad.push(`${y}-${m}-${d} ${h}:${mi} ${g} 기준 ${age.toFixed(3)} 엔진 ${c.startAgeExact}`);}
 ok(n>=300&&bad.length===0,`대운 방향·시작 나이 ${n}건 불일치 ${bad.length}`+(bad.length?' 예: '+bad.slice(0,2).join(', '):''));}

// 5) 경계 사례 고정값 (2026-12-08 운영 엔진에서 확인한 값 — 바뀌면 의도한 변경인지 확인해야 함)
{const c=o=>{const r=E.calculate({name:'t',gender:'남',calendar:'양력',hourUnknown:false,minute:0,...o});return [r.pillars.year.ko,r.pillars.month.ko,r.pillars.day.ko,r.pillars.hour?.ko||'-'].join(' ')};
 const cases=[
  ['자시 23:30, 일 경계 23시',{year:2000,month:3,day:15,hour:23,minute:30,dayBoundary:'23'},'경진 기묘 계유 임자'],
  ['자시 23:30, 일 경계 00시',{year:2000,month:3,day:15,hour:23,minute:30,dayBoundary:'00'},'경진 기묘 임신 경자'],
  ['다음날 00:30',{year:2000,month:3,day:16,hour:0,minute:30},'경진 기묘 계유 임자'],
  ['시간 모름',{year:2000,month:3,day:15,hourUnknown:true,hour:12},'경진 기묘 임신 -'],
  ['1988 서머타임 7/1 10:00',{year:1988,month:7,day:1,hour:10},'무진 무오 정사 을사'],
  ['1958 UTC+8:30 6/1 10:00',{year:1958,month:6,day:1,hour:10},'무술 정사 기유 기사'],
  ['윤년 2024-02-29',{year:2024,month:2,day:29,hour:12},'갑진 병인 계해 무오'],
  ['음력 윤달 2023 윤2/15',{calendar:'음력',year:2023,month:2,day:15,leapMonth:true,hour:12},'계묘 병진 계사 무오'],
  ['음력 평달 2023 2/15',{calendar:'음력',year:2023,month:2,day:15,leapMonth:false,hour:12},'계묘 을묘 계해 무오'],
 ];
 for(const [n,o,exp] of cases){let got;try{got=c(o)}catch(e){got='오류 '+e.message}ok(got===exp,`경계 사례 ${n}: ${got}`+(got===exp?'':` (기대 ${exp})`));}
 // 존재하지 않는 입력은 거부
 for(const [n,o] of [['2/30',{year:2023,month:2,day:30,hour:1}],['13월',{year:2023,month:13,day:1,hour:1}],['25시',{year:2023,month:2,day:15,hour:25}],['2024 윤2월',{calendar:'음력',year:2024,month:2,day:15,leapMonth:true,hour:1}]]){
  let rejected=false;try{E.calculate({name:'t',gender:'남',calendar:'양력',hourUnknown:false,minute:0,...o})}catch(_){rejected=true}
  ok(rejected,`잘못된 입력 거부: ${n}`);}}

// 6) 같은 입력은 항상 같은 결과
{let bad=0;for(let i=0;i<300;i++){const y=1950+i%90,m=1+i%12,d=1+i%28,h=i%24,mi=(i*7)%60;const f=()=>JSON.stringify(calc(y,m,d,h,mi).pillars);if(f()!==f())bad++;}
 ok(bad===0,`반복 계산 300건 결과 동일`);}

console.log(fail?`\n엔진 테스트 ${fail}건 실패`:'\n엔진 테스트 모두 통과');process.exit(fail?1:0);
