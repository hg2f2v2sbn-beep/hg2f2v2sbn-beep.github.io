#!/usr/bin/env python3
"""Series 05 [일주별 운명의 상대 만나는 곳] — 60일주 조회형 12장 + 릴스 프레임.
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
--no:#D9577A;--green:#0B5C49}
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
.pin{display:inline-block;position:relative;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:var(--no)}
.pin:after{content:"";position:absolute;left:50%;top:50%;width:38%;height:38%;margin:-19% 0 0 -19%;border-radius:50%;background:#fff}
.nosign{display:inline-block;position:relative;border-radius:50%;border:solid var(--no)}
.nosign:after{content:"";position:absolute;left:50%;top:50%;width:118%;height:0;border-top:solid var(--no);
transform:translate(-50%,-50%) rotate(-45deg);border-top-width:inherit}
"""
CLOVER = '<span class="clover"><i></i><i></i><i></i><i></i></span>'
TOTAL = 12
jobs = []
def page(name, body, css="", W=1080, H=1350, num=None, total=TOTAL, dark=False, label="일주별 운명의 상대 만나는 곳"):
    ov = ".top,.foot{color:#D8CFF0}.top b{color:#C9B6FF}.page{color:#fff}.brand{color:#fff}" if dark else ""
    top = f'<div class="top"><span><b>GWIIN</b> {label}</span><span class="page">{num:02d} / {total:02d}</span></div>'
    foot = f'<div class="foot"><span class="brand">{CLOVER}귀인사주</span><span>gwiinsaju.com</span></div>'
    open(f"{OUT}/_html/{name}.html", "w").write(f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
:root{{--W:{W}px;--H:{H}px}}{BASE}{ov}{css}</style></head><body>{top}{body}{foot}</body></html>""")
    jobs.append({"name": name, "w": W, "h": H, "series": "S05"})

# ---- 60일주 데이터: (일주, 한자, 일지 십성, 인연이 닿기 쉬운 곳, 그곳에서의 장면) ----
# 일지(배우자궁) 십성 + 일간 오행 성향으로 고른 '경향'. 시기 예측은 넣지 않음.
D = [
 ("갑목", "甲", "곧은 나무 · 함께 성장하는 자리에서 인연이 자라요", [
  ("갑자", "甲子", "정인", "스터디·자격증 학원", "같이 공부하다 질문 하나로 시작돼요"),
  ("갑술", "甲戌", "편재", "등산·캠핑 같은 야외 모임", "짐 들어 주다 말이 트여요"),
  ("갑신", "甲申", "편관", "회사 프로젝트·팀 업무", "같이 고생한 사람에게 마음이 가요"),
  ("갑오", "甲午", "상관", "전시·공연 끝난 뒤풀이", "감상 나누다 대화가 길어져요"),
  ("갑진", "甲辰", "편재", "출장지·처음 가 본 도시", "일로 간 곳에서 뜻밖의 인연"),
  ("갑인", "甲寅", "비견", "러닝크루·운동 동호회", "친구처럼 지내다 연인으로"),
 ]),
 ("을목", "乙", "덩굴 · 익숙한 곳에서 천천히 이어져요", [
  ("을축", "乙丑", "편재", "단골 카페·동네 가게", "자주 마주치다 인사가 대화로"),
  ("을해", "乙亥", "정인", "책 모임·글쓰기 수업", "생각이 통하는 사람에게 끌려요"),
  ("을유", "乙酉", "편관", "믿을 만한 사람의 소개", "직장 선배가 이어 준 자리"),
  ("을미", "乙未", "편재", "플리마켓·꽃 시장", "같은 취향 고르다 자연스럽게"),
  ("을사", "乙巳", "상관", "SNS 댓글·DM", "주고받던 말이 만남으로"),
  ("을묘", "乙卯", "비견", "친구의 친구 모임", "여럿이 놀다 둘만 남는 순간"),
 ]),
 ("병화", "丙", "태양 · 밝고 북적이는 곳에서 눈에 띄어요", [
  ("병자", "丙子", "정관", "결혼식·공식 행사", "차려입은 자리에서 눈이 마주쳐요"),
  ("병술", "丙戌", "식신", "맛집 투어·먹방 모임", "같이 먹다 웃음이 터지면 시작"),
  ("병신", "丙申", "편재", "여행지·페스티벌", "들뜬 분위기에서 먼저 말 걸어요"),
  ("병오", "丙午", "겁재", "경기장·응원 현장", "같은 팀 응원하다 하이파이브"),
  ("병진", "丙辰", "식신", "동아리·취미 클래스", "재미있게 놀다 정이 들어요"),
  ("병인", "丙寅", "편인", "강연·세미나", "질문 시간에 눈이 마주쳐요"),
 ]),
 ("정화", "丁", "촛불 · 조용하고 따뜻한 곳에서 불이 붙어요", [
  ("정묘", "丁卯", "편인", "북카페·독립서점", "같은 책을 집다 시작되는 인연"),
  ("정축", "丁丑", "식신", "요리·베이킹 클래스", "만든 걸 나누다 가까워져요"),
  ("정해", "丁亥", "정관", "같은 부서·같은 팀", "오래 지켜본 뒤 마음을 열어요"),
  ("정유", "丁酉", "편재", "공방·소품 숍", "섬세한 취향이 통하는 사람"),
  ("정미", "丁未", "식신", "봉사·돌봄 활동", "챙겨 주는 모습에 서로 끌려요"),
  ("정사", "丁巳", "겁재", "공모전·경쟁 프로젝트", "라이벌이 연인 되는 흐름"),
 ]),
 ("무토", "戊", "큰 산 · 오래 머문 자리에서 믿음이 쌓여요", [
  ("무진", "戊辰", "비견", "오래된 친구 모임", "알던 사람이 갑자기 달리 보여요"),
  ("무인", "戊寅", "편관", "등산·도전형 운동", "힘든 순간 손 내밀어 준 사람"),
  ("무자", "戊子", "정재", "업무 미팅·거래처", "일 잘하는 모습에 신뢰부터"),
  ("무술", "戊戌", "비견", "동네 모임·지역 커뮤니티", "가까이 사는 사람과 천천히"),
  ("무신", "戊申", "식신", "여행 모임·맛집 동행", "편하게 놀다 정드는 인연"),
  ("무오", "戊午", "정인", "학교·선후배 모임", "동기·선후배에서 시작돼요"),
 ]),
 ("기토", "己", "밭 · 일상 속 성실한 자리에서 싹터요", [
  ("기사", "己巳", "정인", "학원·자기계발 수업", "성실한 모습에 서로 끌려요"),
  ("기묘", "己卯", "편관", "회사 동료의 소개", "믿을 만한 사람이 다리를 놓아요"),
  ("기축", "己丑", "비견", "같은 일을 하는 사람들", "일 얘기하다 가까워져요"),
  ("기해", "己亥", "정재", "소개팅·지인 주선", "차분한 자리에서 오래가는 인연"),
  ("기유", "己酉", "식신", "원데이 클래스·공방", "손으로 만들다 대화가 트여요"),
  ("기미", "己未", "비견", "가족·친척의 지인", "오래 알던 관계 속에서"),
 ]),
 ("경금", "庚", "바위·쇠 · 함께 땀 흘린 곳에서 단단해져요", [
  ("경오", "庚午", "정관", "직장·공식 조직", "책임감 있는 모습에 반해요"),
  ("경진", "庚辰", "편인", "전문 분야 커뮤니티", "관심사가 깊게 겹치는 사람"),
  ("경인", "庚寅", "편재", "출장·여행·이동 중", "움직이는 곳에서 만나요"),
  ("경자", "庚子", "상관", "토론·발표 자리", "말이 통하는 순간 끌려요"),
  ("경술", "庚戌", "편인", "명상·철학 모임", "깊은 대화에서 시작돼요"),
  ("경신", "庚申", "비견", "헬스장·운동 모임", "같이 땀 흘리다 의리가 연애로"),
 ]),
 ("신금", "辛", "보석 · 취향이 빛나는 곳에서 알아봐요", [
  ("신미", "辛未", "편인", "전시·갤러리", "취향이 겹치는 사람에게 끌려요"),
  ("신사", "辛巳", "정관", "격식 있는 모임·직장", "예의 바른 첫인상이 시작"),
  ("신묘", "辛卯", "편재", "편집숍·뷰티 클래스", "꾸밈에 관심 많은 사람과"),
  ("신축", "辛丑", "편인", "조용한 스터디카페", "같은 자리 쓰다 인사를 나눠요"),
  ("신해", "辛亥", "상관", "공연장·음악 모임", "감성이 통하는 사람"),
  ("신유", "辛酉", "비견", "같은 업계 모임", "실력을 알아보는 사람과"),
 ]),
 ("임수", "壬", "바다 · 넓고 낯선 곳에서 흘러들어 와요", [
  ("임신", "壬申", "편인", "어학·해외 관련 모임", "낯선 환경에서 끌려요"),
  ("임오", "壬午", "정재", "네트워킹 파티·회식", "분위기 띄우다 눈이 맞아요"),
  ("임진", "壬辰", "편관", "큰 조직·대형 프로젝트", "리더십을 보여 줄 때 다가와요"),
  ("임인", "壬寅", "식신", "바닷가·즉흥 여행지", "계획 없이 떠난 곳에서"),
  ("임자", "壬子", "겁재", "친구 생일파티·밤 모임", "여럿 속에서 둘이 통해요"),
  ("임술", "壬戌", "편관", "온라인 커뮤니티", "오래 대화하다 만나 보는 인연"),
 ]),
 ("계수", "癸", "빗물 · 조용히 스며드는 곳에서 시작돼요", [
  ("계유", "癸酉", "편인", "독서·심리 모임", "마음 얘기를 나누다 가까워져요"),
  ("계미", "癸未", "편관", "업무 협업·같은 팀", "묵묵히 도와준 사람에게"),
  ("계사", "癸巳", "정재", "동네 산책길·단골 가게", "일상에서 자주 마주치다"),
  ("계묘", "癸卯", "식신", "디저트 카페·브런치", "소소한 취향이 맞는 사람"),
  ("계축", "癸丑", "편관", "연구·스터디 모임", "진지한 대화에서 시작돼요"),
  ("계해", "癸亥", "겁재", "음악 앱·새벽 감성 SNS", "같은 노래를 좋아하다"),
 ]),
]
assert len(D) == 10 and all(len(x[3]) == 6 for x in D)

page("01", """
<div class="sign"><span class="pin"></span></div>
<div class="cv">
<div class="brk">[일주별]</div>
<div class="title">운명의 상대<br>만나는 곳</div>
<div class="hook">솔로라면,<br><b>여기부터 가 봐요</b></div>
<div class="go">넘겨서 내 일주 찾기 →</div>
</div>
""", """
body{background:radial-gradient(110% 80% at 80% 10%,#FFFFFF 0%,#F1EBFA 45%,#E2D7F4 100%)}
.sign{position:absolute;right:120px;top:170px}
.sign .pin{width:200px;height:200px;box-shadow:-20px 30px 70px rgba(217,87,122,.28)}
.cv{position:absolute;left:64px;right:64px;bottom:150px}
.brk{display:inline-block;padding:10px 28px;border-radius:14px;background:var(--pur);color:#fff;font-size:44px;font-weight:700}
.title{margin-top:30px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:116px;line-height:1.16;letter-spacing:-.04em}
.hook{margin-top:40px;font-size:46px;line-height:1.45;font-weight:500;color:var(--sub)}
.hook b{color:var(--no);font-weight:900}
.go{margin-top:46px;display:inline-block;padding:20px 36px;border-radius:999px;background:#fff;border:2px solid var(--line);font-size:34px;font-weight:700;color:var(--pur)}
""", num=1)

LIST_CSS = """
.hd{display:flex;align-items:flex-end;gap:20px;padding-bottom:8px}
.hd .hj{font-family:'Noto Serif KR',serif;font-weight:900;font-size:78px;line-height:1;color:var(--pur)}
.hd h2{font-family:'Noto Serif KR',serif;font-weight:900;font-size:52px;line-height:1.1;letter-spacing:-.02em}
.hd p{font-size:26px;color:var(--sub);margin-top:8px;font-weight:500}
.rows{display:flex;flex-direction:column;gap:10px;margin-top:6px}
.r{display:flex;align-items:center;gap:22px;background:var(--card);border-radius:22px;padding:15px 26px;box-shadow:0 2px 0 var(--line)}
.id{flex:none;width:132px;text-align:center}
.id b{display:block;font-size:38px;font-weight:900;letter-spacing:-.02em}
.id span{display:block;font-family:'Noto Serif KR',serif;font-size:22px;color:var(--sub);margin-top:2px}
.id em{display:inline-block;margin-top:6px;font-style:normal;font-size:19px;font-weight:700;color:var(--pur);background:var(--pur2);border-radius:999px;padding:2px 12px}
.tx{flex:1;min-width:0;border-left:2px solid var(--pur2);padding-left:22px}
.say{display:flex;align-items:center;gap:14px;font-size:34px;font-weight:900;color:var(--ink);line-height:1.3}
.say .pin{flex:none;width:24px;height:24px;margin-left:4px}
.alt{margin-top:6px;font-size:27px;line-height:1.4;color:var(--sub);font-weight:500}
"""
for i, (kname, hj, trait, rows) in enumerate(D):
    tn, tl = trait.split(" · ")
    rs = "".join(f'''<div class="r"><div class="id"><b>{a}</b><span>{h}</span><em>{t}</em></div>
<div class="tx"><div class="say"><span class="pin"></span>{s}</div><div class="alt">{alt}</div></div></div>'''
                 for a, h, t, s, alt in rows)
    page(f"{i+2:02d}", f'''<div class="wrap"><div class="hd"><div class="hj">{hj}</div>
<div><h2>{kname} 일주</h2><p>{tn} · {tl}</p></div></div><div class="rows">{rs}</div></div>''', LIST_CSS, num=i+2)

page("12", """
<div class="cta">
<h2>내 일주,<br><em>모르겠다면?</em></h2>
<div class="steps">
<div class="st"><i>1</i><span><b>프로필 링크</b> 누르고</span></div>
<div class="st"><i>2</i><span><b>생년월일</b>만 넣으면</span></div>
<div class="st"><i>3</i><span>일주를 <b>무료</b>로 바로 확인</span></div>
</div>
<div class="url">gwiinsaju.com</div>
<div class="tagline">💬 솔로 친구 태그해서 <b>"여기 같이 가자"</b> 하기</div>
<p class="small">일주는 사주 여덟 글자 중 두 글자예요. 인연이 닿기 쉬운 '분위기'를 본 것이지<br>만남을 정해 주는 건 아니니, 새로운 곳에 가 볼 계기로 참고해 주세요.</p>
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

rc = """
body{background:radial-gradient(120% 80% at 70% 12%,#4A3878 0%,#2A2047 50%,#17112A 100%);color:#fff}
.top{top:140px}.foot{bottom:300px}
.c{position:absolute;left:80px;right:80px;top:330px;bottom:420px;display:flex;flex-direction:column;justify-content:center}
.big{font-family:'Noto Serif KR',serif;font-weight:900;font-size:104px;line-height:1.2;letter-spacing:-.03em}
.big span{color:#FF8FA3}
.mid{font-size:50px;line-height:1.5;font-weight:500;color:#D8CFF0;margin-top:40px}.mid b{color:#fff;font-weight:700}
.pill{display:inline-block;align-self:flex-start;padding:14px 34px;border-radius:999px;background:#6A4BB0;color:#fff;font-size:44px;font-weight:700;margin-bottom:34px}
.q{font-size:80px;font-weight:900;color:#FF8FA3;line-height:1.3}
.c>.pin{width:120px;height:120px;margin:0 0 60px 20px;background:#FF8FA3}
.c>.pin:after{background:#2A2047}
"""
R = dict(W=1080, H=1920, total=6, dark=True, label="일주별 운명의 상대 만나는 곳")
for i, b in enumerate([
 '<div class="c"><span class="pin"></span><div class="big">솔로라면<br><span>여기부터</span><br>가 봐요</div></div>',
 '<div class="c"><span class="pill">갑인 일주라면</span><div class="q">러닝크루·<br>운동 동호회</div><div class="mid">친구처럼 지내다 <b>연인으로</b></div></div>',
 '<div class="c"><span class="pill">병신 일주라면</span><div class="q">여행지·<br>페스티벌</div><div class="mid">들뜬 분위기에서 <b>먼저 말 걸어요</b></div></div>',
 '<div class="c"><span class="pill">계묘 일주라면</span><div class="q">디저트 카페·<br>브런치</div><div class="mid">소소한 <b>취향</b>이 맞는 사람</div></div>',
 '<div class="c"><div class="big" style="font-size:88px">60일주 전부<br><span>인연 닿는 곳</span><br>정리했어요</div><div class="mid">게시물 넘겨서<br><b>내 일주</b> 찾아보세요</div></div>',
 '<div class="c"><div class="big" style="font-size:88px">일주 모르면?</div><div class="mid">프로필 링크 → <b>생년월일</b>만 넣으면<br>무료로 바로 확인</div><div class="big" style="font-size:66px;margin-top:50px;color:#C9B6FF">gwiinsaju.com</div></div>',
], 1):
    page(f"r{i}", b, rc, num=i, **R)
json.dump(jobs, open(f"{OUT}/_html/jobs.json", "w"))
print(len(jobs))
