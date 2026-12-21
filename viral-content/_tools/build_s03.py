#!/usr/bin/env python3
"""Series 02 card-news + reels frame HTML (겉은 차가운데 속은 여린 사람). Theme: 명리학 교육."""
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
:root{--ivory:#F3EEE3;--card:#FBF8F1;--ink:#1E1D1B;--sub:#5C5850;--bur:#1F4D3F;--bur2:#1E1D1B;
--rose:#C9673F;--rose2:#E4ECE6;--line:#DDD5C6;--green:#0B5C49}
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
.tip{margin-top:auto;font-size:27px;line-height:1.55;background:#E4ECE6;border-radius:18px;padding:22px 28px}
"""
CLOVER = '<span class="clover"><i></i><i></i><i></i><i></i></span>'
jobs = []
def page(name, body, css="", W=1080, H=1350, num=None, total=8, dark=False, label="SERIES 03 · 명리 교육"):
    ov = ".top,.foot{color:#D9D4C8}.top b{color:#E9A07C}.page{color:#F6F1E6}.brand{color:#F3EEE3}" if dark else ""
    top = f'<div class="top"><span><b>GWIIN</b> {label}</span><span class="page">{num:02d} / {total:02d}</span></div>'
    foot = f'<div class="foot"><span class="brand">{CLOVER}귀인사주</span><span>gwiinsaju.com</span></div>'
    open(f"{OUT}/_html/{name}.html", "w").write(f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
:root{{--W:{W}px;--H:{H}px}}{BASE}{ov}{css}</style></head><body>{top}{body}{foot}</body></html>""")
    jobs.append({"name": name, "w": W, "h": H, "series": "S03"})

# 01 COVER
page("01", """
<div class="shell"><div class="ember"></div></div>
<div class="kk">外冷內溫 · 겉은 차고 속은 따뜻한</div>
<div class="title">겉은 차가운데<br><span>속은 여린</span><br>사람의 사주</div>
<div class="subt">말수 적은 그 사람, 사주 속엔 이런 글자가 숨어 있어요</div>
""", """
body{background:radial-gradient(120% 90% at 75% 18%,#3A3A37 0%,#232321 50%,#151514 100%)}
.shell{position:absolute;right:-120px;top:90px;width:640px;height:640px;border-radius:50%;
background:radial-gradient(circle at 38% 34%,#5E6B6A 0%,#38403F 45%,#202423 100%);
box-shadow:inset 0 0 0 2px rgba(220,230,228,.18),0 0 0 26px rgba(220,230,228,.04),0 40px 120px rgba(0,0,0,.5)}
.ember{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;
background:radial-gradient(circle,#FFD3A6 0%,#E98A54 35%,rgba(201,103,63,.45) 60%,rgba(201,103,63,0) 72%);
box-shadow:0 0 120px 40px rgba(233,138,84,.35)}
.kk{position:absolute;left:72px;top:150px;font-family:'Noto Serif KR',serif;font-size:30px;color:#CFC8BB;letter-spacing:.14em;font-weight:600}
.title{position:absolute;left:72px;bottom:290px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:100px;line-height:1.22;color:#F6F1E6;letter-spacing:-.03em}
.title span{color:#F0A57C}
.subt{position:absolute;left:72px;right:72px;bottom:190px;font-size:34px;color:#CFC8BB;font-weight:500}
body .page{color:#F6F1E6}
""", num=1, dark=True)

# 02 공감
page("02", """
<div class="wrap"><div class="kick">혹시 나도?</div>
<h2>이런 말,<br><em>자주</em> 듣지 않나요?</h2>
<div class="list">
<div class="it"><i>"</i><p>처음엔 <b>무서운 줄</b> 알았어</p></div>
<div class="it"><i>"</i><p>너 지금 <b>화났어?</b> <span>(아닌데…)</span></p></div>
<div class="it"><i>✓</i><p>서운해도 "괜찮아" 하고 <b>밤에 혼자 곱씹는다</b></p></div>
<div class="it"><i>✓</i><p>좋아하는 사람 앞에서 <b>더 무뚝뚝</b>해진다</p></div>
</div>
<div class="quote">명리학에서는 이런 차이를<br>'드러난 글자'와 '숨은 글자'로 읽어요.</div></div>
""", """
.list{margin-top:46px;display:flex;flex-direction:column;gap:22px}
.it{display:flex;gap:26px;align-items:center;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:28px 32px}
.it i{font-style:normal;flex:none;width:40px;text-align:center;font-family:'Noto Serif KR',serif;font-weight:900;font-size:44px;color:var(--rose)}
.it p{font-size:35px;line-height:1.5;font-weight:500}.it p b{color:var(--bur)}.it p span{color:var(--sub);font-size:29px}
.quote{margin-top:auto;border-left:6px solid var(--bur);padding:6px 0 6px 30px;font-family:'Noto Serif KR',serif;font-size:35px;line-height:1.55;font-weight:600}
""", num=2)

# 03 근거
page("03", """
<div class="wrap"><div class="kick">명리학적 근거</div>
<h2>사주에는 <em>겉</em>과 <em>속</em>이<br>따로 있어요</h2>
<div class="layer">
<div class="l t"><span class="n">천간</span><span class="d"><b>겉으로 드러나는 기운</b><br>첫인상, 말투, 보이는 태도</span></div>
<div class="l j"><span class="n">지지</span><span class="d"><b>생활과 속마음의 바탕</b><br>가까워져야 보이는 모습</span></div>
<div class="l h"><span class="n">지장간</span><span class="d"><b>지지 안에 숨은 천간</b><br>본인도 잘 드러내지 않는 마음</span></div>
</div>
<div class="ex"><span class="big">午</span><span class="arr">속에 숨은 글자</span><span class="s">丙 · 己 · 丁</span></div>
<p class="core">겉(천간)과 속(지지·지장간)의 오행이 다르면<br><b>첫인상과 알고 난 뒤의 모습</b>이 달라지기 쉬워요.</p></div>
""", """
.layer{margin-top:36px;display:flex;flex-direction:column;gap:14px}
.l{display:flex;align-items:center;gap:28px;border-radius:22px;padding:26px 32px}
.l .n{flex:none;width:150px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:42px}
.l .d{font-size:28px;line-height:1.5}.l .d b{font-size:31px}
.t{background:#E4ECE6;color:#1F4D3F}.j{background:#C9D6CE;color:#173A30}.h{background:#1F4D3F;color:#EAF1EC}
.ex{margin-top:26px;display:flex;align-items:center;gap:26px;background:var(--card);border:1.5px dashed var(--line);border-radius:22px;padding:20px 32px}
.ex .big{font-family:'Noto Serif KR',serif;font-weight:900;font-size:72px;color:var(--ink)}
.ex .arr{font-size:27px;color:var(--sub)}.ex .s{font-family:'Noto Serif KR',serif;font-weight:700;font-size:44px;color:var(--rose);margin-left:auto}
.core{margin-top:26px;font-size:31px;line-height:1.6}.core b{color:var(--bur)}
""", num=3)

# 04 해석1 차가워 보이는 구조
page("04", """
<div class="wrap"><div class="kick">상세 해석 1 · 차가워 보이는 구조</div>
<h2>왜 <em>첫인상</em>이<br>차갑게 보일까?</h2>
<div class="blk" style="margin-top:34px"><div class="hd"><span class="no">1</span><span class="q">일간이 <span class="han" style="color:var(--bur)">金·水</span> (庚·辛·壬·癸)</span></div>
<span class="tag">금 = 정리·판단 · 수 = 깊은 생각</span>
<p>감정보다 <b>생각과 판단이 먼저 보이는</b> 기운이라, 말수가 적고 단정해 보이기 쉬워요.</p></div>
<div class="blk"><div class="hd"><span class="no">2</span><span class="q"><span class="han" style="color:var(--bur)">식상</span>이 약할 때</span></div>
<span class="tag">식상 = 표현의 별 (식신·상관)</span>
<p>마음이 있어도 <b>밖으로 꺼내는 통로가 좁아</b> 무뚝뚝하게 비칠 수 있어요. 관성이 강하면 스스로를 더 단속하기도 해요.</p></div>
<div class="tip">차가움 ≠ 무관심. 표현 방식이 다를 뿐인 경우가 많아요.</div></div>
""", num=4)

# 05 해석2 속이 여린 구조
page("05", """
<div class="wrap"><div class="kick">상세 해석 2 · 속이 여린 구조</div>
<h2>알고 나면 <em>따뜻한</em><br>사람의 숨은 글자</h2>
<div class="blk" style="margin-top:34px"><div class="hd"><span class="no">3</span><span class="q">지지 속에 숨은 <span class="han" style="color:var(--rose)">火</span></span></div>
<span class="tag">寅 · 巳 · 午 · 未 · 戌 안의 丙·丁</span>
<p>겉(천간)에는 불이 없어도 지장간에 丙·丁이 있으면, <b>가까운 사람에게만 보이는 온기</b>로 읽어요.</p></div>
<div class="blk"><div class="hd"><span class="no">4</span><span class="q"><span class="han" style="color:var(--bur)">인성</span>이 강할 때</span></div>
<span class="tag">인성 = 받아들이고 생각하는 별</span>
<p>상대의 말과 반응을 <b>오래 곱씹고 속으로 삼키는</b> 경향으로 해석하기도 해요. 상처를 늦게, 깊게 느끼는 쪽이에요.</p></div>
<div class="tip">한 글자만으로 성격을 단정할 수는 없어요. 원국 전체의 균형을 함께 봐요.</div></div>
""", num=5)

# 06 비교 오행별
rows=[("木","목","기준이 분명해 고집스러워 보임","인정받고 싶은 마음","잘한 점을 구체적으로 말해 주기"),
("火","화","지치면 갑자기 조용해짐","관심이 식을까 걱정","먼저 안부 묻기"),
("土","토","무표정 · 느린 반응","다 듣고 오래 기억함","재촉하지 않기"),
("金","금","말이 짧고 단호함","원칙을 지키는 게 배려","돌려 말하지 않기"),
("水","수","속을 안 보여 거리감","생각 많고 상처를 오래 품음","혼자 정리할 시간 주기")]
cards="".join(f'<div class="oc"><div class="h"><span class="hz">{a}</span>{b} 일간</div><div class="g"><span>겉</span>{c}</div><div class="g"><span>속</span>{d}</div><div class="g k"><span>TIP</span>{e}</div></div>' for a,b,c,d,e in rows)
page("06", f"""
<div class="wrap"><div class="kick">유형별 비교 · 일간 오행</div>
<h2>그 사람, <em>겉과 속</em>이<br>이렇게 달라요</h2>
<div class="ocs">{cards}</div>
<p class="ft">일간 오행 기준의 경향이에요. 친구·연인 일간을 대입해 보세요.</p></div>
""", """
.ocs{margin-top:22px;display:flex;flex-direction:column;gap:10px}
.wrap>h2{font-size:54px}
.oc{display:grid;grid-template-columns:150px 1fr;grid-template-rows:auto auto auto;column-gap:22px;row-gap:4px;background:var(--card);border:1.5px solid var(--line);border-radius:20px;padding:12px 26px}
.oc .h{grid-row:1/4;display:flex;flex-direction:column;justify-content:center;font-size:24px;font-weight:700;color:var(--sub)}
.oc .hz{font-family:'Noto Serif KR',serif;font-weight:900;font-size:50px;color:var(--bur);line-height:1.1}
.oc .g{font-size:28px;line-height:1.33}
.oc .g span{display:inline-block;width:70px;font-size:22px;font-weight:700;color:var(--sub);letter-spacing:.06em}
.oc .k{color:var(--bur);font-weight:700}.oc .k span{color:var(--rose)}
.ft{margin-top:14px;font-size:25px;color:var(--sub)}
""", num=6)

# 07 요약
page("07", """
<div class="wrap"><div class="kick">저장용 요약</div>
<h2>겉차속여 <em>체크리스트</em></h2>
<div class="sheet">
<div class="ck"><span class="bx"></span><span class="a">일간이 <span class="han">庚·辛·壬·癸</span></span><span class="b">판단이 먼저 보임</span></div>
<div class="ck"><span class="bx"></span><span class="a">식상이 약하거나 없다</span><span class="b">표현 통로가 좁음</span></div>
<div class="ck"><span class="bx"></span><span class="a">지지에 <span class="han">寅·巳·午·未·戌</span></span><span class="b">숨은 온기</span></div>
<div class="ck"><span class="bx"></span><span class="a">인성이 강하다</span><span class="b">오래 곱씹음</span></div>
</div>
<div class="adv"><div class="t">이런 사람에게는</div><ul>
<li>"왜 말을 안 해?"보다 말할 시간을 먼저 주세요.</li>
<li>작은 표현도 그 사람에겐 큰 용기일 수 있어요.</li>
<li>성격은 사주만이 아니라 환경과 경험으로도 만들어져요.</li>
</ul></div></div>
""", """
body{background:#ECE6D9}
.sheet{margin-top:32px;background:var(--card);border-radius:28px;padding:30px 36px;box-shadow:0 12px 40px rgba(30,29,27,.08)}
.ck{display:grid;grid-template-columns:52px 1fr auto;gap:18px;align-items:center;padding:20px 0;border-top:1.5px dashed var(--line)}
.ck:first-child{border-top:0;padding-top:4px}
.ck .bx{width:44px;height:44px;border:3px solid var(--ink);border-radius:10px}
.ck .a{font-size:31px;font-weight:700}.ck .a .han{color:var(--bur)}
.ck .b{font-size:25px;color:var(--bur);font-weight:700;background:var(--rose2);border-radius:999px;padding:8px 18px;white-space:nowrap}
.adv{margin-top:24px;background:#1E1D1B;color:#EFEAE0;border-radius:28px;padding:30px 36px}
.adv .t{font-size:26px;color:#F0A57C;font-weight:700;letter-spacing:.12em;margin-bottom:10px}
.adv li{list-style:none;font-size:29px;line-height:1.55;padding-left:30px;position:relative;margin-top:8px}
.adv li:before{content:'';position:absolute;left:0;top:18px;width:12px;height:12px;border-radius:50%;background:#F0A57C}
""", num=7)

# 08 CTA
page("08", """
<div class="cta"><div class="orb"><span></span></div>
<h2>그 사람의 <em>숨은 글자</em>,<br>사주로 확인해 볼까요?</h2>
<div class="steps">
<div class="st"><i>1</i><span><b>프로필 링크</b>를 누르고</span></div>
<div class="st"><i>2</i><span>생년월일과 <b>태어난 시간</b>을 넣으면</span></div>
<div class="st"><i>3</i><span>일간과 지지를 <b>무료 명식</b>으로 확인</span></div>
</div>
<div class="url">gwiinsaju.com</div>
<p class="small">나라는 사람의 흐름 전체가 궁금할 때만 평생사주(5,900원)를 열어 보세요.<br>💬 이 글이 떠오르는 무뚝뚝한 그 사람을 태그해 주세요</p></div>
""", """
body{background:radial-gradient(110% 80% at 50% 0%,#F7F3EA 0%,#E8E1D2 100%)}
.cta{position:absolute;left:72px;right:72px;top:160px;bottom:130px;display:flex;flex-direction:column;align-items:center;text-align:center}
.orb{width:200px;height:200px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#5E6B6A,#202423);position:relative;box-shadow:0 0 0 14px rgba(31,77,63,.12)}
.orb span{position:absolute;left:50%;top:50%;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:radial-gradient(circle,#FFD3A6,#E98A54 45%,rgba(201,103,63,0) 72%);box-shadow:0 0 50px 14px rgba(233,138,84,.4)}
.cta h2{margin-top:44px;font-size:62px}
.steps{margin-top:40px;width:100%;display:flex;flex-direction:column;gap:16px}
.st{display:flex;align-items:center;gap:22px;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:24px 30px;text-align:left}
.st i{font-style:normal;flex:none;width:52px;height:52px;border-radius:50%;background:var(--green);color:#fff;font-weight:700;font-size:28px;display:flex;align-items:center;justify-content:center}
.st span{font-size:32px;font-weight:500}.st b{font-weight:700}
.url{margin-top:36px;font-family:'Noto Serif KR',serif;font-size:50px;font-weight:900;color:var(--green)}
.small{margin-top:14px;font-size:26px;line-height:1.55;color:var(--sub)}
""", num=8)

# REELS
rc = """
body{background:radial-gradient(120% 80% at 70% 15%,#3A3A37 0%,#232321 50%,#121211 100%);color:#F6F1E6}
.top{top:140px}.foot{bottom:300px}
.c{position:absolute;left:80px;right:80px;top:330px;bottom:420px;display:flex;flex-direction:column;justify-content:center}
.big{font-family:'Noto Serif KR',serif;font-weight:900;font-size:100px;line-height:1.22;letter-spacing:-.03em}
.big span{color:#F0A57C}
.mid{font-size:50px;line-height:1.55;font-weight:500;color:#D9D4C8;margin-top:40px}.mid b{color:#fff;font-weight:700}
.pill{display:inline-block;align-self:flex-start;padding:14px 34px;border-radius:999px;border:2px solid rgba(240,165,124,.6);color:#F0A57C;font-size:40px;font-weight:700;margin-bottom:34px}
.hj{font-family:'Noto Serif KR',serif;font-weight:900;color:#F0A57C;font-size:180px;line-height:1}
"""
R = dict(W=1080, H=1920, total=6, dark=True, label="명리 교육")
for i,b in enumerate([
 '<div class="c"><div class="big">겉은 차가운데<br><span>속은 여린</span><br>사람의 사주</div></div>',
 '<div class="c"><span class="pill">이런 말 들어봤다면</span><div class="big" style="font-size:88px">"처음엔<br>무서운 줄<br>알았어"</div><div class="mid">근데 알고 보면 <b>제일 여린</b> 사람</div></div>',
 '<div class="c"><span class="pill">겉 · 천간</span><div class="hj">庚 辛<br>壬 癸</div><div class="mid">金·水 일간 + 식상이 약하면<br>마음이 있어도 <b>표현이 서툴러</b><br>차가워 보이기 쉬워요</div></div>',
 '<div class="c"><span class="pill">속 · 지장간</span><div class="hj" style="font-size:150px">午 → 丙 丁</div><div class="mid">지지 안에 숨은 <b>火</b>는<br>가까운 사람에게만 보이는<br><b>온기</b>로 읽어요</div></div>',
 '<div class="c"><div class="big" style="font-size:84px">차가운 게 아니라<br><span>표현 방식이<br>다를 뿐</span></div><div class="mid">"왜 말을 안 해?"보다<br><b>말할 시간</b>을 먼저 주세요</div></div>',
 '<div class="c"><div class="big" style="font-size:88px">그 사람의<br><span>숨은 글자</span>는?</div><div class="mid">프로필 링크 → <b>무료 사주</b>로<br>일간·지지 확인</div><div class="big" style="font-size:64px;margin-top:50px;color:#F0A57C">gwiinsaju.com</div></div>',
],1):
    page(f"r{i}", b, rc, num=i, **R)
json.dump(jobs, open(f"{OUT}/_html/jobs.json","w"))
print(len(jobs))
