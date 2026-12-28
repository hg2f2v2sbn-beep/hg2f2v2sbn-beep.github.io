#!/usr/bin/env python3
"""S33~S37을 기존 인기 게시물 스타일(연보라 배경·흰 카드·고딕)로 다시 렌더. usage: python3 build_simple.py OUT [S33 ...]"""
import os, sys, json, math
FONTS="/tmp/claude-0/s/142607524212/scratchpad/fonts"
FC="".join(f"@font-face{{font-family:'{f}';font-weight:{w};src:url('file://{FONTS}/{f.replace(' ','')}-{w}.ttf');}}"
           for f in("Noto Serif KR","Noto Sans KR") for w in(400,500,600,700,900) if os.path.exists(f"{FONTS}/{f.replace(' ','')}-{w}.ttf"))
ACC={'S33':'#C0652F','S34':'#2F7A55','S35':'#C8566E','S36':'#2C7C84','S37':'#4B5FA8','S38':'#3E5C8A','S39':'#3D6B4A'}
LBL={'S33':'사주 · 2027 신년운세','S34':'사주 · 오행 궁합','S35':'사주 · 2027 연애운','S36':'사주 · 궁합','S37':'사주 · 연애 · 재회','S38':'사주 · 격국 · 직업','S39':'사주 공부 · 명리학 기초'}
P='#5B47C9'; INK='#2E2A4A'
EL={'목':('#5E8B62','木'),'화':('#C2614E','火'),'토':('#C29A55','土'),'금':('#9C9A94','金'),'수':('#3F5A73','水')}
def css(a): return FC+f"""
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;background:#EFEDF8;font-family:'Noto Sans KR','Noto Color Emoji',sans-serif;color:{INK};word-break:keep-all}}
.card{{position:absolute;left:38px;right:38px;top:38px;bottom:38px;background:#fff;border-radius:34px}}
.in{{position:absolute;left:62px;right:62px;top:80px;bottom:120px;display:flex;flex-direction:column}}
.cv .in{{justify-content:center}}
.lb{{font-size:28px;font-weight:700;color:#8C86B8;letter-spacing:.02em}}
.ct{{font-size:104px;font-weight:900;line-height:1.16;letter-spacing:-.035em;margin-top:26px}}
.ct span{{color:{a}}}
.sub{{font-size:34px;line-height:1.6;color:#3F3B55;margin-top:40px}}
.box{{background:#F2F0FA;border-radius:22px;padding:28px 32px;font-size:30px;line-height:1.65;color:#4A4664;margin-top:40px}}
.cta{{font-size:38px;font-weight:900;color:{P};margin-top:50px}}
h2{{font-size:56px;font-weight:900;line-height:1.3;letter-spacing:-.03em}}
h2 span{{color:{a}}}
.p{{font-size:34px;line-height:1.72;color:#3F3B55;margin-top:30px}}
b.a{{color:{a};font-weight:700}} b.v{{color:{P};font-weight:700}}
.chips{{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:34px}}
.chip{{background:#F2F0FA;border-radius:20px;padding:24px 26px;font-size:29px;line-height:1.55;color:#4A4664}}
.chip b{{color:{a};font-size:32px}}
.rows{{display:flex;flex-direction:column;gap:18px;margin-top:34px}}
.row{{background:#F2F0FA;border-radius:20px;padding:24px 28px;font-size:31px;line-height:1.55;color:#3F3B55;display:flex;gap:18px}}
.row i{{font-style:normal;flex:none;width:46px;height:46px;border-radius:50%;background:{a};color:#fff;font-size:24px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:2px}}
.art{{display:flex;justify-content:center;margin-top:30px}}
.ft{{position:absolute;left:62px;right:62px;bottom:44px;display:flex;justify-content:space-between;font-size:26px;color:#A5A1BE;font-weight:500}}
.ft span:last-child{{font-family:'Noto Serif KR','Noto Color Emoji',serif;font-weight:600}}
.btn{{display:inline-block;background:{P};color:#fff;border-radius:999px;padding:24px 46px;font-size:36px;font-weight:900;margin-top:50px;align-self:flex-start}}
"""
def wx(mode,size,a):
    cx=cy=size/2; R=size*0.36; r=size*0.1
    order=['화','토','금','수','목']; Pp={k:(cx+R*math.sin(2*math.pi*i/5),cy-R*math.cos(2*math.pi*i/5)) for i,k in enumerate(order)}
    s=f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}"><defs><marker id="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0L10,5L0,10z" fill="{a}"/></marker><marker id="k" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0L10,5L0,10z" fill="#C2614E"/></marker></defs>'
    def seg(x,y,mk,col,dash=''):
        (x1,y1),(x2,y2)=Pp[x],Pp[y];dx,dy=x2-x1,y2-y1;L=math.hypot(dx,dy);ux,uy=dx/L,dy/L;o=r+8
        return f'<line x1="{x1+ux*o:.1f}" y1="{y1+uy*o:.1f}" x2="{x2-ux*(o+4):.1f}" y2="{y2-uy*(o+4):.1f}" stroke="{col}" stroke-width="4" {dash} marker-end="url(#{mk})"/>'
    if mode in('s','b'):
        for x,y in[('목','화'),('화','토'),('토','금'),('금','수'),('수','목')]: s+=seg(x,y,'m',a)
    if mode in('k','b'):
        for x,y in[('목','토'),('토','수'),('수','화'),('화','금'),('금','목')]: s+=seg(x,y,'k','#C2614E','stroke-dasharray="9 7"' if mode=='b' else '')
    for k,(x,y) in Pp.items():
        c,h=EL[k]; s+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/><text x="{x:.1f}" y="{y+r*0.12:.1f}" text-anchor="middle" font-family="Noto Serif KR" font-weight="700" font-size="{r*0.75:.0f}" fill="#fff">{h}</text><text x="{x:.1f}" y="{y+r*0.62:.1f}" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="{r*0.34:.0f}" fill="#fff">{k}</text>'
    return s+'</svg>'

def cover(lb,l1,l2,l3,sub,box,cta='👉 넘겨서 확인하기'):
    return ('cv',f'<div class="lb">{lb}</div><div class="ct">{l1}<br><span>{l2}</span>{"<br>"+l3 if l3 else ""}</div><div class="sub">{sub}</div><div class="box">{box}</div><div class="cta">{cta}</div>')
def txt(h,*parts): return ('tx',f'<h2>{h}</h2>'+''.join(parts))
def p(x): return f'<div class="p">{x}</div>'
def box(x): return f'<div class="box">{x}</div>'
def chips(items): return '<div class="chips">'+''.join(f'<div class="chip"><b>{a}</b><br>{b}</div>' for a,b in items)+'</div>'
def rows(items): return '<div class="rows">'+''.join(f'<div class="row"><i>{i}</i><span>{t}</span></div>' for i,t in items)+'</div>'
def end(lb,l1,l2,box_,btn): return ('cv',f'<div class="lb">{lb}</div><div class="ct" style="font-size:88px">{l1}<br><span>{l2}</span></div><div class="box">{box_}</div><div class="btn">{btn}</div><div class="sub" style="margin-top:26px;font-size:30px;color:#8C86B8">gwiinsaju.com</div>')

def S33(a): return [
 cover(LBL['S33'],'2027년','정미년','모두 같은 운일까?','불과 흙의 해, 정미년을<br>제대로 이해하는 방법을 정리했어요.','🔥 정(丁) = 음화 · ⛰️ 미(未) = 토<br>같은 해라도 사람마다 해석이 달라요.','👉 넘겨서 정미년 이해하기'),
 txt('천간은 <span>정화</span>,<br>지지는 <span>미토</span>',
   f'<div class="art" style="gap:30px">'+''.join(f'<div style="width:380px;height:380px;border-radius:30px;background:{bg};display:flex;flex-direction:column;align-items:center;justify-content:center;color:{fg}"><div style="font-size:26px;font-weight:700;opacity:.8">{s}</div><div style="font-family:Noto Serif KR;font-weight:900;font-size:160px;line-height:1.15">{c}</div><div style="font-size:32px;font-weight:700">{n}</div></div>' for c,s,n,bg,fg in[('丁','천간','정화 · 음화(陰火)',a,'#fff'),('未','지지','미토 · 토(土)','#F2F0FA',INK)])+'</div>',
   p(f'정(丁)은 <b class="a">음의 화(火)</b>, 미(未)는 <b class="a">토(土)</b>에 해당해요. 그래서 정미년을 <b class="v">불과 흙의 해</b>라고 불러요.')),
 txt('정화는 <span>가까운 곳을<br>비추는 불빛</span>',
   p(f'전통 명리학에서 정화(丁火)는 <b class="a">등불·촛불</b>에 비유해요.'),
   p(f'넓게 내리쬐는 태양 같은 <b class="v">병화(丙火)</b>와 달리, 정화는 <b class="a">가까운 곳을 오래 비추는 작은 불</b>로 봐요.'),
   chips([('🕯️ 정화(丁)','등불 · 촛불 · 가까이 비추는 불'),('☀️ 병화(丙)','태양 · 넓게 비추는 불')])),
 txt('미토 안에는<br><span>정화·을목·기토</span>가 있어요',
   p(f'지지 속에 숨어 있는 천간을 <b class="v">지장간</b>이라고 해요. 미(未)는 토에 속하는 지지인데, 안에 세 가지 기운을 품고 있어요.'),
   rows([('여기','<b class="a">정화(丁)</b> 🔥 남아 있는 여름의 불기운'),('중기','<b class="a">을목(乙)</b> 🌿 갈무리된 나무 기운'),('정기','<b class="a">기토(己)</b> ⛰️ 미토의 본래 기운')])),
 txt('1월 1일과 명리학의 새해는<br><span>다를 수 있어요</span>',
   p(f'일반적인 절기 기준 명리학에서는 <b class="a">입춘</b>을 연주가 바뀌는 기준으로 써요.'),
   chips([('📅 1월 1일','달력은 2027년이지만<br>연주는 아직 <b class="v">병오(丙午)</b>'),('🌱 입춘 (2월 4일 무렵)','이때부터 연주가<br><b class="v">정미(丁未)</b>로 바뀜')]),
   box('1월~2월 초에 태어났다면 입춘 전후를 꼭 확인하세요.<br>입춘 시각은 해마다 달라 만세력으로 확인해요.')),
 txt('같은 정미년이라도<br><span>해석은 달라요</span>',
   p(f'같은 丁(정화)도 <b class="a">내 일간</b>에 따라 다른 의미가 돼요.'),
   chips([('壬 임수 일간','丁 = <b class="v">정재</b><br>丁壬합이 생겨요'),('甲 갑목 일간','丁 = <b class="v">상관</b><br>목생화로 기운이 나가요')]),
   p(f'여기에 <b class="a">명식 전체</b>와 <b class="a">대운·세운</b>의 관계를 함께 봐야 내 2027년이 보여요.'),
   box('※ 위는 이해를 돕기 위한 예시예요.')),
 txt('새해의 운세는<br><span>선택을 대신해 주지 않아요</span>',
   p(f'운세는 새로운 해를 준비하는 <b class="a">참고 자료</b>로 활용해 보세요.'),
   p(f'실제 선택은 <b class="v">나의 상황과 목표</b>에 맞춰 정하는 게 가장 정확해요.'),
   rows([('📌','저장해 두고 입춘 전에 다시 보기'),('💌','2027년을 준비하는 친구에게 공유하기')])),
 end(LBL['S33'],'나에게 2027년은','어떤 의미일까?','내 일간과 명식으로 보는 2027년,<br>프로필 링크에서 확인할 수 있어요.','👉 프로필 링크에서 신년운세 보기'),
]
def S34(a): return [
 cover(LBL['S34'],'상극이면','만나면 안 될까?','','오행 궁합에 관한<br>가장 흔한 오해를 풀어 봤어요.','🌀 상생 = 기운을 이어 주는 관계<br>⚔️ 상극 = 기운을 제어하는 관계','👉 넘겨서 오해 풀기'),
 txt('서로의 기운을 이어 주는<br><span>상생(相生)</span>', f'<div class="art">{wx("s",560,a)}</div>',
   p(f'<b class="a">목생화 → 화생토 → 토생금 → 금생수 → 수생목</b><br>나무는 불을, 불은 흙을, 흙은 쇠를, 쇠는 물을, 물은 다시 나무를 키워요.')),
 txt('서로의 기운을 제어하는<br><span>상극(相剋)</span>', f'<div class="art">{wx("k",560,a)}</div>',
   p(f'<b class="a">목극토 → 토극수 → 수극화 → 화극금 → 금극목</b><br>나무는 흙을 뚫고, 흙은 물을 막고, 물은 불을 끄고, 불은 쇠를 녹이고, 쇠는 나무를 다듬어요.')),
 txt('상생이라고<br><span>언제나 좋은 건 아니에요</span>',
   p(f'물이 나무를 키우지만, 이미 <b class="a">물이 넘치는 화분</b>에 물을 더 주면 뿌리가 지쳐요. 🪴💧'),
   p(f'특정 기운이 <b class="v">이미 강하다면</b>, 그 기운을 더 생해 주는 관계는 다르게 해석할 수 있어요.'),
   box('💡 명리학은 "많을수록 좋다"가 아니라 <b class="v">균형</b>을 봐요.')),
 txt('상극은 무조건<br><span>나쁜 관계가 아니에요</span>',
   p(f'쇠가 나무를 극한다는 <b class="a">금극목</b>도, 정원사가 가지를 다듬어 나무를 바르게 키우는 모습으로 볼 수 있어요. ✂️🌳'),
   p(f'상극은 서로의 기운을 <b class="v">조절해 주는 관계</b>로 해석할 수도 있어요.'),
   chips([('🌀 상생','힘을 보태 주는 관계<br>넘치면 부담이 되기도'),('⚔️ 상극','넘치는 기운을 잡아 주는<br>관계가 되기도')])),
 txt('일간 두 글자만으로<br><span>궁합을 보지 않아요</span>',
   p(f'예를 들어 <b class="a">庚(금) 일간</b>과 <b class="a">甲(목) 일간</b>은 일간만 보면 금극목이에요. 하지만 실제로는 이런 것들을 함께 봐요.'),
   rows([('1','<b class="v">계절(월지)</b> 태어난 계절에 따라 같은 오행도 힘이 달라요'),('2','<b class="v">지지와 합·충</b> 일지(배우자 자리)끼리의 관계'),('3','<b class="v">명식 전체</b> 서로 부족한 오행을 채워 주는지')])),
 txt('서로 다른 사람이<br><span>나쁜 인연인 건 아니에요</span>',
   p(f'두 사람의 실제 관계는 사주뿐 아니라 <b class="a">대화와 신뢰</b>, 서로를 <b class="a">존중하는 태도</b>로 만들어져요.'),
   p(f'다르기 때문에 서로에게 없는 걸 <b class="v">채워 주는 관계</b>도 많아요. 🌿🌸'),
   rows([('💌','궁합이 궁금한 사람에게 보내 주세요')])),
 end(LBL['S34'],'우리 두 사람의','관계는 어떨까?','두 사람의 생년월일로<br>명리학적 관계를 살펴볼 수 있어요.','👉 프로필 링크에서 궁합 보기'),
]
def S35(a): return [
 cover(LBL['S35'],'2027년,','어떤 사랑을','만나고 싶나요?','새해 연애운과 새로운 인연,<br>명리학에서는 이렇게 봐요.','💘 일간 · 일지 · 도화 · 합<br>내 명식에 어떤 인연의 상징이 있는지 넘겨 보세요.','👉 넘겨서 확인하기'),
 txt('"내년엔 좋은 사람<br><span>만날 수 있을까?"</span>',
   rows([('💭','오랫동안 혼자 지내 왔다면'),('🩹','지난 연애에서 상처를 받았다면'),('🌱','이번엔 다른 사랑을 하고 싶다면')]),
   p(f'새로운 인연에 대한 <b class="a">기대와 걱정</b>이 함께 생기는 건 자연스러운 일이에요.')),
 txt('명리학에서 연애운은<br><span>어떻게 볼까?</span>',
   chips([('일간','나 자신을 나타내는 글자'),('일지','배우자 자리라고 부르는 곳'),('오행의 관계','두 사람 기운의 생·극'),('대운 · 세운','10년 · 1년 단위의 흐름')]),
   p(f'전통 명리학에서는 이 요소들을 함께 보며 <b class="a">관계에 관한 상징</b>을 해석해요.')),
 txt('<span>도화와 합</span>,<br>인연의 상징',
   chips([('🌸 도화(桃花)','사람을 끄는 매력과<br>인연의 상징'),('🤝 합(合)','서로 묶이고<br>결합하는 상징')]),
   p(f'도화는 <b class="v">자·오·묘·유</b>, 합은 글자끼리 <b class="v">묶이는 관계</b>를 말해요.'),
   box('⚠️ 상징일 뿐이에요. 있다고 반드시 연애하거나, 없다고 인연이 없는 건 아니에요.')),
 txt('2027년 정미년,<br><span>모두에게 같을까?</span>',
   p(f'2027년은 <b class="a">정미년(丁未年)</b>이에요. 절기 기준으로 <b class="v">입춘(2월 4일 무렵)</b>부터 연주가 바뀌어요.'),
   p(f'같은 해의 기운이라도 <b class="a">내 일지와 합인지 충인지</b>, 명식 전체가 어떤지에 따라 해석은 달라져요.'),
   box('💡 그래서 "2027년 연애운 좋은 띠" 같은 말은 참고만 하세요.')),
 txt('새 인연을 만나기 전<br><span>생각해 볼 3가지</span>',
   rows([('1','나는 <b class="a">어떤 관계</b>에서 편안함을 느끼나요?'),('2','연애에서 <b class="a">양보할 수 없는 기준</b>은 뭔가요?'),('3','이전 관계에서 <b class="a">반복했던 어려움</b>은 뭐였나요?')]),
   p(f'📌 <b class="v">저장해 두고 새해에 답 적어 보기</b>')),
 txt('좋은 인연은<br><span>함께 만들어 가는 것</span>',
   p(f'마음이 끌리는 사람을 만나는 것만으로 완성되지 않아요.'),
   p(f'서로의 <b class="a">가치관과 생활 방식</b>을 존중하고, <b class="v">관계를 함께 만들어 가려는 태도</b>가 중요해요.'),
   box('운세가 좋다고 반드시 새로운 연인을 만나거나 결혼하는 건 아니에요.')),
 end(LBL['S35'],'2027년엔','나다운 사랑을','나를 불안하게 만드는 사랑보다<br>나답게 살아갈 수 있는 사랑을 만나기를 🌙','👉 프로필 링크에서 신년운세 보기'),
]
def S36(a): return [
 cover(LBL['S36'],'좋아하는 사람과','여행 가면','왜 싸울까?','평소엔 잘 맞는데 여행만 가면<br>부딪히는 이유를 정리했어요.','🧳 여행 궁합은 연애 궁합과 다를 수 있어요.<br>떠나기 전에 넘겨서 확인해 보세요.','👉 넘겨서 확인하기'),
 txt('평소엔 잘 맞는데<br><span>여행만 가면?</span>',
   chips([('🌅 A','아침부터 관광지 여러 곳'),('😴 B','늦잠 자고 여유롭게 쉬기'),('💰 A','여행에서도 돈은 아끼고 싶어'),('✨ B','특별한 경험엔 충분히 쓰고 싶어')]),
   p(f'평소 잘 맞는 연인이나 친구도 함께 떠나면 <b class="a">예상하지 못한 갈등</b>이 생기기도 해요.')),
 txt('여행은 서로의<br><span>생활 방식이 드러나는 시간</span>',
   chips([('🚶 이동 속도','빨리 vs 천천히'),('🔋 체력','계속 vs 자주 쉬기'),('💳 소비 기준','아끼기 vs 경험에 투자'),('🔀 계획 변경','즉흥 vs 계획대로')]),
   p(f'평소엔 못 느끼던 차이가 <b class="a">하루 종일 함께</b> 있으니 더 선명하게 보여요.')),
 txt('명리학으로 보는<br><span>서로 다른 기질</span>',
   p(f'전통 명리학에서는 <b class="a">오행과 일간, 십성</b>의 관계로 서로 다른 기질을 상징적으로 해석해요.'),
   chips([('🌳 목 · 🔥 화','뻗어 나가고 드러내는 기운'),('⛰️ 토','머물고 안정을 찾는 기운'),('⚔️ 금','정리하고 기준을 세우는 기운'),('🌊 수','흐르고 유연하게 바꾸는 기운')]),
   box('하지만 두 사람의 여행 만족도를 사주만으로 예측할 수는 없어요.')),
 txt('여행 전에<br><span>함께 정하면 좋은 기준</span>',
   rows([('1','하루에 방문할 <b class="a">장소의 수</b>는 몇 곳?'),('2','각자 <b class="a">자유 시간</b>은 얼마나 필요할까?'),('3','<b class="a">전체 여행 예산</b>은 얼마로 할까?')]),
   p(f'📌 <b class="v">저장해 두고 여행 전에 같이 보기</b>')),
 txt('계획이 바뀌면<br><span>누가 정할까?</span>',
   p(f'비가 오거나, 너무 피곤하거나, 갑자기 가고 싶은 곳이 생길 때 <b class="a">어떻게 결정할지</b> 미리 합의해 두세요.'),
   p(f'불필요한 갈등을 줄이는 데 <b class="v">생각보다 큰 도움</b>이 돼요.'),
   box('예) 하루씩 번갈아 정하기<br>서로 꼭 하고 싶은 것 하나씩은 지키기')),
 txt('궁합은 누가 더 좋은지<br><span>평가하는 게 아니에요</span>',
   p(f'궁합은 서로의 <b class="a">차이를 생각해 보는 참고 자료</b>예요.'),
   p(f'차이를 알고 떠나는 여행이 <b class="v">훨씬 편하고 즐거워요.</b>'),
   rows([('✈️','같이 여행 갈 사람에게 보내 주세요')])),
 end(LBL['S36'],'연애 궁합과','여행 궁합은 달라요','두 사람의 명리학적 관계를 살펴보고<br>즐거운 여행을 준비해 보세요.','👉 프로필 링크에서 궁합 보기'),
]
def S37(a): return [
 cover(LBL['S37'],'새해 인사 핑계로','연락하고 싶다면','','"새해 복 많이 받아" 한마디,<br>보내기 전에 넘겨 보세요.','🌙 재회를 고민하는 사람을 위한<br>연락 전 체크리스트를 담았어요.','👉 넘겨서 확인하기'),
 txt('한 해가 끝나갈 때면<br><span>생각나는 사람</span>',
   f'<div class="box" style="margin-top:36px"><div style="text-align:right"><span style="display:inline-block;background:{a};color:#fff;border-radius:26px;padding:18px 28px">새해 복 많이 받아 🙂</span></div><div style="margin-top:14px"><span style="display:inline-block;background:#fff;border-radius:26px;padding:18px 28px">(그 한마디 뒤에 어떤 대화가 이어질까…)</span></div><div style="text-align:right;font-size:24px;color:#8C86B8;margin-top:12px">입력 중… 삭제… 다시 입력 중…</div></div>',
   p(f'짧은 인사를 보내고 싶지만, 사실은 <b class="a">그 뒤에 이어질 대화</b>를 기대하게 되기도 해요.')),
 txt('정말 새해 인사를<br><span>하고 싶은 걸까?</span>',
   chips([('🕊️ 마음 하나','상대가 잘 지내기를<br>바라는 마음'),('🔗 마음 둘','아직 끝나지 않았다는<br>확인을 받고 싶은 마음')]),
   p(f'어느 쪽인지에 따라 같은 한 문장도 <b class="a">전혀 다른 연락</b>이 돼요.')),
 txt('보내기 전에<br><span>스스로 물어보기</span>',
   rows([('1','이 연락으로 <b class="a">기대하는 것</b>은 뭘까?'),('2','<b class="a">답장이 오지 않아도</b> 괜찮을까?'),('3','상대가 <b class="a">새로운 인연</b>을 만나고 있어도 받아들일 수 있을까?')]),
   p(f'📌 <b class="v">보내기 전에 저장해 두고 다시 보기</b>')),
 txt('사주에서 말하는<br><span>인연의 흐름</span>',
   chips([('합(合)','묶이고 만나는 상징'),('충(沖)','부딪히고 변하는 상징'),('대운','10년 단위의 흐름'),('세운','그해에 들어오는 기운')]),
   box('⚠️ 하지만 사주만으로 상대가 <b class="v">연락을 기다리는지, 재회를 원하는지</b>는 알 수 없어요.')),
 txt('상대의 선택도<br><span>존중해야 해요</span>',
   p(f'상대가 <b class="a">연락을 원하지 않는다는 뜻</b>을 밝혔다면, 그 선택을 존중하는 게 무엇보다 중요해요.'),
   p(f'존중은 관계를 <b class="v">아름답게 기억하는 방법</b>이기도 해요. 🤍')),
 txt('새해에는<br><span>나에게도 안부를</span>',
   rows([('🌙','지난해 나는 <b class="a">어떤 사랑</b>을 했나요?'),('☀️','<b class="a">어떤 관계</b>에서 행복했나요?'),('🌱','앞으로는 <b class="a">어떤 사람</b>과 함께하고 싶나요?')]),
   p(f'💌 <b class="v">새해 연락을 고민하는 친구에게 보내 주세요</b>')),
 end(LBL['S37'],'새해가 꼭','돌아가는 해일 필욘 없어요','새로운 해가 반드시 지나간 인연으로<br>돌아가는 해일 필요는 없어요. 🌙','👉 프로필 링크에서 연애 성향 보기'),
]
def S38(a): return [
 cover(LBL['S38'],'식신격 vs','상관격','뭐가 다를까?','나의 재능을 표현하는<br>두 가지 방식을 정리했어요.','🛠️ 식신 = 꾸준히 갈고닦는 재능<br>💡 상관 = 새롭게 바꾸는 재능','👉 넘겨서 내 재능 방식 찾기'),
 txt('같은 재능이라도<br><span>쓰는 방식이 달라요</span>',
   chips([('🛠️ A','하던 일을 꾸준히<br>더 잘하게 만드는 사람'),('💡 B','새 아이디어로<br>기존 방식을 바꾸는 사람')]),
   p(f'전통 명리학에서는 <b class="a">식신</b>과 <b class="a">상관</b>의 상징으로 이런 차이를 설명하기도 해요.')),
 txt('식신과 상관은<br><span>둘 다 내가 생하는 기운</span>',
   p(f'식신과 상관은 모두 <b class="a">일간이 생하는 오행</b>이에요. 차이는 <b class="v">음양</b>이에요.'),
   chips([('식신(食神)','일간과 <b class="v">음양이 같은</b><br>내가 생하는 오행'),('상관(傷官)','일간과 <b class="v">음양이 다른</b><br>내가 생하는 오행')]),
   box('예) 甲(양목) 일간이라면<br>丙(양화) = <b class="v">식신</b> · 丁(음화) = <b class="v">상관</b>')),
 txt('<span>식신격</span>이란?',
   p(f'식신을 중심으로 명식의 구조를 해석하는 <b class="a">격국</b>이에요.'),
   rows([('🌾','<b class="a">생산</b> 결과물을 만들어 내는 힘'),('🎨','<b class="a">표현</b> 편안하고 자연스러운 표현'),('🛠️','<b class="a">기술</b> 한 분야를 깊이 익히는 힘'),('🔁','<b class="a">지속</b> 꾸준히 이어 가는 활동')])),
 txt('<span>상관격</span>이란?',
   p(f'상관을 중심으로 명식의 구조를 해석하는 <b class="a">격국</b>이에요.'),
   rows([('💡','<b class="a">창의적 표현</b> 남다른 방식으로 드러내기'),('❓','<b class="a">문제 제기</b> "왜 꼭 이렇게 해야 해?"'),('🔀','<b class="a">다른 관점</b> 기존 질서와 다른 시선')])),
 txt('어떤 일에<br><span>비유할 수 있을까?</span>',
   chips([('🛠️ 식신의 상징','꾸준한 기술 습득<br>생산 활동 · 전문성'),('💡 상관의 상징','창작 · 기획<br>새로운 방식의 문제 해결')]),
   box('⚠️ 식신격이라고 반드시 기술직, 상관격이라고 반드시 예술가가 되는 건 아니에요.')),
 txt('격국은<br><span>명식 전체로 봐요</span>',
   p(f'격국이 성립하는지, 어떻게 해석하는지는 <b class="a">명식 전체의 구성</b>을 함께 고려해야 해요.'),
   p(f'실제 직업 선택에는 <b class="v">개인의 경험과 능력, 관심사</b>가 무엇보다 중요해요.'),
   rows([('🤔','나는 <b class="a">기술을 발전시키는 일</b>이 즐거울까?'),('🤔','아니면 <b class="a">새 방식을 만드는 일</b>이 즐거울까?')])),
 end(LBL['S38'],'나는 식신형일까','상관형일까?','내 명식 속 재능의 방식,<br>프로필 링크에서 확인할 수 있어요.','👉 프로필 링크에서 무료 사주 보기'),
]
def S39(a): return [
 cover(LBL['S39'],'같은 오행인데','힘이 다른 이유','통근 · 투간','오행 개수만으로는 설명이 안 되는<br>명식의 구조를 정리했어요.','🌳 통근 = 천간이 지지에 뿌리를 내림<br>🌱 투간 = 지장간이 천간에 드러남','👉 넘겨서 쉽게 이해하기'),
 txt('오행 개수가 같은데<br><span>왜 해석이 다를까?</span>',
   chips([('사주 A','목(木) 2개'),('사주 B','목(木) 2개')]),
   p(f'같은 오행이 두 개씩 있어도 <b class="a">글자의 위치</b>, <b class="a">계절</b>, <b class="a">지지의 기반</b>에 따라 전통적인 해석이 달라져요.'),
   p(f'이걸 이해하는 핵심 개념이 <b class="v">통근(通根)</b>과 <b class="v">투간(透干)</b>이에요.')),
 txt('<span>통근(通根)</span>이란?',
   p(f'천간의 기운이 <b class="a">지지에서 뿌리를 얻는 관계</b>를 말해요.'),
   p(f'나무가 <b class="v">땅에 뿌리를 내리는 모습</b>을 떠올리면 쉬워요. 🌳'),
   chips([('천간 (하늘)','겉으로 드러난 기운'),('지지 (땅)','기운이 뿌리내리는 기반')])),
 txt('통근 예시<br><span>갑목 ▶ 인목</span>',
   f'<div class="art" style="gap:30px">'+''.join(f'<div style="width:300px;height:300px;border-radius:30px;background:{bg};display:flex;flex-direction:column;align-items:center;justify-content:center;color:{fg}"><div style="font-size:26px;font-weight:700;opacity:.8">{s_}</div><div style="font-family:Noto Serif KR;font-weight:900;font-size:130px;line-height:1.15">{c}</div><div style="font-size:30px;font-weight:700">{n}</div></div>' for c,s_,n,bg,fg in[('甲','천간','갑목 · 양목',a,'#fff'),('寅','지지','인목 · 양목','#F2F0FA',INK)])+'</div>',
   p(f'천간에 <b class="a">갑목(甲)</b>이 있고 지지에 <b class="a">인목(寅)</b>이 있다면, 갑목이 인목에 <b class="v">뿌리를 내린 통근 관계</b>를 살펴볼 수 있어요.')),
 txt('<span>투간(透干)</span>이란?',
   p(f'<b class="a">지장간</b>(지지 속에 숨은 천간)의 기운이 명식의 <b class="a">천간에 드러나는 것</b>을 말해요.'),
   p(f'땅속에 있던 씨앗이 <b class="v">지상으로 싹을 틔우는 모습</b>에 비유할 수 있어요. 🌱'),
   box('예) 인목(寅)의 지장간에는 무토·병화·갑목이 있어요.<br>천간에 <b class="v">병화(丙)</b>가 있다면 병화가 투간했다고 봐요.')),
 txt('통근 vs 투간<br><span>한눈에 비교</span>',
   chips([('🌳 통근','천간 → 지지<br>위에서 <b class="v">아래로 뿌리</b>'),('🌱 투간','지장간 → 천간<br>아래에서 <b class="v">위로 드러남</b>')]),
   p(f'방향은 반대지만 둘 다 <b class="a">천간과 지지가 이어져 있는지</b>를 보는 개념이에요.'),
   p('📌 <b class="v">저장해 두고 사주 공부할 때 꺼내 보기</b>')),
 txt('있다고 무조건<br><span>좋은 건 아니에요</span>',
   rows([('1','통근이 있다고 <b class="a">무조건 강한 사주</b>가 되는 건 아니에요'),('2','투간했다고 그 재능이 <b class="a">반드시 현실에서 발휘</b>되는 것도 아니에요'),('3','명리학은 <b class="a">여러 글자의 관계</b>를 종합해서 봐요')])),
 end(LBL['S39'],'내 사주는','어떤 구조일까?','내 사주팔자의 기본 명식,<br>프로필 링크에서 확인할 수 있어요.','👉 프로필 링크에서 무료 명식 보기'),
]
D={'S33':S33,'S34':S34,'S35':S35,'S36':S36,'S37':S37,'S38':S38,'S39':S39}
OUT=sys.argv[1]; ONLY=sys.argv[2:] or list(D)
os.makedirs(f'{OUT}/_html',exist_ok=True); jobs=[]
for ser in ONLY:
    a=ACC[ser]; sl=D[ser](a); n_=len(sl)
    for i,(k,body) in enumerate(sl,1):
        n=f'{ser}_card_{i:02d}'
        open(f'{OUT}/_html/{n}.html','w').write(f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>{css(a)}</style></head><body><div class="card {k}"><div class="in">{body}</div><div class="ft"><span>{i} / {n_}</span><span>🍀 귀인사주 gwiinsaju.com</span></div></div></body></html>')
        jobs.append(n)
json.dump(jobs,open(f'{OUT}/_html/jobs.json','w')); print(len(jobs))
