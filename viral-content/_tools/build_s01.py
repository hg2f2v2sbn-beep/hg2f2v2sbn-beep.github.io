#!/usr/bin/env python3
"""Series 01 card-news + reels frame HTML generator (2027 전환점)."""
import os, json, sys

OUT = sys.argv[1]
FONTS = "/tmp/claude-0/s/142607524212/scratchpad/fonts"
os.makedirs(f"{OUT}/_html", exist_ok=True)

FONT_CSS = "".join(
    f"@font-face{{font-family:'{fam}';font-weight:{w};src:url('file://{FONTS}/{fam.replace(' ','')}-{w}.ttf');}}"
    for fam in ("Noto Serif KR", "Noto Sans KR") for w in (400, 500, 600, 700, 900)
    if os.path.exists(f"{FONTS}/{fam.replace(' ','')}-{w}.ttf"))

BASE_CSS = FONT_CSS + """
*{margin:0;padding:0;box-sizing:border-box}
:root{--ivory:#F6F0E4;--paper:#FBF7EF;--ink:#221C17;--sub:#5E534A;--red:#9E2F28;--deep:#6B1D19;
--gold:#B08D57;--gold2:#D9BE8C;--line:#E2D6C2;--green:#0B5C49}
body{width:var(--W);height:var(--H);font-family:'Noto Sans KR',sans-serif;color:var(--ink);
background:var(--ivory);overflow:hidden;position:relative;word-break:keep-all;-webkit-font-smoothing:antialiased}
.serif{font-family:'Noto Serif KR',serif}
.top{position:absolute;top:56px;left:72px;right:72px;display:flex;justify-content:space-between;
align-items:center;font-size:24px;letter-spacing:.12em;color:var(--sub);font-weight:500}
.top b{color:var(--red);font-weight:700}
.foot{position:absolute;bottom:52px;left:72px;right:72px;display:flex;justify-content:space-between;
align-items:center;font-size:24px;color:var(--sub)}
.brand{display:flex;align-items:center;gap:12px;font-weight:700;color:var(--green);letter-spacing:.04em;font-size:26px}
.clover{width:30px;height:30px;position:relative}
.clover i{position:absolute;width:15px;height:15px;border-radius:50%;background:#3E9A4F}
.clover i:nth-child(1){left:0;top:0;border-radius:50% 50% 0 50%}
.clover i:nth-child(2){right:0;top:0;border-radius:50% 50% 50% 0}
.clover i:nth-child(3){left:0;bottom:0;border-radius:50% 0 50% 50%}
.clover i:nth-child(4){right:0;bottom:0;border-radius:0 50% 50% 50%}
.page{font-weight:700;letter-spacing:.08em;color:var(--ink)}
.wrap{position:absolute;left:72px;right:72px;top:150px;bottom:130px;display:flex;flex-direction:column}
h2{font-family:'Noto Serif KR',serif;font-weight:900;font-size:64px;line-height:1.28;letter-spacing:-.02em}
h2 em{font-style:normal;color:var(--red)}
.kick{font-size:28px;font-weight:700;color:var(--red);letter-spacing:.1em;margin-bottom:22px}
.lead{font-size:34px;line-height:1.6;color:var(--sub);margin-top:26px}
.rule{height:2px;background:var(--line);margin:38px 0}
.han{font-family:'Noto Serif KR',serif;font-weight:700}
.wrap>*{flex-shrink:0}
"""

CLOVER = '<span class="clover"><i></i><i></i><i></i><i></i></span>'

def page(name, body, extra_css="", W=1080, H=1350, num=None, total=8, dark=False, top_label="SERIES 01 · 2027 신년운세"):
    color_override = ""
    if dark:
        color_override = ".top,.foot{color:#E9D9C4}.top b{color:var(--gold2)}.page{color:#FFF6E8}.brand{color:#F3E6D0}"
    top = f'<div class="top"><span><b>GWIIN</b> {top_label}</span><span class="page">{num:02d} / {total:02d}</span></div>' if num else ""
    foot = f'<div class="foot"><span class="brand">{CLOVER}귀인사주</span><span>gwiinsaju.com</span></div>'
    html = f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
:root{{--W:{W}px;--H:{H}px}}{BASE_CSS}{color_override}{extra_css}</style></head>
<body>{top}{body}{foot}</body></html>"""
    with open(f"{OUT}/_html/{name}.html", "w") as f:
        f.write(html)
    return {"name": name, "w": W, "h": H}

jobs = []

# ---------- 01 COVER ----------
cover_css = """
body{background:radial-gradient(120% 90% at 70% 20%,#B23A31 0%,#8A2621 45%,#5E1916 100%)}
.sun{position:absolute;width:700px;height:700px;border-radius:50%;right:-250px;top:40px;
background:radial-gradient(circle at 40% 38%,#FFF7E6 0%,#F6E7C8 55%,#E9D2A6 100%);
box-shadow:0 0 0 2px rgba(217,190,140,.5),0 0 0 28px rgba(217,190,140,.12),0 0 0 29px rgba(217,190,140,.35),0 40px 120px rgba(0,0,0,.35)}
.sun .h{position:absolute;left:110px;top:120px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:300px;
line-height:1.05;color:#6B1D19;letter-spacing:-.02em}
.orbit{position:absolute;width:1100px;height:1100px;border-radius:50%;right:-380px;top:-50px;border:1.5px solid rgba(217,190,140,.35)}
.yr{position:absolute;left:72px;top:150px;font-family:'Noto Serif KR',serif;font-size:30px;color:#F3DDB8;letter-spacing:.22em;font-weight:600}
.title{position:absolute;left:72px;bottom:300px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:104px;
line-height:1.2;color:#FFF8EC;letter-spacing:-.03em;text-shadow:0 4px 30px rgba(0,0,0,.35)}
.title span{color:#F2D29B}
.subt{position:absolute;left:72px;bottom:192px;font-size:36px;color:#F3E2C8;font-weight:500;line-height:1.5}
.subt b{color:#FFF;font-weight:700}
body .page{color:#6B1D19}
"""
jobs.append(page("01", """
<div class="orbit"></div>
<div class="sun"><div class="h">丁<br>未</div></div>
<div class="yr">2027 · 丁未年 정미년</div>
<div class="title">2027년,<br>인생의 방향이<br><span>바뀌는 사주</span></div>
<div class="subt">크게 흔들리고, 크게 열리는 <b>4가지 구조</b></div>
""", cover_css, num=1, dark=True))

# ---------- 02 공감 ----------
c2 = """
.list{margin-top:48px;display:flex;flex-direction:column;gap:26px}
.item{display:flex;gap:26px;align-items:flex-start;background:#FFFDF8;border:1.5px solid var(--line);border-radius:22px;padding:30px 34px}
.box{flex:none;width:44px;height:44px;border-radius:12px;border:3px solid var(--red);position:relative;margin-top:4px}
.box:after{content:'';position:absolute;left:11px;top:3px;width:12px;height:22px;border:solid var(--red);border-width:0 5px 5px 0;transform:rotate(45deg)}
.item p{font-size:35px;line-height:1.5;font-weight:500}
.item p b{color:var(--red)}
.quote{margin-top:auto;border-left:6px solid var(--gold);padding:6px 0 6px 30px;font-family:'Noto Serif KR',serif;font-size:33px;line-height:1.6;color:var(--ink);font-weight:600}
"""
jobs.append(page("02", """
<div class="wrap">
<div class="kick">CHECK</div>
<h2>요즘 이런 생각,<br><em>자주</em> 하지 않나요?</h2>
<div class="list">
<div class="item"><span class="box"></span><p>"이 일을 계속하는 게 맞나" 하는 생각이 <b>부쩍</b> 늘었다</p></div>
<div class="item"><span class="box"></span><p>오래된 관계 중 <b>정리하고 싶은</b> 사람이 생겼다</p></div>
<div class="item"><span class="box"></span><p>이사·이직·공부 같은 <b>'새 판'</b>을 자꾸 검색하게 된다</p></div>
<div class="item"><span class="box"></span><p>이유 없이 지금의 내가 <b>답답하게</b> 느껴진다</p></div>
</div>
<div class="quote">명리학에서 전환점은 큰 사건보다<br>'마음의 방향'이 먼저 바뀌는 시기로 읽어요.</div>
</div>""", c2, num=2))

# ---------- 03 근거 ----------
c3 = """
.two{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:32px}
.card{background:#FFFDF8;border:1.5px solid var(--line);border-radius:24px;padding:28px 30px}
.card .t{font-size:26px;font-weight:700;color:var(--gold);letter-spacing:.12em}
.card .n{font-family:'Noto Serif KR',serif;font-weight:900;font-size:50px;margin:8px 0 12px}
.card .n small{font-size:30px;color:var(--sub);font-weight:600;margin-left:6px}
.card p{font-size:28px;line-height:1.55;color:var(--sub)}
.gz{display:flex;gap:22px;margin-top:22px}
.gz>div{flex:1;border-radius:24px;padding:28px 30px;background:#7E241F;color:#FFF5E6}
.gz>div:last-child{background:#3B2A22}
.gz .c{font-family:'Noto Serif KR',serif;font-size:72px;font-weight:900;line-height:1;color:#F2D29B}
.gz .k{font-size:31px;font-weight:700;margin-top:12px}
.gz p{font-size:27px;line-height:1.5;margin-top:6px;color:#EBD9C3}
.core{margin-top:26px;font-size:30px;line-height:1.6}
.core b{color:var(--red)}
.note{margin-top:14px;font-size:25px;color:var(--sub)}
"""
jobs.append(page("03", """
<div class="wrap">
<div class="kick">명리학적 근거</div>
<h2>전환점은 <em>두 개의 시계</em>로<br>읽어요</h2>
<div class="two">
<div class="card"><div class="t">10년 시계</div><div class="n">대운<small>大運</small></div><p>10년마다 바뀌는 큰 흐름.<br>시작 나이는 사람마다 달라요.</p></div>
<div class="card"><div class="t">1년 시계</div><div class="n">세운<small>歲運</small></div><p>해마다 들어오는 기운. 2027년은 '정미(丁未)'예요.</p></div>
</div>
<div class="gz">
<div><div class="c">丁</div><div class="k">정화 · 음(陰)의 불</div><p>등불처럼 한곳을 비추는 집중된 빛</p></div>
<div><div class="c">未</div><div class="k">미토 · 음(陰)의 흙</div><p>늦여름의 뜨겁고 마른 땅</p></div>
</div>
<p class="core">이 기운이 내 사주 8글자(원국)와 <b>합(合)·충(沖)</b>을 이루거나, <b>대운이 바뀌는 시기</b>와 겹치면 변화를 크게 느끼기 쉬워요.</p>
<p class="note">※ 명리학의 해는 입춘 기준 · 정미년은 2027년 2월 4일 입춘부터</p>
</div>""", c3, num=3))

# ---------- 04 해석 1 ----------
c4 = """
.blk{margin-top:36px;background:#FFFDF8;border:1.5px solid var(--line);border-radius:26px;padding:36px 38px}
.blk+.blk{margin-top:24px}
.hd{display:flex;align-items:center;gap:20px}
.no{flex:none;width:64px;height:64px;border-radius:50%;background:var(--red);color:#fff;font-family:'Noto Serif KR',serif;
font-weight:900;font-size:34px;display:flex;align-items:center;justify-content:center}
.hd .q{font-size:36px;font-weight:700}
.hd .q .han{color:var(--red)}
.tag{display:inline-block;margin:22px 0 14px;padding:8px 20px;border-radius:999px;background:#F3E4CF;color:#7E241F;font-size:28px;font-weight:700}
.blk p{font-size:31px;line-height:1.6;color:var(--sub)}
.blk p b{color:var(--ink)}
.tip{margin-top:auto;font-size:28px;line-height:1.55;color:var(--ink);background:#EFE5D3;border-radius:18px;padding:22px 28px}
"""
jobs.append(page("04", """
<div class="wrap">
<div class="kick">상세 해석 1 · 지지(地支)</div>
<h2>내 사주 아래 칸에<br><em>이 글자</em>가 있다면</h2>
<div class="blk">
<div class="hd"><span class="no">1</span><span class="q"><span class="han">丑</span>(축)이 있다면</span></div>
<span class="tag">丑未충(沖) · 흙과 흙의 충돌</span>
<p>살던 곳, 일하는 곳, 가족 안의 역할처럼 <b>'내가 서 있는 땅'</b>을 다시 정리하고 싶어지는 흐름으로 읽어요.</p>
</div>
<div class="blk">
<div class="hd"><span class="no">2</span><span class="q"><span class="han">午</span>(오) · <span class="han">卯</span>(묘)가 있다면</span></div>
<span class="tag">午未합 · 卯未 반합(목국)</span>
<p>사람·소속·협업처럼 <b>'새로 묶이는 일'</b>이 늘어나는 흐름으로 읽어요.</p>
</div>
<div class="tip">일지(태어난 날)·월지(태어난 달)에 있을수록 체감이 큰 편이에요.</div>
</div>""", c4, num=4))

# ---------- 05 해석 2 ----------
jobs.append(page("05", """
<div class="wrap">
<div class="kick">상세 해석 2 · 일간(日干)과 대운</div>
<h2>나 자신을 뜻하는 글자가<br><em>직접</em> 움직일 때</h2>
<div class="blk">
<div class="hd"><span class="no">3</span><span class="q">일간이 <span class="han">壬</span>(임) · <span class="han">癸</span>(계)라면</span></div>
<span class="tag">丁壬합 · 丁癸충</span>
<p><b>임수</b>는 丁과 합 → 현실적인 선택과 책임이 묶이기 쉬운 해.<br><b>계수</b>는 丁과 충 → 익숙한 방식이 흔들리며 새 기회도 보이는 해.</p>
</div>
<div class="blk">
<div class="hd"><span class="no">4</span><span class="q">2027년 전후로 <span class="han">대운</span>이 바뀐다면</span></div>
<span class="tag">10년 흐름의 교체</span>
<p>대운수가 7이라면 <b>27·37·47세 무렵</b>처럼, 대운수로 끝나는 나이 전후에 흐름이 바뀌어요.</p>
</div>
<div class="tip" style="font-size:26px">대운수는 성별·태어난 해·절기에 따라 사람마다 달라요. 만세력에서 확인하세요.</div>
</div>""", c4+".blk{padding:30px 36px}.tag{margin:16px 0 10px}", num=5))

# ---------- 06 비교 ----------
c6 = """
.tb{margin-top:34px;border-radius:24px;overflow:hidden;border:1.5px solid var(--line);background:#FFFDF8}
.r{display:grid;grid-template-columns:200px 150px 1fr;align-items:center;padding:0 30px;height:64px;font-size:30px;border-top:1.5px solid #EEE4D4}
.r:first-child{border-top:0;background:#3B2A22;color:#F3E2C8;font-size:25px;font-weight:700;height:60px;letter-spacing:.06em}
.r .g{font-weight:700}
.r .g .han{color:var(--red);font-size:34px;margin-right:8px}
.r .s{color:var(--gold);font-weight:700}
.r .m{color:var(--sub)}
.r.hl{background:#F8EBDD}
.r.hl .m{color:#7E241F;font-weight:700}
.ft{margin-top:22px;font-size:27px;color:var(--sub);line-height:1.5}
.ft b{color:var(--ink)}
"""
rows = [("甲","갑목","상관","틀을 깨고 나를 표현하기",0),("乙","을목","식신","재능을 꾸준히 꺼내 쓰기",0),
        ("丙","병화","겁재","경쟁 속에서 내 몫 지키기",0),("丁","정화","비견","독립심 · 비슷한 사람과의 연대",0),
        ("戊","무토","정인","배움 · 자격 · 든든한 지원",0),("己","기토","편인","새 공부 · 직관 · 방향 전환",0),
        ("庚","경금","정관","책임 · 직책 · 평판",0),("辛","신금","편관","압박 속 결단과 도전",0),
        ("壬","임수","정재","丁壬합 · 현실적 선택과 결실",1),("癸","계수","편재","丁癸충 · 변동 속 기회",1)]
rh = '<div class="r"><span>일간</span><span>丁의 의미</span><span>2027 키워드</span></div>' + "".join(
    f'<div class="r{" hl" if h else ""}"><span class="g"><span class="han">{c}</span>{k}</span><span class="s">{s}</span><span class="m">{m}</span></div>'
    for c,k,s,m,h in rows)
jobs.append(page("06", f"""
<div class="wrap">
<div class="kick">유형별 비교 · 10일간</div>
<h2>내 일간에게 2027년<br><em>丁(정화)</em>은 무엇일까?</h2>
<div class="tb">{rh}</div>
<p class="ft"><b>친구·연인의 일간도 대입해 보세요.</b> 일간 = 태어난 날의 천간</p>
</div>""", c6, num=6))

# ---------- 07 요약 ----------
c7 = """
body{background:#EFE6D6}
.sheet{margin-top:34px;background:#FFFDF8;border-radius:28px;padding:34px 38px;box-shadow:0 12px 40px rgba(60,40,20,.08)}
.ck{display:grid;grid-template-columns:52px 1fr auto;gap:18px;align-items:center;padding:20px 0;border-top:1.5px dashed var(--line)}
.ck:first-child{border-top:0;padding-top:4px}
.ck .bx{width:44px;height:44px;border:3px solid var(--ink);border-radius:10px}
.ck .a{font-size:32px;font-weight:700;line-height:1.35}
.ck .a .han{color:var(--red)}
.ck .b{font-size:26px;color:#7E241F;font-weight:700;background:#F6E6D4;border-radius:999px;padding:8px 18px;white-space:nowrap}
.adv{margin-top:26px;background:#3B2A22;color:#F7EBDA;border-radius:28px;padding:32px 38px}
.adv .t{font-size:26px;color:var(--gold2);font-weight:700;letter-spacing:.12em;margin-bottom:12px}
.adv li{list-style:none;font-size:29px;line-height:1.55;padding-left:30px;position:relative;margin-top:8px}
.adv li:before{content:'';position:absolute;left:0;top:18px;width:12px;height:12px;border-radius:50%;background:var(--gold2)}
"""
jobs.append(page("07", """
<div class="wrap">
<div class="kick">저장용 요약</div>
<h2>2027 전환점<br><em>체크리스트</em></h2>
<div class="sheet">
<div class="ck"><span class="bx"></span><span class="a">지지에 <span class="han">丑</span>이 있다</span><span class="b">터·환경 재정비</span></div>
<div class="ck"><span class="bx"></span><span class="a">지지에 <span class="han">午</span>·<span class="han">卯</span>가 있다</span><span class="b">새 연결·소속</span></div>
<div class="ck"><span class="bx"></span><span class="a">일간이 <span class="han">壬</span>·<span class="han">癸</span>다</span><span class="b">나 자신이 움직임</span></div>
<div class="ck"><span class="bx"></span><span class="a">2027년 전후 대운 교체</span><span class="b">10년 흐름 전환</span></div>
</div>
<div class="adv"><div class="t">현실 조언</div><ul>
<li>전환점은 좋고 나쁨이 아니라 '방향이 바뀌는 시기'예요.</li>
<li>큰 결정은 한 번에보다 준비 → 시험 → 확정 순서로.</li>
<li>한 글자만 보고 단정하지 마세요. 원국 전체와 대운을 함께 봐야 해요.</li>
</ul></div>
</div>""", c7, num=7))

# ---------- 08 CTA ----------
c8 = """
body{background:radial-gradient(110% 80% at 50% 0%,#FBF4E6 0%,#F1E5CF 100%)}
.cta{position:absolute;left:72px;right:72px;top:170px;bottom:130px;display:flex;flex-direction:column;align-items:center;text-align:center}
.ring{width:210px;height:210px;border-radius:50%;background:radial-gradient(circle at 40% 38%,#B23A31,#6B1D19);display:flex;align-items:center;justify-content:center;
font-family:'Noto Serif KR',serif;font-weight:900;color:#F2D29B;font-size:96px;box-shadow:0 0 0 14px rgba(176,141,87,.18),0 0 0 15px rgba(176,141,87,.45)}
.cta h2{margin-top:50px;font-size:66px}
.steps{margin-top:44px;width:100%;display:flex;flex-direction:column;gap:16px}
.st{display:flex;align-items:center;gap:22px;background:#FFFDF8;border:1.5px solid var(--line);border-radius:22px;padding:24px 30px;text-align:left}
.st i{font-style:normal;flex:none;width:52px;height:52px;border-radius:50%;background:var(--green);color:#fff;font-weight:700;font-size:28px;display:flex;align-items:center;justify-content:center}
.st span{font-size:32px;font-weight:500}
.st span b{font-weight:700}
.url{margin-top:38px;font-family:'Noto Serif KR',serif;font-size:50px;font-weight:900;color:var(--green);letter-spacing:.02em}
.small{margin-top:16px;font-size:26px;line-height:1.55;color:var(--sub)}
"""
jobs.append(page("08", """
<div class="cta">
<div class="ring">丁</div>
<h2>내 사주에는 2027년의<br><em>어떤 신호</em>가 있을까?</h2>
<div class="steps">
<div class="st"><i>1</i><span><b>프로필 링크</b>를 누르고</span></div>
<div class="st"><i>2</i><span>생년월일과 <b>태어난 시간</b>을 넣으면</span></div>
<div class="st"><i>3</i><span>내 일간·지지를 <b>무료 명식</b>으로 확인</span></div>
</div>
<div class="url">gwiinsaju.com</div>
<p class="small">열두 달 흐름이 궁금할 때만 2027년 운세(1,900원)를 열어 보세요.<br>이 글이 떠오르는 사람에게 공유해 주세요.</p>
</div>""", c8, num=8))

# ---------- REELS FRAMES 1080x1920 ----------
R = dict(W=1080, H=1920, total=6, top_label="2027 신년운세")
rc = """
body{background:radial-gradient(120% 80% at 70% 15%,#B23A31 0%,#8A2621 45%,#4F1512 100%);color:#FFF6E8}
.top{top:140px}.foot{bottom:300px}
.c{position:absolute;left:80px;right:80px;top:330px;bottom:420px;display:flex;flex-direction:column;justify-content:center}
.big{font-family:'Noto Serif KR',serif;font-weight:900;font-size:110px;line-height:1.22;letter-spacing:-.03em}
.big span{color:#F2D29B}
.mid{font-size:50px;line-height:1.55;font-weight:500;color:#F3E2C8;margin-top:40px}
.mid b{color:#fff;font-weight:700}
.hj{font-family:'Noto Serif KR',serif;font-weight:900;color:#F2D29B;font-size:220px;line-height:1}
.pill{display:inline-block;align-self:flex-start;padding:14px 34px;border-radius:999px;border:2px solid rgba(242,210,155,.6);color:#F2D29B;font-size:40px;font-weight:700;margin-bottom:34px}
"""
reels = [
 ("r1", '<div class="c"><div class="hj">丁未</div><div class="big" style="margin-top:40px">2027년,<br>인생 방향이<br><span>바뀌는 사주</span></div></div>'),
 ("r2", '<div class="c"><span class="pill">혹시 요즘</span><div class="big" style="font-size:92px">"이대로<br>괜찮을까?"</div><div class="mid">이 생각이 <b>부쩍</b> 늘었다면<br>끝까지 보세요</div></div>'),
 ("r3", '<div class="c"><span class="pill">구조 ①</span><div class="hj">丑</div><div class="mid">사주에 <b>丑(축)</b>이 있다면<br>丑未충 → <b>내가 서 있는 땅</b>을<br>다시 정리하고 싶어지는 해</div></div>'),
 ("r4", '<div class="c"><span class="pill">구조 ②</span><div class="hj">午 卯</div><div class="mid"><b>午·卯</b>가 있다면 未와 합<br>→ <b>새로 묶이는 사람·소속</b>이<br>늘어나는 흐름</div></div>'),
 ("r5", '<div class="c"><span class="pill">구조 ③ ④</span><div class="mid" style="margin-top:0;font-size:52px"><b>壬·癸 일간</b>은 丁과 합·충<br><br><b>대운 교체기</b>와 겹치면<br>10년 흐름이 바뀌는 해</div><div class="big" style="font-size:76px;margin-top:60px">전환점은 나쁜 운이 아니라<br><span>방향이 바뀌는 시기</span></div></div>'),
 ("r6", '<div class="c"><div class="big" style="font-size:92px">내 사주에도<br><span>2027 신호</span>가<br>있을까?</div><div class="mid">프로필 링크 → <b>무료 사주</b>로<br>내 일간·지지 확인</div><div class="big" style="font-size:64px;margin-top:50px;color:#F2D29B">gwiinsaju.com</div></div>'),
]
for i,(n,b) in enumerate(reels,1):
    jobs.append(page(n, b, rc, num=i, dark=True, **R))

json.dump(jobs, open(f"{OUT}/_html/jobs.json","w"))
print(len(jobs), "pages")
