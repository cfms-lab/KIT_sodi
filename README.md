# KIT 소재디자인공학과 · CFMS 연구실 클라우드

금오공대 소재디자인공학과(CFMS Lab) 연구실 데이터를 GitHub Pages와 Supabase로 운영하는 정적 웹앱 모음입니다.
화면은 이 저장소의 HTML 파일에서 제공하고, 데이터는 Supabase에 저장합니다.

## 접속

- 홈페이지: https://cfms-lab.github.io/KIT_sodi/
- 공개 조회는 로그인 없이 가능합니다.
- 프로젝트 관계도(`mindmap.html`)와 프로젝트 그래프(`graph.html`)는 로그인 없이 누구나 열람할 수 있습니다.
- 포트폴리오 표(`portfolio.html`)만 예외로 **로그인해야 볼 수 있습니다** (연구실 내부 판정이 담겨 있습니다).
- 추가, 수정, 삭제, PDF 원문은 우측 상단 로그인 후 사용할 수 있습니다.
- 로그인 세션은 `localStorage`의 `cfms_session`으로 앱 간 공유됩니다.

## 앱 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 포털 홈 |
| `upjuk.html` | 논문/업적 관리, draft 숨김, PDF 원문 업로드/열람 |
| `timetable.html` | 학기별 수업 시간표, 드래그 이동/복사, 학기 복제 |
| `jobgis.html` | 졸업생 취업 현황 지도, 공개 조회 시 이름 마스킹 |
| `mindmap.html` | 연구/개발 프로젝트 관계도, 공개 열람 · 편집은 로그인 |
| `graph.html` | 옵시디언 볼트 내용을 조회해 관리하는 공개 프로젝트 그래프 (정적 파일) |
| `graph3d.html` | `graph.html`을 실시간으로 읽는 WebGL 3D 그래프 뷰어 — 2027-01-02 부터 다른 페이지에서 링크하지 않는다(주소로만 연다) |
| `portfolio.html` | 볼트 「포트폴리오 한눈에」 표, **로그인 필수** (Supabase `portfolio_rows`) |
| `backup.html` | Supabase 데이터 백업 도구 |
| `theme.js` | 다크 모드 공용 스위치 — graph3d 를 뺀 위 페이지가 같이 읽는다. 18시~6시에는 저절로 어둡고, 머리줄의 「다크 모드」 체크로 바꾼 값은 다음 6시 · 18시까지 모든 페이지에 같이 적용된다 |
| `scripts/build-vault-graph.mjs` | Markdown/Obsidian 볼트에서 `vault-graph.json` 생성 |

## Supabase 재구성 파일

새 Supabase 프로젝트를 만들거나 스키마를 복구할 때 SQL Editor에서 아래 순서로 실행합니다.

1. `schema_cfms.sql`: 테이블, 공개 취업 뷰, PDF 버킷 생성
2. `enable_rls_cfms.sql`: RLS, anon/authenticated 권한, PDF storage 정책 적용
3. `enable_rls_mindmaps.sql`: 관계도 테이블만 빠르게 보강할 때 쓰는 최소 정책 파일 (anon 열람 + 로그인 편집)
4. `schema_project_nodes.sql`: graph/mindmap/upjuk 공유 프로젝트 노드 테이블 + 권한 (단독 실행 가능)
5. `seed_project_nodes.sql`: 공유 노드 초기 데이터 (graph.html 등급·배지 + mindmap 클라우드 병합, 재실행 안전)
6. `add_papers_project_link.sql`: `papers.PROJECT_ID` 열 추가 + 기존 논문 4건 노드 연결 (재실행 안전)
7. `rename_pftf_alpha_to_gfiberct.sql`: 공유 노드 `PFTF_alpha` 행을 `PFTF_GFiberCT` 로 개명 (2026-09-11, 재실행 안전)
8. `schema_research_outputs.sql`: `papers` + `project_nodes` 를 합친 단일 표 (2026-09-12)
9. `schema_portfolio_rows.sql`: `portfolio.html` 이 읽는 표. **anon 권한 없음 — 로그인 사용자만** (2026-09-13)
10. `schema_graph_positions.sql`: `graph.html` 의 노드 좌표. 열람 공개 · 저장은 로그인 사용자만 (2026-09-13)
11. `rename_cfmsdispersity_to_knn.sql`: `cfmsDispersity` → `cfmsDispersityKNN` 개명 — project_nodes · graph_positions · research_outputs · papers · portfolio_rows 의 행 id 를 옮긴다 (2026-09-24, 재실행 안전)

기본 내장 연결 정보는 각 HTML의 `BAKED_URL`, `BAKED_KEY`에 있습니다. 공개 저장소에 들어간 키는 Supabase `anon` 키이며, 실제 보안은 RLS와 storage 정책이 담당합니다.

## 백업

`backup.html`에서 로그인 후 백업을 받습니다.

- 공개 저장소에는 `backup/` 폴더의 마스킹 백업만 커밋합니다.
- `*_FULL_*` 파일은 학생 실명이 들어갈 수 있으므로 개인 PC나 비공개 저장소에만 보관합니다.
- 로그인 백업은 draft 논문과 `mindmaps`까지 포함합니다.
- 비로그인 백업은 공개 조회 가능한 데이터만 포함하며, 로그인 전용 테이블은 건너뜁니다.

## 시간표 사용 메모

- 이동: 과목 블록을 원하는 요일, 학년, 교시 칸으로 드래그합니다.
- 복사: `Alt` 키를 누른 채 드래그합니다.
- 삭제: 과목 클릭 후 `Delete` 또는 `Backspace`, 또는 더블클릭 후 삭제 버튼.
- 수정: 과목 더블클릭.
- 새 학기: `학기 복제`에서 원본 학기를 대상 학기로 복사합니다.

모든 편집은 Supabase에 바로 저장되며, 다른 PC에서는 새로고침 후 반영됩니다.

## 공유 프로젝트 노드 (project_nodes)

`graph.html`, `mindmap.html`, `upjuk.html`은 Supabase의 `project_nodes` 테이블을 공유합니다.
id는 프로젝트 키워드(`Tomo_SFTF`, `PFTF_VisCull_kDop` 등)로 세 페이지가 동일하게 씁니다.

- `mindmap.html`: 노드(제목·노트·등급·상태·링크·폴더)를 편집하면 관계도 저장과 함께
  `project_nodes`에 즉시 upsert됩니다. mindmap 노드 id와의 대응은 `mindmap_id` 열에 있습니다.
- `graph.html`: 로드 시 `project_nodes`를 읽어 내장된 등급·투고 배지·병목·소개·투고 진도를
  최신 값으로 덮어씁니다. 테이블이 없거나 오프라인이면 내장 데이터로 동작합니다.
- `upjuk.html`: `grade='ToDo'`인 노드를 `TODO`(할일) 카테고리로 목록에 보여줍니다.
  통계 테이블에는 포함하지 않습니다. 수정은 mindmap에서 합니다.
- 논문 ↔ 노드 연결: `add_papers_project_link.sql`이 `papers.PROJECT_ID` 열을 추가합니다.
  연결된 논문은 upjuk에서 출판상태·메모가 mindmap 노드의 상태·메모로 표시되고,
  논문 수정 창(연결 프로젝트·링크 URL·프로젝트 폴더 위치·메모)에서 저장하면
  `project_nodes`와 mindmap 문서(`mindmaps.data`) 양쪽에 역방향으로 반영됩니다.
  같은 노드를 mindmap과 upjuk에서 동시에 열어 두고 편집하면 나중에 저장한 쪽이 이깁니다.

## 연구 그래프·마인드맵 운영

`graph.html`과 `mindmap.html`의 공개 정본은 이 저장소 루트에만 둡니다. Obsidian 볼트
`D:\cfms-research-vault`는 연구 노트 입력이며, 볼트 루트에 별도 `graphify-out` 그래프를
유지하지 않습니다. 상세 경계와 명령은 [`graphify-out/README.md`](graphify-out/README.md)에 있습니다.

볼트 프로젝트 노트와 두 HTML의 포함 여부를 읽기 전용으로 점검하고 구문을 검증하려면:

```powershell
node scripts/audit-vault-projects.mjs D:\cfms-research-vault
pwsh -File scripts/publish-research-views.ps1 -VaultPath D:\cfms-research-vault
```

### 노드 배치 (2026-09-13부터 웹에서 저장)

노드를 끌어 놓고 `graph.html`의 **노드 저장** 을 누르면 좌표가 Supabase `graph_positions`로
올라가고 모든 방문자가 그 배치를 봅니다. 저장소를 건드리지 않으므로 커밋도 배포도 없습니다.
저장은 로그인한 사용자만, 열람은 누구나 가능합니다. 처음 한 번 SQL Editor에서
[`schema_graph_positions.sql`](schema_graph_positions.sql)을 돌려 표를 만들어야 합니다.

파일의 `POS`는 씨앗으로 남습니다 — 표가 비었거나 오프라인일 때, 그리고 `graph3d.html`이
`graph.html`을 직접 읽을 때 쓰입니다. 3D 뷰가 옛 배치로 보이거나 파일 기본값을 지금 배치로
굳히고 싶으면 표에서 되받습니다.

```powershell
node scripts/pull-graph-positions.mjs
```

예전처럼 **위치 복사** 로 얻은 `const POS = {...};` 한 줄을 승격하는 길도 그대로 있습니다.

```powershell
Get-Clipboard | node scripts/apply-graph-positions.mjs
```

두 스크립트 모두 정본 갱신·재생성·좌표 가드 동기화·검증까지 하며, 전체 절차와 함정은
[`docs/graph-positions-runbook.md`](docs/graph-positions-runbook.md)에 적어 두었습니다.
좌표 정본은 `graph.html`이 아니라 `layout_findings.py`의 `POS`이며, `graph.html`을 손으로
고치면 다음 재생성 때 조용히 되돌아갑니다.

검증한 `graph.html`·`mindmap.html` 변경만 `cfms-lab/KIT_sodi`의 `main`으로 올리려면
마지막 명령에 `-Push`를 붙입니다. 스크립트는 원격이 앞서 있거나 관련 없는 작업 파일이
있으면 push를 중단합니다.

## 포트폴리오 표 (portfolio.html)

볼트 `Dashboards\프로젝트현황.md` 의 「포트폴리오 한눈에」 표를 웹에서 보는 읽기 전용
페이지입니다. **로그인한 사람만 볼 수 있습니다** — 등급·투고순서·논문 완성도는 연구실 내부
판정이기 때문입니다. `mindmap.html` 머리말의 **📋 포트폴리오** 에서 바로 갑니다.

접근 제한은 화면 가리기가 아니라 데이터 위치로 겁니다. GitHub Pages 는 파일을 누구에게나
그대로 내주므로 표를 HTML 에 구워 두면 소스 보기 한 번에 읽힙니다. 그래서 **`portfolio.html`
에는 데이터가 한 줄도 없고**, 표는 Supabase `portfolio_rows` 에 있으며 그 표에는 anon 정책이
없습니다(로그인 사용자만 select). 정본은 여전히 옵시디언 볼트이고 Supabase 는 사본입니다.

처음 한 번, Supabase SQL Editor 에서 [`schema_portfolio_rows.sql`](schema_portfolio_rows.sql) 을 돌립니다.
그다음부터 볼트 내용이 바뀔 때마다:

```powershell
$env:SUPABASE_EMAIL="..."; $env:SUPABASE_PASSWORD="..."
node scripts/publish-portfolio.mjs --push
```

로그인이 안 되거나 REST 로 보내기가 마땅치 않으면 **SQL Editor 로 넣는 길**이 있습니다.
대시보드 세션 자체가 권한이라 스크립트가 비밀번호를 알 필요가 없습니다.

```powershell
node scripts/publish-portfolio.mjs --sql
```

### 공저 후보 (`coauthor_candidate`, 2026-09-16)

공저자가 없는 프로젝트에 교내 교수를 붙일 **후보**는 볼트 노트 frontmatter 의 `coauthor_candidate` 에
적는다(맨 앞이 1순위, 근거는 볼트 `Dashboards/cfms_cowork_KIT.md`). 확정이 아니라 제안이므로 세 화면은
이렇게만 보인다 — `portfolio.html` 공저자 칸의 「(후보) 이름」(정렬은 공저자 없음과 같다), `graph.html` 노드
정보의 「공저 후보」 한 줄(`layout_findings.py` 가 볼트에서 읽어 `COAUTHOR_CANDIDATES` 로 굽는다; 훌에는
넣지 않는다). `mindmap.html` 은 건드리지 않는다. 확정되면 볼트에서 `coauthors` 로 옮기고 이 필드를 지운다.

`tmp/portfolio-rows.sql` (약 80KB) 이 나오고, 이것을 Supabase SQL Editor 에 통째로 붙여넣어
Run 하면 `--push` 와 같은 결과가 됩니다 — 임시 표에 받아 한 번에 upsert 하고, 볼트에서 사라진
행을 지웁니다. 여러 번 돌려도 안전합니다.

이 파일은 **표 두 개를 함께 갱신합니다**(2026-09-14). 정본은 볼트 하나인데 화면이 읽는 캐시가
둘이라 — `portfolio.html`은 `portfolio_rows`, `graph.html`은 `research_outputs` — 따로 돌리면
한쪽만 옛 값으로 남습니다(실제로 cfmsCIPC 등급이 그랬습니다). 그래서 같은 파일에 `research_outputs`의
노드 필드(등급·단계·배지·소개·병목·경로) 갱신을 덧붙였습니다. 짝짓기는 볼트 발행 스크립트와 같은
`mindmap_id`이고 **UPDATE만 합니다** — 행을 만들지도 지우지도 않습니다. 좌표(`pos_x`·`pos_y`)는
건드리지 않습니다. 화면의 좌표 정본은 `graph_positions`이고 노트의 `node_pos`는 그보다 낡았습니다.

인자 없이 돌리면 미리보기(행 수·투고 단계 분포)만 찍고 아무것도 보내지 않습니다. `--dump` 는
보낼 JSON 을 `tmp/portfolio-rows-preview.json` 에 떠 놓습니다. 볼트 경로를 생략하면
`$env:CFMS_RESEARCH_VAULT`, 그것도 없으면 `D:\cfms-research-vault` 를 씁니다. 로그인 정보는
환경변수로만 받고 화면·파일 어디에도 남기지 않습니다.

표의 **행을 만드는 규칙(투고순서 맵·분리트랙·투고 단계 해석)은 볼트 노트의 dataviewjs 에
그대로 둡니다** — 발행 스크립트가 그 코드의 데이터 절반(`function 비교(` 앞까지)을 잘라
Dataview 대신 `node:vm` 에서 돌리므로, 노트를 고치면 다시 발행하는 것만으로 따라옵니다. 이
저장소에는 **그리는 규칙(정렬·아이콘·레이아웃)만** 둡니다. 정렬 비교자는 노트의 것을 옮겨
적은 유일한 부분이라, 노트 쪽 정렬을 바꾸면 `portfolio.html` 의 `정렬기` 도 같이 고칩니다.
`scripts/check-portfolio-html.mjs` 가 「페이지에 데이터가 없는지·로그인 게이트가 살아 있는지」
를 지킵니다.

## graph.html 로컬 3D 뷰어

`graph.py`는 실행할 때마다 `graph.html` 안의 노드, 엣지, `POS`, hyperedge를 직접 읽고 Polyscope로 표시합니다. 뷰어가 열린 동안에도 `graph.html` 변경을 1초 간격으로 감지해 노드 수와 위치를 자동 갱신합니다. XY 배치는 같은 비율로 유지되며 Z 좌표는 방향과 무관한 고유 이웃 수(Degree)입니다.

연결 표시는 기본적으로 `Selected` 모드입니다. 노드 sphere를 클릭하면 그 노드의 1-hop 연결만 곡선과 halo로 표시되며, 주황은 outgoing, 파랑은 incoming, 보라는 양방향입니다. 패널의 `Connections`에서 `Off / Selected / All`을 선택할 수 있습니다.

```powershell
uv sync
uv run python graph.py
```

GUI를 열지 않고 데이터만 검증하려면 `uv run python graph.py --check`, 실행 중 자동 갱신을 끄려면 `--no-watch`를 사용합니다.

### WebGL 3D 뷰어

`graph3d.html`은 별도 빌드 없이 Three.js로 렌더링되며, `graph.html`의 노드·위치·연결·hyperedge 변경을 1.5초 간격으로 자동 반영합니다. 브라우저 보안 정책상 파일을 직접 더블클릭하지 말고 저장소 루트에서 로컬 서버를 실행합니다.

```powershell
uv run python -m http.server 8000
```

그다음 `http://localhost:8000/graph3d.html`을 엽니다. 서버 없이 열었을 때는 화면의 `graph.html 선택` 버튼으로 정본 파일을 직접 불러올 수도 있습니다.
