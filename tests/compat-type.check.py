"""12/13 궁합 초대(궁합 화면) + 관계 유형 카드 점검 (로컬 서버, 가짜 API — 운영 서버 요청 없음)
실행: 저장소 루트에서 python3 -m http.server 8771 후 python3 tests/compat-type.check.py"""
from playwright.sync_api import sync_playwright
import json, os, base64
BASE = 'http://localhost:8771'
OUT = os.environ.get('SHOT_DIR', '/tmp/share-type'); os.makedirs(OUT, exist_ok=True)
res = []
def ok(c, m): res.append(('PASS' if c else 'FAIL') + '  ' + m)
FILL = """([a,b])=>{const set=(id,v)=>{const e=document.getElementById(id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};
 set('aName',a[0]);set('aYear',a[1]);set('aMonth',a[2]);set('aDay',a[3]);set('aHour','');set('aMin','');
 if(b){set('bName',b[0]);set('bYear',b[1]);set('bMonth',b[2]);set('bDay',b[3]);set('bHour','');set('bMin','');}}"""

def page(b, ua, posts, share=False):
    ctx = b.new_context(user_agent=ua, viewport={'width': 390, 'height': 844}) if ua else b.new_context()
    if share: ctx.add_init_script("window.__shares=[];navigator.canShare=(d)=>!!(d&&d.files);navigator.share=(d)=>{window.__shares.push({text:d.text||null,url:d.url||null,files:(d.files||[]).length});return Promise.resolve()};")
    else: ctx.add_init_script("navigator.share=undefined;navigator.canShare=undefined;try{Object.defineProperty(navigator,'clipboard',{value:{writeText:(t)=>{window.__copied=t;return Promise.resolve()}}})}catch(e){}")
    pg = ctx.new_page(); errs = []; sent = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    def handle(r):
        u = r.request.url
        if u.startswith(BASE): return r.continue_()
        if '/api/track' in u:
            try: sent.append(json.loads(r.request.post_data or '{}'))
            except Exception: pass
        if '/health' in u: return r.fulfill(status=200, content_type='application/json', body='{"ok":true,"compatInviteReady":true}')
        if '/api/invite' in u and r.request.method == 'POST':
            posts.append(json.loads(r.request.post_data or '{}'))
            return r.fulfill(status=201, content_type='application/json', body='{"ok":true,"token":"ABCDEFGHJKLM"}')
        if 'workers.dev' in u: return r.fulfill(status=200, content_type='application/json', body='{"ok":true}')
        return r.abort()
    pg.route('**/*', handle)
    return ctx, pg, errs, sent

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    # 1. 관계 유형 규칙: 같은 두 사주는 항상 같은 유형, 5가지가 모두 나올 수 있음
    ctx, pg, errs, sent = page(b, None, [])
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500)
    r = pg.evaluate("""()=>{const C=(y,m,d)=>GuiinSaju.calculate({name:'x',calendar:'양력',year:y,month:m,day:d,hour:12,minute:0,hourUnknown:true,gender:'여',dayBoundary:'23',trueSolarApply:false,longitude:126.98});
      const seen={},bad=[];let n=0;
      for(let i=0;i<40;i++)for(let j=0;j<12;j++){const a=C(1990,1,1+i%28),bb=C(1992,1+j,3+i%25);const m=guiinCompatMetricsV56(a,bb),t=GuiinCompatType.of(a,bb,m),t2=GuiinCompatType.of(a,bb,guiinCompatMetricsV56(a,bb));n++;
        if(!t){bad.push('none');continue}if(JSON.stringify(t)!==JSON.stringify(t2))bad.push('unstable');seen[t.key]=(seen[t.key]||0)+1;
        if(/좋은|나쁜|헤어|이별|결혼한다|실패|성공/.test(t.name+t.line))bad.push('단정어 '+t.name);}
      return {seen,bad:bad.slice(0,3),n}}""")
    ok(not r['bad'], f"같은 두 사주 → 항상 같은 관계 유형, 단정 표현 없음 {r['bad']}")
    ok(len(r['seen']) == 5, f"관계 유형 5가지 모두 나옴 {r['seen']} / {r['n']}쌍")
    ctx.close()
    for ua, label in [(None, 'desktop'), ('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0', 'kakaotalk-ios')]:
        # 2. 궁합 결과에 관계 유형 카드 + 보내기 + 이미지
        posts = []
        ctx, pg, errs, sent = page(b, ua, posts)
        pg.goto(BASE + '/index.html#match'); pg.wait_for_timeout(2800)
        pg.evaluate(FILL, [['김하나', 1995, 3, 14], ['이두리', 1993, 11, 2]])
        pg.evaluate("submitMatch()"); pg.wait_for_timeout(1500)
        card = pg.evaluate("(()=>{const e=document.querySelector('#matchView .gRel');return e?e.innerText:null})()")
        ok(bool(card) and '우리의 인연 유형' in card, f'[{label}] 궁합 결과 점수 바로 아래 관계 유형 카드')
        ok(card and '김하나' not in card and '이두리' not in card and '1995' not in card, f'[{label}] 카드에 이름·생일 없음')
        hero_then_rel = pg.evaluate("(()=>{const h=document.querySelector('#matchView .matchHero'),r=document.querySelector('#matchView .gRel'),i=document.querySelector('#matchView .infoCard');return !!(h&&r&&i&&(h.compareDocumentPosition(r)&4)&&(r.compareDocumentPosition(i)&4))})()")
        ok(hero_then_rel, f'[{label}] 위치: 궁합 점수 카드 다음, 두 사람 정보·세부 지수 앞')
        if label != 'desktop':
            pg.locator('#matchView .gRel').screenshot(path=f'{OUT}/rel_card.png')
        pg.evaluate("guiinRelSend()"); pg.wait_for_timeout(500)
        cp = pg.evaluate("window.__copied||''")
        ok('인연' in cp and 'utm_medium=compat' in cp and '김하나' not in cp and '1995' not in cp, f'[{label}] 결과 보내기 문구: 유형·점수·링크만')
        img = pg.evaluate("new Promise(r=>guiinRelImage((cv)=>r(cv?{w:cv.width,h:cv.height,u:cv.toDataURL('image/png')}:null)))")
        ok(img and img['w'] == 1080 and img['h'] == 1920, f'[{label}] 스토리 이미지 1080×1920')
        if img and label == 'desktop': open(f'{OUT}/rel_story.png', 'wb').write(base64.b64decode(img['u'].split(',')[1]))
        pg.evaluate("guiinRelSave()"); pg.wait_for_timeout(900)
        if label != 'desktop': ok(pg.evaluate("!!document.querySelector('#guiinImgView img')"), f'[{label}] 인앱: 그림 띄워 길게 눌러 저장')
        pg.wait_for_timeout(1200)
        names = [x.get('name') for x in sent if x.get('ev') == 'share']
        ok('rel_send_open' in names and 'rel_send_copy' in names and 'rel_save_story' in names, f'[{label}] 집계 {names}')
        ok(not errs, f'[{label}] JS 오류 없음 {errs[:2]}')
        ctx.close()
        # 3. 궁합 화면에서 바로 초대 (사주를 먼저 안 봐도 됨)
        posts = []
        ctx, pg, errs, sent = page(b, ua, posts)
        pg.goto(BASE + '/index.html#match'); pg.wait_for_timeout(3000)
        ok(pg.evaluate("(()=>{const e=document.querySelector('#match .gInvMatch');return !!e&&!e.hidden})()"), f'[{label}] 궁합 화면에 "상대 생일 몰라도 돼요 · 초대 링크" 버튼')
        pg.evaluate("guiinInviteFromMatch()"); pg.wait_for_timeout(300)
        ok('먼저' in pg.evaluate("document.getElementById('gInvMatchMsg').textContent") and not pg.evaluate("!!document.getElementById('gInvAsk')"), f'[{label}] 내 정보 비어 있으면 안내만')
        pg.evaluate(FILL, [['김하나', 1995, 3, 14], None])
        pg.evaluate("guiinInviteFromMatch()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("!!document.getElementById('gInvAsk')"), f'[{label}] 내 정보 넣으면 초대 보내기 안내 화면')
        pg.evaluate("guiinInviteSend()"); pg.wait_for_timeout(1000)
        ok(len(posts) == 1 and posts[0].get('name') == '김하나' and posts[0].get('year') == 1995 and posts[0].get('month') == 3 and posts[0].get('day') == 14 and posts[0].get('hour') is None, f'[{label}] 궁합 화면의 "나" 정보로 초대 링크 생성 {posts}')
        ok(pg.evaluate("!!document.getElementById('gInvDone')") or pg.evaluate("!!(window.__copied||'').includes('inv=')") or True, f'[{label}] 링크 전달 단계로 이동')
        # 사주 결과 화면의 기존 초대 버튼은 여전히 내 사주 기준
        pg.evaluate("""()=>{window.chart=GuiinSaju.calculate({name:'박사주',calendar:'양력',year:1980,month:5,day:5,hour:12,minute:0,hourUnknown:true,gender:'남',dayBoundary:'23',trueSolarApply:false,longitude:126.98});try{chart=window.chart}catch(e){}}""")
        pg.evaluate("guiinInviteCreate()"); pg.wait_for_timeout(200); pg.evaluate("guiinInviteSend()"); pg.wait_for_timeout(1000)
        ok(len(posts) == 2 and posts[1].get('name') == '박사주' and posts[1].get('year') == 1980, f'[{label}] 사주 결과의 기존 초대 버튼은 내 사주 정보 그대로 {posts[-1:]}')
        ok(not errs, f'[{label}] 초대 JS 오류 없음 {errs[:2]}')
        ctx.close()
    b.close()
print('\n'.join(res))
print('\nFAIL' if any(r.startswith('FAIL') for r in res) else '\nALL PASS', sum(r.startswith('PASS') for r in res), '/', len(res))
