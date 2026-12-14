"""12/14 공유·초대 성과 관리자 화면 점검 (가짜 API 응답, 운영 서버 요청 없음)
실행: 저장소 루트에서 python3 -m http.server 8771 후 python3 tests/ops-growth.check.py"""
from playwright.sync_api import sync_playwright
import json, os
OUT = os.environ.get('SHOT_DIR', '/tmp/share-type'); os.makedirs(OUT, exist_ok=True)
res = []
def ok(c, m): res.append(('PASS' if c else 'FAIL') + '  ' + m)
FAKE = {"ok": True, "days": 7, "total": {"visitors": 412, "birth": 230, "sharers": 21, "pay_start": 30},
  "actions": [{"name": "type_send_open", "n": 14, "v": 11}, {"name": "type_send_done", "n": 9, "v": 8}, {"name": "type_send_cancel", "n": 3, "v": 3},
              {"name": "type_save_story", "n": 12, "v": 9}, {"name": "story_direct_copy", "n": 7, "v": 6}, {"name": "story_direct_noapp", "n": 1, "v": 1},
              {"name": "land_type_view", "n": 18, "v": 18}, {"name": "land_type_submit", "n": 11, "v": 11}, {"name": "rel_send_open", "n": 5, "v": 5}, {"name": "rel_send_done", "n": 4, "v": 4}],
  "inviteEvents": [{"ev": "invite_create", "n": 6, "v": 5}, {"ev": "invite_open", "n": 4, "v": 4}, {"ev": "invite_done", "n": 3, "v": 3}],
  "invites": {"created": 6, "opened": 4, "done": 3},
  "inflow": [{"src": "share", "med": "type", "visitors": 18, "new_visitors": 16, "birth": 11, "compat": 2, "reshared": 3, "pay_start": 2},
             {"src": "invite", "med": "compat", "visitors": 4, "new_visitors": 4, "birth": 0, "compat": 3, "reshared": 1, "pay_start": 1}],
  "paid": [{"src": "share", "med": "type", "paid": 1, "revenue": 5900}],
  "daily": [{"d": "2026-12-13", "visitors": 190, "from_share": 7, "sharers": 9, "inviters": 2}, {"d": "2026-12-14", "visitors": 222, "from_share": 15, "sharers": 12, "inviters": 3}]}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1000, 'height': 1300}); errs = []; hdr = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    def handle(r):
        u = r.request.url
        if u.startswith('http://localhost:8771'): return r.continue_()
        if '/api/support/admin/growth' in u:
            hdr.append(r.request.headers.get('authorization'))
            if r.request.headers.get('authorization') != 'Bearer tok': return r.fulfill(status=401, content_type='application/json', body='{"ok":false}')
            return r.fulfill(status=200, content_type='application/json', body=json.dumps(FAKE))
        return r.abort()
    pg.route('**/*', handle)
    pg.goto('http://localhost:8771/ops-growth.html'); pg.wait_for_timeout(500)
    ok('noindex' in pg.content(), '검색엔진 노출 안 함(noindex)')
    pg.click('#load'); pg.wait_for_timeout(300)
    ok('토큰을 입력' in pg.inner_text('#status') and not hdr, '토큰 없으면 요청 안 보냄')
    pg.fill('#tok', 'bad'); pg.click('#load'); pg.wait_for_timeout(500)
    ok('맞지 않' in pg.inner_text('#status'), '틀린 토큰 안내')
    pg.fill('#tok', 'tok'); pg.click('#load'); pg.wait_for_timeout(600)
    k = pg.inner_text('#kpis')
    ok('412' in k and '21' in k and '5.1%' in k and '22' in k and '5,900원' in k, f'요약: 방문 412 · 공유 21(5.1%) · 공유 유입 22 · 결제 5,900원')
    t = pg.inner_text('#inflow')
    ok('친구가 보낸 사주 유형 링크' in t and '궁합 초대 링크' in t and '61.1%' in t, '경로별 표 (사주 입력률 포함)')
    ok('66.7%' in pg.inner_text('#inv') and '50%' in pg.inner_text('#inv'), '초대 열림·완료 비율')
    a = pg.inner_text('#act')
    ok('사주 유형 보내기\t14\t9\t3' in a, f'사주 유형 보내기: 열기 14 · 완료 9 · 취소 3')
    ok('사주 유형 이미지·인스타 스토리\t12\t7\t1' in a, '인스타 스토리: 누름 12 · 인스타 이동 7 · 앱 없음 1')
    ok('공유받은 사람 첫 화면\t18\t11\t0' in a and '궁합 초대\t10\t3\t0' in a, '첫 화면 노출 18 → 입력 11, 초대 생성·열림 10 → 완료 3')
    ok('2026-12-14' in pg.inner_text('#daily'), '날짜별 표')
    pg.screenshot(path=f'{OUT}/ops_growth.png', full_page=True)
    ok(not errs, f'JS 오류 없음 {errs[:2]}')
    b.close()
print('\n'.join(res))
print('\nFAIL' if any(r.startswith('FAIL') for r in res) else '\nALL PASS', sum(r.startswith('PASS') for r in res), '/', len(res))
