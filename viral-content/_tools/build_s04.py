#!/usr/bin/env python3
"""Series 04 [일주별 절대 하면 안 되는 말] — 60일주 조회형 12장 + 릴스 프레임.
Theme: 연보라 배경 · 흰 카드 · 보라 강조 (S04-S06_기획.md 고정 구성)."""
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
:root{--bg:#EEE8F7;--card:#FFFFFF;--ink:#221B33;--sub:#5F5873;--pur:#6A4BB0;--pur2:#EFE9FA;--line:#DCD2EE;
--no:#C2415B;--green:#0B5C49}
body{width:var(--W);height:var(--H);font-family:'Noto Sans KR',sans-serif;color:var(--ink);background:var(--bg);
overflow:hidden;position:relative;word-break:keep-all;-webkit-font-smoothing:antialiased}
.top{position:absolute;top:52px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center;
font-size:24px;letter-spacing:.1em;color:var(--sub);font-weight:500}
.top b{color:var(--pur);font-weight:700}
.foot{position:absolute;bottom:46px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center;font-size:24px;color:var(--sub)}
.brand{display:flex;align-items:center;gap:12px;font-weight:700;color:var(--green);letter-spacing:.04em;font-size:26px}
.clover{width:30px;height:30px;position:relative}
.clover i{position:absolute;width:15px;height:15px;background:#3E9A4F}
.clover i:nth-child(1){left:0;top:0;border-radius:50% 50% 0 50%}.clover i:nth-child(2){right:0;top:0;border-radius:50% 50% 50% 0}
.clover i:nth-child(3){left:0;bottom:0;border-radius:50% 0 50% 50%}.clover i:nth-child(4){right:0;bottom:0;border-radius:0 50% 50% 50%}
.page{font-weight:700;letter-spacing:.08em;color:var(--ink)}
.wrap{position:absolute;left:64px;right:64px;top:118px;bottom:112px;display:flex;flex-direction:column}
.wrap>*{flex-shrink:0}
.nosign{display:inline-block;position:relative;border-radius:50%;border:solid var(--no)}
.nosign:after{content:"";position:absolute;left:50%;top:50%;width:118%;height:0;border-top:solid var(--no);
transform:translate(-50%,-50%) rotate(-45deg);border-top-width:inherit}
"""
CLOVER = '<span class="clover"><i></i><i></i><i></i><i></i></span>'
TOTAL = 12
jobs = []
def page(name, body, css="", W=1080, H=1350, num=None, total=TOTAL, dark=False, label="일주별 절대 하면 안 되는 말"):
    ov = ".top,.foot{color:#D8CFF0}.top b{color:#C9B6FF}.page{color:#fff}.brand{color:#fff}" if dark else ""
    top = f'<div class="top"><span><b>GWIIN</b> {label}</span><span class="page">{num:02d} / {total:02d}</span></div>'
    foot = f'<div class="foot"><span class="brand">{CLOVER}귀인사주</span><span>gwiinsaju.com</span></div>'
    open(f"{OUT}/_html/{name}.html", "w").write(f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
:root{{--W:{W}px;--H:{H}px}}{BASE}{ov}{css}</style></head><body>{top}{body}{foot}</body></html>""")
    jobs.append({"name": name, "w": W, "h": H, "series": "S04"})

# ---- 60일주 데이터: (일주 한글, 한자, 일지 십성, 하면 안 되는 말, 대신 이렇게) ----
# 일지 십성은 일지 본기 기준 (검수표는 S04_전체콘텐츠.md 5장).
D = [
 ("갑목", "甲", "곧은 나무 · 자존심을 꺾는 말에 바로 닫혀요", [
  ("갑자", "甲子", "정인", "그걸 아직도 고민해?", "생각할 시간을 먼저 주세요"),
  ("갑술", "甲戌", "편재", "그거 다 쓸데없는 짓이야", "\"그거 어떻게 하는 거야?\" 하고 물어 주세요"),
  ("갑신", "甲申", "편관", "넌 책임감이 없어", "이미 짊어진 짐부터 알아봐 주세요"),
  ("갑오", "甲午", "상관", "말 좀 가려서 해", "\"무슨 뜻이었어?\" 하고 끝까지 들어 주세요"),
  ("갑진", "甲辰", "편재", "또 일 벌이려고?", "\"계획 들어 볼게\"가 먼저예요"),
  ("갑인", "甲寅", "비견", "누구는 안 그러던데", "남과 비교하지 말고 그 사람 방식을 인정해 주세요"),
 ]),
 ("을목", "乙", "덩굴 · 관계를 흔드는 말에 오래 아파해요", [
  ("을축", "乙丑", "편재", "그게 뭐가 어렵다고", "꼼꼼히 챙긴 수고를 알아봐 주세요"),
  ("을해", "乙亥", "정인", "생각이 너무 많아", "\"천천히 말해도 돼\"라고 해 주세요"),
  ("을유", "乙酉", "편관", "너한테 실망이야", "결과 말고 애쓴 과정을 짚어 주세요"),
  ("을미", "乙未", "편재", "그건 네 생각이고", "\"그렇게 볼 수도 있겠다\"로 시작해 주세요"),
  ("을사", "乙巳", "상관", "왜 이렇게 예민해?", "\"내가 뭘 놓쳤어?\" 하고 물어 주세요"),
  ("을묘", "乙卯", "비견", "너 혼자선 못 하잖아", "\"같이 하자\"가 훨씬 잘 통해요"),
 ]),
 ("병화", "丙", "태양 · 무시당하는 느낌에 가장 크게 식어요", [
  ("병자", "丙子", "정관", "너 체면만 차리지?", "지키려는 약속을 먼저 믿어 주세요"),
  ("병술", "丙戌", "식신", "그렇게 퍼 주니까 호구지", "\"덕분에 고마워\"로 돌려주세요"),
  ("병신", "丙申", "편재", "생각 없이 또 저질렀네", "\"이번엔 어떤 그림이야?\" 하고 물어 주세요"),
  ("병오", "丙午", "겁재", "너만 잘났어?", "열정을 꺾지 말고 같은 편이 되어 주세요"),
  ("병진", "丙辰", "식신", "그게 뭐가 재밌어", "웃겨 줄 때 같이 웃어 주는 게 최고예요"),
  ("병인", "丙寅", "편인", "그거 아무도 관심 없어", "새 아이디어에 한 번은 귀 기울여 주세요"),
 ]),
 ("정화", "丁", "촛불 · 정성을 몰라주는 말에 조용히 꺼져요", [
  ("정묘", "丁卯", "편인", "넌 너무 감성적이야", "느낀 걸 말할 때 판단 없이 들어 주세요"),
  ("정축", "丁丑", "식신", "그거 해서 뭐 해", "꾸준히 해 온 걸 알아봐 주세요"),
  ("정해", "丁亥", "정관", "됐어, 신경 꺼", "\"신경 써 줘서 고마워\"가 먼저예요"),
  ("정유", "丁酉", "편재", "그런 디테일 아무도 안 봐", "작은 정성을 콕 집어 칭찬해 주세요"),
  ("정미", "丁未", "식신", "그만 챙겨, 부담스러워", "부담되면 \"이 정도면 충분해\"라고 부드럽게"),
  ("정사", "丁巳", "겁재", "넌 꼭 이겨야 속이 풀리지?", "승부 대신 \"네 말도 일리 있어\"부터"),
 ]),
 ("무토", "戊", "큰 산 · 믿음을 의심하는 말에 마음을 닫아요", [
  ("무진", "戊辰", "비견", "고집 좀 그만 부려", "\"왜 그렇게 생각했어?\" 하고 이유를 물어 주세요"),
  ("무인", "戊寅", "편관", "넌 융통성이 없어", "지키려는 원칙이 뭔지 먼저 들어 주세요"),
  ("무자", "戊子", "정재", "돈 얘기 좀 그만해", "현실을 챙기는 마음으로 받아 주세요"),
  ("무술", "戊戌", "비견", "답답해 죽겠네", "\"네 속도대로 해도 돼\"라고 해 주세요"),
  ("무신", "戊申", "식신", "말만 번지르르하지", "해낸 일 하나를 구체적으로 짚어 주세요"),
  ("무오", "戊午", "정인", "네가 뭘 안다고", "\"네 생각은 어때?\" 하고 의견을 물어 주세요"),
 ]),
 ("기토", "己", "밭 · 챙긴 마음을 깎는 말에 서운함이 쌓여요", [
  ("기사", "己巳", "정인", "어차피 내 말 안 듣잖아", "한 번 들은 조언을 기억해 주세요"),
  ("기묘", "己卯", "편관", "그것도 못 참아?", "\"많이 참았구나\"가 먼저예요"),
  ("기축", "己丑", "비견", "왜 이렇게 느려", "기다려 준 만큼 단단하게 돌아와요"),
  ("기해", "己亥", "정재", "쪼잔하게 굴지 마", "아끼는 이유를 먼저 물어 주세요"),
  ("기유", "己酉", "식신", "하나하나 따지지 마", "꼼꼼함 덕에 막은 실수를 알아봐 주세요"),
  ("기미", "己未", "비견", "너 은근 속 좁다", "서운한 게 뭐였는지 직접 물어봐 주세요"),
 ]),
 ("경금", "庚", "바위·쇠 · 의리를 건드리는 말에 단칼에 정리해요", [
  ("경오", "庚午", "정관", "네가 뭔데 나서", "\"앞장서 줘서 든든해\"라고 해 주세요"),
  ("경진", "庚辰", "편인", "그거 다 핑계야", "이유부터 끝까지 들어 주세요"),
  ("경인", "庚寅", "편재", "결국 너 좋자고 한 거지?", "같이 챙겨 준 걸 먼저 인정해 주세요"),
  ("경자", "庚子", "상관", "말투 좀 고쳐", "날카로운 말 뒤의 진심을 물어 주세요"),
  ("경술", "庚戌", "편인", "그건 네 착각이야", "\"그렇게 느꼈구나\"로 받아 주세요"),
  ("경신", "庚申", "비견", "의리가 밥 먹여 주냐", "지켜 준 의리를 기억한다고 말해 주세요"),
 ]),
 ("신금", "辛", "보석 · 자존심을 긁는 말을 오래 기억해요", [
  ("신미", "辛未", "편인", "별것도 아닌 걸로 왜 그래", "\"그게 마음에 걸렸구나\"라고 해 주세요"),
  ("신사", "辛巳", "정관", "그렇게 할 거면 하지 마", "잘한 부분부터 짚고 고칠 점은 짧게"),
  ("신묘", "辛卯", "편재", "까다롭게 좀 굴지 마", "취향을 맞춰 준 순간을 기억해 주세요"),
  ("신축", "辛丑", "편인", "속을 모르겠어, 음침해", "말 꺼낼 때까지 조용히 기다려 주세요"),
  ("신해", "辛亥", "상관", "말이 너무 날카로워", "솔직하게 말해 준 용기를 먼저 받아 주세요"),
  ("신유", "辛酉", "비견", "대충 좀 해, 피곤하게", "완성도에 들인 공을 알아봐 주세요"),
 ]),
 ("임수", "壬", "바다 · 묶어 두는 말에 멀리 떠나요", [
  ("임신", "壬申", "편인", "뜬구름 좀 그만 잡아", "큰 그림을 끝까지 들어 주세요"),
  ("임오", "壬午", "정재", "넌 진지할 때가 없어", "가벼운 말 속 배려를 알아봐 주세요"),
  ("임진", "壬辰", "편관", "네가 다 할 수 있을 것 같아?", "\"필요하면 말해\"로 옆에 있어 주세요"),
  ("임인", "壬寅", "식신", "또 새로운 거야? 하나나 끝내", "새 시작을 먼저 응원해 주세요"),
  ("임자", "壬子", "겁재", "어디서 뭐 하는지 다 말해", "믿고 기다려 주면 스스로 돌아와요"),
  ("임술", "壬戌", "편관", "속 좀 보여 줘, 답답해", "재촉하지 말고 편한 자리를 만들어 주세요"),
 ]),
 ("계수", "癸", "빗물 · 감정을 가볍게 여기는 말에 깊이 스며들어요", [
  ("계유", "癸酉", "편인", "그렇게 따지면 피곤하게 살아", "\"꼼꼼하게 봐 줘서 고마워\"라고 해 주세요"),
  ("계미", "癸未", "편관", "왜 꿍해 있어, 그냥 말해", "\"말하고 싶을 때 말해\"라고 해 주세요"),
  ("계사", "癸巳", "정재", "계산 좀 그만해", "미리 챙겨 준 덕분이라고 말해 주세요"),
  ("계묘", "癸卯", "식신", "애처럼 굴지 마", "솔직한 감정 표현을 귀엽게 받아 주세요"),
  ("계축", "癸丑", "편관", "너 왜 이렇게 어두워", "조용한 시간도 그 사람의 방식이에요"),
  ("계해", "癸亥", "겁재", "또 혼자 사라지려고?", "\"쉬고 와, 기다릴게\"라고 해 주세요"),
 ]),
]
assert len(D) == 10 and all(len(x[3]) == 6 for x in D)

# 01 COVER
page("01", """
<div class="sign"><span class="nosign"></span></div>
<div class="cv">
<div class="brk">[일주별]</div>
<div class="title">절대<br>하면 안 되는 말</div>
<div class="hook">이 말 하면 그 사람 마음,<br><b>바로 닫혀요</b></div>
<div class="go">넘겨서 그 사람 일주 찾기 →</div>
</div>
""", """
body{background:radial-gradient(110% 80% at 80% 10%,#FFFFFF 0%,#F1EBFA 45%,#E2D7F4 100%)}
.sign{position:absolute;right:70px;top:150px}
.sign .nosign{width:250px;height:250px;border-width:26px;background:rgba(255,255,255,.7);box-shadow:0 30px 80px rgba(106,75,176,.18)}
.cv{position:absolute;left:64px;right:64px;bottom:150px}
.brk{display:inline-block;padding:10px 28px;border-radius:14px;background:var(--pur);color:#fff;font-size:44px;font-weight:700;letter-spacing:.02em}
.title{margin-top:30px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:116px;line-height:1.16;letter-spacing:-.04em;color:var(--ink)}
.hook{margin-top:40px;font-size:46px;line-height:1.45;font-weight:500;color:var(--sub)}
.hook b{color:var(--no);font-weight:900}
.go{margin-top:46px;display:inline-block;padding:20px 36px;border-radius:999px;background:#fff;border:2px solid var(--line);font-size:34px;font-weight:700;color:var(--pur)}
""", num=1)

# 02~11 일간별
LIST_CSS = """
.hd{display:flex;align-items:flex-end;gap:20px;padding-bottom:8px}
.hd .hj{font-family:'Noto Serif KR',serif;font-weight:900;font-size:78px;line-height:1;color:var(--pur)}
.hd h2{font-family:'Noto Serif KR',serif;font-weight:900;font-size:52px;line-height:1.1;letter-spacing:-.02em}
.hd p{font-size:26px;color:var(--sub);margin-top:8px;font-weight:500}
.rows{display:flex;flex-direction:column;gap:10px;margin-top:6px}
.r{display:flex;align-items:center;gap:22px;background:var(--card);border-radius:22px;padding:15px 26px;box-shadow:0 2px 0 var(--line)}
.id{flex:none;width:132px;text-align:center}
.id b{display:block;font-size:38px;font-weight:900;color:var(--ink);letter-spacing:-.02em}
.id span{display:block;font-family:'Noto Serif KR',serif;font-size:22px;color:var(--sub);margin-top:2px}
.id em{display:inline-block;margin-top:6px;font-style:normal;font-size:19px;font-weight:700;color:var(--pur);background:var(--pur2);border-radius:999px;padding:2px 12px}
.tx{flex:1;min-width:0;border-left:2px solid var(--pur2);padding-left:22px}
.say{display:flex;align-items:center;gap:12px;font-size:33px;font-weight:900;color:var(--no);line-height:1.3}
.say .nosign{flex:none;width:28px;height:28px;border-width:4px}
.alt{margin-top:6px;font-size:26px;line-height:1.4;color:var(--sub);font-weight:500}
.alt b{color:var(--green);font-weight:700}
"""
for i, (kname, hj, trait, rows) in enumerate(D):
    tn, tl = trait.split(" · ")
    rs = "".join(f'''<div class="r"><div class="id"><b>{a}</b><span>{h}</span><em>{t}</em></div>
<div class="tx"><div class="say"><span class="nosign"></span>"{s}"</div><div class="alt"><b>대신</b> {alt}</div></div></div>'''
                 for a, h, t, s, alt in rows)
    page(f"{i+2:02d}", f'''<div class="wrap"><div class="hd"><div class="hj">{hj}</div>
<div><h2>{kname} 일주</h2><p>{tn} · {tl}</p></div></div><div class="rows">{rs}</div></div>''', LIST_CSS, num=i+2)

# 12 CTA
page("12", """
<div class="cta">
<h2>그 사람 일주,<br><em>모르겠다면?</em></h2>
<div class="steps">
<div class="st"><i>1</i><span><b>프로필 링크</b> 누르고</span></div>
<div class="st"><i>2</i><span><b>생년월일</b>만 넣으면</span></div>
<div class="st"><i>3</i><span>일주를 <b>무료</b>로 바로 확인</span></div>
</div>
<div class="url">gwiinsaju.com</div>
<div class="tagline">💬 애인한테 보내고 <b>"이 말 하지 마"</b> 해 주기</div>
<p class="small">일주는 사주 여덟 글자 중 두 글자예요. 같은 일주라도 사주 전체에 따라<br>다르게 나타날 수 있으니 경향으로 참고해 주세요.</p>
</div>
""", """
body{background:radial-gradient(110% 80% at 50% 0%,#FFFFFF 0%,#EEE8F7 55%,#E2D7F4 100%)}
.cta{position:absolute;left:64px;right:64px;top:150px;bottom:120px;display:flex;flex-direction:column;align-items:center;text-align:center}
.cta h2{font-family:'Noto Serif KR',serif;font-weight:900;font-size:76px;line-height:1.25;letter-spacing:-.03em}
.cta h2 em{font-style:normal;color:var(--pur)}
.steps{margin-top:48px;width:100%;display:flex;flex-direction:column;gap:16px}
.st{display:flex;align-items:center;gap:22px;background:#fff;border-radius:22px;padding:26px 32px;text-align:left;box-shadow:0 2px 0 var(--line)}
.st i{font-style:normal;flex:none;width:56px;height:56px;border-radius:50%;background:var(--pur);color:#fff;font-weight:700;font-size:30px;display:flex;align-items:center;justify-content:center}
.st span{font-size:36px;font-weight:500}.st b{font-weight:900}
.url{margin-top:42px;font-family:'Noto Serif KR',serif;font-size:58px;font-weight:900;color:var(--green)}
.tagline{margin-top:30px;font-size:34px;font-weight:500;background:#fff;border:2px dashed var(--pur);border-radius:18px;padding:18px 30px}
.tagline b{color:var(--no);font-weight:900}
.small{margin-top:auto;font-size:23px;line-height:1.55;color:var(--sub)}
""", num=12)

# REELS (보조): 훅 → 예시 3개 → 반전 → CTA
rc = """
body{background:radial-gradient(120% 80% at 70% 12%,#4A3878 0%,#2A2047 50%,#17112A 100%);color:#fff}
.top{top:140px}.foot{bottom:300px}
.c{position:absolute;left:80px;right:80px;top:330px;bottom:420px;display:flex;flex-direction:column;justify-content:center}
.big{font-family:'Noto Serif KR',serif;font-weight:900;font-size:104px;line-height:1.2;letter-spacing:-.03em}
.big span{color:#FF8FA3}
.mid{font-size:50px;line-height:1.5;font-weight:500;color:#D8CFF0;margin-top:40px}.mid b{color:#fff;font-weight:700}
.pill{display:inline-block;align-self:flex-start;padding:14px 34px;border-radius:999px;background:#6A4BB0;color:#fff;font-size:44px;font-weight:700;margin-bottom:34px}
.q{font-size:76px;font-weight:900;color:#FF8FA3;line-height:1.3}
.nosign{width:150px;height:150px;border-width:18px;margin-bottom:50px;--no:#FF8FA3}
.nosign,.nosign:after{border-color:#FF8FA3}
"""
R = dict(W=1080, H=1920, total=6, dark=True, label="일주별 하면 안 되는 말")
for i, b in enumerate([
 '<div class="c"><span class="nosign"></span><div class="big">이 말 하면<br>그 사람 마음<br><span>바로 닫혀요</span></div></div>',
 '<div class="c"><span class="pill">갑인 일주한테</span><div class="q">"누구는<br>안 그러던데"</div><div class="mid">비교하는 말이 <b>자존심</b>을 건드려요</div></div>',
 '<div class="c"><span class="pill">계해 일주한테</span><div class="q">"또 혼자<br>사라지려고?"</div><div class="mid"><b>"쉬고 와, 기다릴게"</b>가 훨씬 잘 통해요</div></div>',
 '<div class="c"><span class="pill">신유 일주한테</span><div class="q">"대충 좀 해,<br>피곤하게"</div><div class="mid">완성도에 들인 <b>공</b>을 먼저 알아봐 주세요</div></div>',
 '<div class="c"><div class="big" style="font-size:88px">60일주 전부<br><span>하면 안 되는 말</span><br>정리했어요</div><div class="mid">게시물 넘겨서<br><b>그 사람 일주</b> 찾아보세요</div></div>',
 '<div class="c"><div class="big" style="font-size:88px">일주 모르면?</div><div class="mid">프로필 링크 → <b>생년월일</b>만 넣으면<br>무료로 바로 확인</div><div class="big" style="font-size:66px;margin-top:50px;color:#C9B6FF">gwiinsaju.com</div></div>',
], 1):
    page(f"r{i}", b, rc, num=i, **R)
json.dump(jobs, open(f"{OUT}/_html/jobs.json", "w"))
print(len(jobs))
