#!/usr/bin/env python3
"""Series 02 card-news + reels frame HTML (첫눈에 끌리는 사람 vs 오래 사랑하는 사람). Theme: 연애."""
import os, json, sys
OUT = sys.argv[1]
FONTS = "/tmp/claude-0/s/142607524212/scratchpad/fonts"
os.makedirs(f"{OUT}/_html", exist_ok=True)
FONT_CSS = "".join(
    f"@font-face{{font-family:'{fam}';font-weight:{w};src:url('file://{FONTS}/{fam.replace(' ','')}-{w}.ttf');}}"
    for fam in ("Noto Serif KR", "Noto Sans KR") for w in (400, 500, 600, 700, 900)
    if os.path.exists(f"{FONTS}/{fam.replace(' ','')}-{w}.ttf"))
BASE = FONT_CSS + """
*{margin:0;padding:0;box-sizing:border-box}
:root{--ivory:#FAF3EE;--card:#FFFBF8;--ink:#2A1A1E;--sub:#6B5458;--bur:#7A2236;--bur2:#5A1627;
--rose:#E3A9B0;--rose2:#F5DADC;--line:#EBD9D6;--green:#0B5C49}
body{width:var(--W);height:var(--H);font-family:'Noto Sans KR',sans-serif;color:var(--ink);background:var(--ivory);
overflow:hidden;position:relative;word-break:keep-all;-webkit-font-smoothing:antialiased}
.top{position:absolute;top:56px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;
font-size:24px;letter-spacing:.12em;color:var(--sub);font-weight:500}
.top b{color:var(--bur);font-weight:700}
.foot{position:absolute;bottom:52px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;font-size:24px;color:var(--sub)}
.brand{display:flex;align-items:center;gap:12px;font-weight:700;color:var(--green);letter-spacing:.04em;font-size:26px}
.clover{width:30px;height:30px;position:relative}
.clover i{position:absolute;width:15px;height:15px;background:#3E9A4F}
.clover i:nth-child(1){left:0;top:0;border-radius:50% 50% 0 50%}.clover i:nth-child(2){right:0;top:0;border-radius:50% 50% 50% 0}
.clover i:nth-child(3){left:0;bottom:0;border-radius:50% 0 50% 50%}.clover i:nth-child(4){right:0;bottom:0;border-radius:0 50% 50% 50%}
.page{font-weight:700;letter-spacing:.08em;color:var(--ink)}
.wrap{position:absolute;left:72px;right:72px;top:150px;bottom:130px;display:flex;flex-direction:column}
.wrap>*{flex-shrink:0}
h2{font-family:'Noto Serif KR',serif;font-weight:900;font-size:64px;line-height:1.28;letter-spacing:-.02em}
h2 em{font-style:normal;color:var(--bur)}
.kick{font-size:28px;font-weight:700;color:var(--bur);letter-spacing:.1em;margin-bottom:22px}
.han{font-family:'Noto Serif KR',serif;font-weight:700}
.blk{background:var(--card);border:1.5px solid var(--line);border-radius:26px;padding:32px 36px}
.blk+.blk{margin-top:22px}
.hd{display:flex;align-items:center;gap:18px}
.no{flex:none;width:58px;height:58px;border-radius:50%;background:var(--bur);color:#fff;font-family:'Noto Serif KR',serif;font-weight:900;font-size:30px;display:flex;align-items:center;justify-content:center}
.hd .q{font-size:35px;font-weight:700}
.tag{display:inline-block;margin:18px 0 12px;padding:8px 20px;border-radius:999px;background:var(--rose2);color:var(--bur);font-size:27px;font-weight:700}
.blk p{font-size:30px;line-height:1.6;color:var(--sub)}
.blk p b{color:var(--ink)}
.tip{margin-top:auto;font-size:27px;line-height:1.55;background:#F3E4E2;border-radius:18px;padding:22px 28px}
"""
CLOVER = '<span class="clover"><i></i><i></i><i></i><i></i></span>'
jobs = []
def page(name, body, css="", W=1080, H=1350, num=None, total=8, dark=False, label="SERIES 02 · 연애"):
    ov = ".top,.foot{color:#F1D9DB}.top b{color:#F5C9CE}.page{color:#FFF4F2}.brand{color:#FBEFEA}" if dark else ""
    top = f'<div class="top"><span><b>GWIIN</b> {label}</span><span class="page">{num:02d} / {total:02d}</span></div>'
    foot = f'<div class="foot"><span class="brand">{CLOVER}귀인사주</span><span>gwiinsaju.com</span></div>'
    open(f"{OUT}/_html/{name}.html", "w").write(f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
:root{{--W:{W}px;--H:{H}px}}{BASE}{ov}{css}</style></head><body>{top}{body}{foot}</body></html>""")
    jobs.append({"name": name, "w": W, "h": H, "series": "S02"})

# 01 COVER
page("01", """
<div class="c1"></div><div class="c2"></div>
<div class="lb l1">첫눈에<br>끌리는 사람</div><div class="lb l2">오래<br>사랑하는 사람</div>
<div class="vs">VS</div>
<div class="title">설렘과 편안함은<br><span>사주에서 다른 자리</span>에<br>있어요</div>
<div class="subt">일간이 끌고, 일지가 지킨다 · 궁합 읽는 법</div>
""", """
body{background:linear-gradient(160deg,#FBF1EE 0%,#F5DADC 55%,#EEC7CC 100%)}
.c1,.c2{position:absolute;width:520px;height:520px;border-radius:50%;top:140px}
.c1{left:40px;background:radial-gradient(circle at 35% 35%,#F2C2C8,#D9858F 70%,#C26A76);box-shadow:0 30px 80px rgba(122,34,54,.25)}
.c2{right:40px;border:6px solid var(--bur);background:rgba(255,251,248,.35)}
.lb{position:absolute;top:330px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:50px;line-height:1.25;text-align:center;width:340px}
.l1{left:110px;color:#FFF8F6;text-shadow:0 2px 16px rgba(90,22,39,.35)}.l2{right:130px;color:var(--bur)}
.vs{position:absolute;left:50%;top:370px;transform:translateX(-50%);width:110px;height:110px;border-radius:50%;background:var(--bur);color:#FFE9EC;
font-weight:900;font-size:38px;display:flex;align-items:center;justify-content:center;letter-spacing:.04em;box-shadow:0 0 0 10px rgba(255,251,248,.7)}
.title{position:absolute;left:72px;right:72px;top:720px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:82px;line-height:1.25;color:var(--ink);letter-spacing:-.03em}
.title span{color:var(--bur)}
.subt{position:absolute;left:72px;bottom:150px;font-size:33px;color:var(--sub);font-weight:500}
""", num=1)

# 02 공감
page("02", """
<div class="wrap"><div class="kick">혹시 나도?</div>
<h2>연애할 때마다<br><em>이런 생각</em> 들지 않나요?</h2>
<div class="list">
<div class="it"><i>01</i><p>처음엔 심장이 터질 것 같았는데 <b>석 달 만에 지쳤다</b></p></div>
<div class="it"><i>02</i><p>처음엔 아무 느낌 없던 사람이 <b>제일 편한 사람</b>이 됐다</p></div>
<div class="it"><i>03</i><p>설레는 사람과 편한 사람 사이에서 <b>늘 고민한다</b></p></div>
<div class="it"><i>04</i><p>친구들이 "너 <b>매번 비슷한 사람</b> 만나"라고 한다</p></div>
</div>
<div class="quote">끌리는 힘과 오래가는 힘은<br>같은 힘이 아닐 수 있어요.</div></div>
""", """
.list{margin-top:46px;display:flex;flex-direction:column;gap:22px}
.it{display:flex;gap:26px;align-items:center;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:28px 32px}
.it i{font-style:normal;flex:none;font-family:'Noto Serif KR',serif;font-weight:900;font-size:36px;color:var(--rose)}
.it p{font-size:34px;line-height:1.5;font-weight:500}.it p b{color:var(--bur)}
.quote{margin-top:auto;border-left:6px solid var(--rose);padding:6px 0 6px 30px;font-family:'Noto Serif KR',serif;font-size:36px;line-height:1.55;font-weight:600}
""", num=2)

# 03 근거
page("03", """
<div class="wrap"><div class="kick">명리학적 근거</div>
<h2>궁합은 두 사람의<br><em>어느 자리</em>를 보느냐가 달라요</h2>
<div class="chart">
<div class="col"><div class="cap">시</div><div class="cell"></div><div class="cell"></div></div>
<div class="col hi1"><div class="cap">일</div><div class="cell">일간</div><div class="cell">일지</div></div>
<div class="col"><div class="cap">월</div><div class="cell"></div><div class="cell"></div></div>
<div class="col"><div class="cap">연</div><div class="cell"></div><div class="cell"></div></div>
<div class="ex">
<div class="e1"><b>일간 · 나 자신</b><p>첫인상, 서로를 알아보는 끌림</p></div>
<div class="e2"><b>일지 · 배우자궁</b><p>함께 사는 생활의 편안함</p></div>
</div></div>
<div class="pz">
<div><span class="k">정(正)</span><p>음양이 <b>다른</b> 관계<br>→ 균형 · 안정</p></div>
<div><span class="k">편(偏)</span><p>음양이 <b>같은</b> 관계<br>→ 자극 · 강한 존재감</p></div>
</div>
<p class="note">십성(재성·관성·인성)은 음양에 따라 정과 편으로 나뉘어요. 좋고 나쁨이 아니라 '느낌의 결'이 달라요.</p></div>
""", """
.chart{margin-top:34px;display:flex;gap:12px;align-items:flex-start}
.col{width:100px;display:flex;flex-direction:column;gap:10px}
.cap{text-align:center;font-size:24px;color:var(--sub);font-weight:700}
.cell{height:100px;border-radius:16px;background:#F1E4E1;display:flex;align-items:center;justify-content:center;font-size:25px;font-weight:700;color:#fff}
.hi1 .cell:nth-child(2){background:var(--rose);box-shadow:0 0 0 4px #F8D9DC}
.hi1 .cell:nth-child(3){background:var(--bur);box-shadow:0 0 0 4px #E8C4CA}
.ex{flex:1;margin-left:16px;padding-top:38px;display:flex;flex-direction:column;gap:12px}
.ex>div{height:100px;display:flex;flex-direction:column;justify-content:center;padding-left:24px;border-left:5px solid var(--rose)}
.ex .e2{border-color:var(--bur)}
.ex b{font-size:31px}.ex p{font-size:27px;color:var(--sub);margin-top:4px}
.pz{margin-top:34px;display:grid;grid-template-columns:1fr 1fr;gap:20px}
.pz>div{border-radius:24px;padding:28px 30px;background:var(--card);border:1.5px solid var(--line)}
.pz>div:last-child{background:var(--bur);border-color:var(--bur);color:#FFEFF0}
.pz .k{font-family:'Noto Serif KR',serif;font-weight:900;font-size:44px;color:var(--bur)}
.pz>div:last-child .k{color:#F7C6CC}
.pz p{font-size:29px;line-height:1.5;margin-top:8px}
.pz>div:last-child p{color:#F6DDE0}.pz p b{font-weight:700}
.note{margin-top:24px;font-size:26px;line-height:1.55;color:var(--sub)}
""", num=3)

# 04 해석1: 끌림
page("04", """
<div class="wrap"><div class="kick">상세 해석 1 · 첫눈에 끌리는 구조</div>
<h2>처음부터 <em>눈에 밟히는</em><br>사이의 공통점</h2>
<div class="blk" style="margin-top:34px"><div class="hd"><span class="no">1</span><span class="q">일간끼리 <span class="han" style="color:var(--bur)">합(合)</span></span></div>
<span class="tag">甲己 · 乙庚 · 丙辛 · 丁壬 · 戊癸</span>
<p>두 사람의 일간이 서로 합을 이루면 <b>처음부터 묶이는 듯한 끌림</b>으로 읽어요. "왜 이 사람이 자꾸 생각나지?"의 단골 구조예요.</p></div>
<div class="blk"><div class="hd"><span class="no">2</span><span class="q">상대가 나에게 <span class="han" style="color:var(--bur)">편관·편재</span></span></div>
<span class="tag">편(偏) 관계 · 강한 자극</span>
<p>편관은 긴장감과 강한 존재감, 편재는 활기와 새로움. <b>심장이 먼저 반응하는</b> 관계로 해석해요.</p></div>
<div class="tip">빠르게 가까워지는 만큼 갈등도 빠르게 올 수 있어요. 속도를 맞추는 대화가 중요해요.</div></div>
""", num=4)

# 05 해석2: 오래감
page("05", """
<div class="wrap"><div class="kick">상세 해석 2 · 오래 사랑하는 구조</div>
<h2>같이 있으면 <em>마음이 놓이는</em><br>사이의 공통점</h2>
<div class="blk" style="margin-top:34px"><div class="hd"><span class="no">3</span><span class="q">일지끼리 <span class="han" style="color:var(--bur)">육합(六合)</span></span></div>
<span class="tag">子丑 · 寅亥 · 卯戌 · 辰酉 · 巳申 · 午未</span>
<p>배우자궁인 일지가 합을 이루면 <b>생활 리듬이 맞물리는</b> 관계로 읽어요. 함께 밥 먹고 쉬는 시간이 편안한 쪽이에요.</p></div>
<div class="blk"><div class="hd"><span class="no">4</span><span class="q"><span class="han" style="color:var(--bur)">오행 보완</span> · 정(正) 관계</span></div>
<span class="tag">내게 부족한 오행을 상대가 가진 경우</span>
<p>서로의 빈칸을 채우는 오행, 정관·정재·정인처럼 <b>신뢰와 책임</b>의 결을 가진 관계는 오래갈수록 깊어진다고 봐요.</p></div>
<div class="tip">설렘이 약해 보여 놓치기 쉬운 관계예요. 새로운 경험을 함께 만들면 좋아요.</div></div>
""", num=5)

# 06 비교
rows = [("보는 자리","일간 (나 자신)","일지 (배우자궁)"),("대표 구조","일간합 · 편관·편재","일지 육합 · 오행 보완"),
        ("느낌","심장이 먼저 뛴다","마음이 먼저 놓인다"),("주의할 점","빠른 만큼 빠른 갈등","설렘 부족으로 오해"),
        ("필요한 것","속도 맞추는 대화","함께 만드는 새 경험")]
tb = "".join(f'<div class="r"><span class="h">{a}</span><span class="x">{b}</span><span class="y">{c}</span></div>' for a,b,c in rows)
page("06", f"""
<div class="wrap"><div class="kick">유형별 비교</div>
<h2>우리 연애는<br><em>어느 쪽</em>에 가까울까?</h2>
<div class="tb"><div class="r hd2"><span></span><span class="x">💗 끌림형</span><span class="y">🤍 오래감형</span></div>{tb}</div>
<div class="both"><b>둘 다 있는 커플도 있어요.</b> 일간도 합, 일지도 합이라면 '첫눈에 반해서 오래가는' 드문 조합이에요.</div></div>
""", """
.tb{margin-top:34px;border-radius:24px;overflow:hidden;border:1.5px solid var(--line);background:var(--card)}
.r{display:grid;grid-template-columns:190px 1fr 1fr;align-items:center;min-height:104px;border-top:1.5px solid #F1E3E0}
.r span{padding:0 22px;font-size:29px;line-height:1.4}
.r .h{font-size:25px;font-weight:700;color:var(--sub)}
.r .x{color:#B24E5E;font-weight:700;background:#FCEFF0;height:100%;display:flex;align-items:center}
.r .y{color:var(--bur2);font-weight:700}
.hd2{min-height:78px;border-top:0;background:var(--bur)}
.hd2 .x{background:#C9707D;color:#fff;font-size:31px}.hd2 .y{color:#fff;font-size:31px}
.both{margin-top:26px;font-size:28px;line-height:1.55;color:var(--sub);background:#F3E4E2;border-radius:18px;padding:22px 28px}
.both b{color:var(--bur)}
""", num=6)

# 07 요약
page("07", """
<div class="wrap"><div class="kick">저장용 요약</div>
<h2>설렘이냐 편안함이냐,<br><em>고르는 문제가 아니에요</em></h2>
<div class="sheet">
<div class="ck"><span class="a">매번 강렬하게 시작해 빨리 지친다</span><span class="b">편(偏) 관계에 끌리는 패턴일 수 있어요</span></div>
<div class="ck"><span class="a">편한데 설렘이 없어 불안하다</span><span class="b">정(正)·일지합 관계일 수 있어요</span></div>
<div class="ck"><span class="a">끌림과 편안함이 다 있다</span><span class="b">일간·일지가 함께 맞물린 경우</span></div>
</div>
<div class="adv"><div class="t">현실 조언</div><ul>
<li>궁합은 정답이 아니라 서로의 차이를 이해하는 지도예요.</li>
<li>충이 있다고 헤어지는 것도, 합이 있다고 행복한 것도 아니에요.</li>
<li>관계를 지키는 건 결국 대화의 속도와 존중이에요.</li>
</ul></div></div>
""", """
body{background:#F6E9E6}
.sheet{margin-top:32px;background:var(--card);border-radius:28px;padding:16px 36px;box-shadow:0 12px 40px rgba(90,22,39,.08)}
.ck{padding:24px 0;border-top:1.5px dashed var(--line)}.ck:first-child{border-top:0}
.ck .a{display:block;font-size:32px;font-weight:700}
.ck .b{display:inline-block;margin-top:10px;font-size:26px;color:var(--bur);font-weight:700;background:var(--rose2);border-radius:999px;padding:6px 18px}
.adv{margin-top:24px;background:var(--bur2);color:#FBE9EA;border-radius:28px;padding:30px 36px}
.adv .t{font-size:26px;color:#F5C2C9;font-weight:700;letter-spacing:.12em;margin-bottom:10px}
.adv li{list-style:none;font-size:28px;line-height:1.55;padding-left:30px;position:relative;margin-top:8px}
.adv li:before{content:'';position:absolute;left:0;top:17px;width:12px;height:12px;border-radius:50%;background:#F5C2C9}
""", num=7)

# 08 CTA
page("08", """
<div class="cta"><div class="pair"><span class="p1"></span><span class="p2"></span></div>
<h2>우리는 <em>끌림형</em>일까,<br><em>오래감형</em>일까?</h2>
<div class="steps">
<div class="st"><i>1</i><span><b>프로필 링크</b>를 누르고</span></div>
<div class="st"><i>2</i><span>두 사람 생년월일을 넣으면</span></div>
<div class="st"><i>3</i><span>일간·일지 관계를 <b>무료 궁합</b>으로 확인</span></div>
</div>
<div class="url">gwiinsaju.com</div>
<p class="small">초반 끌림부터 장기연애·권태까지 흐름으로 보고 싶을 때만<br>프리미엄 궁합(7,900원)을 열어 보세요. 💌 그 사람에게 보내 보기</p></div>
""", """
body{background:radial-gradient(110% 80% at 50% 0%,#FDF4F1 0%,#F3DADB 100%)}
.cta{position:absolute;left:72px;right:72px;top:160px;bottom:130px;display:flex;flex-direction:column;align-items:center;text-align:center}
.pair{position:relative;width:300px;height:190px}
.pair span{position:absolute;top:0;width:190px;height:190px;border-radius:50%}
.p1{left:0;background:radial-gradient(circle at 35% 35%,#F2C2C8,#C26A76)}
.p2{right:0;border:6px solid var(--bur)}
.cta h2{margin-top:44px;font-size:64px}
.steps{margin-top:40px;width:100%;display:flex;flex-direction:column;gap:16px}
.st{display:flex;align-items:center;gap:22px;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:24px 30px;text-align:left}
.st i{font-style:normal;flex:none;width:52px;height:52px;border-radius:50%;background:var(--green);color:#fff;font-weight:700;font-size:28px;display:flex;align-items:center;justify-content:center}
.st span{font-size:32px;font-weight:500}.st b{font-weight:700}
.url{margin-top:36px;font-family:'Noto Serif KR',serif;font-size:50px;font-weight:900;color:var(--green)}
.small{margin-top:14px;font-size:26px;line-height:1.55;color:var(--sub)}
""", num=8)

# REELS
rc = """
body{background:radial-gradient(120% 80% at 30% 15%,#9A3448 0%,#6E1B2E 50%,#3F0E1A 100%);color:#FFF3F2}
.top{top:140px}.foot{bottom:300px}
.c{position:absolute;left:80px;right:80px;top:330px;bottom:420px;display:flex;flex-direction:column;justify-content:center}
.big{font-family:'Noto Serif KR',serif;font-weight:900;font-size:100px;line-height:1.22;letter-spacing:-.03em}
.big span{color:#F7C1C8}
.mid{font-size:50px;line-height:1.55;font-weight:500;color:#F3D7DA;margin-top:40px}.mid b{color:#fff;font-weight:700}
.pill{display:inline-block;align-self:flex-start;padding:14px 34px;border-radius:999px;border:2px solid rgba(247,193,200,.6);color:#F7C1C8;font-size:40px;font-weight:700;margin-bottom:34px}
"""
R = dict(W=1080, H=1920, total=6, dark=True, label="연애 · 궁합")
for i,b in enumerate([
 '<div class="c"><div class="big" style="font-size:96px">첫눈에<br>끌리는 사람<br><span>vs</span><br>오래<br>사랑하는 사람</div></div>',
 '<div class="c"><span class="pill">혹시 나도?</span><div class="big" style="font-size:84px">설레는 사람은<br>금방 지치고,<br><span>편한 사람은<br>설렘이 없다면</span></div></div>',
 '<div class="c"><span class="pill">끌림은 일간에서</span><div class="big" style="font-size:88px">甲己 乙庚<br>丙辛 丁壬 戊癸</div><div class="mid">일간끼리 <b>합</b>이면<br>처음부터 묶이는 듯한 끌림</div></div>',
 '<div class="c"><span class="pill">오래감은 일지에서</span><div class="big" style="font-size:88px">子丑 寅亥 卯戌<br>辰酉 巳申 午未</div><div class="mid">배우자궁 일지가 <b>육합</b>이면<br>생활 리듬이 맞물리는 사이</div></div>',
 '<div class="c"><div class="mid" style="margin-top:0">편관·편재 → <b>심장이 먼저</b><br>정관·정재·정인 → <b>마음이 먼저</b></div><div class="big" style="font-size:78px;margin-top:70px">고르는 게 아니라<br><span>서로의 속도를<br>맞추는 것</span></div></div>',
 '<div class="c"><div class="big" style="font-size:90px">우리는<br><span>끌림형</span>?<br><span>오래감형</span>?</div><div class="mid">프로필 링크 → <b>무료 궁합</b>으로<br>일간·일지 관계 확인</div><div class="big" style="font-size:64px;margin-top:50px;color:#F7C1C8">gwiinsaju.com</div></div>',
],1):
    page(f"r{i}", b, rc, num=i, **R)
json.dump(jobs, open(f"{OUT}/_html/jobs.json","w"))
print(len(jobs))
