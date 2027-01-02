# 홈페이지 갱신 런북 — 투고·원고번호·게재 같은 사건을 화면에 반영하기

> 2026-10-16 정리. SFTF_DrapeOverprint 한국섬유공학회지 투고를 반영하면서 그동안의 선례
> (`tmp/research-outputs-*.sql`, 커밋 `f0dbe50` · `9421378`)를 한곳에 모았다.
> 좌표 작업은 따로 있다 — [graph-positions-runbook.md](graph-positions-runbook.md).

## 한 줄 요약

**볼트 노트를 먼저 고치고, SQL 을 만들어 클로드가 Supabase MCP 로 보낸다(사용자는 승인 창에서 허용).**
화면 글자까지 바꾸려면 저장소 파일(그래프·마인드맵)도 고쳐 푸시한다. 「ToDo」 한 줄은 2026-11-21 부터 볼트
`todo:` 가 정본이고 같은 부분 SQL 에 실린다 — 저장소 파일(todo.js)은 고치지 않는다.

**2026-10-21 부터 쓰기 경로가 바뀌었다.** 그전에는 클로드 셸에 쓰기 자격이 없어 사용자가 SQL 을
SQL Editor 에 붙여넣었다. 이제 Claude Code 에 Supabase 공식 MCP 서버가 붙어 있다(사용자 범위 `-s user`,
`--project-ref=ijutjirouxgqcldjyhma --features=database`, 토큰은 사용자 PAT). 클로드는 `execute_sql` 로
SQL 을 직접 보내고, 사용자는 **승인 창에 뜬 SQL 전문을 보고 허용**한다. 읽기도 같은 도구로 한다 —
anon 키로는 못 읽던 `portfolio_rows`(로그인 전용)까지 보인다.

- 승인 창에서 읽을 수 있게 **부분 SQL** 을 보낸다: `node scripts/publish-portfolio.mjs --sql --only A,B`
  (아래 ③ (나)). 전체 판(`--sql`, 약 140KB)은 승인 창으로 보내지 않고 예전처럼 SQL Editor 에 붙인다.
- MCP 가 안 붙어 있으면(도구 목록에 `mcp__supabase__*` 가 없으면) 예전 길 — SQL 파일을 넘기고 사용자가
  SQL Editor 에서 Run — 로 돌아간다. 다시 붙이는 명령은 맨 아래 「참고」.

## 1. 어느 화면이 어디서 읽나

| 화면 | 읽는 곳 | 사건이 바꾸는 것 |
|---|---|---|
| `graph.html` | 파일에 구운 값(`layout_findings.py` → `graph.html`) 위에 **`research_outputs` kind='node'** 를 덮는다(`r.id` = 그래프 노드 id). 좌표만 `graph_positions`. `node_parent` 가 있는데 파일에 없는 행은 부모 옆에 **붙인다**(2026-11-21~) | 단계 파이(stage) · 배지 · 등급 설명 · 병목 · 소개 · 새 노드 |
| `mindmap.html` | 클라우드 문서 `mindmaps`(id `cfms`) 위에 **`research_outputs` kind='node'** 를 덮는다(`mindmap_id` 또는 `id` 로 짝지음) | 노드 상태·메모. 트리에 없는 노드는 `node_parent` 가 있을 때만 부모 밑에 **붙인다**(2026-11-21~) |
| `upjuk.html` | **`research_outputs` kind='output'** (업적 행). grade='ToDo' 인 노드 행은 TODO 로 보인다 | 업적 목록·배지(Submit/Accept/…) |
| `portfolio.html` | **`portfolio_rows`** (로그인 필요). 볼트에서 생성 | 단계 · 저널 · 투고순서 · 완성도 · 다음 게이트 |
| `todo.js` (graph · portfolio 가 읽는다) | **`todo_lines`** (anon 읽기, 2026-11-21~). 볼트 노트 `todo:` · 대시보드 분리트랙 `할일:` 에서 생성 | 그래프·포트폴리오의 「ToDo」 한 줄(DB 의 병목 · 다음 게이트 문장보다 먼저 쓴다) |

`research_outputs` 한 표가 노드 행과 업적 행을 모두 갖는다(`schema_research_outputs.sql`).
표를 못 읽으면(Supabase 일시 중지 · 장애 · 10초 응답 없음) 화면은 아래 ⑥ 의 **예비값**으로 그리고, 표에 다시 쓰지 않는다(2026-11-21~).

## 2. 순서

### ① 볼트를 고친다 (정본)

`D:\cfms-research-vault\Projects\{프로젝트}.md` frontmatter:

| 키 | 투고 때 | 비고 |
|---|---|---|
| `stage` | `submitted` | 어휘: published inprint accepted revision2 revision submitted draft undecided blocked cancelled idea (2026-11-15 revision2 = 2차 심사 수정) |
| `node_parent` · `node_hull` | **새 노드일 때만** — `SFTF_ActiveOverprint` · `Physics-AI` | 화면에 아직 없는 노드를 세운다(2026-11-21~, 아래 「새 노드」). 부모는 노트 이름 · `mindmap_id` · graph 노드 id · 분리 트랙 이름, 훌은 graph 훌 이름(「이희란 교수님」 꼴, 골라서). `mindmap_id` 도 적는다(새 노트는 노트 이름) |
| `badge` | `"한국섬유공학회지 투고 완료 (2026-10-16, 원고번호 할당중)"` | 그래프 배지로 그대로 뜬다 |
| `submission` · `next_gate` · `bottleneck` | 투고 사실 · 「원고번호 발급 대기」 · 「심사 대기 …」 | 병목은 그래프 「남은 병목」 |
| `todo` | `"심사 대기"` | 저자 관점 한 줄 — graph · portfolio 「ToDo」 칸. **공개 읽기**라 리젝 · 심사 경위 · 연락처 · 원고별 주소를 쓰지 않는다(발행기가 막는다). `""` 는 「할 일 없음」, 키를 지우면 화면이 옛 문장(병목 · 다음 게이트)으로 떨어진다 |
| `paper_completeness` | `1` (+ `_commit` · `_date`) | **투고본은 1** 이 규칙 |
| `mindmap_id` | 노드 행 키. 없으면 노트 이름으로 새로 만든다 | 이게 있어야 발행 SQL 이 노드 행을 갱신한다 |
| `papers_ids` | `[262]` 처럼 업적 행 번호 | 진행 중 원고는 UPJUK 노트 없이 프로젝트 노트가 업적 행을 소유한다 |

`Dashboards\프로젝트현황.md` 의 `const 투고순서 = {…}` 는 **고치지 않아도 된다**(2026-12-26~) — 그 맵은 아직 안 낸
원고의 낼 차례(1 이 다음 편, 정본은 볼트 `Papers/` 의 2026-11-15 투고순서 점검 노트)이고, 투고 이후 단계와
논문 완성도 8 이상은 표 코드 `순서값()` 이 `—` 로 둔다. 남은 원고의 번호를 당길지는 사용자에게 묻는다.
(그전에는 「나간 원고는 투고순서 1」이었다.) 한 노트에 논문이 여럿이면(TSE_SEM, Tomo_Shell2026) 같은 파일의
`분리트랙` 배열을 고친다 — 트랙의 ToDo 한 줄은 그 항목의 `할일:` 이다(노트의 `todo:` 는 노트 이름 줄 하나뿐).
트랙의 투고순서도 같은 맵을 트랙 이름으로 읽는다(항목의 `순서:` 칸은 걷었다).

### ② 표에 행이 있는지 읽어 본다

있으면 UPDATE, 없으면 INSERT 다. **새 프로젝트는 노드 행도 업적 행도 없는 경우가 많다**
(그래프 노드와 좌표만 세워 둔 상태). 노드 행은 노트에 `node_parent` 를 적으면 ③ (나) 의 발행 SQL 이 만든다(2026-11-21~) —
손 INSERT 는 그 칸을 안 쓰는 노드(분리 트랙 등)만. MCP 가 붙어 있으면 `execute_sql` 에 select 하나로 끝난다:

```sql
select id, kind, stage, mindmap_id, papers_id from public.research_outputs
 where id = 'SFTF_X' or mindmap_id = 'SFTF_X' or project_id = 'SFTF_X';
select max(papers_id) from public.research_outputs where kind = 'output';   -- 다음 빈 번호는 +1
```

MCP 가 없을 때의 anon 조회(`portfolio_rows` 는 못 읽는다):

```js
// 저장소 밖 스크래치 폴더에 .mjs 로 저장해 `node 파일.mjs` 로 돌린다(SFTF_X 를 바꿔서).
// anon 키는 publish-portfolio.mjs 에서 읽는다.
import { readFileSync } from "node:fs";
const s = readFileSync("D:/IIS_Home/KIT_sodi/scripts/publish-portfolio.mjs", "utf8");
const URL = s.match(/"(https:\/\/[a-z0-9]+\.supabase\.co)"/)[1], KEY = s.match(/\|\|\s*"(eyJ[^"]+)"/)[1];
const q = (p) => fetch(`${URL}/rest/v1/${p}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }).then((r) => r.json());
console.log(await q("research_outputs?or=(id.eq.SFTF_X,mindmap_id.eq.SFTF_X,project_id.eq.SFTF_X)&select=id,kind,stage,mindmap_id,papers_id"));
console.log(await q("research_outputs?kind=eq.output&select=id,papers_id&order=papers_id.desc.nullslast&limit=1")); // 다음 빈 번호
```

### ③ SQL 두 파일을 만든다

**(가) 손으로 쓰는 것** — `tmp/research-outputs-{날짜}-{이름}.sql` (`tmp/` 는 gitignore)

- **노드 행이 없으면 INSERT** — 2026-11-21 부터는 노트에 `node_parent` 를 적는 것이 먼저다(발행 SQL 이 만든다). 손으로 쓸 때는
  `id` = `mindmap_id` = `vault_note` = 노트 이름, `kind='node'`, 값은 볼트
  frontmatter 그대로(grade·badge·grade_note·bottleneck·brief·repository→url·path→project_path).
  선례: `Cho_MoldWarpDIC`(볼트 `tmp/publish-2026-09-22.sql`), `SFTF_DrapeOverprint`(이 저장소 `tmp/`, 10-16).
- **업적 행이 없으면 INSERT**: `id = 'p{다음 번호}'`, `papers_id` 같은 번호, `kind='output'`,
  `vault_note`·`project_id` = 노트 이름. 앞에 번호가 비었는지 확인하는 `do $$ … raise exception … $$` 를 둔다.
  선례: `upjuk-urbantraffic.sql`(p261), `research-outputs-2026-10-16-drapeoverprint.sql`(p262).
- **이미 있으면 UPDATE**: `where kind = … and id = …` 에 `and (stage is distinct from …)` 를 붙여
  여러 번 돌려도 안전하게. 선례: `research-outputs-2026-10-09-tensor.sql`.
- 맨 아래에 확인 `select` 를 둔다(이웃 행까지 같이 보이게).

**업적 행 칸 쓰는 법** (같은 학회지 이웃 행을 먼저 읽고 따른다)

| 칸 | 값 |
|---|---|
| `title` | `(약칭) 논문 제목` — 예 `(SFTF_DrapePrior) 의복 드레이프 …` |
| `categ` | `DJ` 국내저널 · `IJ` 해외저널 · `DC`/`IC` 학회 |
| `authors` | 투고본 표제 순서. 교신이 여럿이면 `*` 표시(`강지언, 설인환*, 이희란*`), 단독이면 `설인환` |
| `volume` · `page` · `doi` | 게재 전에는 빈 문자열 `''` |
| `p_year` · `p_month` · `p_day` | **마지막 행동 날짜**(2026-10-23~) — 투고·수정본 제출·채택·교정쇄 제출 중 가장 최근. upjuk 은 현황판이라 예상 게재일을 쓰지 않는다. `published` 가 되면 게재일(학회는 발표일)로 바꾼다. draft 는 계획일 그대로. UPJUK 노트가 소유한 행은 볼트 `year`·`pub_month`·`pub_day` 도 함께 고친다(안 그러면 볼트 발행이 되돌린다). 선례: `research-outputs-2026-10-23-last-action-dates.sql` |
| `memo` | 투고 사실 — 날짜 · 트랙 · 분야 · 교신 · 원고번호(없으면 「할당중」) · 영문 제목 |
| `funding` | `중견2026` · `기본2021` · `신진`(연구재단) · `교내2021` · `교내중점2015` · `교연학2021`(두 해면 `교연학2024-2025`) 꼴 — 2027-01-02 통일. 내 과제가 아닌 연구비는 비운다 |

upjuk 은 비로그인 방문자에게 ToDo 만 감추고 draft 를 포함한 모든 업적 행을 보여 준다(2026-10-16~).

**(나) 생성하는 것** — `tmp/portfolio-rows.sql`

```powershell
cd D:\IIS_Home\KIT_sodi
node scripts/publish-portfolio.mjs --sql
```

볼트 전체에서 `portfolio_rows` 를 다시 만들고(**볼트에 없는 행은 지운다**), 같은 파일 ② 에서
`research_outputs` 노드 행을 `mindmap_id` 로 UPDATE 한다(행을 만들지는 않는다). 다른 세션이 볼트를
고쳐 둔 것도 함께 실린다 — 돌리기 전 사본을 떠 두고 행 id 를 비교해 의도하지 않은 추가·삭제가
없는지 본다.

**부분 판(평소에 쓰는 것)** — `tmp/portfolio-rows-partial.sql`

```powershell
node scripts/publish-portfolio.mjs --sql --only SFTF_HeatMethod,SFTF_Holonomy
```

사건이 건드린 프로젝트의 포트폴리오 행 · 노드 행 · ToDo 한 줄(`todo_lines`)만 담는다(수 KB). 메타 행과 삭제는 없다.
ToDo 한 줄만 바꿀 때는 `node scripts/publish-portfolio.mjs --sql --todo-only --only A,B` → `tmp/todo-lines.sql`
(`--only` 없이 돌리면 전부 올리고 볼트에 없는 줄을 지운다 — 전체 판 `--sql` 도 같다).
`--only` 에는 포트폴리오 행 id(분리 트랙은 `TSE_SEM1_Bezier` 꼴)나 노트 이름·`mindmap_id` 를 쓰고,
어디에도 없는 id 는 오타로 보고 멈춘다. 보내기 전에 표의 지금 값과 볼트 값을 대조해, 바뀌는 칸이
의도한 것뿐인지 본다 — **다른 세션이 같은 노트를 고치는 중이면 그 값도 함께 실린다**
(2026-10-21 HeatMethod·Holonomy 저장소 개명이 그랬다).

### ④ 보낸다

**(가) → (나) 순서.** (나) 의 노드 UPDATE 는 행이 있어야 닿으므로 INSERT 가 먼저다.

- **MCP 가 있을 때**: 파일 내용을 그대로 `execute_sql` 로 보낸다. 사용자가 승인 창에서 허용한다.
  보낸 뒤 확인 `select` 를 따로 한 번 돌려 값이 들어갔는지 본다(여러 문장을 한 번에 보내면 결과는
  마지막 문장 것만 온다). 처음 쓰는 모양의 SQL 은 끝의 `commit;` 을 `rollback;` 으로 바꿔 한 번
  시험해 보고 보낸다 — 부분 판은 2026-10-21 PFTF 로 그렇게 시험했고, 갱신 시각이 그대로인 것으로
  rollback 을 확인했다.
- **전체 판이나 MCP 가 없을 때**: 사용자가 SQL Editor 에 통째로 붙여넣고 Run. 파일 끝의 확인
  `select` 결과를 본다.

### ⑤ (선택) 저장소의 구운 글자

SQL 만으로 바뀌지 않는 것들이다. 필요하면 고쳐서 커밋·푸시한다.

- **그래프 툴팁·등급 행** — `layout_findings.py` 의 `NODE_TITLES` · `QUALITY_ROWS` · `STATUS_BADGES` ·
  `REMAINING_BOTTLENECKS` 를 고치고 `.venv\Scripts\python.exe layout_findings.py` 로 `graph.html` 재생성.
  `graph.html` 을 직접 고치지 않는다(재생성 때 사라진다). 공개 파일에는 판정 수치를 싣지 않는다.
  - ⚠ `NODE_TITLES` 는 **새 노드를 주입할 때만** 읽힌다. 이미 그래프에 있는 노드는 등급 접두어(`— 하:`)만
    맞춰지고 본문은 그대로다. 본문까지 바꾸려면 그 id 를 `TITLE_REFRESH_IDS` 에 넣는다 — 넣기 전에 그 노드의
    `NODE_TITLES` 문구가 graph.html 의 현재 문구보다 새로운지 확인한다(2026-10-16 발견).
  - 재생성 뒤에는 HEAD 와 상수별(`RAW_NODES` · `QUALITY_ROWS` · `STATUS_BADGES` · `VAULT_STAGES` · `POS` …)로
    키를 비교해 **의도한 노드만** 바뀌었는지 보고, 두 번 돌려 해시가 같은지 본다.
- **새 노드** (2026-11-21~) — 노트에 `node_parent:`(와 graph 훌 `node_hull:`)를 적고 ③ (나) 로 보내면 끝이다. 발행 SQL 이
  노드 행을 만들고(부모 칸이 있는 노트만), graph 는 부모 옆 빈자리(저장 좌표가 있으면 그 자리)에 부모 → 자식 선과 훌까지,
  mindmap 은 부모 밑 끝(부모가 문서에 없으면 훌 이름의 최상위 가지 밑)에 붙인다. 생성기 재생성 · 마이그레이션 · 커밋이 없다.
  - 자리는 graph 에서 끌어 놓고 **노드 저장**, mindmap 에서는 옮기면 문서에 들어간다. mindmap 에서 지우면 문서
    `dismissedTableNodes` 가 기억해 다시 붙이지 않는다(이 기능 전에 지운 15개는 `TABLE_NODE_SEED_DISMISSED`).
  - 발행기가 멈추는 때: 부모 · 훌 이름이 틀림, `mindmap_id` 없음, 생성기 `HIDDEN_NODE_IDS` 로 내린 노드(자신이든 부모든).
    `homepage: hidden` 노트는 부모 칸을 비워 보낸다.
  - 선 캡션 · 곡률 · graph3d 노출까지 다듬으려면 예전처럼 생성기에 노드를 굽는다 — 그러면 화면은 「이미 있다」로 보고 붙이지 않는다.
    가드는 `scripts/check-table-nodes.mjs` 와 `check-mindmap-html.mjs`.
- **마인드맵 구조를 바꿀 때**(노드를 옮기거나 합치기 · 개명 · 관계선) — 여전히 `mindmap.html` 에
  `apply{이름}{YYYYMMDD}(data)` 마이그레이션을 넣고 호출부 넷(기본 DATA 체인 · loadDoc · catch 폴백 ·
  importJSON)에 끼운 뒤 `APP_VERSION` 을 올린다. `scripts/check-mindmap-html.mjs` 에 검사를 더한다.
  배포 뒤 로그인한 사용자가 페이지를 열어야 클라우드 문서에 저장된다.
- **할 일 한 줄** — 2026-11-21 부터 저장소 일이 아니다. 볼트 `todo:`(트랙은 `할일:`)를 고치고 ③ 의 부분 SQL 로
  보낸다. `todo.js` 는 `todo_lines` 를 받아 오는 로더라 손 목록을 다시 넣으면 `scripts/check-todo-js.mjs` 가 멈춘다.
- 검증: `pwsh -File scripts/publish-research-views.ps1` (푸시 없이). 그다음 커밋과 `git push origin main`.

### ⑥ (가끔) 예비값을 굳힌다

2026-11-21 부터(사용자 지시 — 홈페이지 손일 줄이기 4단계 「파일에 구운 값은 표를 못 읽을 때의 예비값」) 표를 못 읽으면 화면은
**예비값**으로 그린다. 예비값은 보여 주기만 하고 **표에 다시 쓰지 않는다** — mindmap 은 클라우드 문서를 읽기 전에는 저장하지 않고
(띠에 「읽기 전용」), graph 「노드 저장」은 공유 배치를 받기 전에는 저장하지 않는다. 그전에는 둘 다 예비값으로 표를 덮어쓸 수 있었다
(시험해 보니 97개짜리 마인드맵 문서가 50개짜리 기본 관계도로, 공유 배치 52개가 파일 좌표로 덮였다).

| 화면 | 예비값 | 굳히는 법 |
|---|---|---|
| graph | 파일에 구운 노드 · 단계 · `POS`(소개 · 등급 설명 · 화살표 설명은 2027-01-02 부터 굽지 않는다 — 로그인 없이 열리는 화면) | 생성기 재생성(볼트에서 굽는다), 좌표는 `node scripts/pull-graph-positions.mjs` |
| mindmap | `fallback/mindmap-doc.json`(없으면 DEFAULT_DATA + 마이그레이션) | `node scripts/bake-fallbacks.mjs` |
| upjuk | `fallback/upjuk-published.json` — 출판 업적, 비로그인 화면과 같은 칸(메모 · PDF 이름 · 볼트 노트 이름은 없다) | 〃 |
| ToDo 한 줄(todo.js) | 지난번에 받은 줄(localStorage), 없으면 `fallback/todo-lines.json` | 〃 |
| portfolio | 없음 — 로그인 전용 표라 공개 파일에 굽지 않는다 | — |

- 평소에는 할 일이 없다 — 예비값은 조금 낡아도 된다. 투고 반영이 여러 번 쌓였거나 마인드맵을 크게 다듬은 뒤에
  `node scripts/bake-fallbacks.mjs --check` 로 어긋난 정도를 보고, `node scripts/bake-fallbacks.mjs` 로 굳혀 `fallback/` 를 커밋 · 푸시한다.
  값이 그대로면 파일을 건드리지 않는다(bakedAt 도 그대로). 세 표는 anon 읽기라 이미 공개된 값이지만 git 이력은 지울 수 없으므로,
  공개 금지 낱말(리젝 · 심사 경위 · 이메일 · 접수 UUID · 주민번호 꼴 …)이 있으면 아무것도 쓰지 않고 멈춘다 — 표(볼트)에서 먼저 고친다.
- `fallback/*.json` 은 손으로 고치지 않는다 — `scripts/check-fallbacks.mjs`(검증 스크립트에 들어 있다)가 모양 · 칸 · 낱말과
  화면 연결(읽기 전용 · 시간 제한)을 본다.
- 화면 동작은 `node scripts/check-offline.mjs`(크롬 · 인터넷 · 2~4분, `publish-research-views.ps1 -Offline` 이 같이 돌린다)로 본다 —
  표를 네 가지(정상 · 연결 실패 · 503 · 응답 없음)로 흉내 내고, 예비값으로 그리는지 · 표에 쓰지 않는지 · 정상일 때는 저장되는지 잰다.
  쓰기 요청은 실제로 보내지 않는다. graph · mindmap 의 저장이나 읽기 코드를 고친 뒤에 돌린다.

## 3. 사건별 값

| 사건 | 노드 행 | 업적 행 | 볼트 |
|---|---|---|---|
| 투고 | stage `submitted`, badge 「… 투고 완료 (날짜, 원고번호 할당중)」 | 없으면 INSERT, stage `submitted` | 위 ① 전부 |
| 원고번호 수령 | badge 의 「할당중」 → 번호 | memo 에 번호 | `submission` · `badge` |
| 수정 요청 | 1차는 stage `revision`(파이 1/3), 2차는 `revision2`(2/3) — 수정본을 내고 판정을 기다리는 동안도 그 단계다 | 같은 값, 날짜는 수정본 제출일 | `stage`(손으로 — `set-stage.mjs` 는 손으로 정한 값 여럿을 되돌리니 돌리지 않는다) · `submission` 머리를 「저널 번호 투고(날짜) → 2차 심사 수정 — …」 꼴로(파서가 같은 단계를 읽게) · `next_gate`. 선례 cfmsCIPC(11-15) |
| 게재확정 | stage `accepted` | stage `accepted` | `badge` |
| 출판 | stage `published`, badge 「… 출판 (날짜, 권호)」. 온라인 선공개면 「… 출판 (날짜, 온라인 게재 · 권/호 미정)」 | `published`, volume `63(5)` 꼴, 쪽·DOI, 실제 발행일(선공개면 온라인 게재일, volume·page 는 빈칸). `pdf` 칸에 파일 이름 — 파일은 사용자가 올린다(아래 함정) | `todo.js` 는 빈 칸으로. `submission` 은 「저널 — 날짜 …」 꼴(게재지() 가 저널 이름만 남긴다), `doi:` 도 적는다. 선례 Tomo_SFTF(11-05) |
| 등급 변경 | grade · grade_note | — | `grade` 와 `grade_note` 첫머리(「날짜 A → B (사용자 지정)」), 노트 머리 콜아웃. 저장소는 `QUALITY_ROWS` 등급 · `NODE_TITLES` 접두어(+ 본문을 바꾸면 `TITLE_REFRESH_IDS`). 등급은 사용자가 정한다 |
| 보류(blocked) | stage `blocked`(노드 행이 없으면 INSERT — 노트에 `mindmap_id` 가 없으면 넣는다). 날짜는 그대로 | — | `stage: blocked`(+날짜 주석). 그다음 `--only` + 전체 재생성(VAULT_STAGES 씨앗). graph 파이 ⛔ · mindmap 은 표 덮어쓰기. 선례 10-31 넷 |
| 포트폴리오에서만 뺌(graph·mindmap 에는 남김) | 그대로 남긴다 — 노드 필드는 계속 발행된다 | — | 노트 `portfolio: hidden`(+날짜 주석). `publish-portfolio.mjs` 가 그 행을 내보내지 않는다(볼트 「포트폴리오 한눈에」 표에는 남는다 — dataviewjs `p.file.name !==` 필터와 다르다). 분리 트랙은 부모 노트에 적으면 트랙이 다 빠진다. 부분 판은 지우지 않으므로 손 SQL 로 `portfolio_rows` 행 delete + 남은 행 `sort_index` 를 `--dump` 자리로(전체 판 `--sql` 이면 저절로). 저장소 재생성은 필요 없다. 선례 보류 다섯 편(11-10, tmp/research-outputs-2026-11-10-blocked-portfolio-hide.sql) |
| 논문 트랙 병합(A 편을 B 편에) | 접은 트랙(노드 = 노트 이름이면 노트 `stage`): `blocked` + badge 「보류(B 에 병합 · 저널)」. 살아남은 2편 노드 행은 볼트 발행이 못 덮으니 bottleneck·note 는 손 SQL | B 의 업적 행 authors·memo(저자가 바뀌면 같이) | 노트 `paper_stage`(A blocked · B draft)·`badge`·`submission`/`next_gate`/`bottleneck` 앞머리·본문 절; 프로젝트현황 분리트랙(A 순서 4 · B 가 A 의 순서 승계 · `공저자`). 저장소 `TRACK_STAGES[B]="draft"`(부모가 blocked 라 덮는다)·STATUS_BADGES·REMAINING_BOTTLENECKS·QUALITY_ROWS 메모·todo.js. 공저자가 생기면 HYPEREDGES 훌 + 가드 expectedHulls. 선례 HeatMethod→Holonomy(10-21) · AsymTensor→OrientCert(11-01) |
| 노드 내림 + 노트 개명(A 노드를 B 로 대체) | A 노드 행은 남기고(관례) badge 「내림(날짜) — …」·vault_note·url·project_path 를 새 이름으로; B 노드 행 `vault_note`(발행 SQL 이 안 만진다) | B 의 업적 행 `project_id`·`vault_note` | 볼트: `git mv` + `aliases: [A]` + frontmatter 평탄화(트랙이 하나면 `paper_stage` 맵을 걷고 `stage` 하나·`mindmap_id: B`)·위키링크 `[[A` → `[[B` 일괄(`_to_delete` 제외)·프로젝트현황 분리트랙 걷고 투고순서에 B·cowork 대시보드 경로. 저장소: `HIDDEN_NODE_IDS`(A)·POS(B 가 A 자리)·TRACK_NOTES/TRACK_STAGES/QUALITY_ROWS/INTRODUCTIONS/GRAPH_ROLES/STATUS_BADGES/REMAINING_BOTTLENECKS/HYPEREDGES 의 A → B·스냅샷 edge dict(5줄 통째)·`_curated_edge`·goal edge 부모 PFTF → B; graph.html `EDGE_DIRECTION_FIXES`·`EDGE_PRUNE_PAIRS` 손 목록; 가드 expectedPositions·expectedHulls·「되살아나면 멈춤」; mindmap `applyXxxRetire`(자식 올리기 · 선 상속은 두 번 훑어 양방향 겹침 제거) + 실제 문서 시뮬레이션; todo.js. SQL: `--only B` + 손 SQL(`portfolio_rows`·`graph_positions` 의 A 삭제, B 좌표를 A 자리로). 선례 AsymTensor→OrientCert(11-01 둘째, tmp/research-outputs-2026-11-01-asym-retire.sql) |

## 4. 함정

- `portfolio-rows.sql` 은 **볼트에 없는 행을 지운다.** 볼트에서 노트를 옮기거나 지운 직후라면 먼저 확인한다.
- 노드 행 짝짓기는 `mindmap_id` 다. 볼트 노트에 `mindmap_id` 가 없으면 생성 SQL 의 노드 UPDATE 가 그 행에 닿지 않는다.
- 업적 번호(`p…`)는 SQL 을 쓰는 날의 최대값 + 1 이다. 다른 SQL 을 아직 안 돌렸다면 번호가 겹칠 수 있으니
  INSERT 앞의 확인 블록을 빼지 않는다.
- 업적 노트(`Papers/UPJUK/**`)에서 태어난 업적은 번호가 `v-DJ-2026-01` 꼴이고 볼트
  `node scripts/publish-research-outputs.mjs --push --allow-new` 로 넣는다(볼트 `Rules/새업적_등록절차.md`).
  진행 중 원고는 이 길이 아니라 위의 `p…` + `papers_ids` 다.
- 볼트 `Projects/*.md` 와 `Dashboards/프로젝트현황.md` 는 사용자가 커밋한다.
- **처음 보는 저널에 투고하면** `stages.js` 의 `SUBMISSION_SITES` 에 한 줄(key·badge 첫머리 이름·투고 시스템 주소)을 더한다 — 재생성은 필요 없다(2026-11-21 에 `layout_findings.py` 에서 옮겼다). graph NODE INFO 의 「투고 사이트」 버튼(submitted~inprint)이 badge 첫머리로 저널을 찾는데, 못 찾으면 `check-graph-html.mjs` 가 멈춘다. portfolio 「투고」 칸 파이도 같은 표로 그 사이트를 연다(2026-11-24~) — 이쪽은 배지가 없어 저널 **약어**(볼트 「저널 메모」 → journalShort)로 찾으므로 새 줄의 `key` 는 저널 메모의 약어와 같게 쓰고 `names` 에도 넣는다(`check-portfolio-html.mjs` 가 key 로 못 찾는 줄을 잡는다). upjuk 파이도 같다 — 업적 행의 `journal_name` 으로 먼저, 못 찾으면 연결 노드 배지로 찾으니 **투고처가 바뀌면 업적 행 `journal_name` 도 고친다**(2026-11-24 p263 이 FnP 로 남아 있었다). 주소는 원고별(submission-details UUID 등)이 아닌 저널 공통 로그인 주소만 쓴다(2026-11-21~).
- **단계 어휘·파이 모양·깜빡임을 바꿀 때는 `stages.js` 한 곳이다**(2026-11-21~ — graph·mindmap·portfolio·upjuk 이 같이 읽는다). 예외 하나: graph3d 가 graph.html 소스를 읽으므로 graph.html 의 `const STAGE_PIE = {…}` 리터럴을 글자까지 같게 고친다(`node scripts/check-stages-js.mjs` 가 다르면 멈춘다). portfolio 범례·툴팁의 문구와 순서는 볼트 프로젝트현황 「파이단계」(메타 행)이고, 볼트 대시보드의 투고셀() 도 따로 고친다.
- **SFTF 7편 지도의 진도 파이는 명령 하나로 맞춘다**(2026-11-21~). 지도는 두 벌이다 — 볼트 노트 `Papers/SFTF_7편_지도_논문차이_2026-11-03.md`
  와 claude.ai artifact 「SFTF 7편 지도」. 둘 다 열 때 표를 읽을 수 없어서(artifact 는 보안 정책상 바깥 주소를 못 읽고, Obsidian 은 스크립트를 지운다)
  graph 처럼 저절로 따라오지 않는다. SFTF 계열 일곱 편(Tomo_SFTF · Tomo_SFTFSoft · SFTF_Clustering · SFTF_QEM · SFTFSoft_GNN · Tomo_DFSVR · PartialCost)의
  단계 · 등급 · draft 뱃지를 표에 올린 뒤, 또는 `stages.js` 의 파이 모양 · 깜빡임을 고친 뒤:
  1. `node scripts/sync-sftf-map.mjs --check` 로 무엇이 바뀌는지 보고, `node scripts/sync-sftf-map.mjs` 로 쓴다 — 표(anon 읽기)의 노드 행과 `stages.js` 로
     볼트 노트의 파이(알약 · 그림 · 표, 29곳)를 다시 그리고 `tmp/sftf-map/sftf-pies.js` 를 만든다. 노트에 커밋 안 된 변경이 있으면 멈춘다(다른 세션부터 본다).
  2. artifact 에 두 파일을 그 이름 그대로 올린다 — Claude 가 `publish_files`(patch)로 `stages.js` ← 저장소 `stages.js`, `sftf-pies.js` ← `tmp/sftf-map/sftf-pies.js`.
     index.html 은 건드리지 않는다. 명령이 「artifact: … 그대로」라고 하고 `stages.js` 도 그대로면 올릴 것이 없다.
  3. 볼트 노트는 사용자가 커밋한다.

  artifact 는 두 파일을 못 받으면 index.html 에 구워 둔 파이를 그대로 보인다(예비값). 명령은 파이 아이콘 · 깜빡임 · 「진도 파이 · 날짜 표 값」 표시만 맞춘다 —
  알약 글자(저널 · 날짜), 머리 「상태 날짜」, 그림 속 글자, 표의 투고 칸은 여전히 손으로 고친다. 검증 스크립트가 `--verify`(표 없이 노트 파이 = 지금 `stages.js` 규칙)를
  부르므로, `stages.js` 파이를 바꾸고 이 명령을 안 돌리면 거기서 멈춘다.
- **PDF 파일은 클로드가 못 올린다.** `pdfs` 버킷은 비공개이고 RLS 가 `authenticated` 만 받는데, MCP 는 `--features=database` 라 SQL 만 된다. `pdf` 칸에 파일 이름을 넣고 사본을 프로젝트 폴더에 그 이름으로 둔 뒤, 사용자가 upjuk 「PDF 업로드」로 그 파일을 고른다. 파일 이름으로 짝을 짓고 저장 키는 `{papers_id}.pdf` 다. 올라갔는지는 `select name from storage.objects where bucket_id='pdfs' and name='{papers_id}.pdf'` 로 본다.
- 출판사 게재본은 이 비공개 버킷까지만 둔다. Sage 는 게재본의 온라인 게시를 금지하고, 개인 웹·기관 저장소에는 accepted version 만 허용한다. IIS 가 떠 있는 `D:\IIS_Home` 아래(`UPJUK/PDF`, `KIT_sodi/tmp` 포함)에도 사본을 두지 않는다.
- MCP 의 `execute_sql` 은 RLS 를 거치지 않는 관리 권한으로 돈다(SQL Editor 와 같다). 그래서 `delete`·
  `drop`·조건 없는 `update` 는 승인 창에서 한 번 더 본다. 스키마 변경은 `apply_migration` 이 따로 있다.

## 5. 참고 — Supabase MCP 다시 붙이기

토큰(PAT)이 만료됐거나 도구 목록에 `mcp__supabase__*` 가 없으면 사용자가 새 토큰을 만들어(Supabase
대시보드 → Account preferences → Access Tokens, 만료일 지정) 직접 실행한다. 토큰은 채팅에 붙이지 않는다.

```powershell
claude mcp remove supabase -s user   # 옛 등록이 있으면
claude mcp add supabase -s user -e SUPABASE_ACCESS_TOKEN=<토큰> '--' cmd /c npx -y @supabase/mcp-server-supabase@0.14.0 --project-ref=ijutjirouxgqcldjyhma --features=database
```

- PowerShell 에서는 `--` 를 **작은따옴표로 감싼다.** `claude` 가 `claude.ps1` 래퍼라 맨 `--` 가 지워져
  `error: unknown option '-y'` 가 난다(2026-10-21). `claude.cmd --% mcp add …` 도 된다.
- 범위는 `-s user` 다. 이 저장소는 `~/.claude.json` 에 `d:/…` 와 `D:/…` 두 경로로 따로 잡혀 있어
  `-s local` 은 세션이 어느 쪽으로 열리느냐에 따라 안 보일 수 있다.
- 등록 뒤 VS Code 에서 **Developer: Reload Window**. 토큰은 `~/.claude.json` 에 평문으로 남는다.
