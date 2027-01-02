#!/usr/bin/env python3
"""S33~S35 매거진형 8장 카드 (1080x1350). usage: python3 build_mag.py OUT [S33 S34 S35]"""
import os, sys, json
FONTS="/tmp/claude-0/s/142607524212/scratchpad/fonts"
FC="".join(f"@font-face{{font-family:'{f}';font-weight:{w};src:url('file://{FONTS}/{f.replace(' ','')}-{w}.ttf');}}"
           for f in("Noto Serif KR","Noto Sans KR") for w in(400,500,600,700,900) if os.path.exists(f"{FONTS}/{f.replace(' ','')}-{w}.ttf"))

THEMES={
 # name: (bg, ink, sub, accent, accent2, line, darkbg, darkink)
 'S33':dict(bg='#EFE5D6',ink='#3B2B22',sub='#6E5A4B',ac='#B5573A',ac2='#C9A96E',line='#D8C7AE',dbg='#2E221C',dink='#F3E8D8',tag='2027 신년운세 특집'),
 'S34':dict(bg='#F1ECE2',ink='#1F3A2E',sub='#5A6B60',ac='#2F5D46',ac2='#B79A62',line='#DCD4C4',dbg='#1F3A2E',dink='#F1ECE2',tag='명리학 교양 · 오행 궁합'),
 'S36':dict(bg='#F2EEE6',ink='#23403F',sub='#5E6F6C',ac='#2F6F73',ac2='#D99A5B',line='#DDD5C7',dbg='#23403F',dink='#F2EEE6',tag='궁합 · 여행 편'),
 'S37':dict(bg='#ECEEF3',ink='#1E2A44',sub='#5C667D',ac='#3B4E7A',ac2='#B8C2D6',line='#D5DAE5',dbg='#141C30',dink='#E9ECF4',tag='재회 · 새해 편'),
 'S35':dict(bg='#F6EEE8',ink='#4A1F2A',sub='#7A5A60',ac='#B4566A',ac2='#C9A96E',line='#E8D6D0',dbg='#3E1A24',dink='#F8EDE8',tag='2027 연애운 특집'),
}
EL={'목':('#5E8B62','木'),'화':('#C2614E','火'),'토':('#C29A55','土'),'금':('#A9A6A0','金'),'수':('#3F5A73','水')}

def css(t):
    return FC+f"""
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;overflow:hidden;font-family:'Noto Sans KR','Noto Color Emoji',sans-serif;color:{t['ink']};background:{t['bg']};word-break:keep-all}}
.card{{position:absolute;inset:0;padding:84px 88px 0}}
.body{{position:absolute;left:88px;right:88px;top:120px;bottom:150px;display:flex;flex-direction:column;justify-content:center}}
.body>h1:first-child{{margin-top:0}}
.nc .body{{position:static;display:block}}
.dark{{background:{t['dbg']};color:{t['dink']}}}
.top{{display:flex;justify-content:space-between;align-items:center;font-size:26px;font-weight:500;letter-spacing:.06em;color:{t['sub']}}}
.dark .top{{color:{t['ac2']}}}
.top .tg{{display:flex;align-items:center;gap:14px}}
.top .tg:before{{content:'';width:40px;height:2px;background:currentColor}}
h1{{font-family:'Noto Serif KR',serif;font-weight:700;font-size:66px;line-height:1.3;letter-spacing:-.03em;margin-top:44px}}
em{{font-style:normal}}
h1 em{{font-style:normal;color:{t['ac']}}}
.dark h1 em{{color:{t['ac2']}}}
.lead{{font-size:34px;line-height:1.62;color:{t['sub']};margin-top:30px;font-weight:400}}
.dark .lead{{color:{t['dink']};opacity:.82}}
.art{{display:flex;justify-content:center;align-items:center;margin-top:40px}}
.note{{margin-top:30px;padding:26px 32px;border-left:5px solid {t['ac2']};background:rgba(255,255,255,.45);font-size:29px;line-height:1.6;color:{t['sub']}}}
.dark .note{{background:rgba(255,255,255,.06);color:{t['dink']}}}
.ft{{position:absolute;left:88px;right:88px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-size:27px;font-weight:700;color:{t['ac']};border-top:1.5px solid {t['line']};padding-top:24px}}
.dark .ft{{color:{t['ac2']};border-color:rgba(255,255,255,.18)}}
.ft span:last-child{{font-weight:500;color:{t['sub']};font-family:'Noto Serif KR',serif;letter-spacing:.02em}}
.dark .ft span:last-child{{color:{t['dink']};opacity:.7}}
.chip{{display:inline-block;padding:10px 24px;border-radius:999px;font-size:26px;font-weight:700;letter-spacing:.04em}}
.list{{margin-top:34px;display:flex;flex-direction:column;gap:20px}}
.list#l6 div{{font-size:28px;padding:18px 26px}}
.list div{{display:flex;gap:22px;align-items:flex-start;font-size:32px;line-height:1.5;background:rgba(255,255,255,.55);border-radius:22px;padding:24px 30px}}
.list>div>b{{flex:none;width:52px;height:52px;border-radius:50%;background:{t['ac']};color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px}}
"""

def page(t,i,body,dark=False,cls=''):
    return f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>{css(t)}</style></head><body>
<div class="card {'dark' if dark else ''} {'nc' if 'position:absolute;inset:0' in body else ''}"><div class="top"><span class="tg">{t['tag']}</span><span>{i:02d} / 08</span></div>
<div class="body">{body}</div>
<div class="ft"><span>🍀 귀인사주</span><span>gwiinsaju.com</span></div></div></body></html>"""

# ---------- SVG helpers ----------
def pent(r=300,cx=0,cy=0):
    import math
    order=['화','토','금','수','목']  # clockwise from top
    return {k:(cx+r*math.sin(2*math.pi*i/5), cy-r*math.cos(2*math.pi*i/5)) for i,k in enumerate(order)}

def wuxing(mode,size=720,t=None):
    import math
    P=pent(250,size/2,size/2+10)
    s=f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0L10,5L0,10z" fill="{t["ac"]}"/></marker><marker id="ak" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0L10,5L0,10z" fill="#9A4A3A"/></marker></defs>'
    s+=f'<circle cx="{size/2}" cy="{size/2+10}" r="250" fill="none" stroke="{t["line"]}" stroke-width="2" stroke-dasharray="4 10"/>'
    def seg(a,b,mk,col,w=4,dash=''):
        (x1,y1),(x2,y2)=P[a],P[b];dx,dy=x2-x1,y2-y1;L=math.hypot(dx,dy);ux,uy=dx/L,dy/L;o=78
        return f'<line x1="{x1+ux*o:.1f}" y1="{y1+uy*o:.1f}" x2="{x2-ux*(o+6):.1f}" y2="{y2-uy*(o+6):.1f}" stroke="{col}" stroke-width="{w}" {dash} marker-end="url(#{mk})"/>'
    if mode in('sheng','both'):
        for a,b in[('목','화'),('화','토'),('토','금'),('금','수'),('수','목')]: s+=seg(a,b,'ah',t['ac'],5)
    if mode in('ke','both'):
        for a,b in[('목','토'),('토','수'),('수','화'),('화','금'),('금','목')]: s+=seg(a,b,'ak','#9A4A3A',4,'stroke-dasharray="10 8"' if mode=='both' else '')
    for k,(x,y) in P.items():
        c,h=EL[k]
        s+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="70" fill="{c}"/><text x="{x:.1f}" y="{y-4:.1f}" text-anchor="middle" font-family="Noto Serif KR" font-weight="700" font-size="46" fill="#fff">{h}</text><text x="{x:.1f}" y="{y+36:.1f}" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="25" fill="#fff" opacity=".92">{k}</text>'
    return s+'</svg>'

def pillars(lbl,stems,branches,hl,t,w=400):
    cells=''
    names=['시','일','월','년']
    for i in range(4):
        on=(i==1)
        bg=t['ac'] if on else 'rgba(255,255,255,.7)'; fg='#fff' if on else t['ink']
        cells+=f'<div style="display:flex;flex-direction:column;gap:8px;align-items:center"><span style="font-size:20px;color:{t["sub"]}">{names[i]}</span><div style="width:64px;height:64px;border-radius:12px;background:{bg};color:{fg};display:flex;align-items:center;justify-content:center;font-family:Noto Serif KR;font-size:34px;font-weight:700">{stems[i]}</div><div style="width:64px;height:64px;border-radius:12px;background:rgba(255,255,255,.7);border:2px solid {t["line"]};display:flex;align-items:center;justify-content:center;font-family:Noto Serif KR;font-size:40px;font-weight:700;color:{t["ink"]}">{branches[i]}</div></div>'
    return f'<div style="width:{w}px;background:rgba(255,255,255,.5);border-radius:26px;padding:24px 22px;text-align:center"><div style="font-size:26px;font-weight:700;color:{t["ac"]};margin-bottom:14px">{lbl}</div><div style="display:flex;justify-content:space-between">{cells}</div>{f'<div style="margin-top:14px;font-size:24px;line-height:1.5;color:{t["sub"]}">{hl}</div>' if hl else ''}</div>'

# ---------- S33 ----------
def s33(t):
    P=[]
    cover=f'''<div style="position:absolute;inset:0;overflow:hidden">
<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0"><defs>
<radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F2C98A" stop-opacity=".9"/><stop offset=".35" stop-color="#D9824E" stop-opacity=".35"/><stop offset="1" stop-color="#2E221C" stop-opacity="0"/></radialGradient>
<linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C0552F"/><stop offset=".6" stop-color="#F0A25A"/><stop offset="1" stop-color="#FBE3B0"/></linearGradient></defs>
<circle cx="540" cy="820" r="430" fill="url(#g)"/>
<g transform="translate(0 90)"><path d="M540 640 C590 720 610 770 580 830 C565 860 515 860 500 830 C470 770 490 720 540 640Z" fill="url(#fl)"/>
<path d="M540 720 C560 760 566 790 552 818 C545 832 535 832 528 818 C514 790 520 760 540 720Z" fill="#FFF4D8" opacity=".9"/>
<rect x="522" y="850" width="36" height="90" rx="6" fill="#E9DCC6"/></g>
<path d="M0 1010 C200 970 360 1000 540 985 C720 970 880 990 1080 975 L1080 1350 L0 1350Z" fill="#8A4A32"/>
<path d="M0 1070 C220 1040 400 1075 560 1060 C740 1045 900 1070 1080 1050 L1080 1350 L0 1350Z" fill="#B5573A"/>
<path d="M0 1140 C240 1115 420 1145 600 1132 C780 1120 920 1140 1080 1125 L1080 1350 L0 1350Z" fill="#C9A27A"/>
<path d="M0 1215 C260 1195 440 1222 640 1210 C820 1200 960 1214 1080 1205 L1080 1350 L0 1350Z" fill="#E3D2B6"/>
<g fill="#3B2B22" opacity=".25">{''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x,y,r in[(120,1180,4),(260,1240,3),(400,1170,5),(610,1250,3),(760,1175,4),(900,1235,5),(980,1160,3),(330,1290,4),(820,1300,3)])}</g>
<line x1="88" y1="560" x2="992" y2="560" stroke="#C9A96E" stroke-width="1" opacity=".35"/>
</svg>
<div style="position:absolute;right:70px;top:150px;font-family:Noto Serif KR;font-weight:900;font-size:230px;color:#C9A96E;opacity:.12;line-height:1">丁未</div></div>
<div style="position:relative"><div style="margin-top:120px;font-size:30px;letter-spacing:.3em;color:{t['ac2']};font-weight:500">2027 · 丁未年</div>
<h1 style="font-size:104px;margin-top:20px;color:{t['dink']}">2027년<br><em>정미년</em></h1>
<div class="lead" style="font-size:38px;margin-top:22px">불과 흙의 해를 이해하는 방법</div></div>'''
    P.append((cover+'<style>.ft{color:#3B2B22!important;border-color:rgba(59,43,34,.25)!important}.ft span:last-child{color:#3B2B22!important;opacity:.8!important}</style>',True))
    card=lambda ch,name,sub,bg,fg:f'<div style="width:400px;height:470px;border-radius:30px;background:{bg};color:{fg};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 18px 40px rgba(59,43,34,.12)"><div style="font-size:26px;letter-spacing:.2em;font-weight:700;opacity:.8">{sub}</div><div style="font-family:Noto Serif KR;font-weight:900;font-size:190px;line-height:1.15">{ch}</div><div style="font-size:36px;font-weight:700">{name}</div></div>'
    P.append((f'''<h1>천간은 <em>정화</em>,<br>지지는 <em>미토</em></h1>
<div class="art" style="gap:44px;margin-top:56px">{card('丁','정화 · 음화(陰火)','천간','#B5573A','#FFF6EA')}{card('未','미토 · 토(土)','지지','#E3D2B6','#3B2B22')}</div>
<div class="lead" style="margin-top:46px">정(丁)은 음의 화(火), 미(未)는 토(土)에 해당합니다. 그래서 정미년을 <b style="color:{t['ac']}">불과 흙의 해</b>라고 부릅니다.</div>''',False))
    lamp=f'''<svg width="760" height="560" viewBox="0 0 760 560"><defs><radialGradient id="lg" cx="50%" cy="45%" r="50%"><stop offset="0" stop-color="#F6CF8E" stop-opacity=".85"/><stop offset=".5" stop-color="#C9783F" stop-opacity=".18"/><stop offset="1" stop-color="#2E221C" stop-opacity="0"/></radialGradient></defs>
<circle cx="380" cy="250" r="270" fill="url(#lg)"/>
<line x1="380" y1="0" x2="380" y2="120" stroke="#C9A96E" stroke-width="3"/>
<path d="M330 120 L430 120 L450 160 L310 160Z" fill="#8A5A3C"/>
<rect x="318" y="160" width="124" height="190" rx="18" fill="#F3D9A8" opacity=".35" stroke="#C9A96E" stroke-width="3"/>
<path d="M380 205 C405 245 410 270 395 298 C388 312 372 312 365 298 C350 270 355 245 380 205Z" fill="#F4A85C"/>
<path d="M380 240 C390 262 392 276 386 290 C383 296 377 296 374 290 C368 276 370 262 380 240Z" fill="#FFF1CC"/>
<path d="M310 350 L450 350 L430 380 L330 380Z" fill="#8A5A3C"/>
<ellipse cx="380" cy="520" rx="230" ry="22" fill="#F6CF8E" opacity=".12"/></svg>'''
    P.append((f'''<h1>가까운 곳을<br>비추는 <em>불빛</em></h1>
<div class="art" style="margin-top:20px">{lamp}</div>
<div class="lead" style="margin-top:6px">전통 명리학에서 정화(丁火)는 <b style="color:{t['ac2']}">등불·촛불</b>에 비유합니다. 넓게 내리쬐는 태양(병화)과 달리, 가까운 곳을 오래 비추는 불로 봅니다.</div>''',True))
    soil=f'''<svg width="904" height="500" viewBox="0 0 904 500">
<path d="M0 30 C150 10 300 40 452 25 C600 10 760 35 904 20 L904 500 L0 500Z" fill="#E3D2B6"/>
<rect x="0" y="120" width="904" height="120" fill="#C9A27A"/><rect x="0" y="240" width="904" height="130" fill="#B5573A" opacity=".85"/><rect x="0" y="370" width="904" height="130" fill="#8A4A32"/>
<path d="M0 120 C200 105 400 130 600 115 C750 105 850 120 904 112" stroke="#3B2B22" stroke-opacity=".15" fill="none" stroke-width="3"/>
{''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3B2B22" opacity=".18"/>' for x,y,r in[(80,170,5),(240,300,6),(420,200,4),(600,420,6),(760,280,5),(850,180,4),(150,440,5),(500,330,4)])}
<g font-family="Noto Sans KR" font-weight="700">
<rect x="250" y="138" width="404" height="84" rx="42" fill="#FFF6EA"/><text x="452" y="193" text-anchor="middle" font-size="34" fill="#B5573A">여기 · 정화(丁) 🔥</text>
<rect x="250" y="263" width="404" height="84" rx="42" fill="#FFF6EA"/><text x="452" y="318" text-anchor="middle" font-size="34" fill="#4F7A55">중기 · 을목(乙) 🌿</text>
<rect x="250" y="393" width="404" height="84" rx="42" fill="#FFF6EA"/><text x="452" y="448" text-anchor="middle" font-size="34" fill="#8A6A2E">정기 · 기토(己) ⛰️</text></g>
<text x="452" y="88" text-anchor="middle" font-family="Noto Serif KR" font-weight="700" font-size="40" fill="#3B2B22">未 의 지장간</text></svg>'''
    P.append((f'''<h1 style="font-size:60px">미토에는 <em>정화·을목·기토</em>가<br>담겨 있습니다</h1>
<div class="art" style="margin-top:36px">{soil}</div>
<div class="lead" style="margin-top:30px;font-size:31px">미(未)는 토에 속하는 지지입니다. 지지 속에 숨은 천간을 <b style="color:{t['ac']}">지장간</b>이라 하는데, 미토에는 정화·을목·기토가 함께 들어 있습니다.</div>''',False))
    tl=f'''<div style="width:904px;position:relative;padding:20px 0">
<div style="position:absolute;left:40px;right:40px;top:136px;height:6px;background:linear-gradient(90deg,#C9A27A,#B5573A);border-radius:3px"></div>
<div style="display:flex;justify-content:space-between;position:relative">
<div style="width:390px;text-align:center"><div style="font-size:28px;font-weight:700;color:{t['sub']}">양력 새해</div><div style="font-family:Noto Serif KR;font-size:58px;font-weight:700;margin-top:6px">1월 1일</div><div style="width:34px;height:34px;border-radius:50%;background:#C9A27A;margin:22px auto 0;border:6px solid {t['bg']};box-shadow:0 0 0 3px #C9A27A"></div><div style="margin-top:22px;font-size:28px;line-height:1.5;color:{t['sub']}">달력의 해는 바뀌지만<br>연주는 아직 <b style="color:{t['ink']}">병오(丙午)</b></div></div>
<div style="width:390px;text-align:center"><div style="font-size:28px;font-weight:700;color:{t['ac']}">명리학의 새해</div><div style="font-family:Noto Serif KR;font-size:58px;font-weight:700;margin-top:6px;color:{t['ac']}">입춘(立春)</div><div style="width:34px;height:34px;border-radius:50%;background:#B5573A;margin:22px auto 0;border:6px solid {t['bg']};box-shadow:0 0 0 3px #B5573A"></div><div style="margin-top:22px;font-size:28px;line-height:1.5;color:{t['sub']}">2027년은 <b style="color:{t['ink']}">2월 4일 무렵</b><br>연주가 <b style="color:{t['ac']}">정미(丁未)</b>로 바뀜</div></div>
</div></div>'''
    P.append((f'''<h1>1월 1일과 명리학의 새해는<br><em>다를 수 있습니다</em></h1>
<div class="art" style="margin-top:56px">{tl}</div>
<div class="lead" style="margin-top:44px;font-size:32px">일반적인 절기 기준 명리학에서는 <b style="color:{t['ac']}">입춘</b>을 연주가 바뀌는 기준으로 씁니다. 1월이나 2월 초에 태어났다면 입춘 전후를 꼭 확인하세요.</div>
<div class="note" style="font-size:26px">입춘 시각은 해마다 달라 만세력으로 확인합니다.</div>''',False))
    A=pillars('A · 임수(壬) 일간',['○','壬','○','○'],['○','○','○','○'],'丁 = <b>정재</b> · 丁壬합',t,430)
    B=pillars('B · 갑목(甲) 일간',['○','甲','○','○'],['○','○','○','○'],'丁 = <b>상관</b> · 목생화',t,430)
    P.append((f'''<h1>같은 정미년이라도<br><em>해석은 다릅니다</em></h1>
<div style="display:flex;justify-content:center;margin-top:42px"><div style="padding:16px 46px;border-radius:999px;background:{t['ac']};color:#fff;font-family:Noto Serif KR;font-size:40px;font-weight:700">2027 · 丁未</div></div>
<svg width="904" height="70" viewBox="0 0 904 70" style="display:block"><path d="M452 0 L230 66 M452 0 L674 66" stroke="{t['ac2']}" stroke-width="3" stroke-dasharray="8 8" fill="none"/></svg>
<div style="display:flex;justify-content:space-between">{A}{B}</div>
<div class="lead" style="margin-top:34px;font-size:31px">같은 丁(정화)도 일간에 따라 다른 십성이 됩니다. 여기에 개인의 <b style="color:{t['ac']}">명식 전체와 대운·세운</b>의 관계를 함께 봅니다. <span style="font-size:25px">(예시)</span></div>''',False))
    note=f'''<svg width="820" height="520" viewBox="0 0 820 520"><defs><radialGradient id="wl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F6CF8E" stop-opacity=".7"/><stop offset="1" stop-color="#F6CF8E" stop-opacity="0"/></radialGradient></defs>
<circle cx="700" cy="80" r="380" fill="url(#wl)"/>
<g transform="rotate(-4 410 300)"><rect x="140" y="110" width="520" height="380" rx="18" fill="#FFF9EF" stroke="#D8C7AE" stroke-width="3"/>
<line x1="200" y1="110" x2="200" y2="490" stroke="#E6B9A8" stroke-width="3"/>
<text x="240" y="185" font-family="Noto Serif KR" font-weight="700" font-size="40" fill="#B5573A">2027 계획</text>
{''.join(f'<line x1="240" y1="{y}" x2="610" y2="{y}" stroke="#D8C7AE" stroke-width="2"/>' for y in(240,300,360,420))}
{''.join(f'<rect x="240" y="{y-26}" width="22" height="22" rx="5" fill="none" stroke="#B5573A" stroke-width="3"/><path d="M{245} {y-15} l6 7 l12 -14" stroke="#B5573A" stroke-width="3" fill="none"/>' for y in(240,300))}
<rect x="240" y="334" width="22" height="22" rx="5" fill="none" stroke="#B5573A" stroke-width="3"/>
<rect x="280" y="222" width="230" height="10" rx="5" fill="#C9A27A" opacity=".55"/><rect x="280" y="282" width="290" height="10" rx="5" fill="#C9A27A" opacity=".55"/><rect x="280" y="342" width="190" height="10" rx="5" fill="#C9A27A" opacity=".55"/></g>
<g transform="rotate(30 640 420)"><rect x="600" y="300" width="22" height="240" rx="6" fill="#3B2B22"/><path d="M600 540 L611 575 L622 540Z" fill="#C9A96E"/></g>
<path d="M690 40 L720 40 L760 110 L650 110Z" fill="#8A5A3C"/><line x1="705" y1="0" x2="705" y2="40" stroke="#8A5A3C" stroke-width="5"/></svg>'''
    P.append((f'''<h1>새해의 운세는<br><em>선택을 대신해 주지 않습니다</em></h1>
<div class="art" style="margin-top:24px">{note}</div>
<div class="lead" style="margin-top:20px">새로운 해를 준비하는 <b style="color:{t['ac']}">참고 자료</b>로 활용해 보세요. 실제 선택은 나의 상황과 목표에 맞춰 정하는 것이 가장 정확합니다.</div>
<div style="margin-top:26px;font-size:30px;font-weight:700;color:{t['ac']}">📌 저장해 두고 입춘 전에 다시 보기<br>💌 2027년을 준비하는 친구에게 공유</div>''',False))
    P.append((f'''<div style="text-align:center;margin-top:70px"><div style="font-family:Noto Serif KR;font-weight:900;font-size:300px;line-height:1;letter-spacing:-.04em;background:linear-gradient(180deg,#E9CF98,#C9A96E 55%,#9C7A44);-webkit-background-clip:text;color:transparent">2027</div>
<div style="font-family:Noto Serif KR;font-size:40px;letter-spacing:.4em;color:{t['ac2']};margin-top:6px">丁 未</div>
<h1 style="font-size:64px;margin-top:70px;color:{t['dink']}">나에게 2027년은<br><em>어떤 의미일까?</em></h1>
<div style="margin-top:56px;display:inline-block;padding:26px 54px;border-radius:999px;background:{t['ac']};color:#fff;font-size:36px;font-weight:700">👉 프로필 링크에서 귀인사주 신년운세 만나보기</div>
<div style="margin-top:30px;font-size:30px;color:{t['dink']};opacity:.75">gwiinsaju.com</div></div>''',True))
    return P

# ---------- S34 ----------
def s34(t):
    P=[]
    P.append((f'''<div style="text-align:center"><h1 style="font-size:84px;margin-top:56px">상극이면<br><em>만나면 안 될까?</em></h1>
<div class="lead" style="font-size:38px;margin-top:22px">오행 궁합에 관한 가장 흔한 오해</div>
<div class="art" style="margin-top:30px">{wuxing('both',600,t)}</div>
<div style="display:flex;justify-content:center;gap:40px;font-size:26px;color:{t['sub']};margin-top:-10px"><span><b style="color:{t['ac']}">━━▶</b> 상생</span><span><b style="color:#9A4A3A">╍╍▶</b> 상극</span></div></div>''',False))
    P.append((f'''<h1>서로의 기운을 이어 주는<br><em>상생(相生)</em></h1>
<div class="art" style="margin-top:20px">{wuxing('sheng',580,t)}</div>
<div style="text-align:center;font-size:34px;font-weight:700;line-height:1.6;margin-top:6px">목생화 → 화생토 → 토생금<br>→ 금생수 → 수생목</div>
<div class="lead" style="text-align:center;font-size:29px;margin-top:14px">나무는 불을 키우고, 불은 재가 되어 흙을, 흙은 쇠를, 쇠는 물을, 물은 다시 나무를 키웁니다.</div>''',False))
    P.append((f'''<h1>서로의 기운을 제어하는<br><em>상극(相剋)</em></h1>
<div class="art" style="margin-top:20px">{wuxing('ke',580,t)}</div>
<div style="text-align:center;font-size:34px;font-weight:700;line-height:1.6;margin-top:6px">목극토 → 토극수 → 수극화<br>→ 화극금 → 금극목</div>
<div class="lead" style="text-align:center;font-size:29px;margin-top:14px">나무는 흙을 뚫고, 흙은 물을 막고, 물은 불을 끄고, 불은 쇠를 녹이고, 쇠는 나무를 다듬습니다.</div>''',False))
    pot=f'''<svg width="760" height="560" viewBox="0 0 760 560">
<g transform="rotate(-25 560 150)"><path d="M470 90 L620 90 L640 170 L450 170Z" fill="{EL['수'][0]}"/><path d="M620 110 L700 80" stroke="{EL['수'][0]}" stroke-width="16" stroke-linecap="round"/></g>
{''.join(f'<path d="M{x} {y} q-9 18 0 26 q9 -8 0 -26z" fill="#6E93B3"/>' for x,y in[(450,215),(420,265),(470,290),(395,320),(440,345)])}
<path d="M250 380 L510 380 L480 540 L280 540Z" fill="#B98A5E"/><rect x="236" y="360" width="288" height="34" rx="8" fill="#A47A50"/>
<rect x="250" y="340" width="260" height="30" rx="10" fill="#6E93B3" opacity=".85"/>
<path d="M380 345 C380 300 360 270 330 255" stroke="#7E8F5E" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M330 255 C300 250 285 270 290 290 C315 290 330 275 330 255Z" fill="#A6A36A"/>
<path d="M380 300 C400 280 420 285 430 300 C415 315 395 315 380 300Z" fill="#A6A36A"/>
<path d="M200 548 C260 530 500 530 560 548" stroke="#6E93B3" stroke-width="10" stroke-linecap="round" fill="none" opacity=".7"/></svg>'''
    P.append((f'''<h1>상생이라고<br><em>언제나 좋은 것은 아닙니다</em></h1>
<div class="art" style="margin-top:20px">{pot}</div>
<div class="lead" style="margin-top:12px">물이 나무를 키우지만, 이미 물이 넘치는 화분에 물을 더 주면 뿌리가 지칩니다. 특정 기운이 <b style="color:{t['ac']}">이미 강하다면</b> 추가로 생해 주는 기운을 다르게 해석할 수 있습니다.</div>''',False))
    gard=f'''<svg width="800" height="560" viewBox="0 0 800 560">
<ellipse cx="400" cy="530" rx="340" ry="24" fill="#DCD4C4"/>
<rect x="470" y="300" width="34" height="230" rx="10" fill="#8A6A4A"/>
<circle cx="487" cy="230" r="120" fill="{EL['목'][0]}"/><circle cx="420" cy="270" r="70" fill="#6F9B72"/><circle cx="560" cy="260" r="76" fill="#6F9B72"/>
<path d="M600 170 l26 -12 M610 196 l28 -4" stroke="#5E8B62" stroke-width="7" stroke-linecap="round"/>
<g><circle cx="230" cy="250" r="34" fill="#E8C9A8"/><path d="M190 238 Q230 190 270 238Z" fill="#B79A62"/>
<rect x="196" y="284" width="68" height="130" rx="26" fill="#2F5D46"/>
<rect x="206" y="410" width="22" height="115" rx="9" fill="#3B3B36"/><rect x="236" y="410" width="22" height="115" rx="9" fill="#3B3B36"/>
<path d="M254 310 L330 260" stroke="#2F5D46" stroke-width="22" stroke-linecap="round"/>
<g transform="rotate(-30 345 250)"><rect x="330" y="244" width="70" height="10" rx="5" fill="{EL['금'][0]}"/><rect x="330" y="258" width="70" height="10" rx="5" fill="{EL['금'][0]}"/><circle cx="324" cy="256" r="12" fill="none" stroke="#C2614E" stroke-width="6"/></g></g>
{''.join(f'<path d="M{x} {y} q12 -8 22 2 q-10 10 -22 -2z" fill="#6F9B72" transform="rotate({r} {x} {y})"/>' for x,y,r in[(380,470,20),(420,500,-30),(350,505,60)])}</svg>'''
    P.append((f'''<h1>상극은 무조건<br><em>나쁜 관계가 아닙니다</em></h1>
<div class="art" style="margin-top:20px">{gard}</div>
<div class="lead" style="margin-top:10px">쇠가 나무를 극한다는 금극목도, 정원사가 가지를 다듬어 나무를 바르게 키우는 모습으로 볼 수 있습니다. 상극은 기운을 <b style="color:{t['ac']}">조절하는 관계</b>로 해석할 수도 있습니다.</div>''',False))
    A=pillars('사람 A',['丙','甲','寅','午'],['寅','子','月','年'],'',t,410).replace('>月<','>?<').replace('>年<','>?<')
    def pl(lbl,st,br):
        return pillars(lbl,st,br,'',t,410)
    A=pl('사람 A',['○','甲','○','○'],['○','○','○','○']); B=pl('사람 B',['○','庚','○','○'],['○','○','○','○'])
    P.append((f'''<h1 style="font-size:60px">일간 두 글자만으로<br><em>궁합을 판단하지 않습니다</em></h1>
<div style="display:flex;justify-content:space-between;margin-top:36px">{A}{B}</div>
<svg width="904" height="80" viewBox="0 0 904 80" style="display:block"><path d="M205 0 C205 50 699 50 699 0" stroke="{t['ac2']}" stroke-width="3" stroke-dasharray="8 8" fill="none"/><text x="452" y="74" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="26" fill="#9A4A3A">일간만 보면 庚金 ▶ 甲木, 금극목</text></svg>
<div class="list" style="margin-top:14px;gap:14px;font-size:28px" id="l6">
<div><b>1</b><span><b style="color:{t['ac']}">계절(월지)</b> — 어느 계절에 태어났는지에 따라 같은 오행도 힘이 다릅니다</span></div>
<div><b>2</b><span><b style="color:{t['ac']}">지지와 합·충</b> — 일지(배우자 자리)끼리의 관계도 함께 봅니다</span></div>
<div><b>3</b><span><b style="color:{t['ac']}">명식 전체</b> — 서로에게 부족한 오행을 채워 주는지도 살핍니다</span></div></div>''',False))
    plants=f'''<svg width="800" height="600" viewBox="0 0 800 600">
<path d="M220 440 L580 440 L550 590 L250 590Z" fill="#C9B79A"/><rect x="206" y="420" width="388" height="34" rx="10" fill="#B8A584"/>
<path d="M330 425 C320 330 300 260 250 200" stroke="#5E8B62" stroke-width="9" fill="none" stroke-linecap="round"/>
{''.join(f'<ellipse cx="{x}" cy="{y}" rx="40" ry="18" fill="#6F9B72" transform="rotate({r} {x} {y})"/>' for x,y,r in[(260,210,-40),(300,280,30),(285,350,-20),(330,320,40)])}
<path d="M470 425 C480 340 520 280 560 230" stroke="#8A6A4A" stroke-width="7" fill="none" stroke-linecap="round"/>
{''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x,y,r,c in[(560,220,30,'#C2614E'),(530,300,22,'#D98B6E'),(500,360,18,'#C2614E')])}
<circle cx="560" cy="220" r="11" fill="#F3D9A8"/>
<path d="M330 260 C390 250 430 300 500 300" stroke="#9CB58E" stroke-width="4" fill="none" stroke-dasharray="6 8"/>
<circle cx="640" cy="110" r="46" fill="#E9CF98" opacity=".55"/></svg>'''
    P.append((f'''<h1>서로 다른 사람이 반드시<br><em>나쁜 인연인 것은 아닙니다</em></h1>
<div class="art" style="margin-top:14px">{plants}</div>
<div class="lead" style="margin-top:10px">두 사람의 실제 관계는 사주뿐 아니라 <b style="color:{t['ac']}">대화와 신뢰, 서로를 존중하는 태도</b>로 만들어집니다.</div>
<div style="margin-top:24px;font-size:32px;font-weight:700;color:{t['ac']}">💌 궁합이 궁금한 사람에게 보내 주세요</div>''',False))
    P.append((f'''<div style="text-align:center;margin-top:120px"><div style="display:flex;justify-content:center;gap:18px">{''.join(f'<div style="width:86px;height:86px;border-radius:50%;background:{EL[k][0]};display:flex;align-items:center;justify-content:center;font-family:Noto Serif KR;font-size:40px;font-weight:700;color:#fff">{EL[k][1]}</div>' for k in['목','화','토','금','수'])}</div>
<h1 style="font-size:70px;margin-top:80px;color:{t['dink']}">우리 두 사람의<br>명리학적 관계는<br><em>어떨까?</em></h1>
<div style="margin-top:70px;display:inline-block;padding:26px 60px;border-radius:999px;background:{t['ac2']};color:#1F3A2E;font-size:38px;font-weight:700">👉 프로필 링크에서 귀인사주 만나보기</div>
<div style="margin-top:34px;font-family:Noto Serif KR;font-size:44px;font-weight:700;color:{t['dink']}">🍀 귀인사주</div>
<div style="margin-top:10px;font-size:30px;color:{t['dink']};opacity:.75">gwiinsaju.com</div></div>''',True))
    return P

# ---------- S35 ----------
def s35(t):
    P=[]
    P.append((f'''<div style="position:absolute;inset:0;overflow:hidden"><svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0"><defs><radialGradient id="rg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#E8A0A8" stop-opacity=".45"/><stop offset="1" stop-color="#3E1A24" stop-opacity="0"/></radialGradient></defs>
<circle cx="540" cy="930" r="420" fill="url(#rg)"/>
<path transform="translate(0 70)" d="M380 760 C380 650 520 640 540 730 C560 640 700 650 700 760 C700 880 540 960 540 1000 C540 960 380 880 380 760Z" fill="none" stroke="#C9A96E" stroke-width="3"/>
<path d="M300 1080 C420 1020 470 1120 540 1060 C610 1000 660 1110 780 1060" stroke="#E8A0A8" stroke-width="3" fill="none" opacity=".7"/>
{''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#F8EDE8" opacity="{o}"/>' for x,y,r,o in[(180,700,3,.6),(900,640,4,.5),(820,1180,3,.6),(240,1210,4,.4),(960,900,3,.5),(130,960,3,.4),(700,560,2,.5)])}</svg></div>
<div style="position:relative"><div style="margin-top:110px;font-size:30px;letter-spacing:.3em;color:{t['ac2']};font-weight:500">2027 · LOVE</div>
<h1 style="font-size:88px;margin-top:20px;color:{t['dink']}">2027년,<br><em style="color:#E8A0A8">어떤 사랑을</em><br>만나고 싶나요?</h1>
<div class="lead" style="font-size:36px;margin-top:22px">2027 연애운과 새로운 인연</div></div>''',True))
    P.append((f'''<h1>"내년엔 좋은 사람<br><em>만날 수 있을까?"</em></h1>
<div class="list" style="margin-top:50px">
<div><b>💭</b><span>오랫동안 혼자 지내 왔다면</span></div>
<div><b>🩹</b><span>지난 연애에서 상처를 받았다면</span></div>
<div><b>🌱</b><span>이번엔 다른 사랑을 하고 싶다면</span></div></div>
<div class="lead" style="margin-top:44px">새로운 인연에 대한 <b style="color:{t['ac']}">기대와 걱정</b>이 함께 생기는 건 자연스러운 일이에요. 새해를 앞두고 이런 마음이 드는 사람이 많습니다.</div>''',False))
    P.append((f'''<h1>명리학에서 연애운은<br><em>어떻게 볼까?</em></h1>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:50px">
{''.join(f'<div style="background:rgba(255,255,255,.6);border-radius:26px;padding:34px 30px"><div style="font-family:Noto Serif KR;font-size:42px;font-weight:700;color:{t["ac"]}">{a}</div><div style="font-size:29px;line-height:1.55;margin-top:12px;color:{t["sub"]}">{b}</div></div>' for a,b in[('일간','나 자신을 나타내는 글자'),('일지','배우자 자리라고 부르는 곳'),('오행의 관계','두 사람 기운의 생·극'),('대운·세운','10년·1년 단위의 흐름')])}</div>
<div class="lead" style="margin-top:40px">전통 명리학에서는 이 요소들을 함께 보며 <b style="color:{t['ac']}">관계에 관한 상징</b>을 해석합니다.</div>''',False))
    P.append((f'''<h1><em>도화와 합</em>,<br>인연의 상징</h1>
<div style="display:flex;gap:30px;margin-top:54px">
<div style="flex:1;background:rgba(255,255,255,.6);border-radius:30px;padding:40px 34px;text-align:center"><div style="font-size:80px">🌸</div><div style="font-family:Noto Serif KR;font-size:46px;font-weight:700;color:{t['ac']};margin-top:10px">도화(桃花)</div><div style="font-size:30px;line-height:1.55;margin-top:14px;color:{t['sub']}">사람을 끄는 매력과<br>인연의 상징</div></div>
<div style="flex:1;background:rgba(255,255,255,.6);border-radius:30px;padding:40px 34px;text-align:center"><div style="font-size:80px">🤝</div><div style="font-family:Noto Serif KR;font-size:46px;font-weight:700;color:{t['ac']};margin-top:10px">합(合)</div><div style="font-size:30px;line-height:1.55;margin-top:14px;color:{t['sub']}">서로 묶이고<br>결합하는 상징</div></div></div>
<div class="note" style="margin-top:44px">상징일 뿐, 도화나 합이 있다고 반드시 연애를 하거나 없다고 인연이 없는 것은 아닙니다. 명식 전체를 함께 봅니다.</div>''',False))
    P.append((f'''<h1>2027년 정미년,<br><em>모두에게 같을까?</em></h1>
<div style="display:flex;justify-content:center;margin-top:50px"><div style="width:420px;height:300px;border-radius:30px;background:{t['dbg']};color:{t['dink']};display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-family:Noto Serif KR;font-size:130px;font-weight:900;line-height:1.1">丁未</div><div style="font-size:30px;color:{t['ac2']};margin-top:6px">2027 · 정미년</div></div></div>
<div class="lead" style="margin-top:48px">일반적인 절기 기준 명리학에서는 <b style="color:{t['ac']}">입춘(2027년 2월 4일 무렵)</b>을 기준으로 연주가 바뀝니다. 같은 해의 기운이라도 <b style="color:{t['ac']}">개인의 명식</b>에 따라 해석은 달라집니다.</div>''',False))
    P.append((f'''<h1>새 인연을 만나기 전<br><em>생각해 볼 3가지</em></h1>
<div class="list" style="margin-top:46px">
<div><b>1</b><span>나는 <b style="color:{t['ac']}">어떤 관계</b>에서 편안함을 느끼나요?</span></div>
<div><b>2</b><span>연애에서 <b style="color:{t['ac']}">양보할 수 없는 기준</b>은 무엇인가요?</span></div>
<div><b>3</b><span>이전 관계에서 <b style="color:{t['ac']}">반복했던 어려움</b>은 무엇이었나요?</span></div></div>
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">📌 저장해 두고 새해에 답 적어 보기</div>''',False))
    P.append((f'''<h1>좋은 인연은<br><em>함께 만들어 가는 것</em></h1>
<div class="art" style="margin-top:30px"><svg width="700" height="360" viewBox="0 0 700 360"><circle cx="270" cy="180" r="150" fill="#E8A0A8" opacity=".45"/><circle cx="430" cy="180" r="150" fill="#C9A96E" opacity=".45"/><text x="200" y="190" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="#4A1F2A">가치관</text><text x="500" y="190" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="#4A1F2A">생활 방식</text><text x="350" y="175" text-anchor="middle" font-family="Noto Serif KR" font-weight="700" font-size="34" fill="#4A1F2A">존중</text><text x="350" y="215" text-anchor="middle" font-size="30">🤍</text></svg></div>
<div class="lead" style="margin-top:30px">마음이 끌리는 사람을 만나는 것만으로 완성되지 않아요. 서로의 가치관과 생활 방식을 존중하고 <b style="color:{t['ac']}">관계를 함께 만들어 가려는 태도</b>가 중요합니다.</div>
<div class="note" style="font-size:27px">운세가 좋다고 반드시 새로운 연인을 만나거나 결혼하는 것은 아닙니다.</div>''',False))
    P.append((f'''<div style="text-align:center;margin-top:120px"><div style="font-size:90px">🌙</div>
<div style="font-family:Noto Serif KR;font-size:52px;font-weight:700;line-height:1.55;margin-top:40px;color:{t['dink']}">2027년에는<br>나를 불안하게 만드는 사랑보다<br><em style="font-style:normal;color:#E8A0A8">나답게 살아갈 수 있는 사랑</em>을<br>만나기를</div>
<div style="margin-top:80px;display:inline-block;padding:26px 54px;border-radius:999px;background:{t['ac']};color:#fff;font-size:36px;font-weight:700">👉 프로필 링크에서 귀인사주 신년운세 보기</div>
<div style="margin-top:30px;font-size:30px;color:{t['dink']};opacity:.75">gwiinsaju.com</div></div>''',True))
    return P


# ---------- S36 ----------
def s36(t):
    P=[]
    P.append((f"""<div style="position:absolute;inset:0;overflow:hidden"><svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0">
<circle cx="860" cy="260" r="90" fill="#D99A5B" opacity=".9"/>
<path d="M0 1050 C200 990 380 1030 540 1000 C720 965 900 1010 1080 980 L1080 1350 L0 1350Z" fill="#2F6F73" opacity=".9"/>
<path d="M0 1120 C240 1080 420 1120 600 1095 C780 1070 940 1105 1080 1085 L1080 1350 L0 1350Z" fill="#3E8A8C"/>
<path d="M140 960 C300 880 380 1000 520 900 S800 860 900 760" stroke="#F2EEE6" stroke-width="5" fill="none" stroke-dasharray="4 16" stroke-linecap="round"/>
<g transform="translate(330 700)"><rect x="0" y="40" width="190" height="250" rx="26" fill="#D99A5B"/><rect x="60" y="0" width="70" height="50" rx="14" fill="none" stroke="#F2EEE6" stroke-width="10"/><rect x="0" y="120" width="190" height="16" fill="#C07F43"/><circle cx="40" cy="300" r="14" fill="#F2EEE6"/><circle cx="150" cy="300" r="14" fill="#F2EEE6"/></g>
<g transform="translate(560 760)"><rect x="0" y="30" width="150" height="190" rx="22" fill="#F2EEE6"/><rect x="45" y="0" width="60" height="40" rx="12" fill="none" stroke="#D99A5B" stroke-width="9"/><rect x="0" y="100" width="150" height="14" fill="#DDD5C7"/><circle cx="32" cy="230" r="12" fill="#D99A5B"/><circle cx="118" cy="230" r="12" fill="#D99A5B"/></g>
<text x="500" y="690" font-size="70" font-family="Noto Color Emoji">⚡</text></svg></div>
<div style="position:relative"><div style="margin-top:96px;font-size:30px;letter-spacing:.25em;color:{t['ac2']};font-weight:500">TRAVEL · 여행 궁합</div>
<h1 style="font-size:80px;margin-top:20px;color:{t['dink']}">좋아하는 사람과<br>여행하면 <em>왜 자주</em><br><em>싸울까?</em></h1>
<div class="lead" style="font-size:36px;margin-top:20px">여행 궁합이 중요한 이유</div></div>""",True))
    vs=lambda a,b,c,d:f"""<div style="display:flex;align-items:stretch;gap:20px;margin-top:26px"><div style="flex:1;background:rgba(255,255,255,.65);border-radius:26px;padding:30px;text-align:center"><div style="font-size:64px">{a}</div><div style="font-size:30px;line-height:1.5;margin-top:10px;font-weight:500">{b}</div></div><div style="align-self:center;font-family:Noto Serif KR;font-size:40px;font-weight:700;color:{t['ac2']}">vs</div><div style="flex:1;background:rgba(255,255,255,.65);border-radius:26px;padding:30px;text-align:center"><div style="font-size:64px">{c}</div><div style="font-size:30px;line-height:1.5;margin-top:10px;font-weight:500">{d}</div></div></div>"""
    P.append((f"""<h1>평소엔 잘 맞는데<br><em>여행만 가면?</em></h1>
<div style="margin-top:20px">{vs('🌅','아침부터<br>관광지 여러 곳','😴','늦잠 자고<br>여유롭게 쉬기')}{vs('💰','돈은 아끼고<br>싶어','✨','특별한 경험엔<br>충분히 쓰고 싶어')}</div>
<div class="lead" style="margin-top:36px">평소 잘 맞는 연인이나 친구도 함께 여행을 떠나면 <b style="color:{t['ac']}">예상하지 못한 갈등</b>이 생기기도 합니다.</div>""",False))
    chips=''.join(f'<div style="background:rgba(255,255,255,.65);border-radius:26px;padding:34px 20px;text-align:center"><div style="font-size:66px">{e}</div><div style="font-family:Noto Serif KR;font-size:38px;font-weight:700;margin-top:12px;color:{t["ac"]}">{k}</div></div>' for e,k in[('🚶','이동 속도'),('🔋','체력'),('💳','소비 기준'),('🔀','계획 변경 방식')])
    P.append((f"""<h1>여행은 서로의<br><em>생활 방식이 드러나는 시간</em></h1>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:50px">{chips}</div>
<div class="lead" style="margin-top:40px">평소에는 크게 느끼지 못했던 차이가 여행에서는 <b style="color:{t['ac']}">하루 종일 함께</b> 있기 때문에 더 선명하게 보입니다.</div>""",False))
    P.append((f"""<h1>명리학으로 보는<br><em>서로 다른 기질</em></h1>
<div style="display:flex;justify-content:center;gap:22px;margin-top:50px">{''.join(f'<div style="width:140px;text-align:center"><div style="width:130px;height:130px;border-radius:50%;background:{EL[k][0]};display:flex;align-items:center;justify-content:center;font-family:Noto Serif KR;font-size:58px;font-weight:700;color:#fff;margin:0 auto">{EL[k][1]}</div><div style="font-size:26px;margin-top:14px;color:{t["sub"]};line-height:1.4">{d}</div></div>' for k,d in[('목','뻗어 나가는'),('화','드러내는'),('토','머무는'),('금','정리하는'),('수','흘러가는')])}</div>
<div class="lead" style="margin-top:10px">전통 명리학에서는 <b style="color:{t['ac']}">오행과 일간, 십성</b>의 관계를 통해 서로 다른 기질을 상징적으로 해석합니다. 누구는 움직이며 쉬고, 누구는 멈춰서 쉬는 차이도 그 안에서 읽어 볼 수 있어요.</div>
<div class="note">하지만 두 사람의 여행 만족도를 사주만으로 예측할 수는 없습니다.</div>""",False))
    P.append((f"""<h1>여행 전에<br><em>함께 정하면 좋은 기준</em></h1>
<div class="list" style="margin-top:46px">
<div><b>1</b><span>하루에 방문할 <b style="color:{t['ac']}">장소의 수</b>는 몇 곳?</span></div>
<div><b>2</b><span>각자 <b style="color:{t['ac']}">자유 시간</b>은 얼마나 필요할까?</span></div>
<div><b>3</b><span><b style="color:{t['ac']}">전체 여행 예산</b>은 얼마로 할까?</span></div></div>
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">📌 저장해 두고 여행 전에 같이 보기</div>""",False))
    P.append((f"""<h1>계획이 바뀌면<br><em>누가 정할까?</em></h1>
<div class="art" style="margin-top:34px"><svg width="760" height="360" viewBox="0 0 760 360"><circle cx="120" cy="180" r="70" fill="{t['ac']}"/><text x="120" y="198" text-anchor="middle" font-size="54" font-family="Noto Color Emoji">🗺️</text>
<path d="M190 180 L330 180" stroke="{t['ac']}" stroke-width="6"/><path d="M330 180 C400 180 420 70 520 70" stroke="{t['ac2']}" stroke-width="6" fill="none"/><path d="M330 180 C400 180 420 290 520 290" stroke="{t['ac2']}" stroke-width="6" fill="none" stroke-dasharray="12 10"/>
<rect x="520" y="30" width="220" height="80" rx="40" fill="#fff"/><text x="630" y="82" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="{t['ink']}">원래 계획</text>
<rect x="520" y="250" width="220" height="80" rx="40" fill="#fff"/><text x="630" y="302" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="{t['ink']}">갑자기 변경</text>
<circle cx="330" cy="180" r="26" fill="{t['ac2']}"/><text x="330" y="192" text-anchor="middle" font-family="Noto Sans KR" font-weight="900" font-size="32" fill="#fff">?</text></svg></div>
<div class="lead" style="margin-top:30px">비가 오거나, 너무 피곤하거나, 가고 싶은 곳이 생길 때 <b style="color:{t['ac']}">어떻게 결정할지</b>를 미리 합의해 두면 불필요한 갈등을 줄이는 데 도움이 됩니다.</div>
<div class="note" style="font-size:27px">예: 하루씩 번갈아 정하기 · 서로 꼭 하고 싶은 것 하나씩은 지키기</div>""",False))
    P.append((f"""<h1>궁합은 누가 더 좋은지<br><em>평가하는 도구가 아닙니다</em></h1>
<div class="art" style="margin-top:40px"><svg width="700" height="330" viewBox="0 0 700 330"><circle cx="270" cy="165" r="140" fill="{t['ac']}" opacity=".35"/><circle cx="430" cy="165" r="140" fill="{t['ac2']}" opacity=".45"/>
<text x="195" y="175" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="{t['ink']}">나의 속도</text><text x="505" y="175" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="{t['ink']}">너의 속도</text><text x="350" y="178" text-anchor="middle" font-family="Noto Serif KR" font-weight="700" font-size="32" fill="{t['ink']}">합의</text></svg></div>
<div class="lead" style="margin-top:34px">서로의 <b style="color:{t['ac']}">차이를 생각해 보는 참고 자료</b>로 활용해 보세요. 차이를 알고 떠나는 여행이 훨씬 편합니다.</div>
<div style="margin-top:30px;font-size:32px;font-weight:700;color:{t['ac']}">✈️ 같이 여행 갈 사람에게 보내 주세요</div>""",False))
    P.append((f"""<div style="text-align:center;margin-top:120px"><div style="font-size:96px">🧳</div>
<div style="font-family:Noto Serif KR;font-size:54px;font-weight:700;line-height:1.55;margin-top:40px;color:{t['dink']}">연애할 때 잘 맞는 것과<br><em style="color:{t['ac2']}">여행할 때 잘 맞는 것</em>은<br>다를 수 있어요</div>
<div style="margin-top:76px;display:inline-block;padding:26px 54px;border-radius:999px;background:{t['ac2']};color:{t['dbg']};font-size:36px;font-weight:700">👉 프로필 링크에서 귀인사주 궁합 보기</div>
<div style="margin-top:30px;font-size:30px;color:{t['dink']};opacity:.75">gwiinsaju.com</div></div>""",True))
    return P

# ---------- S37 ----------
def s37(t):
    P=[]
    stars=''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#E9ECF4" opacity="{o}"/>' for x,y,r,o in[(120,620,2,.7),(260,760,3,.5),(940,600,2,.6),(860,820,3,.5),(180,1000,2,.6),(980,1040,3,.4),(700,700,2,.6),(420,1150,2,.5),(820,1200,3,.4)])
    P.append((f"""<div style="position:absolute;inset:0;overflow:hidden"><svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0"><defs><radialGradient id="mg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#B8C2D6" stop-opacity=".35"/><stop offset="1" stop-color="#141C30" stop-opacity="0"/></radialGradient></defs>
{stars}<circle cx="540" cy="900" r="330" fill="url(#mg)"/><circle cx="540" cy="900" r="150" fill="#E9ECF4"/><circle cx="600" cy="860" r="140" fill="#141C30"/>
<g transform="translate(250 1090)"><rect x="0" y="0" width="580" height="110" rx="55" fill="#2A3656"/><text x="290" y="70" text-anchor="middle" font-family="Noto Sans KR" font-weight="500" font-size="36" fill="#E9ECF4">새해 복 많이 받아… 🌙</text></g></svg></div>
<div style="position:relative"><div style="margin-top:96px;font-size:30px;letter-spacing:.25em;color:{t['ac2']};font-weight:500">NEW YEAR · 재회 고민</div>
<h1 style="font-size:78px;margin-top:20px;color:{t['dink']}">새해 인사를 핑계로<br><em>연락하고 싶다면</em></h1>
<div class="lead" style="font-size:36px;margin-top:20px">재회를 고민하는 당신에게</div></div>""",True))
    bub=lambda txt,me,c:f'<div style="display:flex;justify-content:{"flex-end" if me else "flex-start"};margin-top:22px"><div style="max-width:640px;padding:26px 34px;border-radius:30px;font-size:32px;line-height:1.5;background:{c};color:{"#fff" if me else t["ink"]}">{txt}</div></div>'
    P.append((f"""<h1>한 해가 끝나갈 때면<br><em>생각나는 사람</em></h1>
<div style="margin-top:46px;background:rgba(255,255,255,.55);border-radius:34px;padding:30px 34px">
{bub('새해 복 많이 받아 🙂',True,t['ac'])}{bub('(그 한마디 뒤에 어떤 대화가 이어질까…)',False,'#fff')}
<div style="text-align:right;font-size:24px;color:{t['sub']};margin-top:14px">입력 중… 삭제… 다시 입력 중…</div></div>
<div class="lead" style="margin-top:40px">짧은 인사 한 문장을 보내고 싶지만, 사실은 <b style="color:{t['ac']}">그 뒤에 이어질 대화</b>를 기대하게 되기도 합니다.</div>""",False))
    P.append((f"""<h1>정말 새해 인사를<br><em>하고 싶은 걸까요?</em></h1>
<div style="display:flex;gap:26px;margin-top:54px">
<div style="flex:1;background:rgba(255,255,255,.65);border-radius:30px;padding:40px 30px;text-align:center"><div style="font-size:74px">🕊️</div><div style="font-size:31px;line-height:1.55;margin-top:16px;font-weight:500">상대가 잘 지내기를<br>바라는 마음</div></div>
<div style="flex:1;background:rgba(255,255,255,.65);border-radius:30px;padding:40px 30px;text-align:center"><div style="font-size:74px">🔗</div><div style="font-size:31px;line-height:1.55;margin-top:16px;font-weight:500">아직 끝나지 않았다는<br>확인을 받고 싶은 마음</div></div></div>
<div class="lead" style="margin-top:46px">둘 중 어느 쪽인지에 따라 같은 한 문장도 <b style="color:{t['ac']}">전혀 다른 연락</b>이 됩니다.</div>""",False))
    P.append((f"""<h1>보내기 전에<br><em>스스로에게 물어보기</em></h1>
<div class="list" style="margin-top:46px">
<div><b>1</b><span>내가 이 연락으로 <b style="color:{t['ac']}">기대하는 것</b>은 무엇일까?</span></div>
<div><b>2</b><span><b style="color:{t['ac']}">답장이 오지 않아도</b> 괜찮을까?</span></div>
<div><b>3</b><span>상대가 <b style="color:{t['ac']}">새로운 인연</b>을 만나고 있어도 받아들일 수 있을까?</span></div></div>
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">📌 보내기 전에 저장해 두고 다시 보기</div>""",False))
    P.append((f"""<h1>사주에서 말하는<br><em>인연의 흐름</em></h1>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:50px">
{''.join(f'<div style="background:rgba(255,255,255,.65);border-radius:26px;padding:32px 28px"><div style="font-family:Noto Serif KR;font-size:42px;font-weight:700;color:{t["ac"]}">{a}</div><div style="font-size:28px;line-height:1.55;margin-top:10px;color:{t["sub"]}">{b}</div></div>' for a,b in[('합(合)','묶이고 만나는 상징'),('충(沖)','부딪히고 변하는 상징'),('대운','10년 단위의 흐름'),('세운','그해에 들어오는 기운')])}</div>
<div class="note" style="margin-top:40px">하지만 사주만으로 상대가 <b>연락을 기다리는지, 재회를 원하는지</b>는 알 수 없습니다.</div>""",False))
    P.append((f"""<h1>상대의 선택도<br><em>존중해야 합니다</em></h1>
<div class="art" style="margin-top:40px"><svg width="600" height="380" viewBox="0 0 600 380"><circle cx="300" cy="190" r="170" fill="{t['ac2']}" opacity=".35"/><path d="M300 300 C220 240 160 190 160 140 C160 100 195 75 230 75 C260 75 285 95 300 120 C315 95 340 75 370 75 C405 75 440 100 440 140 C440 190 380 240 300 300Z" fill="none" stroke="{t['ac']}" stroke-width="8"/><line x1="300" y1="110" x2="300" y2="300" stroke="{t['ac']}" stroke-width="5" stroke-dasharray="10 10"/></svg></div>
<div class="lead" style="margin-top:34px">상대가 연락을 원하지 않는다는 뜻을 밝혔다면, <b style="color:{t['ac']}">그 선택을 존중하는 것</b>이 무엇보다 중요합니다.</div>""",False))
    P.append((f"""<h1>새해에는<br><em>나에게도 안부를</em></h1>
<div class="list" style="margin-top:46px">
<div><b>🌙</b><span>지난해 나는 <b style="color:{t['ac']}">어떤 사랑</b>을 했나요?</span></div>
<div><b>☀️</b><span><b style="color:{t['ac']}">어떤 관계</b>에서 행복했나요?</span></div>
<div><b>🌱</b><span>앞으로는 <b style="color:{t['ac']}">어떤 사람</b>과 함께하고 싶나요?</span></div></div>
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">💌 새해 연락을 고민하는 친구에게 보내 주세요</div>""",False))
    P.append((f"""<div style="text-align:center;margin-top:120px"><div style="font-size:96px">🌙</div>
<div style="font-family:Noto Serif KR;font-size:52px;font-weight:700;line-height:1.55;margin-top:40px;color:{t['dink']}">새로운 해가 반드시<br>지나간 인연으로<br><em style="color:{t['ac2']}">돌아가는 해일 필요는 없습니다</em></div>
<div style="margin-top:76px;display:inline-block;padding:26px 50px;border-radius:999px;background:{t['ac2']};color:{t['dbg']};font-size:34px;font-weight:700">👉 프로필 링크에서 나의 연애 성향 보기</div>
<div style="margin-top:30px;font-size:30px;color:{t['dink']};opacity:.75">gwiinsaju.com</div></div>""",True))
    return P

DECKS={'S33':s33,'S34':s34,'S35':s35,'S36':s36,'S37':s37}
THEMES.update({
 'S40':dict(bg='#EFEAE7',ink='#2A2326',sub='#6B5E62',ac='#8E2F3C',ac2='#C9A96E',line='#DDD2CD',dbg='#221B1E',dink='#F3ECE8',tag='명리학 교양 · 신강 신약'),
 'S41':dict(bg='#EEF0EA',ink='#1E3328',sub='#5B6B60',ac='#2E5E46',ac2='#C8A96A',line='#D6DBD0',dbg='#16261E',dink='#EEF0EA',tag='재물 · 명리학 교양'),
 'S42':dict(bg='#F7EFEE',ink='#4A1F2A',sub='#7A5A60',ac='#B4566A',ac2='#E3B7BE',line='#ECD9D8',dbg='#3A1822',dink='#F8EDEC',tag='연애 · 도화 편'),
})
def _g(t,items,cols=2):
    return f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:24px;margin-top:44px">'+''.join(f'<div style="background:rgba(255,255,255,.65);border-radius:26px;padding:30px 28px"><div style="font-family:Noto Serif KR;font-size:40px;font-weight:700;color:{t["ac"]}">{a}</div><div style="font-size:28px;line-height:1.55;margin-top:10px;color:{t["sub"]}">{b}</div></div>' for a,b in items)+'</div>'
def _l(t,items,mt=44):
    return f'<div class="list" style="margin-top:{mt}px">'+''.join(f'<div><b>{i}</b><span>{x}</span></div>' for i,x in items)+'</div>'
def _ld(t,x,mt=36): return f'<div class="lead" style="margin-top:{mt}px">{x}</div>'
def _B(t,x): return f'<b style="color:{t["ac"]}">{x}</b>'
def _cta(t,l1,l2,btn):
    return (f"""<div style="text-align:center;margin-top:40px"><div style="font-size:30px;letter-spacing:.25em;color:{t['ac2']};font-weight:500">GWIINSAJU</div>
<div style="font-family:Noto Serif KR;font-size:66px;font-weight:700;line-height:1.4;margin-top:40px;color:{t['dink']}">{l1}<br><em style="color:{t['ac2']}">{l2}</em></div>
<div style="font-size:32px;line-height:1.6;margin-top:36px;color:{t['dink']};opacity:.8">생년월일만 넣으면 내 명식을<br>무료로 확인할 수 있어요</div>
<div style="margin-top:60px;display:inline-block;padding:26px 50px;border-radius:999px;background:{t['ac2']};color:{t['dbg']};font-size:34px;font-weight:700">{btn}</div>
<div style="margin-top:28px;font-size:30px;color:{t['dink']};opacity:.75">gwiinsaju.com</div></div>""",True)
def _cover(t,svg,kicker,h,sub):
    return (f"""<div style="position:absolute;inset:0;overflow:hidden"><svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0">{svg}</svg></div>
<div style="position:relative"><div style="margin-top:96px;font-size:30px;letter-spacing:.2em;color:{t['ac2']};font-weight:500">{kicker}</div>
<h1 style="font-size:80px;margin-top:20px;color:{t['dink']}">{h}</h1>
<div class="lead" style="font-size:36px;margin-top:22px">{sub}</div></div>""",True)

def s40(t):
    P=[]
    svg=f'<defs><radialGradient id="g40" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac"]}" stop-opacity=".55"/><stop offset="1" stop-color="{t["ac"]}" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="930" r="360" fill="url(#g40)"/><circle cx="540" cy="930" r="230" fill="none" stroke="{t["ac2"]}" stroke-width="2" opacity=".5"/><circle cx="540" cy="930" r="290" fill="none" stroke="{t["ac2"]}" stroke-width="1" opacity=".3"/><text x="540" y="1010" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="250" fill="{t["dink"]}">氣</text>'
    P.append(_cover(t,svg,'명리학 교양 · 신강 신약','"기가 센 사주",<br><em>정말 따로 있을까?</em>','명리학으로 보는 기운의 강약'))
    P.append((f"""<h1>"너 기 세다"<br><em>들어 본 적 있나요?</em></h1>
{_l(t,[('😶','가만히 있어도 <b>첫인상이 세 보인다</b>는 말을 들어요'),('🗣️','내 한마디에 <b>분위기가 바뀌는</b> 경험이 있어요'),('🧭','한번 정하면 <b>쉽게 꺾이지 않아요</b>')])}
{_ld(t,f'명리학에서는 이런 인상을 흔히 일간의 {_B(t,"기운이 강한 구조")}와 연결해 설명해요.')}""",False))
    A=pillars('예시 명식',['○','甲','甲','○'],['○','寅','卯','○'],'',t,420)
    P.append((f"""<h1>기운의 강약은<br><em>신강 · 신약으로 봐요</em></h1>
<div class="art" style="margin-top:34px">{A}</div>
{_ld(t,f'나(일간)를 돕는 기운이 많으면 {_B(t,"신강(身强)")}, 적으면 {_B(t,"신약(身弱)")}이라고 해요. 같은 오행인 {_B(t,"비겁")}, 나를 생하는 {_B(t,"인성")}, 태어난 {_B(t,"계절(월지)")}이 힘을 보태요.',30)}
<div class="note">※ 위 명식은 이해를 돕기 위한 예시예요.</div>""",False))
    P.append((f"""<h1>해석 ①<br><em>비겁이 강한 구조</em></h1>
{_g(t,[('비겁(比劫)','나와 같은 오행<br>주관 · 독립심 · 추진력'),('양인(羊刃)','양간이 강한 뿌리를 둔 자리<br>甲卯 · 丙午 · 戊午 · 庚酉 · 壬子')])}
{_ld(t,f'비겁이 많으면 {_B(t,"내 생각대로 밀고 나가는 힘")}이 강하다고 봐요. 다만 넘치면 고집으로 비칠 수 있어요.',40)}""",False))
    P.append((f"""<h1>해석 ②<br><em>괴강(魁罡) 일주</em></h1>
<div style="display:flex;gap:20px;justify-content:center;margin-top:44px">{''.join(f'<div style="width:190px;height:190px;border-radius:26px;background:{t["ac"]};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-family:Noto Serif KR;font-size:62px;font-weight:900">{h}</div><div style="font-size:26px;font-weight:700;margin-top:4px">{k}</div></div>' for h,k in[('庚辰','경진'),('庚戌','경술'),('壬辰','임진'),('壬戌','임술')])}</div>
{_ld(t,f'전통적으로 {_B(t,"괴강")}은 결단력과 카리스마의 상징으로 해석해요. 학파에 따라 무술(戊戌)을 넣기도 해요.',44)}
<div class="note">하지만 신살 하나로 성격을 단정하지는 않아요.</div>""",False))
    P.append((f"""<h1>신강 vs 신약<br><em>나는 어느 쪽?</em></h1>
{_g(t,[('💪 신강','밀고 나가는 힘<br>리더십 · 독립심<br><span style="opacity:.75">넘치면 고집</span>'),('🌿 신약','받아들이는 힘<br>협력 · 공감 · 유연함<br><span style="opacity:.75">넘치면 휘둘림</span>')])}
{_ld(t,f'신약이 {_B(t,"약한 사람")}이라는 뜻은 아니에요. 어느 쪽이든 균형을 맞추는 방향이 중요해요.',40)}""",False))
    P.append((f"""<h1>기가 세다는 건<br><em>단점이 아니에요</em></h1>
{_l(t,[('1','기가 센 건 <b>힘의 방향</b>의 문제예요'),('2','신강 · 신약은 <b>명식 전체</b>로 판단해요'),('3','일주 하나, 신살 하나로 <b>단정하지 않아요</b>')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">📌 저장해 두고 "기 세다" 듣는 친구에게 공유</div>""",False))
    P.append(_cta(t,'내 사주는','신강일까 신약일까?','👉 프로필 링크에서 무료 사주 보기'))
    return P

def s41(t):
    P=[]
    coins=''.join(f'<ellipse cx="{x}" cy="{y}" rx="70" ry="22" fill="{t["ac2"]}" stroke="#A88A4E" stroke-width="3"/>' for x,y in[(380,1150),(380,1125),(380,1100),(380,1075),(700,1150),(700,1125)])
    svg=f'<defs><radialGradient id="g41" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".35"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="960" r="360" fill="url(#g41)"/><path d="M440 760 h200 v40 q60 40 60 130 v170 q0 40 -40 40 h-240 q-40 0 -40 -40 v-170 q0 -90 60 -130z" fill="none" stroke="{t["dink"]}" stroke-width="6" opacity=".85"/><rect x="430" y="730" width="220" height="34" rx="10" fill="{t["ac2"]}"/>{"".join(f"<ellipse cx=\"540\" cy=\"{y}\" rx=\"95\" ry=\"24\" fill=\"{t["ac2"]}\" opacity=\".9\"/>" for y in[1080,1050,1020,990])}{coins}'
    P.append(_cover(t,svg,'재물 · 명리학 교양','돈을 버는 사주,<br><em>돈이 모이는 사주</em>','버는 재능과 지키는 재능은 달라요'))
    P.append((f"""<h1>"버는 만큼 쓰는데<br><em>왜 안 모일까?"</em></h1>
{_g(t,[('💸 A','수입은 많은데<br>통장은 늘 비슷'),('🏦 B','수입은 평범한데<br>꾸준히 쌓임')])}
{_ld(t,f'명리학에서는 돈을 {_B(t,"만드는 힘")}과 {_B(t,"지키는 힘")}을 다른 상징으로 나눠서 보기도 해요.',40)}""",False))
    flow=''.join(f'<div style="flex:1;background:{c};color:{fc};border-radius:26px;padding:30px 10px;text-align:center"><div style="font-family:Noto Serif KR;font-size:44px;font-weight:900">{a}</div><div style="font-size:26px;margin-top:8px">{b}</div></div>'+('<div style="align-self:center;font-size:44px;color:'+t['ac']+'">→</div>' if i<2 else '') for i,(a,b,c,fc) in enumerate([('일간','나',t['ac'],'#fff'),('식상','내가 생하는 기운','rgba(255,255,255,.7)',t['ink']),('재성','내가 극하는 기운','rgba(255,255,255,.7)',t['ink'])]))
    P.append((f"""<h1>사주에서 재물은<br><em>재성(財星)</em>으로 봐요</h1>
<div style="display:flex;gap:14px;margin-top:50px">{flow}</div>
{_ld(t,f'재성은 일간이 {_B(t,"극하는 오행")}이에요. 내 재능과 활동(식상)이 재물(재성)로 이어지는 흐름을 {_B(t,"식상생재")}라고 불러요.',44)}""",False))
    P.append((f"""<h1>해석 ①<br><em>돈을 버는 힘</em></h1>
{_l(t,[('🌱','<b>식상생재</b> 재능과 활동이 수입으로 이어지는 구조'),('🎯','<b>편재(偏財)</b> 기회 · 사업 · 넓게 움직이는 재물의 상징'),('🚀','움직이고 시도할수록 <b>흐름이 생긴다</b>고 해석해요')])}""",False))
    P.append((f"""<h1>해석 ②<br><em>돈을 지키는 힘</em></h1>
{_l(t,[('📒','<b>정재(正財)</b> 계획 · 꾸준함 · 안정적인 재물의 상징'),('🏺','<b>재고(財庫)</b> 진·술·축·미를 재물을 담는 창고에 비유하기도 해요'),('🤝','비겁이 강하면 재물을 <b>나누는 상징</b>으로 보기도 해요')])}
<div class="note">재고가 있다고 반드시 부자가 되는 건 아니에요.</div>""",False))
    P.append((f"""<h1>버는 재능 vs<br><em>지키는 재능</em></h1>
{_g(t,[('💰 버는 재능','식상 · 편재<br>기회를 만들고<br>판을 넓히는 힘'),('🏦 지키는 재능','정재 · 인성<br>계획하고<br>꾸준히 쌓는 힘')])}
{_ld(t,f'친구와 연인을 떠올려 보세요. 둘이 {_B(t,"서로 다른 재능")}이라면 오히려 좋은 팀일 수 있어요.',40)}""",False))
    P.append((f"""<h1>사주는 재물 시기를<br><em>정해 주지 않아요</em></h1>
{_l(t,[('1','월급날 <b>자동이체로 먼저 저축</b>하기'),('2','한 달 <b>지출 기록</b>으로 새는 곳 찾기'),('3','버는 재능이라면 <b>지키는 장치</b>를, 지키는 재능이라면 <b>새 시도</b>를')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">📌 저장해 두고 새해 재테크 계획에 쓰기</div>""",False))
    P.append(_cta(t,'내 사주 속 재성은','어디에 있을까?','👉 프로필 링크에서 무료 사주 보기'))
    return P

def s42(t):
    P=[]
    def fl(x,y,s,o):
        return f'<g transform="translate({x} {y}) scale({s})" opacity="{o}">'+''.join(f'<ellipse cx="0" cy="-38" rx="26" ry="40" fill="{t["ac2"]}" transform="rotate({a})"/>' for a in range(0,360,72))+f'<circle r="16" fill="{t["ac"]}"/></g>'
    svg=f'<path d="M160 1350 C260 1150 420 1060 640 980 C760 940 860 860 930 760" stroke="#6B3A3F" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M520 1030 C560 960 640 930 700 900" stroke="#6B3A3F" stroke-width="10" fill="none"/>'+fl(640,960,1.6,1)+fl(820,830,1.3,.95)+fl(930,740,1.1,.9)+fl(470,1060,1.2,.9)+fl(720,880,.9,.85)+fl(300,1180,1,.8)+fl(860,1000,.8,.7)+fl(560,860,.7,.7)
    P.append(_cover(t,svg,'연애 · 도화 편','도화살 있으면<br><em>정말 인기가 많을까?</em>','복숭아꽃에 담긴 진짜 의미'))
    P.append((f"""<h1>가만히 있어도<br><em>사람이 꼬이는 친구</em></h1>
{_l(t,[('🌸','처음 본 사람과도 <b>금방 친해져요</b>'),('👀','특별히 꾸미지 않아도 <b>눈길이 가요</b>'),('💬','"너 도화살 있지?" 소리를 <b>자주 들어요</b>')])}
{_ld(t,f'명리학에서는 이런 매력을 {_B(t,"도화(桃花)")}의 상징으로 설명하곤 해요.')}""",False))
    P.append((f"""<h1>도화는<br><em>자 · 오 · 묘 · 유</em></h1>
{_g(t,[('寅午戌 → 卯','인·오·술이 있으면 묘가 도화'),('申子辰 → 酉','신·자·진이 있으면 유가 도화'),('巳酉丑 → 午','사·유·축이 있으면 오가 도화'),('亥卯未 → 子','해·묘·미가 있으면 자가 도화')])}
{_ld(t,f'전통적으로 {_B(t,"년지나 일지")}를 기준으로 보고, 자·오·묘·유는 각 계절의 {_B(t,"한가운데")} 기운이에요.',34)}""",False))
    P.append((f"""<h1>해석 ①<br><em>도화가 있는 자리</em></h1>
{_l(t,[('🌍','<b>년 · 월</b> 사회적인 관계에서 드러나는 매력'),('💞','<b>일지</b> 가까운 관계, 배우자 자리에서의 매력'),('🌙','<b>시</b> 시간이 지날수록 드러나는 매력')])}
<div class="note">자리별 의미는 전통적인 해석 방식 중 하나예요.</div>""",False))
    P.append((f"""<h1>해석 ②<br><em>도화는 쓰임이 중요해요</em></h1>
{_ld(t,f'같은 도화라도 {_B(t,"명식 전체")}에 따라 다르게 봐요. 예를 들어 표현의 기운인 {_B(t,"식상")}과 함께 있으면 매력이 {_B(t,"재능과 표현")}으로 드러난다고 보기도 해요.',44)}
{_g(t,[('🎤 표현','말 · 콘텐츠 · 무대'),('🤝 관계','영업 · 상담 · 서비스')])}""",False))
    P.append((f"""<h1>도화살<br><em>옛날 vs 요즘</em></h1>
{_g(t,[('📜 옛날','이성 문제의 상징<br>"살(煞)"을 붙여<br>조심할 기운으로 봄'),('📱 요즘','사람을 끄는 매력<br>연예인 · 인플루언서<br>영업왕의 기운')])}
{_ld(t,f'같은 기운도 {_B(t,"시대와 쓰임")}에 따라 해석이 달라져요.',40)}""",False))
    P.append((f"""<h1>도화가 없어도<br><em>매력은 있어요</em></h1>
{_l(t,[('1','도화는 매력의 <b>한 가지 상징</b>일 뿐이에요'),('2','도화가 없다고 <b>인기가 없는 게 아니에요</b>'),('3','신살 하나로 연애를 <b>단정하지 않아요</b>')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">💌 "너 도화살 있지?" 그 친구에게 보내 주기</div>""",False))
    P.append(_cta(t,'내 사주에도','도화가 있을까?','👉 프로필 링크에서 무료 사주 보기'))
    return P
DECKS.update({'S40':s40,'S41':s41,'S42':s42})
THEMES['S43']=dict(bg='#F3EDF0',ink='#3A2233',sub='#6E5A66',ac='#9A4A6E',ac2='#D9B3C4',line='#E3D6DD',dbg='#2A1A26',dink='#F5ECF0',tag='연애 · 이별 고민')
def s43(t):
    P=[]
    svg=(f'<defs><radialGradient id="g43" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".35"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs>'
         f'<circle cx="540" cy="960" r="380" fill="url(#g43)"/>'
         f'<g transform="translate(540 960)"><path d="M0 120 C-90 60 -170 0 -170 -70 C-170 -120 -130 -150 -90 -150 C-50 -150 -20 -125 0 -95 Z" fill="{t["ac"]}" transform="translate(-40 0) rotate(-8)"/>'
         f'<path d="M0 120 C90 60 170 0 170 -70 C170 -120 130 -150 90 -150 C50 -150 20 -125 0 -95 Z" fill="{t["ac2"]}" transform="translate(40 0) rotate(8)"/></g>'
         f'<path d="M500 1090 L560 1030 L520 990 L575 930 L540 880" stroke="{t["dbg"]}" stroke-width="10" fill="none" stroke-linejoin="round"/>')
    P.append(_cover(t,svg,'연애 · 이별 고민','사랑하는데도<br><em>헤어지고 싶은 이유</em>','사랑만으로 관계를 유지할 수 있을까?'))
    P.append((f"""<h1>"보고 싶은데,<br><em>그만하고 싶어"</em></h1>
{_g(t,[('💗','보고 싶다는<br>마음'),('🥀','이제는 그만하고<br>싶다는 마음')])}
{_ld(t,f'모순처럼 느껴지지만, 관계에서는 {_B(t,"여러 감정이 동시에")} 나타날 수 있어요.',40)}""",False))
    P.append((f"""<h1>사랑과<br><em>관계의 만족도는 달라요</em></h1>
{_g(t,[('사랑','상대를<br>좋아하는 마음'),('관계 만족도','함께하는 일상이<br>편안한지')])}
{_ld(t,f'좋아하는 마음이 남아 있어도 {_B(t,"반복되는 갈등과 실망")} 때문에 관계를 이어 가기 어려울 수 있어요.',40)}""",False))
    P.append((f"""<h1>서로 원하는<br><em>사랑의 모습이 달라요</em></h1>
{_l(t,[('📱','<b>연락</b> 자주 vs 필요할 때만'),('💬','<b>표현</b> 말로 vs 행동으로'),('🗓️','<b>미래</b> 함께 계획 vs 지금에 집중')])}
{_ld(t,f'내가 원하는 사랑의 방식과 상대가 원하는 관계의 모습이 {_B(t,"다를 수도")} 있어요.')}""",False))
    P.append((f"""<h1>명리학에서 보는<br><em>합(合)과 충(沖)</em></h1>
{_g(t,[('🤝 합','관계가 묶이고<br>결합하는 상징'),('⚡ 충','부딪히고<br>변화하는 상징')])}
<div class="note" style="margin-top:40px">하지만 합이 있다고 반드시 행복한 관계가 되는 것도, 충이 있다고 반드시 헤어지는 것도 아니에요.</div>""",False))
    P.append((f"""<h1>좋아하는 마음만큼<br><em>중요한 것</em></h1>
{_l(t,[('1','함께 있을 때 <b>존중받고</b> 있나요?'),('2','내 감정을 <b>솔직하게 표현</b>할 수 있나요?'),('3','두 사람이 <b>함께 문제를 해결</b>하려 노력하나요?')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">📌 저장해 두고 마음이 복잡할 때 다시 보기</div>""",False))
    P.append((f"""<h1>좋아한다는 이유로<br><em>모든 상처를 감당할 필요는 없어요</em></h1>
{_ld(t,f'사랑은 서로를 잃지 않으려는 마음뿐 아니라, 서로가 {_B(t,"자신답게 살아갈 수 있도록 존중하는 태도")}이기도 해요.',44)}
<div class="art" style="margin-top:40px"><svg width="560" height="260" viewBox="0 0 560 260"><circle cx="200" cy="130" r="110" fill="{t['ac2']}" opacity=".6"/><circle cx="360" cy="130" r="110" fill="{t['ac']}" opacity=".45"/><text x="150" y="142" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="{t['ink']}">나답게</text><text x="350" y="142" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="#fff">너답게</text></svg></div>
<div style="margin-top:34px;font-size:32px;font-weight:700;color:{t['ac']}">💌 연애 고민 중인 친구에게 보내 주기</div>""",False))
    P.append(_cta(t,'우리 두 사람의 관계,','명리학으로 돌아보기','👉 프로필 링크에서 궁합 보기'))
    return P
DECKS['S43']=s43
THEMES['S44']=dict(bg='#F2EFE6',ink='#2B2A1E',sub='#6A6553',ac='#7A5F2A',ac2='#D2B477',line='#DED7C4',dbg='#1F2A22',dink='#F2EFE6',tag='재물 · 명리학 교양')
THEMES['S45']=dict(bg='#ECEEF1',ink='#1F2733',sub='#5C6573',ac='#34507A',ac2='#C7B48A',line='#D6DAE1',dbg='#18202C',dink='#ECEEF1',tag='직업 · 십성 교양')
def s44(t):
    P=[]
    svg=(f'<defs><radialGradient id="g44" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".4"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs>'
         f'<circle cx="540" cy="980" r="380" fill="url(#g44)"/>'
         f'<path d="M330 900 L540 760 L750 900 Z" fill="{t["ac2"]}"/><rect x="370" y="900" width="340" height="250" fill="none" stroke="{t["dink"]}" stroke-width="6"/>'
         f'<rect x="490" y="1010" width="100" height="140" rx="50" fill="{t["ac2"]}" opacity=".85"/>'
         +''.join(f'<ellipse cx="{x}" cy="{y}" rx="46" ry="15" fill="{t["ac2"]}" stroke="#A88A4E" stroke-width="3"/>' for x,y in[(300,1180),(300,1160),(300,1140),(790,1180),(790,1160)]))
    P.append(_cover(t,svg,'재물 · 명리학 교양','재물 창고가 있으면<br><em>정말 부자가 될까?</em>','사주 속 재고(財庫)의 진짜 뜻'))
    P.append((f"""<h1>"너 사주에<br><em>재물 창고 있대"</em></h1>
{_l(t,[('🏺','재물운을 찾아보다 <b>재고</b>라는 말을 들었어요'),('💭','창고가 있으면 <b>돈이 저절로 모일까</b> 궁금해요'),('🤔','내 사주에도 있는지 <b>알고 싶어요</b>')])}
{_ld(t,f'전통 명리학에서 재고는 {_B(t,"재성의 기운이 저장되는 구조")}와 관련된 개념이에요.')}""",False))
    P.append((f"""<h1>진 · 술 · 축 · 미<br><em>사고지(四庫地)</em></h1>
<div style="display:flex;gap:20px;justify-content:center;margin-top:44px">{''.join(f'<div style="width:190px;height:190px;border-radius:26px;background:{t["ac"]};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-family:Noto Serif KR;font-size:80px;font-weight:900">{h}</div><div style="font-size:26px;font-weight:700">{k}</div></div>' for h,k in[('辰','진토'),('戌','술토'),('丑','축토'),('未','미토')])}</div>
{_ld(t,f'명리학에서는 이 네 글자를 {_B(t,"사고지")}라고 부르고, 기운을 {_B(t,"저장하고 거두어들이는")} 관점에서 해석하기도 해요.',44)}""",False))
    P.append((f"""<h1>재고는 어떻게<br><em>판단할까?</em></h1>
{_ld(t,f'먼저 {_B(t,"일간에 따라 재성의 오행")}을 찾고, 그 기운과 지지의 관계를 살펴봐요.',40)}
{_g(t,[('庚 일간','재성 = 목(木)<br>목의 창고 → <b>未</b>'),('戊 일간','재성 = 수(水)<br>수의 창고 → <b>辰</b>')])}
<div class="note">※ 이해를 돕기 위한 예시예요. 구체적인 판단 기준은 학파마다 달라요.</div>""",False))
    P.append((f"""<h1>재고가 있으면<br><em>돈이 저절로 모일까?</em></h1>
{_ld(t,f'"창고"라는 표현 때문에 큰돈을 모을 수 있다고 생각하기 쉬워요. 하지만 {_B(t,"특정 글자나 구조만으로 실제 재산을 예측할 수는 없어요.")}',40)}
<div class="note" style="margin-top:40px">재고는 재물의 상징을 해석하는 개념이지, 부자가 된다는 약속이 아니에요.</div>""",False))
    P.append((f"""<h1>창고보다 중요한<br><em>돈의 흐름</em></h1>
{_g(t,[('💸 수입 많음','지출이 크면<br>자산이 쌓이기 어려움'),('🌱 수입 불규칙','꾸준히 관리하면<br>경제적 기반을 만들 수 있음')])}
{_ld(t,f'결국 자산은 {_B(t,"들어오는 돈과 나가는 돈의 차이")}에서 쌓여요.',40)}""",False))
    P.append((f"""<h1>진짜 재물 창고를<br><em>만드는 방법</em></h1>
{_l(t,[('1','매달 <b>일정한 금액</b>을 먼저 저축하기'),('2','통신비 · 구독료 같은 <b>고정비</b> 점검하기'),('3','예상하지 못한 지출에 대비한 <b>비상금</b> 만들기')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">📌 저장해 두고 새해 재테크 계획에 쓰기</div>""",False))
    P.append(_cta(t,'내 사주 속 재물의 상징,','어디에 있을까?','👉 프로필 링크에서 무료 사주 보기'))
    return P
def s45(t):
    P=[]
    svg=(f'<defs><radialGradient id="g45" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".35"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs>'
         f'<circle cx="540" cy="980" r="380" fill="url(#g45)"/>'
         f'<path d="M180 1240 L420 1040 L560 1130 L900 820" stroke="{t["ac2"]}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
         f'<path d="M900 820 l-70 10 M900 820 l-10 70" stroke="{t["ac2"]}" stroke-width="14" stroke-linecap="round"/>'
         f'<path d="M540 1050 C540 990 520 950 480 930" stroke="#7FA07A" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M480 930 C450 925 440 950 445 965 C470 965 482 948 480 930Z" fill="#7FA07A"/><path d="M540 1000 C560 975 585 978 595 995 C578 1010 555 1010 540 1000Z" fill="#7FA07A"/>'
         f'<rect x="470" y="1050" width="140" height="20" rx="8" fill="{t["dink"]}" opacity=".4"/>')
    P.append(_cover(t,svg,'직업 · 십성 교양','살인상생(殺印相生),<br><em>어려움을 성장으로</em>','압박을 배움으로 바꾸는 사주 구조'))
    P.append((f"""<h1>같은 어려움에도<br><em>다르게 성장하는 사람</em></h1>
{_g(t,[('📚','어려움 속에서<br>새 기술을 배우는 사람'),('🏆','경쟁 속에서<br>나만의 무기를 만드는 사람')])}
{_ld(t,f'전통 명리학에서는 이런 과정을 {_B(t,"살인상생")}의 상징에 비유하기도 해요.',40)}""",False))
    flow=''.join(f'<div style="flex:1;background:{c};color:{fc};border-radius:26px;padding:28px 8px;text-align:center"><div style="font-family:Noto Serif KR;font-size:60px;font-weight:900">{a}</div><div style="font-size:26px;font-weight:700;margin-top:6px">{b}</div><div style="font-size:23px;margin-top:4px;opacity:.85">{d}</div></div>'+(f'<div style="align-self:center;text-align:center;font-size:24px;color:{t["ac"]};font-weight:700">{["금생수","수생목"][i]}<br><span style="font-size:40px">→</span></div>' if i<2 else '') for i,(a,b,d,c,fc) in enumerate([('庚','편관','경쟁 · 압박','rgba(255,255,255,.7)',t['ink']),('壬','편인','배움 · 지식','rgba(255,255,255,.7)',t['ink']),('甲','일간','나',t['ac'],'#fff')]))
    P.append((f"""<h1>살인상생이란?</h1>
<div style="display:flex;gap:10px;margin-top:46px">{flow}</div>
{_ld(t,f'{_B(t,"편관")}이 {_B(t,"인성")}을 생하고, 인성이 다시 {_B(t,"일간")}을 생하는 관계예요. 갑목 일간에게 경금은 편관, 임수는 편인이에요.',40)}""",False))
    P.append((f"""<h1>편관과 인성의<br><em>상징</em></h1>
{_g(t,[('⚔️ 편관(偏官)','경쟁 · 압박<br>도전 · 책임'),('📖 인성(印星)','배움 · 지식<br>자격 · 보호')])}
{_ld(t,f'압박(편관)이 바로 나를 치지 않고 {_B(t,"배움(인성)을 거쳐")} 나를 키우는 흐름으로 해석해요.',40)}""",False))
    P.append((f"""<h1>직업에서 보는<br><em>살인상생</em></h1>
{_l(t,[('💼','어려운 업무를 맡으며 <b>전문성</b>을 키우는 모습'),('🏃','치열한 환경에서 <b>새로운 능력</b>을 갖추는 모습'),('🎓','압박 속에서 <b>자격 · 공부</b>로 길을 여는 모습')])}""",False))
    P.append((f"""<h1>있다고 반드시<br><em>성공하는 건 아니에요</em></h1>
{_ld(t,f'살인상생 구조가 있다고 반드시 사회적으로 성공하는 것은 아니에요. {_B(t,"전체 명식의 구성과 오행의 강약")}을 함께 살펴봐야 해요.',40)}
<div class="note" style="margin-top:40px">현실에서도 어려운 경험 자체보다 그 경험을 어떻게 활용하는지가 중요해요.</div>""",False))
    P.append((f"""<h1>지금의 어려움을<br><em>성장으로 바꾸려면</em></h1>
{_l(t,[('1','지금 겪는 일에서 <b>배우고 있는 것</b>은?'),('2','앞으로 <b>써먹을 수 있는 기술</b>은?'),('3','이 경험이 나에게 남길 <b>경쟁력</b>은?')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">💌 요즘 힘든 친구에게 보내 주기</div>""",False))
    P.append(_cta(t,'나의 직업적 기질,','명리학으로 확인하기','👉 프로필 링크에서 무료 사주 보기'))
    return P
DECKS.update({'S44':s44,'S45':s45})
THEMES['S46']=dict(bg='#F6EFEA',ink='#3D2620',sub='#76605A',ac='#B0573F',ac2='#E6B9A0',line='#E8D9CF',dbg='#2E1D19',dink='#F7EEE8',tag='궁합 · 명리학 교양')
THEMES['S47']=dict(bg='#F1EEF6',ink='#2C2440',sub='#665E7A',ac='#6A4FA3',ac2='#C9B6E8',line='#DDD6EA',dbg='#1F1A2E',dink='#F2EEF8',tag='연애 · 십성 편')
THEMES['S48']=dict(bg='#F1EEE5',ink='#232A24',sub='#5F665D',ac='#2F5A45',ac2='#C9B07A',line='#DAD5C6',dbg='#18211B',dink='#F1EEE5',tag='명리학 교양 · 삼재')
def _cells(t,items,size=170,fs=60):
    return '<div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin-top:40px">'+''.join(f'<div style="width:{size}px;height:{size}px;border-radius:24px;background:{t["ac"]};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-family:Noto Serif KR;font-size:{fs}px;font-weight:900">{h}</div><div style="font-size:24px;font-weight:700">{k}</div></div>' for h,k in items)+'</div>'
def s46(t):
    P=[]
    an=['🐭','🐮','🐯','🐰','🐲','🐍','🐴','🐑','🐵','🐔','🐶','🐷']
    import math
    ring=''.join(f'<text x="{540+300*math.sin(2*math.pi*i/12):.0f}" y="{960-300*math.cos(2*math.pi*i/12)+22:.0f}" text-anchor="middle" font-size="62" font-family="Noto Color Emoji">{a}</text>' for i,a in enumerate(an))
    svg=(f'<defs><radialGradient id="g46" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".35"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="960" r="400" fill="url(#g46)"/>'
         f'<circle cx="540" cy="960" r="300" fill="none" stroke="{t["ac2"]}" stroke-width="2" opacity=".5"/>{ring}'
         f'<text x="540" y="1000" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="120" fill="{t["dink"]}">日柱</text>')
    P.append(_cover(t,svg,'궁합 · 명리학 교양','띠 궁합 vs 일주 궁합,<br><em>뭐가 더 정확할까?</em>','"우리 띠 궁합 안 좋대"가 신경 쓰인다면'))
    P.append((f"""<h1>"우리 띠 궁합이<br><em>안 좋대…"</em></h1>
{_l(t,[('🐯','띠 궁합표를 보고 <b>괜히 마음이 쓰였어요</b>'),('🤔','띠는 안 맞는데 <b>실제로는 잘 맞아요</b>'),('💭','띠 말고 <b>더 정확한 궁합</b>은 없을까요?')])}
{_ld(t,f'띠는 사주 여덟 글자 중 {_B(t,"태어난 해의 지지 한 글자")}예요.')}""",False))
    P.append((f"""<h1>띠 궁합은<br><em>년지(年支)의 관계</em></h1>
{_g(t,[('🤝 삼합','인오술 · 신자진<br>사유축 · 해묘미'),('💞 육합','자축 · 인해 · 묘술<br>진유 · 사신 · 오미'),('⚡ 충','자오 · 축미 · 인신<br>묘유 · 진술 · 사해'),('📌 기준','태어난 해의<br>지지 한 글자')])}""",False))
    P.append((f"""<h1>일주 궁합은<br><em>나 자신과 배우자 자리</em></h1>
{_g(t,[('일간(日干)','나 자신을 나타내는 글자<br>두 사람 기운의 생 · 극'),('일지(日支)','배우자 자리라고 불러요<br>두 일지의 합 · 충')])}
{_ld(t,f'그래서 연애·결혼 궁합에서는 띠보다 {_B(t,"일주")}를 더 비중 있게 보는 경우가 많아요.',40)}""",False))
    P.append((f"""<h1>띠가 충이어도<br><em>일주가 다를 수 있어요</em></h1>
{_g(t,[('사람 A','쥐띠(子)<br>일주 갑인(甲寅)'),('사람 B','말띠(午)<br>일주 기해(己亥)')])}
{_ld(t,f'띠는 {_B(t,"자오충")}이지만, 일간은 {_B(t,"갑기합")}, 일지는 {_B(t,"인해합")}이에요. 이렇게 띠와 일주가 다른 그림을 보여 줄 때가 있어요.',40)}
<div class="note">※ 이해를 돕기 위한 예시예요.</div>""",False))
    P.append((f"""<h1>띠 궁합 vs 일주 궁합<br><em>한눈에 비교</em></h1>
{_g(t,[('🐰 띠 궁합','1글자 · 년지<br>사회적 관계 · 첫인상<br>가볍게 보기 좋음'),('🌿 일주 궁합','2글자 · 일주<br>가까운 관계 · 일상<br>연애에서 더 비중 있게')])}
{_ld(t,f'둘 다 일부예요. 실제 궁합은 {_B(t,"명식 전체")}와 두 사람의 대화·존중으로 만들어져요.',40)}""",False))
    P.append((f"""<h1>궁합표 하나로<br><em>단정하지 마세요</em></h1>
{_l(t,[('1','띠 궁합은 <b>여덟 글자 중 한 글자</b>의 관계예요'),('2','충이 있다고 <b>헤어지는 게 아니에요</b>'),('3','합이 있다고 <b>저절로 잘 맞는 것도 아니에요</b>')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">💌 "우리 띠 궁합 안 좋대" 했던 사람에게 보내 주기</div>""",False))
    P.append(_cta(t,'우리 두 사람의 일주,','어떤 관계일까?','👉 프로필 링크에서 궁합 보기'))
    return P
def s47(t):
    P=[]
    svg=(f'<defs><radialGradient id="g47" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".4"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="980" r="380" fill="url(#g47)"/>'
         f'<rect x="330" y="800" width="420" height="300" rx="40" fill="none" stroke="{t["dink"]}" stroke-width="6" opacity=".8"/>'
         f'<path d="M540 1030 C480 990 430 950 430 905 C430 875 455 855 480 855 C505 855 525 870 540 890 C555 870 575 855 600 855 C625 855 650 875 650 905 C650 950 600 990 540 1030Z" fill="{t["ac2"]}"/>'
         f'<rect x="330" y="800" width="420" height="300" rx="40" fill="{t["dbg"]}" opacity=".55"/>'
         f'<text x="540" y="1180" text-anchor="middle" font-family="Noto Sans KR" font-weight="500" font-size="34" fill="{t["dink"]}" opacity=".8">(사실은 좋아하는 중)</text>')
    P.append(_cover(t,svg,'연애 · 십성 편','좋아하는데<br><em>티가 안 나는 사람</em>','사주로 보는 마음 표현 방식'))
    P.append((f"""<h1>"나 좋아하는 거<br><em>맞아?"</em></h1>
{_l(t,[('📱','연락은 꾸준한데 <b>표현은 없어요</b>'),('🙂','다정한데 <b>모두에게 다정한 것 같아요</b>'),('🤐','좋아한다는 말을 <b>끝까지 안 해요</b>')])}
{_ld(t,f'명리학에서는 마음을 드러내는 방식을 {_B(t,"십성")}의 상징으로 설명하기도 해요.')}""",False))
    P.append((f"""<h1>십성은<br><em>나와 다른 기운의 관계</em></h1>
{_g(t,[('비겁','나와 같은 기운'),('식상','내가 생하는 기운 · 표현'),('재성','내가 극하는 기운 · 실속'),('관성','나를 극하는 기운 · 절제'),('인성','나를 생하는 기운 · 생각')])}""",False))
    P.append((f"""<h1>티가 잘 나는<br><em>표현 방식</em></h1>
{_l(t,[('🏃','<b>비겁</b> 친구처럼 직진해요. 자주 만나자고 해요'),('🎤','<b>식상</b> 말과 표정으로 드러나요. 칭찬이 많아요'),('🎁','<b>재성</b> 챙겨 주는 행동으로 보여 줘요')])}""",False))
    P.append((f"""<h1>티가 잘 안 나는<br><em>표현 방식</em></h1>
{_l(t,[('🧱','<b>관성</b> 책임감으로 표현해요. 약속을 꼭 지켜요'),('📚','<b>인성</b> 속으로 오래 생각해요. 조용히 배려해요')])}
{_ld(t,f'말은 적어도 {_B(t,"행동의 일관성")}에 마음이 담겨 있을 수 있어요.',40)}
<div class="note">※ 십성 하나로 사람의 마음을 단정하지 않아요.</div>""",False))
    P.append((f"""<h1>티 나는 사람 vs<br><em>티 안 나는 사람</em></h1>
{_g(t,[('📣 티 나는 사람','말 · 표정 · 연락으로<br>"좋아해"가 바로 보임'),('🌙 티 안 나는 사람','약속 · 배려 · 꾸준함으로<br>시간이 지나야 보임')])}
{_ld(t,f'내 연인, 내 친구는 어느 쪽인가요? 서로의 {_B(t,"표현 방식이 다를 뿐")}일 수 있어요.',40)}""",False))
    P.append((f"""<h1>마음이 헷갈릴 땐<br><em>이렇게 해 보세요</em></h1>
{_l(t,[('1','말보다 <b>행동의 꾸준함</b>을 먼저 보기'),('2','"나는 이런 표현이 좋아"라고 <b>먼저 말해 주기</b>'),('3','결국 마음은 <b>직접 대화</b>로 확인하기')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">💌 표현 서툰 그 사람에게 보내 주기</div>""",False))
    P.append(_cta(t,'그 사람의 표현 방식,','사주로 확인하기','👉 프로필 링크에서 궁합 보기'))
    return P
def s48(t):
    P=[]
    svg=(f'<defs><radialGradient id="g48" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".35"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="980" r="380" fill="url(#g48)"/>'
         +''.join(f'<g transform="translate({x} 980)"><circle r="120" fill="none" stroke="{t["ac2"]}" stroke-width="4" opacity="{o}"/><text y="40" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="110" fill="{t["dink"]}" opacity="{o}">{c}</text><text y="170" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="30" fill="{t["ac2"]}" opacity="{o}">{k}</text></g>' for x,c,k,o in[(260,'巳','2025',.45),(540,'午','2026',.65),(820,'未','2027',1)]))
    P.append(_cover(t,svg,'명리학 교양 · 삼재','삼재(三災),<br><em>정말 3년 동안 조심해야 할까?</em>','2027년 날삼재 띠와 삼재의 진짜 의미'))
    P.append((f"""<h1>"올해 삼재래"<br><em>들으면 괜히 불안하죠</em></h1>
{_l(t,[('😟','삼재라는 말에 <b>괜히 걱정</b>이 돼요'),('📰','"2027년 삼재 끝나는 띠" <b>기사</b>를 봤어요'),('🤔','삼재가 <b>정확히 뭔지</b> 궁금해요')])}
{_ld(t,f'삼재는 {_B(t,"띠(년지)를 기준")}으로 보는 민간 신살이에요.')}""",False))
    P.append((f"""<h1>삼재는<br><em>이렇게 정해요</em></h1>
{_g(t,[('신자진 띠','원숭이 · 쥐 · 용<br>→ 인 · 묘 · 진년'),('해묘미 띠','돼지 · 토끼 · 양<br>→ 사 · 오 · 미년'),('인오술 띠','호랑이 · 말 · 개<br>→ 신 · 유 · 술년'),('사유축 띠','뱀 · 닭 · 소<br>→ 해 · 자 · 축년')])}
{_ld(t,'3년에 걸쳐 들삼재 · 눌삼재 · 날삼재로 불러요.',30)}""",False))
    P.append((f"""<h1>2027년 정미년은<br><em>해묘미 띠 날삼재</em></h1>
{_cells(t,[('亥','돼지띠'),('卯','토끼띠'),('未','양띠')],210,80)}
{_ld(t,f'2025 을사 · 2026 병오 · 2027 정미년으로 이어진 해묘미 띠 삼재의 {_B(t,"마지막 해")}예요. 2028 무신년부터는 인오술 띠의 삼재가 시작돼요.',40)}""",False))
    P.append((f"""<h1>삼재를<br><em>어떻게 봐야 할까?</em></h1>
{_ld(t,f'삼재는 {_B(t,"띠 한 글자")}만 보는 신살이에요. 같은 띠라도 사주 여덟 글자와 대운의 흐름은 사람마다 달라요.',40)}
<div class="note" style="margin-top:40px">삼재라고 반드시 나쁜 일이 생기는 것도, 삼재가 아니라고 늘 좋은 것도 아니에요.</div>""",False))
    P.append((f"""<h1>삼재에 대한<br><em>오해 vs 실제</em></h1>
{_g(t,[('😨 오해','3년 내내<br>안 좋은 일만 생긴다<br>큰일은 다 미뤄야 한다'),('🌿 실제','띠 기준 민간 신살<br>명식 전체와 대운을<br>함께 봐야 함')])}
{_ld(t,f'옛사람들은 삼재를 {_B(t,"조심하고 점검하는 시기")}로 여겼어요.',40)}""",False))
    P.append((f"""<h1>불안 대신<br><em>점검의 시간으로</em></h1>
{_l(t,[('1','새해 <b>계획과 예산</b>을 한 번 더 점검하기'),('2','무리한 일정보다 <b>컨디션 관리</b> 챙기기'),('3','큰 결정은 <b>충분히 알아보고</b> 정하기')])}
<div style="margin-top:44px;font-size:32px;font-weight:700;color:{t['ac']}">💌 돼지 · 토끼 · 양띠 친구에게 보내 주기</div>""",False))
    P.append(_cta(t,'띠 말고 내 사주 전체로,','2027년 확인하기','👉 프로필 링크에서 신년운세 보기'))
    return P
DECKS.update({'S46':s46,'S47':s47,'S48':s48})
THEMES['S49']=dict(bg='#F6EFE9',ink='#3A2420',sub='#76605A',ac='#BD5A41',ac2='#E8C07A',line='#E9DACF',dbg='#26181A',dink='#F7EEE8',tag='2027 인연운 · 일간별')
def s49(t):
    P=[]
    dots=''.join(f'<g transform="translate({540+250*__import__("math").sin(2*__import__("math").pi*i/5):.0f} {930-250*__import__("math").cos(2*__import__("math").pi*i/5):.0f})"><circle r="56" fill="{EL[k][0]}"/><text y="20" text-anchor="middle" font-family="Noto Serif KR" font-weight="700" font-size="54" fill="#fff">{EL[k][1]}</text></g>' for i,k in enumerate(['화','토','금','수','목']))
    svg=(f'<defs><radialGradient id="g49" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".6"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs>'
         f'<circle cx="540" cy="980" r="260" fill="url(#g49)"/>{dots}'
         f'<path d="M540 870 C585 935 600 980 580 1020 C565 1050 515 1050 500 1020 C480 980 495 935 540 870Z" fill="{t["ac2"]}"/><path d="M540 940 C560 975 565 995 555 1015 C548 1028 532 1028 525 1015 C515 995 520 975 540 940Z" fill="#fff" opacity=".85"/><rect x="522" y="1040" width="36" height="90" rx="8" fill="{t["dink"]}" opacity=".9"/>')
    P.append(_cover(t,svg,'2027 정미년 · 인연운','2027년 정미년,<br><em>인연운 먼저 움직이는 일간</em>','넘겨서 내 일간 찾기 🔮'))
    P.append((f"""<h1>같은 정미년인데<br><em>왜 흐름이 다를까?</em></h1>
<div style="display:flex;gap:30px;justify-content:center;margin-top:44px"><div style="width:300px;height:300px;border-radius:30px;background:{t['ac']};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-size:26px;opacity:.85">2027 천간</div><div style="font-family:Noto Serif KR;font-size:140px;font-weight:900;line-height:1.1">丁</div><div style="font-size:30px;font-weight:700">정화 · 음화</div></div>
<div style="width:300px;height:300px;border-radius:30px;background:rgba(255,255,255,.7);display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-size:26px;color:{t['sub']}">나의</div><div style="font-family:Noto Serif KR;font-size:110px;font-weight:900;line-height:1.2;color:{t['ink']}">日干</div><div style="font-size:30px;font-weight:700;color:{t['ink']}">일간</div></div></div>
{_ld(t,f'2027년 천간 {_B(t,"정화(丁)")}가 {_B(t,"내 일간")}에게 어떤 십성이 되는지에 따라 인연의 흐름이 달라져요. 일간은 일주의 첫 글자예요.',40)}""",False))
    def el(k,ilgan,ss,head,desc,tip):
        c,h=EL[k]
        return (f"""<div style="display:flex;align-items:center;gap:28px;margin-top:10px"><div style="width:150px;height:150px;border-radius:50%;background:{c};color:#fff;display:flex;align-items:center;justify-content:center;font-family:Noto Serif KR;font-size:80px;font-weight:900">{h}</div>
<div><div style="font-size:30px;color:{t['sub']};font-weight:700">{ilgan} 일간</div><div style="margin-top:10px"><span class="chip" style="background:{t['ac']};color:#fff">丁 = {ss}</span></div></div></div>
<h1 style="margin-top:40px">{head}</h1>
{_ld(t,desc,30)}
<div class="note" style="margin-top:36px">💡 {tip}</div>""",False)
    P.append(el('목','🌳 갑목 · 을목','식상 (표현)','숨기던 마음이<br><em>말로 나가는 해</em>',f'목이 화를 생하니 정화는 {_B(t,"식상")}이에요. 표현의 기운이 늘어 {_B(t,"마음을 드러내는 일")}이 자연스러워지는 흐름으로 봐요.','말이 앞서기 쉬우니 표현만큼 상대의 속도도 살피기'))
    P.append(el('화','🔥 병화 · 정화','비겁 (나와 같은 기운)','존재감은 커지고<br><em>자존심 싸움은 조심</em>',f'같은 화 기운이 더해져 {_B(t,"비겁")}이 강해져요. 존재감과 자신감이 커지는 흐름이지만, 관계에서는 {_B(t,"고집")}으로 비칠 수 있어요.','이기는 대화보다 이어지는 대화 고르기'))
    P.append(el('토','⛰️ 무토 · 기토','인성 (나를 생하는 기운)','챙겨 주는 사람에게<br><em>마음이 열려요</em>',f'화가 토를 생하니 정화는 {_B(t,"인성")}이에요. 나를 이해하고 {_B(t,"돌봐 주는 사람")}에게 마음이 가는 흐름으로 해석해요.','받는 만큼 고마움도 말로 전하기'))
    P.append(el('금','⚔️ 경금 · 신금','관성 (나를 극하는 기운)','인연이<br><em>진지하게 다가오는 흐름</em>',f'화가 금을 극하니 정화는 {_B(t,"관성")}이에요. 전통적으로 관계·책임의 상징이라 {_B(t,"진지한 인연")}의 흐름으로 보기도 해요.','가볍게 넘기지 말고 천천히 알아 가기'))
    P.append((el('수','💧 임수 · 계수','재성 (내가 극하는 기운)','끌림이<br><em>행동으로 이어지기 쉬워요</em>',f'수가 화를 극하니 정화는 {_B(t,"재성")}이에요. 끌림이 {_B(t,"현실적인 행동")}으로 이어지기 쉬운 흐름으로 봐요.','일간은 시작점일 뿐, 실제 시기는 일지 합·충과 대운까지 함께 봐야 해요')[0],False))
    P.append(_cta(t,'내 일간과 일지, 대운까지','2027년 인연운 보기','👉 프로필 링크에서 무료 확인'))
    return P
DECKS['S49']=s49
THEMES['S50']=dict(bg='#EEEFF4',ink='#1F2438',sub='#5D6278',ac='#47527F',ac2='#C8CDE0',line='#D8DBE6',dbg='#141829',dink='#ECEEF6',tag='연말 특집 · 일간별')
def s50(t):
    P=[]
    stars=''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ECEEF6" opacity="{o}"/>' for x,y,r,o in[(140,640,2,.7),(300,780,3,.5),(930,620,2,.6),(850,840,3,.5),(200,1060,2,.6),(960,1080,3,.4),(720,700,2,.6),(420,1180,2,.5)])
    svg=(f'<defs><radialGradient id="g50" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".35"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs>{stars}'
         f'<circle cx="540" cy="960" r="330" fill="url(#g50)"/><circle cx="540" cy="960" r="150" fill="#ECEEF6"/><circle cx="600" cy="920" r="140" fill="{t["dbg"]}"/>'
         f'<g transform="translate(270 1150)"><rect width="540" height="96" rx="48" fill="#262C45"/><text x="270" y="62" text-anchor="middle" font-family="Noto Sans KR" font-weight="500" font-size="34" fill="#ECEEF6">2026년, 이제 놓아 줄게 🌙</text></g>')
    P.append(_cover(t,svg,'2026 마지막 주 · 일간별','2026년 마지막 주,<br><em>놓아야 할 인연 패턴</em>','너는 몇 번 패턴이야?'))
    P.append((f"""<h1>연애에서 반복되는 반응,<br><em>일간에 드러나요</em></h1>
{_ld(t,f'일간은 {_B(t,"타고난 기운의 결")}이에요. 그래서 연애에서 비슷한 상황마다 {_B(t,"반복되는 반응")}이 드러나기도 해요.',40)}
{_g(t,[('🌳 목','갑 · 을'),('🔥 화','병 · 정'),('⛰️ 토','무 · 기'),('⚔️ 금','경 · 신'),('💧 수','임 · 계'),('🔍 일간','일주의 첫 글자')],3)}""",False))
    def el(k,ilgan,head,desc,tip):
        c,h=EL[k]
        return (f"""<div style="display:flex;align-items:center;gap:28px"><div style="width:150px;height:150px;border-radius:50%;background:{c};color:#fff;display:flex;align-items:center;justify-content:center;font-family:Noto Serif KR;font-size:80px;font-weight:900">{h}</div>
<div style="font-size:34px;color:{t['sub']};font-weight:700">{ilgan} 일간</div></div>
<h1 style="margin-top:40px">{head}</h1>
{_ld(t,desc,30)}
<div class="note" style="margin-top:36px">🌙 2027년엔 {tip}</div>""",False)
    P.append(el('목','🌳 갑목 · 을목','챙겨 주면 사랑이라 믿고<br><em>내 마음은 뒤로 미뤄요</em>',f'뻗어 나가며 돌보는 목의 기운처럼, 상대를 챙기는 데 익숙해 {_B(t,"내 마음은 늘 뒷순서")}가 되기 쉬워요.','내가 원하는 것도 먼저 말해 보기'))
    P.append(el('화','🔥 병화 · 정화','뜨거울 땐 다 주다가<br><em>식으면 한 번에 멀어져요</em>',f'타오르는 화의 기운처럼 마음이 {_B(t,"빠르게 뜨거워지고 빠르게 식는")} 패턴이 반복될 수 있어요.','온도보다 속도를 맞춰 보기'))
    P.append(el('토','⛰️ 무토 · 기토','익숙함을 인연이라 착각하고<br><em>오래 버텨요</em>',f'머무르고 지키는 토의 기운처럼 {_B(t,"익숙한 관계를 쉽게 놓지 못하고")} 오래 견디는 쪽을 택하기 쉬워요.','버티는 것과 지키는 것을 구분해 보기'))
    P.append(el('금','⚔️ 경금 · 신금','자존심 때문에 먼저 말 못 하고<br><em>기회를 놓쳐요</em>',f'단단하고 기준이 분명한 금의 기운처럼, {_B(t,"먼저 숙이는 걸 어려워해")} 타이밍을 놓치기도 해요.','"보고 싶어" 한마디 먼저 해 보기'))
    P.append((el('수','💧 임수 · 계수','상대 속마음을 혼자 해석하다<br><em>지쳐 버려요</em>',f'깊이 흐르는 수의 기운처럼 생각이 깊어 {_B(t,"상대의 마음을 혼자 해석하다")} 먼저 지치기 쉬워요.','추측 대신 직접 물어보기')[0].replace('</div>""','')+f'<div style="margin-top:24px;font-size:26px;color:{t["sub"]}">※ 일간 하나로 인연을 단정하지 않아요. 일지와 십성까지 함께 봐야 해요.</div>',False))
    P.append(_cta(t,'내 일간은 몇 번 패턴?','2027년엔 다르게','👉 프로필 링크에서 무료 확인'))
    return P
DECKS['S50']=s50
THEMES['S51']=dict(bg='#F5EEF0',ink='#3A2230',sub='#735E68',ac='#B04F72',ac2='#EBC2CF',line='#E8D8DE',dbg='#26161F',dink='#F7EDF0',tag='2027년 1월 · 일주별')
def s51(t):
    P=[]
    svg=(f'<defs><radialGradient id="g51" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{t["ac2"]}" stop-opacity=".4"/><stop offset="1" stop-color="{t["ac2"]}" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="900" r="320" fill="url(#g51)"/>'
         f'<rect x="380" y="640" width="320" height="520" rx="48" fill="#3A2532" stroke="{t["ac2"]}" stroke-width="4"/><rect x="404" y="690" width="272" height="420" rx="16" fill="{t["dbg"]}"/>'
         f'<rect x="424" y="730" width="232" height="120" rx="22" fill="{t["ac"]}"/><text x="540" y="780" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="28" fill="#fff">💌 새 메시지</text><text x="540" y="822" text-anchor="middle" font-family="Noto Sans KR" font-size="24" fill="#fff" opacity=".9">잘 지냈어? 새해 복…</text>'
         f'<text x="540" y="950" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="88" fill="{t["dink"]}">1月</text>')
    P.append(_cover(t,svg,'2027년 1월 · 일주별','2027년 1월,<br><em>먼저 연락 오는 사람</em>','새해 첫 달, 누가 먼저 연락할까요 💌'))
    P.append((f"""<h1>1월은 아직<br><em>병오년 신축월</em>이에요</h1>
{_g(t,[('📅 2027년 1월','연주 <b>丙午</b> (입춘 전)<br>월주 <b>辛丑</b> (소한 이후)'),('🌱 입춘 (2월 4일 무렵)','이때부터 연주가<br><b>丁未</b>로 바뀌어요')])}
{_ld(t,f'그래서 1월 흐름은 {_B(t,"신축월(辛丑月)")}이 내 일주와 만드는 {_B(t,"합 · 충")}으로 봐요.',40)}""",False))
    def grp(icon,who,ilju,rel,head,desc):
        return (f"""<div style="display:flex;align-items:center;gap:24px"><div style="font-size:96px">{icon}</div><div><div style="font-size:34px;font-weight:700;color:{t['ink']}">{who}</div><div style="font-size:27px;color:{t['sub']};margin-top:6px">{ilju}</div></div></div>
<div style="margin-top:28px"><span class="chip" style="background:{t['ac']};color:#fff">{rel}</span></div>
<h1 style="margin-top:30px">{head}</h1>
{_ld(t,desc,26)}""",False)
    P.append(grp('🔥','병화(丙) 일간','병자 · 병인 · 병진 · 병오 · 병신 · 병술','丙 + 辛 = 병신합','상대가 먼저<br><em>마음을 표현해요</em>',f'월간 {_B(t,"신금(辛)")}과 내 일간이 합을 이뤄, 나를 향한 마음이 {_B(t,"먼저 다가오는 흐름")}으로 봐요.'))
    P.append(grp('🐭','자(子) 일지','갑자 · 병자 · 무자 · 경자 · 임자','子 + 丑 = 자축합','배우자 자리가<br><em>움직여요</em>',f'배우자 자리인 일지가 월지 {_B(t,"축(丑)")}과 합을 이뤄, {_B(t,"가까운 인연의 연락")}이 늘어나는 흐름으로 해석해요.'))
    P.append(grp('🐑','미(未) 일지','을미 · 정미 · 기미 · 신미 · 계미','未 ↔ 丑 = 축미충','정리됐던 관계에서<br><em>다시 연락이 와요</em>',f'충은 {_B(t,"닫혀 있던 것이 흔들리는")} 상징이에요. 끝났던 관계가 다시 움직일 수 있어요.'))
    P.append(grp('🐍','사(巳) · 유(酉) 일지','을사 · 정사 · 기사 · 신사 · 계사<br>을유 · 정유 · 기유 · 신유 · 계유','巳 · 酉 + 丑 = 사유축 반합','망설이던 사람이<br><em>움직여요</em>',f'일지가 월지 축(丑)과 {_B(t,"금 기운으로 묶이는")} 흐름이라, 머뭇거리던 관계가 {_B(t,"한 걸음 다가오기")} 쉬워요.'))
    P.append((f"""<h1>연락이 와도<br><em>다 받을 필요는 없어요</em></h1>
{_l(t,[('🐮','<b>축(丑) 일지</b> 같은 글자가 겹쳐 익숙한 옛 인연이 다시 떠오르기 쉬워요'),('⚡','<b>충으로 오는 연락</b>은 한 번 더 확인하고 답하기'),('💭','연락보다 중요한 건 <b>지금 내 마음</b>이에요')])}
<div class="note" style="margin-top:34px">※ 일주는 사주 여덟 글자 중 두 글자라 경향으로 봐 주세요. 연락을 예언하는 내용이 아니에요.</div>""",False))
    P.append(_cta(t,'내 일주는','몇 번에 해당될까?','👉 프로필 링크에서 무료 확인'))
    return P
DECKS['S51']=s51
THEMES['S53']=dict(bg='#F1F3EE',ink='#26322B',sub='#5F6B63',ac='#3E7A5E',ac2='#BFD9C9',line='#DCE3DD',dbg='#17221C',dink='#EEF4EF',tag='일간별 · 우정')
THEMES['S54']=dict(bg='#F4F0F6',ink='#2E2438',sub='#6B6075',ac='#7A5A9E',ac2='#D6C6E8',line='#E3DBEA',dbg='#1E1727',dink='#F2EDF7',tag='일간별 · 연애')
THEMES['S55']=dict(bg='#F2F1EA',ink='#24302A',sub='#5E665F',ac='#2F6B4F',ac2='#D9C89A',line='#E0DDD0',dbg='#14201A',dink='#F3F0E4',tag='일간별 · 소비')
EL5=[('🌳','갑·을목','#4E8B5F'),('🔥','병·정화','#C2553F'),('⛰️','무·기토','#B08A4A'),('⚔️','경·신금','#8A8F99'),('💧','임·계수','#3F6E9E')]
def _elcard(t,i,head,body):
    ic,nm,c=EL5[i]
    return (f'<div style="background:#fff;border-radius:26px;padding:30px 34px;border-left:10px solid {c};margin-top:22px">'
            f'<div style="font-size:33px;font-weight:700;color:{t["ink"]}">{ic} {nm} <span style="color:{c}">· {head}</span></div>'
            f'<div style="font-size:28px;line-height:1.6;color:{t["sub"]};margin-top:10px">{body}</div></div>')
def _eldeck(t,cov,intro,basis,rows,compare_t,compare,summary_t,summary,note,cta):
    P=[cov,intro,basis]
    P.append((f'<h1>{rows[0][0]}</h1>'+''.join(_elcard(t,i,h,b) for i,(h,b) in enumerate(rows[1][:2])),False))
    P.append((f'<h1>{rows[0][1]}</h1>'+''.join(_elcard(t,i+2,h,b) for i,(h,b) in enumerate(rows[1][2:])),False))
    P.append((f'<h1>{compare_t}</h1>'+_g(t,compare,2),False))
    P.append((f'<h1>{summary_t}</h1>'+_l(t,summary)+f'<div class="note" style="margin-top:34px">{note}</div>',False))
    P.append(_cta(t,*cta))
    return P
def s53(t):
    svg=(f'<circle cx="430" cy="900" r="150" fill="none" stroke="{t["ac2"]}" stroke-width="6"/><circle cx="650" cy="900" r="150" fill="none" stroke="{t["ac2"]}" stroke-width="6" stroke-dasharray="18 16"/>'
         f'<text x="430" y="935" text-anchor="middle" font-size="96">🙂</text><text x="650" y="935" text-anchor="middle" font-size="96">😶</text>')
    cov=_cover(t,svg,'일간별 · 우정','친구와 <em>조용히<br>멀어지는 순간</em>','말은 안 해도, 이때 마음이 닫혀요')
    intro=(f"""<h1>싸운 것도 아닌데<br><em>왜 멀어졌을까?</em></h1>
{_g(t,[('📵 답장이 느려짐','예전엔 바로 오던 답이<br>하루씩 늦어져요'),('🙂 "다음에 보자"','약속을 잡자는 말이<br>인사말이 돼요'),('🫥 근황을 모름','요즘 뭐 하는지<br>SNS로만 알게 돼요'),('🤐 속얘기 끊김','고민을 더 이상<br>먼저 꺼내지 않아요')])}
{_ld(t,f'친구가 멀어지는 이유는 사람마다 달라요. 무엇에 {_B(t,"서운함을 느끼는지")}가 다르거든요.',40)}""",False)
    basis=(f"""<h1>명리학에서 친구는<br><em>비겁(比劫)</em>으로 봐요</h1>
{_g(t,[('🤝 비견·겁재','나와 같은 오행. 친구·동료·<br>경쟁자의 상징'),('🧭 일간 오행','내가 관계에서<br>무엇을 중요하게 여기는지')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}이 중요하게 여기는 가치를 기준으로, 그 가치가 무너질 때 나타나는 {_B(t,"거리두기 경향")}을 정리했어요.',40)}""",False)
    rows=(['목·화 일간이<br><em>멀어지는 순간</em>','토·금·수 일간이<br><em>멀어지는 순간</em>'],
          [('성장을 무시당할 때','"그게 되겠어?" 같은 말을 들으면 겉으론 웃어도 꿈 얘기를 더 안 꺼내요'),
           ('마음이 식었다 느낄 때','열정적으로 챙겼는데 반응이 없으면, 어느 날 한 번에 연락이 뜸해져요'),
           ('믿음이 깨질 때','한 번 한 약속을 가볍게 어기면 티 안 내고 조용히 선을 그어요'),
           ('선을 넘을 때','사적인 영역을 함부로 건드리면 "아, 여기까지" 하고 정리해요'),
           ('속마음을 몰라줄 때','혼자 오래 참다가, 설명할 기운이 없어지면 말없이 멀어져요')])
    compare=[('🌳 목','꿈과 계획을 진지하게<br>들어 주기'),('🔥 화','고마운 마음을<br>바로 표현하기'),('⛰️ 토','작은 약속부터<br>지키기'),('⚔️ 금','경계를 존중하고<br>솔직하게 사과하기'),('💧 수','먼저 안부 묻고<br>천천히 기다려 주기'),('🫂 공통','"요즘 어때?"<br>한마디가 시작')]
    summary=[('🌙','멀어짐은 <b>손절</b>이 아니라 <b>거리 조절</b>일 수 있어요'),('🔑','다시 가까워지는 열쇠는 그 친구가 <b>중요하게 여기는 가치</b>'),('💬','모든 관계를 붙잡을 필요는 없어요. <b>편한 관계</b>가 남아요')]
    return _eldeck(t,cov,intro,basis,rows,'일간별<br><em>다시 가까워지는 법</em>',compare,'저장해 두고<br><em>꺼내 볼 것</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 실제 관계는 대화와 상황이 더 중요해요.',('그 친구 일간은','뭘까?','👉 프로필 링크에서 무료 확인'))
def s54(t):
    svg=(f'<rect x="390" y="700" width="300" height="420" rx="44" fill="#2C2238" stroke="{t["ac2"]}" stroke-width="4"/>'
         f'<rect x="420" y="770" width="200" height="70" rx="20" fill="{t["ac"]}"/><text x="520" y="815" text-anchor="middle" font-family="Noto Sans KR" font-size="26" fill="#fff">뭐 해?</text>'
         f'<text x="660" y="880" text-anchor="end" font-family="Noto Sans KR" font-size="24" fill="{t["ac2"]}">읽음 · 3시간 전</text>'
         f'<text x="540" y="1040" text-anchor="middle" font-size="110">💭</text>')
    cov=_cover(t,svg,'일간별 · 연애','연애할 때<br><em>불안해지는 순간</em>','그리고 그 사람을 안심시키는 한마디')
    intro=(f"""<h1>좋아하는데<br><em>왜 불안할까?</em></h1>
{_g(t,[('⏳ 답장이 늦을 때','"바쁜가?"가 "식었나?"로<br>바뀌는 순간'),('📷 SNS는 하면서','나한테는 연락이<br>없을 때'),('🗓️ 계획이 없을 때','다음 만남이<br>정해지지 않았을 때'),('🙂 말투가 달라질 때','이모티콘 하나에도<br>마음이 쓰여요')])}
{_ld(t,f'불안의 버튼은 사람마다 달라요. 그래서 {_B(t,"안심시키는 말")}도 달라요.',40)}""",False)
    basis=(f"""<h1>명리학으로 보는<br><em>관계 속 안정감</em></h1>
{_g(t,[('🫂 인성','보호받고 이해받는 느낌'),('🛡️ 관성','약속·책임·관계의 확실함'),('💬 식상','표현하고 반응받는 것'),('🌿 일간 오행','무엇에서 안정감을 얻는지')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}이 바라는 안정감을 기준으로 정리했어요. 불안을 사주만으로 설명할 순 없어요.',40)}""",False)
    rows=(['목·화 일간이<br><em>불안해지는 순간</em>','토·금·수 일간이<br><em>불안해지는 순간</em>'],
          [('미래 얘기가 없을 때','"우리 다음에 뭐 할까?"가 사라지면 관계가 멈췄다고 느껴요 → <b>"다음 달에 같이 가자"</b>'),
           ('반응이 미지근할 때','표현했는데 돌아오는 게 없으면 확 식은 줄 알아요 → <b>"너 덕분에 오늘 좋았어"</b>'),
           ('약속이 흔들릴 때','일정이 자꾸 바뀌면 나는 우선순위가 아닌가 싶어요 → <b>"이번 주 토요일은 꼭 비워 둘게"</b>'),
           ('말과 행동이 다를 때','앞뒤가 안 맞으면 혼자 의심이 커져요 → <b>"솔직하게 말할게"</b>'),
           ('거리가 느껴질 때','연락이 뜸하면 혼자 해석하다 지쳐요 → <b>"생각나서 연락했어"</b>')])
    compare=[('🌳 목','함께하는 <b>미래</b>'),('🔥 화','즉각적인 <b>반응</b>'),('⛰️ 토','지켜지는 <b>약속</b>'),('⚔️ 금','일관된 <b>솔직함</b>'),('💧 수','먼저 오는 <b>연락</b>'),('🫂 공통','불안을 <b>말로 꺼내기</b>')]
    summary=[('💭','불안은 사랑이 없다는 뜻이 아니라 <b>확인받고 싶은 마음</b>'),('🗝️','상대 일간이 바라는 안정감을 알면 <b>한마디</b>가 달라져요'),('🙅','계속 불안하게 만드는 관계라면 <b>내 마음</b>도 돌봐 주세요')]
    return _eldeck(t,cov,intro,basis,rows,'일간별로<br><em>안심이 되는 것</em>',compare,'저장해 두고<br><em>꺼내 볼 것</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 사주로 상대의 마음을 단정할 수 없어요.',('그 사람 일간은','뭘까?','👉 프로필 링크에서 무료 궁합'))
def s55(t):
    svg=(f'<rect x="360" y="760" width="360" height="230" rx="28" fill="#20322A" stroke="{t["ac2"]}" stroke-width="4"/>'
         f'<rect x="360" y="810" width="360" height="40" fill="{t["ac2"]}" opacity=".7"/><rect x="400" y="900" width="120" height="50" rx="10" fill="{t["ac2"]}"/>'
         f'<text x="540" y="740" text-anchor="middle" font-size="90">🧾</text><text x="690" y="950" text-anchor="end" font-family="Noto Serif KR" font-weight="900" font-size="40" fill="{t["dink"]}">財</text>')
    cov=_cover(t,svg,'일간별 · 소비','돈 쓸 때 나오는<br><em>진짜 성격</em>','영수증을 보면 그 사람이 보여요')
    intro=(f"""<h1>같은 10만 원도<br><em>쓰는 곳이 달라요</em></h1>
{_g(t,[('🎁 사람에게','선물·밥값은<br>아깝지 않은 사람'),('📚 나에게','배움·경험에는<br>지갑이 열리는 사람'),('🏦 미래에게','일단 모으고 봐야<br>마음이 편한 사람'),('⚡ 지금에게','기분 좋을 때<br>한 번에 쓰는 사람')])}
{_ld(t,f'소비 습관에는 그 사람이 {_B(t,"무엇을 중요하게 여기는지")}가 드러나요.',40)}""",False)
    basis=(f"""<h1>명리학에서 재물은<br><em>재성(財星)</em>이에요</h1>
{_g(t,[('📐 재성이란','일간이 극(剋)하는 오행.<br>다루고 관리하는 대상'),('🧭 일간별 재성','갑을→토 · 병정→금<br>무기→수 · 경신→목 · 임계→화')])}
{_ld(t,f'재성은 {_B(t,"돈을 대하는 태도")}의 상징이에요. 재성이 많다고 부자, 적다고 가난한 건 아니에요.',40)}""",False)
    rows=(['목·화 일간의<br><em>소비 스타일</em>','토·금·수 일간의<br><em>소비 스타일</em>'],
          [('성장에 투자','재성이 토라 기반을 다지는 데 관심. 책·강의·장비에 지갑이 열려요'),
           ('기분과 사람','재성이 금이라 결과물이 확실한 걸 좋아해요. 분위기 좋으면 한턱 쏴요'),
           ('모아야 편함','재성이 수라 흐름을 살펴요. 통장 잔고가 마음의 안정이에요'),
           ('기준이 확실','재성이 목이라 필요한 건 바로, 아닌 건 끝까지 안 사요'),
           ('경험에 씀','재성이 화라 여행·공연처럼 기억에 남는 데 쓰고 싶어요')])
    compare=[('🌳 목','배움 💸 <b>충동구매</b> 주의'),('🔥 화','한턱 💸 <b>분위기 지출</b> 주의'),('⛰️ 토','저축 💸 <b>아끼다 기회</b> 놓침'),('⚔️ 금','실속 💸 <b>고가 한 방</b> 주의'),('💧 수','경험 💸 <b>소액 반복</b> 주의'),('🧾 공통','고정비부터 <b>점검</b>')]
    summary=[('🧾','소비 습관은 <b>성격</b>이고, 고칠 수 있는 <b>습관</b>이에요'),('📅','새해엔 <b>고정비 점검 + 자동이체 저축</b>부터'),('🤝','같이 돈 쓰는 사람과 <b>기준</b>을 미리 맞춰 보세요')]
    return _eldeck(t,cov,intro,basis,rows,'일간별<br><em>지출 주의 포인트</em>',compare,'저장해 두고<br><em>새해 가계부에</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자예요. 사주는 재물 시기나 재산을 정해 주지 않아요.',('내 사주 속 재성은','어디에 있을까?','👉 프로필 링크에서 무료 확인'))
DECKS.update({'S53':s53,'S54':s54,'S55':s55})
THEMES['S56']=dict(bg='#F3F0EC',ink='#2B2622',sub='#6A615A',ac='#A0523C',ac2='#E3C2A8',line='#E4DCD3',dbg='#1F1814',dink='#F5EEE7',tag='신강·신약 · 연애')
THEMES['S57']=dict(bg='#F6EFF1',ink='#35212A',sub='#735C66',ac='#C0507A',ac2='#F0C3D3',line='#EBDBE0',dbg='#2A1620',dink='#F8ECF1',tag='일간별 · 고백')
THEMES['S58']=dict(bg='#F4F1E8',ink='#2A2A24',sub='#66655B',ac='#8A6D2F',ac2='#E2CF9B',line='#E3DECF',dbg='#1C1B15',dink='#F4EFE0',tag='2027 · 입춘')
def s56(t):
    svg=(f'<rect x="300" y="760" width="200" height="300" rx="20" fill="{t["ac"]}"/><rect x="580" y="860" width="200" height="200" rx="20" fill="none" stroke="{t["ac2"]}" stroke-width="6"/>'
         f'<text x="400" y="935" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="80" fill="#fff">强</text><text x="680" y="985" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="80" fill="{t["ac2"]}">弱</text>')
    P=[_cover(t,svg,'신강·신약 · 연애','신강 vs 신약,<br><em>연애할 때 다른 점</em>','기가 센 사람, 맞춰 주는 사람의 사랑법')]
    P.append((f"""<h1>"나는 왜 연애만 하면<br><em>늘 이 역할일까?"</em></h1>
{_g(t,[('🧭 늘 리드하는 쪽','데이트 장소도, 결정도<br>내가 정해야 편해요'),('🫶 늘 맞춰 주는 쪽','상대가 좋으면<br>나도 좋다고 말해요'),('⚡ 부딪히는 커플','둘 다 자기 기준이<br>확실해서 자주 충돌'),('🌫️ 서로 눈치 보는 커플','둘 다 양보하다<br>결정이 안 나요')])}
{_ld(t,f'이 차이를 명리학에서는 {_B(t,"신강(身强) · 신약(身弱)")}으로 설명하기도 해요.',40)}""",False))
    P.append((f"""<h1>신강·신약은<br><em>일간의 힘</em>이에요</h1>
{_g(t,[('💪 신강','나(일간)를 돕는 기운이 많아<br>주체성이 강한 구조'),('🌿 신약','나를 쓰는 기운이 많아<br>주변과 맞추는 구조'),('📅 판단 기준','태어난 달(월령)·통근·<br>생조를 함께 봐요'),('⚖️ 좋고 나쁨 X','강약은 성향의 차이지<br>운의 좋고 나쁨이 아니에요')])}""",False))
    P.append((f"""<h1>신강의 연애<br><em>"내가 지켜 줄게"</em></h1>
{_l(t,[('🧭','관계에서 <b>방향을 정하고</b> 이끄는 편이에요'),('🛡️','내 사람은 <b>확실하게 챙기고</b> 지키려 해요'),('⚡','서운하면 <b>바로 말하는</b> 편이라 오해가 짧아요'),('⚠️','주의: 내 기준이 <b>정답처럼</b> 들리지 않게')])}""",False))
    P.append((f"""<h1>신약의 연애<br><em>"너한테 맞춰 줄게"</em></h1>
{_l(t,[('👂','상대 마음을 <b>먼저 읽고</b> 배려하는 편이에요'),('🤝','함께하는 사람에게서 <b>힘을 얻어요</b>'),('🌙','갈등이 싫어 <b>참고 넘기다</b> 한 번에 지칠 수 있어요'),('⚠️','주의: 원하는 걸 <b>말로 꺼내는</b> 연습이 필요해요')])}""",False))
    P.append((f"""<h1>우리 커플은<br><em>어떤 조합?</em></h1>
{_g(t,[('💪+💪 신강+신강','에너지는 최고, 주도권 싸움 주의.<br><b>역할 나누기</b>가 핵심'),('🌿+🌿 신약+신약','다정하지만 결정이 느려요.<br><b>한 사람이 먼저 제안</b>하기'),('💪+🌿 신강+신약','리드와 배려가 맞물려요.<br><b>한쪽만 참지 않게</b> 체크'),('🔄 공통','강약보다 중요한 건<br><b>대화하는 방식</b>')])}""",False))
    P.append((f"""<h1>저장해 두고<br><em>꺼내 볼 것</em></h1>
{_l(t,[('💪','신강이면: <b>"넌 어떻게 생각해?"</b> 먼저 묻기'),('🌿','신약이면: <b>"나는 이게 좋아"</b> 먼저 말하기'),('⚖️','강약은 사주 <b>전체 구조</b>로 판단해요')])}
<div class="note" style="margin-top:34px">※ 신강·신약은 일주 하나나 오행 개수로 판단하지 않아요. 연애 성향을 단정하는 기준도 아니에요.</div>""",False))
    P.append(_cta(t,'나는 신강일까','신약일까?','👉 프로필 링크에서 무료 확인'))
    return P
def s57(t):
    svg=(f'<path d="M540 1080 C 380 960 300 860 380 780 C 440 720 520 750 540 800 C 560 750 640 720 700 780 C 780 860 700 960 540 1080 Z" fill="{t["ac"]}"/>'
         f'<text x="540" y="930" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="44" fill="#fff">좋아해</text>')
    cov=_cover(t,svg,'일간별 · 고백','고백받았을 때<br><em>나오는 진짜 반응</em>','표정은 숨겨도 이건 못 숨겨요')
    intro=(f"""<h1>"좋아해" 그 한마디에<br><em>반응이 다 달라요</em></h1>
{_g(t,[('😳 얼굴부터 빨개짐','대답보다<br>표정이 먼저'),('🤔 "생각해 볼게"','진지해서<br>바로 답 못 함'),('😆 장난으로 넘김','부끄러워서<br>농담부터 나옴'),('🫣 잠수','마음 정리하느라<br>연락이 뜸해짐')])}
{_ld(t,f'반응이 다른 건 {_B(t,"마음을 정리하는 방식")}이 다르기 때문이에요.',40)}""",False)
    basis=(f"""<h1>명리학으로 보는<br><em>마음을 받는 방식</em></h1>
{_g(t,[('💬 식상','감정을 바로 표현하는 힘'),('🛡️ 관성','관계를 신중하게 정하는 힘'),('🫂 인성','받아들이고 생각하는 힘'),('🌿 일간 오행','설렘을 처리하는 속도')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}의 성향을 기준으로 정리했어요. 실제 반응은 상대와의 관계에 따라 달라요.',40)}""",False)
    rows=(['목·화 일간의<br><em>고백 반응</em>','토·금·수 일간의<br><em>고백 반응</em>'],
          [('"진짜? 언제부터?"','궁금한 게 많아 질문이 쏟아져요. 마음이 있으면 바로 미래 얘기까지 해요'),
           ('표정에서 이미 답','숨기질 못해요. 좋으면 그 자리에서 "나도!"가 나오는 편'),
           ('"조금만 시간 줘"','쉽게 정하지 않아요. 대신 한 번 정하면 오래 가요'),
           ('담백한 한 줄','"응, 나도"처럼 짧게 답해요. 짧아도 진심이에요'),
           ('혼자 곱씹기','속으로 여러 번 생각하고, 며칠 뒤 긴 답장을 보내요')])
    compare=[('🌳 목','답을 <b>재촉하지 말고</b><br>질문에 성실히'),('🔥 화','<b>분위기 좋은 곳</b>에서<br>진심을 바로'),('⛰️ 토','<b>시간을 주고</b><br>꾸준히 보여 주기'),('⚔️ 금','<b>돌려 말하지 말고</b><br>솔직하게'),('💧 수','<b>글로 전하면</b><br>마음이 잘 닿아요'),('💌 공통','거절도 존중받을<br><b>대답</b>이에요')]
    summary=[('💭','바로 답이 없다고 <b>마음이 없는 건 아니에요</b>'),('🗝️','상대 일간의 <b>속도</b>에 맞춰 기다려 주기'),('🙏','거절이어도 <b>용기 낸 마음</b>은 소중해요')]
    return _eldeck(t,cov,intro,basis,rows,'일간별로<br><em>고백 잘 닿는 법</em>',compare,'저장해 두고<br><em>고백 전에 꺼내 보기</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 사주로 고백 성공 여부를 알 수는 없어요.',('그 사람 일간은','뭘까?','👉 프로필 링크에서 무료 궁합'))
def s58(t):
    svg=(f'<line x1="200" y1="900" x2="880" y2="900" stroke="{t["ac2"]}" stroke-width="6"/>'
         f'<circle cx="320" cy="900" r="22" fill="{t["dink"]}"/><text x="320" y="850" text-anchor="middle" font-family="Noto Sans KR" font-size="30" fill="{t["dink"]}">1월 1일</text>'
         f'<circle cx="700" cy="900" r="34" fill="{t["ac2"]}"/><text x="700" y="840" text-anchor="middle" font-family="Noto Sans KR" font-weight="700" font-size="34" fill="{t["ac2"]}">입춘</text>'
         f'<text x="320" y="990" text-anchor="middle" font-size="70">🐴</text><text x="700" y="1000" text-anchor="middle" font-size="80">🐑</text>')
    P=[_cover(t,svg,'2027 · 입춘','1월생인데<br><em>양띠가 아니라고?</em>','사주에서 띠가 바뀌는 날은 따로 있어요')]
    P.append((f"""<h1>2027년 1월에 태어나면<br><em>무슨 띠일까?</em></h1>
{_g(t,[('📅 달력 기준','2027년생이니까<br>양띠?'),('🧧 설날 기준','설날(2월 7일 무렵)<br>전이면 말띠?'),('🌱 사주 기준','입춘(2월 4일 무렵)<br>전이면 말띠'),('🤔 그래서','기준마다<br>답이 달라요')])}
{_ld(t,f'사주(명리학)에서는 보통 {_B(t,"입춘")}을 한 해의 시작으로 봐요.',40)}""",False))
    P.append((f"""<h1>사주의 새해는<br><em>입춘(立春)</em>이에요</h1>
{_g(t,[('🌱 입춘이란','24절기 중 봄의 시작.<br>보통 양력 2월 4일 무렵'),('⏰ 절입 시각','해마다 시각이 달라<br>만세력으로 확인해요'),('🐴 입춘 전','2026년 병오(丙午)년<br>말띠 기운'),('🐑 입춘 후','2027년 정미(丁未)년<br>양띠 기운')])}""",False))
    P.append((f"""<h1>예시로 보면<br><em>이렇게 달라요</em></h1>
{_l(t,[('🐴','<b>2027년 1월 15일생</b> → 연주 丙午 (말띠)'),('🐴','<b>2027년 2월 4일 새벽생</b> → 절입 시각 전이면 丙午'),('🐑','<b>2027년 2월 4일 오후생</b> → 절입 시각 후면 丁未'),('🐑','<b>2027년 3월생</b> → 연주 丁未 (양띠)')])}
<div class="note" style="margin-top:30px">※ 예시예요. 입춘 당일생은 정확한 출생 시각과 절입 시각을 함께 확인해야 해요.</div>""",False))
    P.append((f"""<h1>달도 1일이 아니라<br><em>절기로 바뀌어요</em></h1>
{_l(t,[('📆','사주의 월(月)은 <b>매달 1일</b>이 아니라 <b>절기</b>로 나눠요'),('❄️','예: <b>소한(1월 5일 무렵)</b>부터 축월, <b>입춘</b>부터 인월'),('🔍','그래서 <b>절기 전후 생일</b>은 월주도 달라질 수 있어요')])}""",False))
    P.append((f"""<h1>띠 기준,<br><em>한눈에 비교</em></h1>
{_g(t,[('📅 양력 1월 1일','일상·나이 계산 기준'),('🧧 음력 설날','민속·전통 풍습 기준'),('🌱 입춘','사주 연주(年柱) 기준'),('🌿 절기','사주 월주(月柱) 기준')])}
{_ld(t,f'띠 운세를 볼 때 {_B(t,"어느 기준")}인지 먼저 확인하는 게 좋아요.',40)}""",False))
    P.append((f"""<h1>저장해 두고<br><em>공유할 것</em></h1>
{_l(t,[('🌱','사주의 새해는 <b>입춘</b>, 보통 2월 4일 무렵'),('⏰','입춘·절기 당일생은 <b>출생 시각</b>까지 확인'),('🐑','띠는 사주 여덟 글자 중 <b>한 글자</b>일 뿐이에요')])}
<div class="note" style="margin-top:34px">※ 띠 하나로 성격이나 운을 단정하지 않아요. 사주는 연·월·일·시 전체로 봐요.</div>""",False))
    P.append(_cta(t,'내 진짜 사주 띠는','뭘까?','👉 프로필 링크에서 무료 확인'))
    return P
DECKS.update({'S56':s56,'S57':s57,'S58':s58})
THEMES['S59']=dict(bg='#F2F0EE',ink='#2C2A30',sub='#67636C',ac='#5A6F9A',ac2='#C9D3E8',line='#E0DEE3',dbg='#191B24',dink='#EEF0F6',tag='일간별 · 위로')
THEMES['S60']=dict(bg='#F7EFEE',ink='#3A2323',sub='#765F5E',ac='#B4493F',ac2='#F0C2B8',line='#ECDAD7',dbg='#2A1614',dink='#F9EDEA',tag='일간별 · 확신')
THEMES['S61']=dict(bg='#F5F0E6',ink='#2E2A22',sub='#6B6458',ac='#B4642E',ac2='#E9CFA4',line='#E6DDCC',dbg='#201910',dink='#F6EEDD',tag='2027 정미년 · 화생토')
def s59(t):
    svg=(f'<circle cx="540" cy="920" r="230" fill="none" stroke="{t["ac2"]}" stroke-width="3" opacity=".5"/>'
         f'<text x="540" y="960" text-anchor="middle" font-size="150">🫂</text><text x="540" y="1110" text-anchor="middle" font-family="Noto Sans KR" font-size="30" fill="{t["ac2"]}">"괜찮아, 내가 있잖아"</text>')
    cov=_cover(t,svg,'일간별 · 위로','연인이 힘들 때<br><em>진짜 필요한 위로</em>','같은 "괜찮아"도 닿는 방식이 달라요')
    intro=(f"""<h1>위로했는데<br><em>왜 더 서운해할까?</em></h1>
{_g(t,[('🛠️ 해결책을 줬는데','"그 말 듣자고<br>한 거 아닌데…"'),('🤐 가만히 있어 줬는데','"관심 없는 거야?"'),('💬 계속 물어봤는데','"혼자 있고 싶어"'),('🎁 선물을 줬는데','"말로 해 주지…"')])}
{_ld(t,f'힘들 때 필요한 위로는 사람마다 달라요. {_B(t,"받고 싶은 방식")}이 다르거든요.',40)}""",False)
    basis=(f"""<h1>명리학으로 보는<br><em>위로를 받는 방식</em></h1>
{_g(t,[('🫂 인성','나를 감싸 주는 기운.<br>보호받는 느낌'),('💬 식상','마음을 풀어내는 기운.<br>말하고 표현하기'),('🤝 비겁','곁에 있는 동료의 기운.<br>함께 버티기'),('🌿 일간 오행','회복하는 방식의 결')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}의 성향을 기준으로 정리했어요.',40)}""",False)
    rows=(['목·화 일간에게<br><em>닿는 위로</em>','토·금·수 일간에게<br><em>닿는 위로</em>'],
          [('"넌 잘하고 있어"','다시 일어설 힘을 주는 응원이 필요해요. 가능성을 믿어 주는 말'),
           ('같이 화내 주기','감정을 먼저 같이 느껴 주면 금방 풀려요. 분석은 나중에'),
           ('곁에 있어 주기','말보다 옆자리. 따뜻한 밥 한 끼가 가장 큰 위로예요'),
           ('조용히 기다려 주기','정리할 시간이 필요해요. "말하고 싶을 때 말해"가 정답'),
           ('먼저 알아봐 주기','말 안 해도 눈치채 주면 마음이 녹아요. 늦은 밤 한 통의 연락')])
    compare=[('🌳 목','<b>응원</b>하는 말'),('🔥 화','<b>공감</b>하는 반응'),('⛰️ 토','<b>함께</b>하는 시간'),('⚔️ 금','<b>존중</b>하는 기다림'),('💧 수','<b>알아봐</b> 주는 마음'),('❌ 공통 금지','"그게 뭐 힘들다고"')]
    summary=[('🫂','위로의 정답은 <b>내 방식</b>이 아니라 <b>상대 방식</b>'),('❓','모르겠으면 <b>"어떻게 해 주면 좋겠어?"</b> 물어보기'),('🌙','위로하는 나도 <b>지치지 않게</b> 돌봐 주세요')]
    return _eldeck(t,cov,intro,basis,rows,'일간별로<br><em>필요한 위로</em>',compare,'저장해 두고<br><em>힘든 날 꺼내 보기</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 마음이 오래 힘들다면 전문가의 도움도 중요해요.',('그 사람 일간은','뭘까?','👉 프로필 링크에서 무료 확인'))
def s60(t):
    svg=(f'<circle cx="540" cy="920" r="200" fill="{t["ac"]}" opacity=".25"/><circle cx="540" cy="920" r="130" fill="{t["ac"]}" opacity=".5"/>'
         f'<text x="540" y="965" text-anchor="middle" font-size="130">💍</text><text x="540" y="1150" text-anchor="middle" font-family="Noto Sans KR" font-size="30" fill="{t["ac2"]}">"아, 이 사람이다"</text>')
    cov=_cover(t,svg,'일간별 · 확신','"이 사람이다"<br><em>확신하는 순간</em>','설렘이 아니라 확신이 드는 그때')
    intro=(f"""<h1>좋아하는 것과<br><em>확신은 달라요</em></h1>
{_g(t,[('💓 설렘','보기만 해도<br>심장이 뛰는 것'),('🏠 확신','함께 있는 미래가<br>자연스럽게 그려지는 것'),('🤔 그래서','"이 사람이다"의<br>기준은 사람마다'),('🔑 포인트','무엇을 봤을 때<br>마음이 정해질까?')])}
{_ld(t,f'확신이 드는 순간은 그 사람이 {_B(t,"관계에서 가장 중요하게 여기는 것")}과 닿아 있어요.',40)}""",False)
    basis=(f"""<h1>명리학에서 배우자는<br><em>일지(日支)</em>에서 봐요</h1>
{_g(t,[('🏠 일지','일간 바로 아래 글자.<br>배우자·가까운 관계의 자리'),('🛡️ 관성·재성','관계의 약속과<br>함께 꾸리는 삶의 상징'),('🌿 일간 오행','무엇에서<br>안정감을 얻는지'),('⚖️ 주의','배우자 시기를<br>예언하지 않아요')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}이 중시하는 가치를 기준으로 정리했어요.',40)}""",False)
    rows=(['목·화 일간이<br><em>확신하는 순간</em>','토·금·수 일간이<br><em>확신하는 순간</em>'],
          [('내 꿈을 응원할 때','"넌 할 수 있어"라며 내 계획을 진지하게 들어 줄 때 미래가 그려져요'),
           ('나보다 더 웃어 줄 때','내 기쁜 일에 나보다 더 기뻐해 주는 모습에 마음이 정해져요'),
           ('힘든 날 곁에 있을 때','좋을 때보다 힘들 때 옆에 있어 준 사람에게 확신이 생겨요'),
           ('약속을 지킬 때','작은 약속도 끝까지 지키는 모습에서 "믿어도 되겠다"가 돼요'),
           ('말 안 해도 알 때','설명하지 않아도 마음을 알아주면 "이 사람이다" 싶어요')])
    compare=[('🌳 목','<b>응원</b>받을 때'),('🔥 화','<b>기쁨</b>을 나눌 때'),('⛰️ 토','<b>힘든 날</b> 곁에 있을 때'),('⚔️ 금','<b>약속</b>이 지켜질 때'),('💧 수','<b>말없이</b> 통할 때'),('💞 공통','<b>편안함</b>이 설렘을 이길 때')]
    summary=[('💍','확신은 큰 이벤트보다 <b>작은 순간</b>에서 와요'),('🔑','상대가 확신하는 포인트를 알면 <b>마음이 잘 닿아요</b>'),('⏳','확신의 속도는 <b>사람마다 달라요</b>. 재촉하지 않기')]
    return _eldeck(t,cov,intro,basis,rows,'일간별<br><em>확신 포인트</em>',compare,'저장해 두고<br><em>애인과 같이 보기</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 사주로 결혼 시기나 상대를 정할 수 없어요.',('우리 둘의 일간은','어떤 조합일까?','👉 프로필 링크에서 무료 궁합'))
def s61(t):
    svg=(f'<path d="M540 760 C 500 820 480 860 540 920 C 600 860 580 820 540 760 Z" fill="{t["ac2"]}"/><rect x="330" y="950" width="420" height="120" rx="20" fill="#6B4A2B"/>'
         f'<text x="420" y="1030" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="56" fill="{t["ac2"]}">丁</text><text x="540" y="1030" text-anchor="middle" font-family="Noto Sans KR" font-size="40" fill="{t["dink"]}">→</text><text x="660" y="1030" text-anchor="middle" font-family="Noto Serif KR" font-weight="900" font-size="56" fill="{t["ac2"]}">未</text>')
    P=[_cover(t,svg,'2027 정미년 · 화생토','2027년,<br><em>내가 쌓아 갈 것</em>','불이 흙을 만드는 해, 일간별로 달라요')]
    P.append((f"""<h1>새해 다짐,<br><em>벌써 흔들리나요?</em></h1>
{_g(t,[('📝 목표는 많은데','무엇부터 해야 할지<br>모르겠어요'),('🔥 시작은 뜨거운데','2주 만에<br>식어 버려요'),('🏃 남들은 다 하는데','나만 제자리인<br>것 같아요'),('🌱 그래서','"쌓을 것" 하나만<br>정해 보기')])}
{_ld(t,f'2027년 정미년을 {_B(t,"화생토(火生土)")}로 읽어 보면, 힌트가 있어요.',40)}""",False))
    P.append((f"""<h1>정미년은<br><em>불이 흙을 만드는 해</em></h1>
{_g(t,[('🕯️ 丁 (정화)','작은 등불 같은 불.<br>집중과 온기의 상징'),('⛰️ 未 (미토)','늦여름의 흙.<br>쌓고 거두는 상징'),('🔥→⛰️ 화생토','불이 타고 남아<br>흙이 되는 관계'),('📌 그래서','뜨거움보다<br><b>꾸준히 쌓기</b>')])}
{_ld(t,f'정화(丁)가 내 일간에게 어떤 {_B(t,"십성")}인지 보면, 쌓기 좋은 것이 달라져요.',30)}""",False))
    rows=[('식상 → 결과물','갑·을목','표현과 창작의 기운. <b>글·콘텐츠·포트폴리오</b>처럼 눈에 보이는 결과물을 하나씩'),
          ('비겁 → 사람','병·정화','나와 같은 기운. 혼자보다 <b>함께하는 루틴</b>(스터디·운동 메이트)이 오래가요'),
          ('인성 → 배움','무·기토','나를 생해 주는 기운. <b>자격증·공부·독서</b>처럼 실력의 바탕을'),
          ('관성 → 신뢰','경·신금','책임과 역할의 기운. <b>맡은 일을 끝까지</b> 해내는 기록을'),
          ('재성 → 관리','임·계수','다루고 관리하는 기운. <b>가계부·시간 관리</b> 같은 생활 습관을')]
    def card(i):
        ic,_,c=EL5[i]; h,nm,b=rows[i]
        return _elcard(t,i,'丁 = '+h,b)
    P.append(('<h1>일간별로<br><em>쌓기 좋은 것 ①</em></h1>'+card(0)+card(1),False))
    P.append(('<h1>일간별로<br><em>쌓기 좋은 것 ②</em></h1>'+card(2)+card(3)+card(4),False))
    P.append((f"""<h1>한눈에<br><em>비교해 보기</em></h1>
{_g(t,[('🌳 갑·을목','<b>결과물</b> 하나 완성'),('🔥 병·정화','<b>함께</b>하는 루틴'),('⛰️ 무·기토','<b>배움</b> 하나 시작'),('⚔️ 경·신금','<b>끝까지</b> 해낸 기록'),('💧 임·계수','<b>관리</b> 습관'),('🕯️ 공통','작게, <b>매일</b>')])}""",False))
    P.append((f"""<h1>저장해 두고<br><em>매달 꺼내 볼 것</em></h1>
{_l(t,[('🕯️','큰 목표보다 <b>매일 할 수 있는 작은 것</b> 하나'),('📅','1월은 아직 입춘 전, <b>준비 기간</b>으로 생각하기'),('🌱','쌓는 건 운이 아니라 <b>내 선택</b>이에요')])}
<div class="note" style="margin-top:34px">※ 일간은 사주 여덟 글자 중 한 글자예요. 한 해의 흐름은 사주 전체와 대운을 함께 봐야 하며, 성과를 보장하지 않아요.</div>""",False))
    P.append(_cta(t,'나에게 2027년은','어떤 해일까?','👉 프로필 링크에서 신년운세 보기'))
    return P
DECKS.update({'S59':s59,'S60':s60,'S61':s61})
THEMES['S62']=dict(bg='#EEF2F3',ink='#22302F',sub='#5E6B6A',ac='#2F7E86',ac2='#BFE0E2',line='#D9E3E4',dbg='#132123',dink='#EAF4F4',tag='일간별 · 연락')
THEMES['S63']=dict(bg='#F5F0EA',ink='#30271F',sub='#6C6157',ac='#9A5B2E',ac2='#E6C9A8',line='#E5DBCF',dbg='#1F1711',dink='#F6EEE4',tag='일간별 · 연애 기준')
THEMES['S64']=dict(bg='#F2EFF4',ink='#2B2531',sub='#67606E',ac='#6B5A9C',ac2='#CEC6E8',line='#E0DBE6',dbg='#1A1624',dink='#F0EDF7',tag='일간별 · 오해')
def s62(t):
    svg=(f'<rect x="380" y="690" width="320" height="480" rx="46" fill="#1E3336" stroke="{t["ac2"]}" stroke-width="4"/>'
         f'<rect x="410" y="750" width="210" height="64" rx="20" fill="{t["ac"]}"/><text x="515" y="792" text-anchor="middle" font-family="Noto Sans KR" font-size="26" fill="#fff">뭐 해? 🙂</text>'
         f'<text x="660" y="850" text-anchor="end" font-family="Noto Sans KR" font-size="24" fill="{t["ac2"]}">1 · 오후 2:14</text>'
         f'<text x="540" y="1010" text-anchor="middle" font-size="96">⏳</text><text x="540" y="1110" text-anchor="middle" font-family="Noto Sans KR" font-size="26" fill="{t["ac2"]}">입력 중…</text>')
    cov=_cover(t,svg,'일간별 · 연락','답장이 늦는<br><em>진짜 이유</em>','관심이 없어서가 아닐 수도 있어요')
    intro=(f"""<h1>답장은 없는데<br><em>스토리는 올라와요</em></h1>
{_g(t,[('📷 스토리 업로드','"폰은 보고 있었네…"'),('⏳ 몇 시간째 1','"내가 부담스러웠나?"'),('💬 다른 데는 답함','"나는 뒷순위인가?"'),('🔁 메시지 다시 읽기','"괜히 보냈나…"')])}
{_ld(t,f'그런데 상대는 {_B(t,"전혀 다른 생각")}을 하고 있을 수도 있어요.',40)}""",False)
    basis=(f"""<h1>명리학으로 보는<br><em>연락의 속도</em></h1>
{_g(t,[('💬 식상','바로 말하고 반응하는 힘'),('🫂 인성','생각을 정리한 뒤 답하는 힘'),('🛡️ 관성','신중하게, 책임 있게 말하려는 힘'),('🌿 일간 오행','연락을 대하는 기본 리듬')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}의 성향을 기준으로 정리했어요. 사주로 상대 마음을 단정할 수는 없어요.',40)}""",False)
    rows=(['목·화 일간이<br><em>답장이 늦을 때</em>','토·금·수 일간이<br><em>답장이 늦을 때</em>'],
          [('제대로 답하고 싶어서','대충 보내기 싫어 "이따 길게 써야지" 하다 타이밍을 놓쳐요'),
           ('지금 딴 데 몰입 중','하나에 빠지면 주변이 안 보여요. 생각나면 폭풍 답장이 와요'),
           ('뭐라고 할지 고민 중','분위기를 망칠까 봐 말을 고르고 또 골라요'),
           ('용건이 없으면 안 보냄','연락은 필요할 때 하는 것. 무심한 게 아니라 원래 리듬이에요'),
           ('감정 정리 중','마음이 복잡하면 혼자 정리한 뒤에야 답할 수 있어요')])
    compare=[('🌳 목','"길게 답할게" <b>한 줄 먼저</b>'),('🔥 화','몰입 끝나면 <b>폭풍 답장</b>'),('⛰️ 토','<b>신중하게</b> 고르는 중'),('⚔️ 금','<b>용건 중심</b> 리듬'),('💧 수','<b>정리 후</b> 답장'),('💬 공통','"봤어, 이따 얘기해" 한마디')]
    summary=[('⏳','늦은 답장이 곧 <b>마음의 크기</b>는 아니에요'),('💬','기다리는 사람에겐 <b>"봤어" 한마디</b>가 큰 안심'),('🚦','서운함을 말해도 반복된다면 <b>관계를 다시 생각</b>해 보기')]
    return _eldeck(t,cov,intro,basis,rows,'일간별<br><em>답장 리듬 비교</em>',compare,'저장해 두고<br><em>답장 기다릴 때 보기</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 사주로 상대의 마음을 알 수는 없어요.',('그 사람 일간은','뭘까?','👉 프로필 링크에서 무료 궁합'))
def s63(t):
    svg=(f'<line x1="540" y1="720" x2="540" y2="1120" stroke="{t["ac2"]}" stroke-width="6"/><line x1="360" y1="800" x2="720" y2="800" stroke="{t["ac2"]}" stroke-width="6"/>'
         f'<path d="M300 800 L360 800 L330 900 Z" fill="none" stroke="{t["ac2"]}" stroke-width="4"/><path d="M720 800 L780 800 L750 900 Z" fill="none" stroke="{t["ac2"]}" stroke-width="4"/>'
         f'<text x="330" y="960" text-anchor="middle" font-size="60">💗</text><text x="750" y="960" text-anchor="middle" font-size="60">🧭</text><rect x="470" y="1120" width="140" height="24" rx="8" fill="{t["ac2"]}"/>')
    cov=_cover(t,svg,'일간별 · 연애 기준','연애에서<br><em>절대 양보 못 하는 것</em>','이것만은 지켜 줘야 마음이 남아요')
    intro=(f"""<h1>다 맞춰 줄 수 있는데<br><em>이것만은 안 돼요</em></h1>
{_g(t,[('🍽️ 메뉴·장소','"아무거나 괜찮아"'),('🎬 취향','"너 좋아하는 거 보자"'),('⏰ 약속 시간','"조금 늦어도 돼"'),('🚫 하지만','딱 하나는<br>넘어가기 어려워요')])}
{_ld(t,f'그 하나는 사람마다 달라요. 그 사람이 {_B(t,"관계에서 가장 중요하게 여기는 가치")}거든요.',40)}""",False)
    basis=(f"""<h1>명리학으로 보는<br><em>관계의 기준</em></h1>
{_g(t,[('🌿 일간 오행','타고난 기운의 결.<br>무엇을 지키려 하는지'),('🏠 일지','배우자 자리.<br>가까운 관계에서의 모습'),('🛡️ 관성','지켜야 할 선과 약속'),('⚖️ 주의','한 글자로 사람을<br>단정하지 않아요')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}이 중시하는 가치를 기준으로 정리했어요.',40)}""",False)
    rows=(['목·화 일간이<br><em>양보 못 하는 것</em>','토·금·수 일간이<br><em>양보 못 하는 것</em>'],
          [('나의 성장','내 꿈과 일을 가볍게 여기면 마음이 멀어져요. "응원"은 필수'),
           ('표현과 반응','좋아하는데 표현이 없으면 견디기 힘들어요. "사랑해"는 아끼지 않기'),
           ('신뢰와 일관성','말과 행동이 다르면 흔들려요. 작은 약속도 크게 느껴요'),
           ('나만의 선','사생활과 원칙을 존중받아야 해요. 선을 넘으면 정리가 빨라요'),
           ('마음의 교감','대화가 통하지 않으면 외로워요. 깊은 이야기가 필요해요')])
    compare=[('🌳 목','<b>성장</b>을 응원받기'),('🔥 화','<b>표현</b>을 주고받기'),('⛰️ 토','<b>믿음</b>이 지켜지기'),('⚔️ 금','<b>선</b>을 존중받기'),('💧 수','<b>마음</b>이 통하기'),('🤝 공통','서로의 기준 <b>말로 확인</b>')]
    summary=[('🧭','양보 못 하는 건 <b>고집</b>이 아니라 <b>나를 지키는 기준</b>'),('💬','연애 초반에 서로의 기준을 <b>말로 나눠 보기</b>'),('🤝','기준이 달라도 <b>존중</b>하면 함께할 수 있어요')]
    return _eldeck(t,cov,intro,basis,rows,'일간별<br><em>연애 기준 한눈에</em>',compare,'저장해 두고<br><em>애인과 같이 보기</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 사람의 기준은 경험과 환경에 따라서도 달라져요.',('우리 둘의 기준은','어떻게 다를까?','👉 프로필 링크에서 무료 궁합'))
def s64(t):
    svg=(f'<circle cx="460" cy="920" r="120" fill="{t["ac"]}" opacity=".55"/><circle cx="620" cy="920" r="120" fill="none" stroke="{t["ac2"]}" stroke-width="5"/>'
         f'<text x="460" y="955" text-anchor="middle" font-size="90">🙂</text><text x="620" y="955" text-anchor="middle" font-size="90">🤔</text>'
         f'<text x="540" y="1110" text-anchor="middle" font-family="Noto Sans KR" font-size="30" fill="{t["ac2"]}">"나 식은 거 아니야…"</text>')
    cov=_cover(t,svg,'일간별 · 오해','식은 게 아닌데<br><em>오해받는 행동</em>','마음은 그대로인데 이렇게 보여요')
    intro=(f"""<h1>"요즘 나한테<br><em>마음 식었지?"</em></h1>
{_g(t,[('📵 연락이 줄었을 때','"바빠서 그랬는데…"'),('🛋️ 집 데이트만 할 때','"편해서 그런 건데…"'),('🤐 말수가 줄었을 때','"생각이 많았는데…"'),('🙂 표현이 담백해질 때','"원래 이런데…"')])}
{_ld(t,f'편안해지면 달라지는 모습도 사람마다 달라요. 그게 {_B(t,"식은 걸로 오해")}받기도 해요.',40)}""",False)
    basis=(f"""<h1>명리학으로 보는<br><em>편안함의 표현</em></h1>
{_g(t,[('🔥 연애 초반','새로운 자극의 설렘'),('🏠 관계가 익으면','익숙함·안정의 단계'),('🌿 일간 오행','편안할 때 드러나는 본모습'),('⚖️ 주의','실제로 식은 건지는<br>대화로 확인해야 해요')])}
{_ld(t,f'이번 글은 {_B(t,"일간 오행")}의 성향을 기준으로 정리했어요.',40)}""",False)
    rows=(['목·화 일간이<br><em>오해받는 행동</em>','토·금·수 일간이<br><em>오해받는 행동</em>'],
          [('내 일에 몰두','목표에 집중하면 연락이 줄어요. 미래를 위해 달리는 중이에요'),
           ('텐션이 낮아짐','늘 밝다가 조용하면 걱정을 사요. 사실 충전 중이에요'),
           ('루틴 데이트만','같은 곳, 같은 메뉴. 지루한 게 아니라 안정감을 느끼는 중'),
           ('짧아진 말','"응", "그래"가 늘어도 무심한 게 아니라 편해진 거예요'),
           ('혼자 있는 시간','혼자만의 시간이 필요할 뿐, 마음이 떠난 건 아니에요')])
    compare=[('🌳 목','몰두 중 → <b>응원</b>해 주기'),('🔥 화','충전 중 → <b>기다려</b> 주기'),('⛰️ 토','안정 중 → <b>새 경험</b> 제안'),('⚔️ 금','편한 중 → <b>마음 묻기</b>'),('💧 수','정리 중 → <b>공간</b> 주기'),('💬 공통','"요즘 어때?" <b>직접 묻기</b>')]
    summary=[('🏠','편안함은 사랑이 <b>깊어지는 신호</b>일 수 있어요'),('💬','오해되기 전에 <b>"나 요즘 이래서 그래"</b> 먼저 말하기'),('🚦','서운함이 계속된다면 <b>솔직한 대화</b>가 먼저예요')]
    return _eldeck(t,cov,intro,basis,rows,'일간별<br><em>오해 풀기 가이드</em>',compare,'저장해 두고<br><em>애인에게 보내기</em>',summary,'※ 일간은 사주 여덟 글자 중 한 글자라 경향으로 봐 주세요. 사주로 상대의 마음을 단정할 수 없어요.',('그 사람 일간은','뭘까?','👉 프로필 링크에서 무료 궁합'))
DECKS.update({'S62':s62,'S63':s63,'S64':s64})










OUT=sys.argv[1]; ONLY=sys.argv[2:] or list(DECKS)
os.makedirs(f'{OUT}/_html',exist_ok=True); jobs=[]
for ser in ONLY:
    t=THEMES[ser]
    for i,(body,dark) in enumerate(DECKS[ser](t),1):
        n=f'{ser}_card_{i:02d}'; open(f'{OUT}/_html/{n}.html','w').write(page(t,i,body,dark)); jobs.append(n)
json.dump(jobs,open(f'{OUT}/_html/jobs.json','w'))
print(len(jobs))
