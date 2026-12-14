"""12/13 인스타 스토리 올리기 버튼 점검 (로컬 서버, 운영 API 호출 없음)
실행: 저장소 루트에서 python3 -m http.server 8771 후 python3 tests/insta-story.check.py"""
from playwright.sync_api import sync_playwright
import json, os
BASE = 'http://localhost:8771'
OUT = os.environ.get('SHOT_DIR', '/tmp/share-type'); os.makedirs(OUT, exist_ok=True)
res = []
def ok(c, m): res.append(('PASS' if c else 'FAIL') + '  ' + m)
CLIP_MOCK = """window.__clip=[];window.__clipOK=false;window.ClipboardItem=function(o){this.types=Object.keys(o);this.o=o};try{Object.defineProperty(navigator,'clipboard',{value:{write:(items)=>{window.__clip.push(items.map(i=>i.types).flat());return window.__clipOK?Promise.resolve():Promise.reject(new Error('denied'))},writeText:(t)=>{window.__copied=t;return Promise.resolve()}}})}catch(e){}"""
SHARE_MOCK = """window.__shares=[];navigator.canShare=(d)=>!!(d&&d.files&&d.files.length);navigator.share=(d)=>{window.__shares.push({files:(d.files||[]).map(f=>({n:f.name,t:f.type,s:f.size})),url:d.url||null,at:performance.now()});return Promise.resolve()};"""
CALC = "(CALC)=>{window.chart=GuiinSaju.calculate({name:'홍길동',calendar:'양력',year:1988,month:8,day:18,hour:9,minute:20,hourUnknown:false,gender:'여',dayBoundary:'23',trueSolarApply:false,longitude:126.98});try{chart=window.chart}catch(e){};currentTab='summary';go('result');renderResult();}"
IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
KAKAO = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0'
KAKAO_AND = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36 KAKAOTALK 10.4.0'
INSTA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0'

def page(b, ua, share=False):
    ctx = b.new_context(user_agent=ua, viewport={'width': 390, 'height': 844})
    ctx.add_init_script(CLIP_MOCK)
    if share: ctx.add_init_script(SHARE_MOCK)
    else: ctx.add_init_script("navigator.share=undefined;navigator.canShare=undefined;")
    # 앱 주소(kakaotalk://, intent://, instagram://)로 이동하려는 순간을 기록하고 실제 이동은 막는다
    ctx.add_init_script("""window.__nav=[];(function(){const d=Object.getOwnPropertyDescriptor(Location.prototype,'href');})();""")
    pg = ctx.new_page(); errs = []; sent = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    def handle(r):
        u = r.request.url
        if u.startswith(BASE): return r.continue_()
        if '/api/track' in u:
            try: sent.append(json.loads(r.request.post_data or '{}'))
            except Exception: pass
        if 'workers.dev' in u: return r.fulfill(status=200, content_type='application/json', body='{"ok":true}')
        return r.abort()
    pg.route('**/*', handle)
    pg.on('request', lambda r: sent.append({'nav': r.url}) if not r.url.startswith('http') else None)
    return ctx, pg, errs, sent

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    # A0. 12/14 아이폰: 누르면 카드 복사 → 바로 인스타 스토리 카메라
    for ua, label in [(IOS, 'safari-ios'), (KAKAO, 'kakao-ios'), (INSTA, 'instagram-ios')]:
        ctx, pg, errs, sent = page(b, ua, share=True)
        pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500); pg.evaluate(CALC, None); pg.wait_for_timeout(1500)
        pg.evaluate("window.__clipOK=true"); pg.click('#resultView .gTypeSave'); pg.wait_for_timeout(900)
        clip = pg.evaluate("window.__clip")
        ok(clip == [['image/png']], f'[{label}] 누르면 카드 그림(png) 복사 {clip}')
        ok(any(x.get('nav', '').startswith('instagram://story-camera') for x in sent), f'[{label}] 바로 인스타 스토리 카메라 열기')
        ok('스티커 추가' in (pg.evaluate("(document.getElementById('gIgHint')||{}).textContent||''")), f'[{label}] "스티커 추가" 안내')
        ok(pg.evaluate("window.__shares.length") == 0 and not pg.evaluate("!!document.getElementById('guiinImgView')"), f'[{label}] 공유창·저장 화면은 안 띄움')
        if label == 'safari-ios': pg.screenshot(path=f'{OUT}/ig_hint.png')
        # 인스타 앱이 없어서 화면이 그대로면 → 기존 방식으로
        pg.wait_for_timeout(2300)
        fb = pg.evaluate("window.__shares.length") == 1 if label == 'safari-ios' else pg.evaluate("!!document.getElementById('guiinImgView')")
        ok(fb, f'[{label}] 인스타가 안 열리면 기존 방식(공유창/저장)으로')
        names = [x.get('name') for x in sent if x.get('ev') == 'share']
        ok('story_direct_copy' in names and 'story_direct_noapp' in names, f'[{label}] 집계 {names}')
        ok(not errs, f'[{label}] JS 오류 없음 {errs[:2]}')
        ctx.close()
    # A1. 복사가 막히면 → 기존 방식 즉시
    ctx, pg, errs, sent = page(b, IOS, share=True)
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500); pg.evaluate(CALC, None); pg.wait_for_timeout(1500)
    pg.click('#resultView .gTypeSave'); pg.wait_for_timeout(400)
    ok(pg.evaluate("window.__shares.length") == 1 and not any(x.get('nav', '').startswith('instagram://') for x in sent), '[safari-ios] 복사 실패 → 바로 공유창(사진)')
    ctx.close()
    # A2. 안드로이드 크롬은 공유창 그대로 (Instagram → 스토리)
    ctx, pg, errs, sent = page(b, 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36', share=True)
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500); pg.evaluate(CALC, None); pg.wait_for_timeout(1500)
    pg.evaluate("window.__clipOK=true"); pg.click('#resultView .gTypeSave'); pg.wait_for_timeout(300)
    ok(pg.evaluate("window.__shares.length") == 1 and pg.evaluate("window.__clip.length") == 0, '[android-chrome] 공유창(사진) 그대로, 복사 안 함')
    ctx.close()
    # A3. 궁합 관계 카드 스토리 버튼도 같은 방식
    ctx, pg, errs, sent = page(b, IOS, share=True)
    pg.goto(BASE + '/index.html#match'); pg.wait_for_timeout(2800)
    pg.evaluate("""()=>{const set=(id,v)=>{document.getElementById(id).value=v};set('aName','a');set('aYear',1990);set('aMonth',2);set('aDay',10);set('bName','b');set('bYear',1991);set('bMonth',6);set('bDay',22);submitMatch()}"""); pg.wait_for_timeout(1800)
    pg.evaluate("window.__clipOK=true"); pg.click('#matchView .gRelSave'); pg.wait_for_timeout(900)
    ok(pg.evaluate("window.__clip") == [['image/png']] and any(x.get('nav', '').startswith('instagram://story-camera') for x in sent), '[compat] 궁합 카드도 복사 → 인스타 스토리 카메라')
    ok(not errs, f'[compat] JS 오류 없음 {errs[:2]}')
    ctx.close()
    # A. 아이폰 사파리: 버튼 누르면 바로 공유창(사진 파일), 미리 만들어 둔 그림 사용
    ctx, pg, errs, sent = page(b, IOS, share=True)
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500); pg.evaluate(CALC, None); pg.wait_for_timeout(1500)
    lab = pg.evaluate("document.querySelector('#resultView .gTypeSave').innerText")
    ok('인스타 스토리에 올리기' in lab, f'[safari] 버튼 이름 "{lab}"')
    pg.click('#resultView .gTypeSave'); pg.wait_for_timeout(50)
    sh = pg.evaluate("window.__shares")
    ok(len(sh) == 1 and sh[0]['files'] and sh[0]['files'][0]['t'] == 'image/png' and sh[0]['files'][0]['s'] > 50000, f'[safari] 누르자마자 사진 파일로 공유창 {sh[:1]}')
    ok(sh and sh[0]['url'] is None, '[safari] 사진만 보냄 (인스타 스토리가 사진으로 받게)')
    pg.wait_for_timeout(1200)
    names = [x.get('name') for x in sent if x.get('ev') == 'share']
    ok('story_share_open' in names and 'story_share_done' in names, f'[safari] 공유창 열기·완료 집계 {names}')
    ok(not errs, f'[safari] JS 오류 없음 {errs[:2]}')
    ctx.close()
    # B. 카카오톡(아이폰): 그림 + "사파리·크롬에서 바로 스토리에 올리기"
    for ua, label, scheme in [(KAKAO, 'kakao-ios', 'kakaotalk://web/openExternal'), (KAKAO_AND, 'kakao-android', 'intent://gwiinsaju.com/?mystory=')]:
        ctx, pg, errs, sent = page(b, ua)
        pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500); pg.evaluate(CALC, None); pg.wait_for_timeout(1500)
        pg.click('#resultView .gTypeSave'); pg.wait_for_timeout(600)
        ok(pg.evaluate("!!document.querySelector('#guiinImgView img')") and pg.evaluate("!!document.querySelector('#guiinImgView [data-ext]')"), f'[{label}] 그림 + 바깥 브라우저로 올리기 버튼')
        if label == 'kakao-ios': pg.locator('#guiinImgView').screenshot(path=f'{OUT}/story_kakao.png')
        key = pg.evaluate("GuiinType.of(chart).key")
        pg.evaluate("document.querySelector('#guiinImgView [data-ext]').click()"); pg.wait_for_timeout(800)
        navs = [x['nav'] for x in sent if 'nav' in x]
        ok(any(n.startswith(scheme.split('/')[0]) and key in __import__('urllib.parse').parse.unquote(n) for n in navs), f'[{label}] 바깥 브라우저 열기 주소에 유형 키만 ({key}) {navs[:1]}')
        ok(all('1988' not in n and '홍길동' not in __import__('urllib.parse').parse.unquote(n) for n in navs), f'[{label}] 넘기는 주소에 이름·생일 없음')
        ok(not errs, f'[{label}] JS 오류 없음 {errs[:2]}')
        ctx.close()
    # C. 인스타 안 브라우저: 그림 + 스토리 카메라 열기
    ctx, pg, errs, sent = page(b, INSTA)
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500); pg.evaluate(CALC, None); pg.wait_for_timeout(1500)
    pg.click('#resultView .gTypeSave'); pg.wait_for_timeout(600)
    ok(pg.evaluate("!!document.querySelector('#guiinImgView [data-ig]')"), '[instagram] 그림 + "스토리 카메라 열기" 버튼')
    pg.evaluate("document.querySelector('#guiinImgView [data-ig]').click()"); pg.wait_for_timeout(600)
    ok(any(x.get('nav', '').startswith('instagram://story-camera') for x in sent), '[instagram] instagram://story-camera 호출')
    ok(not errs, f'[instagram] JS 오류 없음 {errs[:2]}')
    ctx.close()
    # D. 바깥 브라우저로 넘어온 화면 (?mystory=키)
    ctx, pg, errs, sent = page(b, IOS, share=True)
    pg.goto(BASE + '/index.html?mystory=eul.gs&utm_source=self&utm_medium=story_ext#home'); pg.wait_for_timeout(3000)
    txt = pg.evaluate("(()=>{const e=document.getElementById('gMyStory');return e?e.innerText:null})()")
    ok(bool(txt) and '부드러운 카리스마' in txt, '[mystory] 내 유형 카드 화면 (부드러운 카리스마)')
    ok('mystory' not in pg.url, f'[mystory] 주소에서 유형 키 지움 ({pg.url.split("8771")[1]})')
    ok(pg.evaluate("(document.querySelector('#gMyStory img')||{}).naturalWidth>0"), '[mystory] 카드 미리보기 그림')
    pg.locator('#gMyStory .gInvBox').screenshot(path=f'{OUT}/mystory.png')
    pg.click('#gMyStory [data-go]'); pg.wait_for_timeout(100)
    sh = pg.evaluate("window.__shares")
    ok(len(sh) == 1 and sh[0]['files'][0]['t'] == 'image/png', f'[mystory] 버튼 → 바로 사진 공유창 {sh[:1]}')
    ok(not pg.evaluate("!!document.getElementById('gLandSheet')"), '[mystory] 친구 공유 첫 화면과 겹치지 않음')
    pg.goto(BASE + '/index.html?mystory=zzz.qq#home'); pg.wait_for_timeout(2000)
    ok(not pg.evaluate("!!document.getElementById('gMyStory')"), '[mystory] 잘못된 키는 무시')
    ok(not errs, f'[mystory] JS 오류 없음 {errs[:2]}')
    ctx.close()
    b.close()
print('\n'.join(res))
print('\nFAIL' if any(r.startswith('FAIL') for r in res) else '\nALL PASS', sum(r.startswith('PASS') for r in res), '/', len(res))
