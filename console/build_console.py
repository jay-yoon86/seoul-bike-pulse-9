"""9조 운영 콘솔(Operation / Analysis) 단독 HTML 빌드.

- 데이터: 이하림 님 AX 개선판(seoul-bike-pulse-AX-enhanced.html)에서 필요한 블록만 꺼낸다(읽기만 함).
- AX 운영 화면(운영 관제·운영 데이터 분석)의 HTML·CSS·JS는 jinkeun/console/ax/ 에 소스로 둔다
  (이하림 님 AX 개선판 → 연우 님 v2·PR #1에서 콘솔용으로 개편된 결과).
- 연우 님 v1(운영 종합 현황 원본)은 독립 HTML 그대로 싣는다.
- 원본 파일은 수정하지 않으며, 빌드 전후 SHA-256을 비교한다.

실행: python3 console/build_console.py            (GitHub 저장소: data/ → index.html)
      python3 jinkeun/console/build_console.py    (로컬 작업 폴더: outputs/seoul-bike-pulse-console.html + 9조_대시보드.html)
"""
import hashlib
import json
import shutil
from pathlib import Path

here = Path(__file__).resolve().parent
repo_data = here.parent / 'data'
REPO = (repo_data / 'axCityData.json').exists()   # GitHub 저장소(seoul-bike-pulse-9) 구조: console/ · data/ · index.html
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()

if REPO:
    # 저장소 구조: 입력 데이터는 data/ 에, 결과물은 저장소 루트 index.html (GitHub Pages가 바로 배포)
    ct_src = repo_data / 'Seoul_Bike_Pulse_Control_Tower.html'
    dst = here.parent / 'index.html'
    submit = None
    before = {p: sha(p) for p in repo_data.iterdir() if p.is_file()}

    def raw_block(block_id):
        return (repo_data / f'{block_id}.json').read_text(encoding='utf-8')
else:
    # 로컬 작업 폴더 구조(Seoul-Bike-Pulse-Handoff/jinkeun/console)
    root = here.parent.parent                      # Seoul-Bike-Pulse-Handoff
    # 연우 님 v2(이하림 님 AX 개선판 기반). 데이터 블록만 꺼낸다
    ax_src = root / 'outputs' / 'Seoul_Bike_Pulse_Operations_v2.html'
    ct_src = root / 'outputs' / 'Seoul_Bike_Pulse_Control_Tower.html'   # 연우 님 v1: 운영 종합 현황(독립 실행형)
    orig = root / 'outputs' / 'seoul-bike-pulse-unified.html'
    dst = root / 'outputs' / 'seoul-bike-pulse-console.html'
    submit = root / 'outputs' / '9조_대시보드.html'
    before = {p: sha(p) for p in (ax_src, ct_src, orig)}
    page = ax_src.read_text(encoding='utf-8')

    def raw_block(block_id):
        tag = f'<script type="application/json" id="{block_id}">'
        i = page.index(tag) + len(tag)
        return page[i:page.index('</script>', i)]


def block(block_id):
    return json.loads(raw_block(block_id))


# ---------- 데이터 ----------
overview = block('overviewData')
hub = block('hubData')
city = block('axCityData')

overview = {k: overview[k] for k in ('areas', 'weather', 'wtypes')}
ids = sorted({sid for h in hub['hubs'] for sid, d in h[5] if d <= 500})
hub = {'hubs': hub['hubs'], 'stations': {sid: hub['stations'][sid] for sid in ids},
       'wtypes': hub['wtypes'], 'weather': hub['weather']}
city_meta = {k: city[k] for k in city if k != 'blocks'}
city_blocks = city['blocks']


def script(block_id, obj):
    text = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    return f'<script type="application/json" id="{block_id}">{text}</script>\n'


# ---------- 팀 사업 자료 지식 베이스 (어시스턴트 검색용) ----------
# kb/ 폴더: 사업화 팀 md 3종 + 발표 PDF 텍스트(이미지 PDF는 OCR). 제목 단위로 잘라 검색 조각을 만든다.
import re
KB_NAMES = {
    '밸런스_수치근거_검증자료.md': '따릉이 밸런스 · 수치 근거·검증',
    '밸런스_장표별_데이터명세.md': '따릉이 밸런스 · 장표별 데이터 명세',
    '밸런스_작업과정.md': '따릉이 밸런스 · 작업 과정',
    '밸런스_통합서비스_28p.txt': '따릉이 밸런스 통합서비스 28p',
    '반납유도_탄소중립포인트_39p.txt': '반납 유도 · 탄소중립포인트 39p',
    '기업권_발표자료.txt': '기업권 통근복지 발표자료',
    '사업아이디어별_가정_당위성_효과.txt': '사업 아이디어별 가정·당위성·효과 (광고·인센티브)',
}


def kb_chunks():
    out = []
    for fname, label in KB_NAMES.items():
        text = (here / 'kb' / fname).read_text(encoding='utf-8')
        if fname.endswith('.md'):
            parts, path = [], []
            for block in re.split(r'\n(?=#{1,4} )', text):
                m = re.match(r'(#{1,4}) (.*)', block)
                if m:
                    lvl = len(m.group(1))
                    path = path[:lvl - 1] + [m.group(2).strip()]
                parts.append((' › '.join(path[1:] or path), block))
        else:
            parts = [(f'p.{m.group(1)}', m.group(2)) for m in
                     re.finditer(r'=== page (\d+)\n(.*?)(?=\n=== page |\Z)', text, re.S)]
        for title, body in parts:
            body = re.sub(r'[ \t]+', ' ', body)
            body = re.sub(r'\n\s*\n+', '\n', body).strip()
            if len(body) < 40:
                continue
            for k in range(0, len(body), 1100):          # 긴 절은 1,100자 단위로
                out.append([label, title, body[k:k + 1250]])
    return out


kb = kb_chunks()

data = (script('kbData', kb) + script('overviewData', overview) + script('hubData', hub)
        + script('cityMeta', city_meta) + script('cityBlocks', city_blocks))

# 연우 님 v1(운영 종합 현황): 독립 실행형 HTML을 그대로 실어 같은 출처 iframe(blob)으로 띄운다
ct_html = ct_src.read_text(encoding='utf-8')
assert ct_html.lower().count('</script') == 2 and '<!--' not in ct_html
data += ('<script type="text/plain" id="ctHtml">'
         + re.sub(r'</script', r'<\\/script', ct_html, flags=re.I) + '</script>\n')

# ---------- AX 운영 화면 (운영 관제·운영 데이터 분석) ----------
# 처음엔 v2 원본에서 꺼내 패치했지만, 연우 님 PR #1(운영 종합 현황·운영 관제·운영 데이터 분석 통합)부터는
# 콘솔에 맞춘 결과물을 소스로 관리한다: ax/ax.css · ax/ax_panes.html · ax/ax_module.js  (여기를 직접 고친다)
ax_dir = here / 'ax'
ax_css = (ax_dir / 'ax.css').read_text(encoding='utf-8')
ax_panes = (ax_dir / 'ax_panes.html').read_text(encoding='utf-8')
ax_js = (ax_dir / 'ax_module.js').read_text(encoding='utf-8')
assert ax_js.startswith('const AX=(()=>{') and 'get ready()' in ax_js

# ---------- 조립 ----------
js = '\n'.join((here / f).read_text(encoding='utf-8') for f in
               ('core.js', 'charts.js', 'analysis.js', 'operation.js', 'assistant.js'))
js = js.replace('/*__AX_MODULE__*/', ax_js)
assert '</script' not in js.lower()

shell = (here / 'shell.html').read_text(encoding='utf-8')
out = (shell.replace('/*__CSS__*/', (here / 'console.css').read_text(encoding='utf-8') + '\n' + ax_css)
            .replace('<!--__AX_PANES__-->', ax_panes)
            .replace('<!--__DATA__-->', data)
            .replace('/*__JS__*/', js))
dst.write_text(out, encoding='utf-8')
if submit:
    shutil.copy2(dst, submit)

for p, h in before.items():
    assert sha(p) == h, f'원본 파일이 변경되었습니다: {p.name}'
print(f'원본 {len(before)}개 유지 확인 → {dst.name} {dst.stat().st_size / 1e6:.1f}MB '
      f'(역권 대여소 {len(ids)}곳 · 서울 대여소 {len(city_meta["stations"])}곳)' + (f' → {submit.name} 복사' if submit else ''))
