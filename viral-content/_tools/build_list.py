import runpy,sys,os,json
REPO='/home/user/hg2f2v2sbn-beep.github.io/viral-content'
FONTS="/tmp/claude-0/s/142607524212/scratchpad/fonts"
OUT=sys.argv[1]; os.makedirs(OUT+'/_html',exist_ok=True)
FONT_CSS="".join(f"@font-face{{font-family:'{f}';font-weight:{w};src:url('file://{FONTS}/{f.replace(' ','')}-{w}.ttf');}}" for f in("Noto Serif KR","Noto Sans KR") for w in(400,500,700,900) if os.path.exists(f"{FONTS}/{f.replace(' ','')}-{w}.ttf"))
E4="🤔 🗑️ 🎒 🤐 🏗️ ⚖️ 😮‍💨 💭 💔 🙄 😤 🧍 🎩 🎁 💥 👑 😐 🙉 🥀 🤷 🚪 🔍 🫸 🥊 🪨 📏 💸 😩 🗣️ 🙊 👂 ⏳ 🐢 🪙 🧾 🤏 🙋 🧱 🧮 🔪 🌀 🍚 🫥 ✋ 💅 🌑 🗡️ 😪 ☁️ 🎭 🏋️ 🆕 📍 🔓 🧐 😶 ➗ 🍼 🌧️ 🏃".split()
E5="📚 ⛺ 💼 🎨 ✈️ 🏃 ☕ 📖 🤝 💐 📱 👯 💒 🍜 🎡 ⚽ 🎸 🎤 📕 🧁 🏢 🧶 🤲 🏆 🍻 ⛰️ 📊 🏘️ 🍱 🎓 ✏️ 👔 🛠️ 💌 🏺 👨‍👩‍👧 🏛️ 🔬 🚄 🎙️ 🧘 🏋️ 🖼️ 🥂 🛍️ 💻 🎧 💎 🌏 🎉 🏙️ 🌊 🎂 💬 🔮 🫶 🌿 🍰 🧪 🎵".split()
S='甲乙丙丁戊己庚辛壬癸';B='子丑寅卯辰巳午未申酉戌亥'
CFG={'S04':('build_s04.py',E4,'일주별 절대 하면 안 되는 말',lambda s:f'"{s}"'),
     'S05':('build_s05.py',E5,'일주별 운명의 상대 만나는 곳',lambda s:s),
     'S06':('build_s06.py',None,'일주별 사람들이 나한테 끌리는 진짜 이유',lambda s:s),
     'S07':('build_s07.py',None,'일주별 첫인상 vs 친해지면',lambda s:s),
     'S08':('build_s08.py',None,'일주별 마음 식었을 때 하는 행동',lambda s:s),
     'S09':('build_s09.py',None,'일주별 짝사랑할 때 하는 행동',lambda s:s),
     'S10':('build_s10.py',None,'일주별 미련 남았을 때 하는 행동',lambda s:s),
     'S11':('build_s11.py',None,'일주별 외로울 때 하는 행동',lambda s:s),
     'S12':('build_s12.py',None,'일주별 텅장 되는 이유',lambda s:s),
     'S13':('build_s13.py',None,'일주별 잠들기 전에 하는 생각',lambda s:s),
     'S14':('build_s14.py',None,'일주별 스트레스 풀 때 하는 행동',lambda s:s),
     'S15':('build_s15.py',None,'일주별 데이트할 때 속마음',lambda s:s),
     'S16':('build_s16.py',None,'일주별 칭찬받으면 하는 반응',lambda s:s),
     'S17':('build_s17.py',None,'일주별 2027년 꼭 버려야 할 습관',lambda s:s),
     'S18':('build_s18.py',None,'일주별 놓치면 후회하는 이유',lambda s:s),
     'S19':('build_s19.py',None,'일주별 동성한테 인기 많은 이유',lambda s:s),
     'S20':('build_s20.py',None,'일주별 은근 기 센 포인트',lambda s:s),
     'S21':('build_s21.py',None,'일주별 나이 들수록 빛나는 이유',lambda s:s),
     'S22':('build_s22.py',None,'일주별 돈 버는 재능',lambda s:s),
     'S23':('build_s23.py',None,'일주별 사랑받는다고 느끼는 순간',lambda s:s),
     'S24':('build_s24.py',None,'일주별 눈물 터지는 순간',lambda s:s),
     'S25':('build_s25.py',None,'일주별 설레는 포인트',lambda s:s),
     'S26':('build_s26.py',None,'일주별 숨겨진 반전 매력',lambda s:s),
     'S27':('build_s27.py',None,'일주별 무시당했다고 느끼는 순간',lambda s:s),
     'S28':('build_s28.py',None,'일주별 연애 초반 vs 3년 차',lambda s:s),
     'S29':('build_s29.py',None,'일주별 연말 모임에서 하는 행동',lambda s:s),
     'S30':('build_s30.py',None,'일주별 회사에서 듣는 별명',lambda s:s),
     'S31':('build_s31.py',None,'일주별 카톡 프사 스타일',lambda s:s),
     'S32':('build_s32.py',None,'일주별 연애할 때 제일 귀여운 순간',lambda s:s),
     'S52':('build_s52.py',None,'일주별 서운할 때 티 내는 법',lambda s:s)}
IG=os.environ.get('LAYOUT')=='ig'  # 인스타 피드 4:5 (1080x1350, 20일주 x 3장)
RL=os.environ.get('LAYOUT')=='reels'  # 릴스 안전영역: 아래 330px·오른쪽 150px 비움
H,PER=(1350,20) if IG else (1920,30) if RL else (1920,30)
ONLY=sys.argv[2:]  # 예: python3 build_list.py OUT S06
jobs=[]
RLCSS='h1{top:150px!important}.pg{top:246px!important}.wrap{top:292px!important;bottom:150px!important}.l{line-height:1.2!important}.ft{font-size:36px!important;font-family:Noto Sans KR,Noto Color Emoji,sans-serif!important;font-weight:700!important;color:#5B47C9!important}'
for ser,(bf,EM,title,fmt) in CFG.items():
  if ONLY and ser not in ONLY: continue
  sys.argv=['x','/tmp/claude-0/s/142607524212/scratchpad/list/tmp']
  D=runpy.run_path(f'{REPO}/_tools/{bf}')['D']
  if EM is None: EM=[r[4] for _,_,_,rows in D for r in rows]
  assert len(EM)==60,(ser,len(EM))
  m={}; k=0
  for _,_,_,rows in D:
    for a,h,t,s,alt in rows: m[h]=(a,EM[k],fmt(s)); k+=1
  order=[S[i%10]+B[i%12] for i in range(60)]
  NP=60//PER
  for part in range(NP):
    seg=order[part*PER:part*PER+PER]
    lines="".join(f'<div class="l"><b>{m[h][0]}</b><span class="d">-</span><span class="e">{m[h][1]}</span><span class="t">{m[h][2]}</span></div>' for h in seg)
    name=f'{ser}_list{"_ig" if IG else "_reels" if RL else ""}_{part+1}'
    html=f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>{FONT_CSS}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:{H}px;background:linear-gradient(180deg,#fff 0%,#fff 70%,#F4F0FB 100%);font-family:'Noto Sans KR','Noto Color Emoji',sans-serif;color:#1d1b26;position:relative;overflow:hidden}}
h1{{position:absolute;left:64px;right:64px;top:70px;font-weight:900;font-size:var(--tf,62px);letter-spacing:-.03em;line-height:1.2}}
.pg{{position:absolute;right:64px;top:{150 if IG else 166}px;font-size:26px;color:#8a83a3;font-weight:700}}
.wrap{{position:absolute;left:64px;right:40px;top:{190 if IG else 210}px;bottom:{120 if IG else 130}px;display:flex;flex-direction:column;justify-content:space-between}}
.l{{display:flex;align-items:center;font-size:40px;line-height:1.3;white-space:nowrap}}
.l b{{color:#5B47C9;font-weight:900;width:92px;flex:none}}
.d{{color:#5B47C9;margin:0 14px 0 6px}}.e{{width:58px;flex:none;font-family:'Noto Color Emoji'}}
.t{{font-weight:500}}
.ft{{position:absolute;right:64px;bottom:{48 if IG else 60}px;font-family:'Noto Serif KR',serif;font-weight:900;font-size:38px;color:#7A70A8}}
{RLCSS if RL else ''}</style></head><body style="--tf:{'54px' if len(title)>20 else '62px'}"><h1>[{title}]</h1><div class="pg">{part+1} / {NP} · {m[seg[0]][0]}~{m[seg[-1]][0]}</div>
<div class="wrap">{lines}</div><div class="ft">{'🍀 귀인사주 프로필 링크에서 일주 확인 가능 (무료)' if RL else '🍀 귀인사주 gwiinsaju.com'}</div></body></html>"""
    open(f'{OUT}/_html/{name}.html','w').write(html); jobs.append(name)
json.dump(jobs,open(f'{OUT}/_html/jobs.json','w')); print(jobs)
