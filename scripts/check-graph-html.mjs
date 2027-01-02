import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../graph.html", import.meta.url), "utf8");

if (/^\s*(<<<<<<<|=======|>>>>>>>)\s*$/m.test(html)) {
  throw new Error("graph.html contains unresolved Git conflict markers");
}

const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((match) => !/\bsrc\s*=/.test(match[1]))
  .map((match) => match[2]);

for (const [index, source] of inlineScripts.entries()) {
  try {
    new Function(source);
  } catch (error) {
    throw new Error(`inline script ${index + 1} does not parse: ${error.message}`);
  }
}

// 2027-01-02 사용자 지시: graph 는 로그인 없이 열리므로 프로젝트 소개 · 등급 설명(특허 출원 전 내용 · 내부 평가)이 화면에도 소스에도 없어야 한다.
if (/"(?:_intro|_quality_note|note|_detail)":\s*"(?!")/.test(html) || /esc\(n\._quality_note\)|\br\.grade_note\b|[,=]grade_note\b/.test(html) || /"title":\s*"[^"\\]*→[^"\\]*\\n[^"\\]*\\n/.test(html) || /<b>소개:/.test(html) || /\br\.brief\b/.test(html)
    || /research_outputs\?kind=eq\.node&select=\*/.test(html) || !html.includes("const INDUSTRIAL_EFFECTS = {};")) {
  throw new Error("graph.html exposes project introductions (소개), grade notes or edge descriptions — it is public; see _strip_public_intros in layout_findings.py");
}

function readJsonConstant(name, opening) {
  const declaration = `const ${name} =`;
  const declarationIndex = html.indexOf(declaration);
  if (declarationIndex < 0) throw new Error(`${name} is missing`);
  const start = html.indexOf(opening, declarationIndex + declaration.length);
  if (start < 0) throw new Error(`${name} value is missing`);
  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let index = start; index < html.length; index += 1) {
    const character = html[index];
    if (quoted) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') quoted = false;
      continue;
    }
    if (character === '"') {
      quoted = true;
      continue;
    }
    if (character === opening) depth += 1;
    else if (character === (opening === "[" ? "]" : "}")) {
      depth -= 1;
      if (depth === 0) return JSON.parse(html.slice(start, index + 1));
    }
  }
  throw new Error(`${name} value is not balanced`);
}

const nodes = readJsonConstant("RAW_NODES", "[");
const curatedNodes = [
  readJsonConstant("CFMS_AUTOSEW_NODE", "{"),
  ...readJsonConstant("CFMS_AUTOPLACE_NODES", "["),
  readJsonConstant("SFTF_HOLONOMY_NODE", "{"),
  readJsonConstant("HIPDETECT_NODE", "{"),
  readJsonConstant("CFMSDISPERSITY_NODE", "{"),   // 2026-09-14
  ...readJsonConstant("TOMO_SHELL_NODES", "["),   // 2026-09-14
];
for (const curatedNode of curatedNodes) {
  if (!nodes.some((node) => node.id === curatedNode.id)) nodes.push(curatedNode);
}

const qualityRows = readJsonConstant("QUALITY_ROWS", "[");
const qualityById = new Map(qualityRows.map((row) => [row.id, row.grade]));
const expectedVaultGrades = {
  cfmsAutoPlace_IJCST: "중",
  cfmsAutoPlace_JCDE: "중",
  cfmsCIPC: "하",   // 2026-09-14 투고 뒤 저널 등급(TSE 국내)
  cfmsDrape: "등급 없음",
  cfmsMiindo: "등급 없음",
  cfmsPINNDrape: "하",
  cfmsHipDetect: "중",   // 2026-10-23 HIPDetect → cfmsHipDetect, cfmsPINNCAD 는 내렸다(HIDDEN)
  PFTF_GFiberCT: "하",   // 2026-09-22 中 → 下: 투고 뒤에는 투고한 저널의 급(국내지)
  PFTF_OrientCert: "중",   // 2026-11-01 노트 개명(옛 PFTF_AsymTensor 는 내렸다)
  PFTF_Compression: "중",
  PFTF_DrapePrior_VisCull_kDop: "등급 없음",
  SFTF_DrapePrior: "하",
  SFTF_Holonomy: "상",
  SFTF_InjMold: "중",
  SFTF_SewerPOC: "하",
  SFTFSoft_DFSVR: "중",
  cfmsDrapeSCAN: "ToDo",
  TSE_SEM1_Bezier: "하",
  TSE_SEM2_Tensor: "하",
  TSE_SEM3_AutoTune: "하",
};
for (const [nodeId, grade] of Object.entries(expectedVaultGrades)) {
  const node = nodes.find((candidate) => candidate.id === nodeId);
  if (!node) throw new Error(`vault-grade node ${nodeId} is missing`);
  if (qualityById.get(nodeId) !== grade || node._quality !== grade || node._grade !== grade) {
    throw new Error(`vault grade mismatch for ${nodeId}: row=${qualityById.get(nodeId)} node=${node._quality}/${node._grade} expected=${grade}`);
  }
}

const edges = readJsonConstant("RAW_EDGES", "[");
const curatedEdges = [
  ...readJsonConstant("CURATED_GARMENT_EDGES", "["),
  ...readJsonConstant("SFTF_HOLONOMY_EDGES", "["),
  ...readJsonConstant("HIPDETECT_EDGES", "["),
  ...readJsonConstant("TOMO_SHELL_EDGES", "["),   // 2026-09-14
];
for (const curatedEdge of curatedEdges) {
  const index = edges.findIndex(
    (edge) => edge.from === curatedEdge.from && edge.to === curatedEdge.to,
  );
  if (index >= 0) edges[index] = curatedEdge;
  else edges.push(curatedEdge);
}
// 2026-09-07: 'A -> B' 는 'A 를 개선·활용해 B 를 만들었다' 하나로 통일됐다.
const directionFixes = readJsonConstant("EDGE_DIRECTION_FIXES", "[");
for (const [from, to] of directionFixes) {
  const index = edges.findIndex((edge) => edge.from === from && edge.to === to);
  if (index < 0) continue;
  if (edges.some((edge) => edge.from === to && edge.to === from)) { edges.splice(index, 1); continue; }
  edges[index] = { ...edges[index], from: to, to: from };
}
for (const [from, to] of directionFixes) {
  if (edges.some((edge) => edge.from === from && edge.to === to)) {
    throw new Error(`edge ${from}->${to} still points the old way`);
  }
  if (!edges.some((edge) => edge.from === to && edge.to === from)) {
    throw new Error(`flipped edge ${to}->${from} is missing`);
  }
}
// 2026-10-23: 엇갈리는 점선을 화면에서 뺐다(graph.html EDGE_PRUNE_PAIRS, 사용자 지시). 아래의 관계 검사
// (garment·계보)는 목록에 남아 있는 관계를 보므로 `edges` 는 그대로 두고, 그려지는 선은 `shownEdges` 로 본다.
const prunePairs = readJsonConstant("EDGE_PRUNE_PAIRS", "[");
const isPruned = (edge) => prunePairs.some(([from, to]) => edge.from === from && edge.to === to);
for (const [from, to] of prunePairs) {
  const edge = edges.find((item) => item.from === from && item.to === to);
  if (!edge) throw new Error(`EDGE_PRUNE_PAIRS ${from}->${to} matches no edge — drop the stale pair`);
  if (!edge.dashes) throw new Error(`EDGE_PRUNE_PAIRS ${from}->${to} is solid; only dashed edges are pruned`);
}
if (prunePairs.some(([from, to]) => from === "SFTF_DynamicTargetSearch" && to === "SFTF_ActiveOverprint")) {
  throw new Error("SFTF_DynamicTargetSearch -> SFTF_ActiveOverprint must stay drawn (Tomo_SFTF -> DTS -> AO lineage)");
}
const shownEdges = edges.filter((edge) => !isPruned(edge));
// 2026-10-23: PFTF → PFTF_VisCull_kDop 은 사용자 지시로 기본(continuous)과 반대쪽으로 휜다(EDGE_SMOOTH_OVERRIDES).
// 2026-10-24: 덮어쓰기가 부채꼴보다 먼저다(직선으로 정한 cfmsDrape → SFTF_DrapePrior 가 부채꼴 허브에 닿는다).
// 2026-10-24 둘째: cfmsAutoSew → cfmsPINNDrape 반대로, cfmsDrape → cfmsAutoPlace_IJCST 곡률 절반(curvedCCW 0.165).
// 2026-10-24 셋째: cfmsAutoSew → cfmsPINNDrape 곡률 절반(curvedCW 0.09), cfmsDrape → cfmsDrapeSCAN 곡률 절반(curvedCW 0.105).
// 2026-10-24 여덟째: PFTF_VisCull_kDop → PFTF_Compression 은 Physics-AI 훌 밖(동쪽)으로 휜다(curvedCW 0.165, 훌 테두리 밖 14px).
// 2026-10-24 열셋째: PFTF_VisCull_kDop → SFTF_DrapePrior 휨 반대로(continuous −39.3px → curvedCW 0.125 +39.2px).
// 2026-10-27: 사용자 지시로 VisCull_kDop 의 두 선을 다시 뒤집었다 — 같은 roundness 의 curvedCCW(크기 그대로).
// 2026-10-31: 화살표를 투고 순서로(EDGE_DIRECTION_FIXES 열한 개). PFTF ↔ PFTF_VisCull_kDop · PFTF_VisCull_kDop ↔ SFTF_DrapePrior 덮어쓰기는
// 화면 방향을 뒤집고 CW↔CCW 를 바꿨다(같은 곡선, 화살촉만 반대 끝).
if (
  !html.includes(`["PFTF_VisCull_kDop", "PFTF", { type: 'curvedCCW', roundness: 0.165 }]`)
  || !html.includes(`["cfmsAutoSew", "cfmsPINNDrape", { type: 'curvedCW', roundness: 0.09 }]`)
  || !html.includes(`["cfmsDrape", "cfmsAutoPlace_IJCST", { type: 'curvedCCW', roundness: 0.165 }]`)
  || !html.includes(`["cfmsDrape", "cfmsDrapeSCAN", { type: 'curvedCW', roundness: 0.105 }]`)
  || !html.includes(`["PFTF_VisCull_kDop", "PFTF_Compression", { type: 'curvedCCW', roundness: 0.165 }]`)
  || !html.includes(`["SFTF_DrapePrior", "PFTF_VisCull_kDop", { type: 'curvedCW', roundness: 0.125 }]`)
  // 2026-10-31 셋째: 투고 의존 선 셋은 일직선 노드(HeatMethod·SFTFSoft_GNN)·UrbanTraffic 캡션을 비켜 CCW 로 휜다(graph.html 주석의 측정값).
  || !html.includes(`["SFTF_Holonomy", "SFTF_Composite", { type: 'curvedCCW', roundness: 0.4 }]`)
  // 2026-11-15(사용자): Tomo_SFTFSoft → SFTF_QEM · Tomo_SFTFSoft → PartialCost · PartialCost → SFTF_QEM 곡선은 걷고 직선으로 바꿨다(STRAIGHT_EDGES).
  || !html.includes("const edgeSmooth = i => _edgeSmoothOverride(i) || FAN_SMOOTH[i] || DEFAULT_EDGE_SMOOTH;")
  || !html.includes("const candsOf = i => { const o = _edgeSmoothOverride(i); return o ? [o] : FAN_CANDIDATES; };")
) {
  throw new Error("edge curvature overrides (VisCull_kDop -> PFTF, AutoSew -> PINNDrape, Drape -> AutoPlace_IJCST, VisCull_kDop -> Compression, DrapePrior -> VisCull_kDop, fan-fixed) are missing");
}
for (const [from, to] of [["cfmsAutoSew", "cfmsPINNDrape"], ["cfmsDrape", "cfmsAutoPlace_IJCST"], ["cfmsDrape", "cfmsDrapeSCAN"], ["PFTF_VisCull_kDop", "PFTF_Compression"], ["SFTF_DrapePrior", "PFTF_VisCull_kDop"], ["PFTF_VisCull_kDop", "PFTF"], ["SFTF_Holonomy", "SFTF_Composite"]]) {
  if (!shownEdges.some((edge) => edge.from === from && edge.to === to)) throw new Error(`curvature override ${from}->${to} is not a drawn edge`);
}
// 2026-10-24: 사용자가 고른 스무 개는 직선이다(STRAIGHT_EDGES). 목록의 쌍이 화면에 실제로 그려지는 선이어야 한다 —
// 이름이 바뀌거나 걷힌 선을 가리키면 조용히 아무 일도 안 하므로 멈춘다. 같은 날 둘째 지시로 둘(DTS → AO ·
// SFTFSoft_GNN → SFTFSoft_GNN_DFSVR)을 더해 스물둘, 넷째 지시로 Tomo_SFTF → SFTF_UrbanTraffic 을 더해 스물셋,
// 다섯째 지시로 TSE_TomoSh4 → TSE_TomoSh5 → cfmsHipDetect 둘을 더해 스물다섯, 여섯째 지시로
// SFTF_HeatMethod → SFTF_Composite · SFTF_HeatMethod → SFTF_Holonomy 둘을 더해 스물일곱, 일곱째 지시로
// cfmsDrapeInverse → cfmsDrapeSCAN 을 더해 스물여덟, 아홉째 지시로 SFTF_DrapePrior → PFTF_DrapePrior_VisCull_kDop 을 더해 스물아홉, 열째 지시로 PFTF_Mold → Cho_MoldWarpDIC 을 더해 서른, 열한째 지시로 cfmsDrape → cfmsAutoPlace_JCDE 를 더해 서른하나, 열둘째 지시로 cfmsAutoPlace_JCDE → cfmsAutoGrading 을 더해 서른둘이다.
// 2026-10-27: cfmsDrapeInverse → cfmsMiindo 를 관계째 걷고(아래 가드) SFTF_ActiveOverprint → SFTF_DrapeOverprint 를 더해 그대로 서른둘이다.
// 같은 날 둘째 지시: Cho_MoldWarpDIC 를 내리며(아래 가드) PFTF_Mold → Cho_MoldWarpDIC 을 빼고 cfmsDrapeInverse → cfmsDrape 를 더해 그대로 서른둘이다.
// 2026-10-31: 다섯(Tomo_SFTFSoft → SFTFSoft_DFSVR · SFTF_DrapePrior → SFTF_ActiveOverprint · cfmsDrape → cfmsCIPC · cfmsDrape → cfmsPINNDrape · cfmsMiindo → cfmsDrape)을 더해 서른일곱이다.
// 2026-11-15: 넷(PartialCost → SFTF_QEM · Tomo_SFTFSoft → SFTF_QEM · Tomo_SFTFSoft → PartialCost · cfmsDrape → cfmsSXJacobian)을 더해 마흔하나다.
const straightEdges = readJsonConstant("STRAIGHT_EDGES", "[");
if (straightEdges.length !== 41 || new Set(straightEdges.map(([from, to]) => `${from}>${to}`)).size !== 41) {
  throw new Error(`STRAIGHT_EDGES should list 41 distinct edges, has ${straightEdges.length}`);
}
// 2026-11-15: 곡선 덮어쓰기는 EDGE_SMOOTH_OVERRIDES.find 의 첫 항목이라, 직선으로 정한 쌍에 곡선 항목이 남으면 곡선이 이긴다.
for (const [from, to] of straightEdges) {
  if (html.includes(`["${from}", "${to}", { type:`)) throw new Error(`STRAIGHT_EDGES ${from}->${to} still has a curved override`);
}
// 2026-10-24: cfmsMiindo → cfmsDrapeSCAN 「구현 호스트」는 사용자 지시로 걷었다(생성기 DRAPESCAN_EDGES). 되살아나면 멈춘다.
if (edges.some((edge) => (edge.from === "cfmsMiindo" && edge.to === "cfmsDrapeSCAN") || (edge.from === "cfmsDrapeSCAN" && edge.to === "cfmsMiindo"))) {
  throw new Error("cfmsMiindo -> cfmsDrapeSCAN edge is back — removed on 2026-10-24");
}
// 2026-10-27: cfmsDrapeInverse → cfmsMiindo 「구현 호스트」(스냅샷의 추출 엣지)도 사용자 지시로 걷었다(생성기 _preserve_goal_edges). 되살아나면 멈춘다.
if (edges.some((edge) => (edge.from === "cfmsDrapeInverse" && edge.to === "cfmsMiindo") || (edge.from === "cfmsMiindo" && edge.to === "cfmsDrapeInverse"))) {
  throw new Error("cfmsDrapeInverse -> cfmsMiindo edge is back — removed on 2026-10-27");
}
// 2026-10-27: Cho_MoldWarpDIC 는 진행 계획이 없어 내렸다(사용자 지시, 생성기 HIDDEN_NODE_IDS). 노드·선·좌표·단계·공저 후보 어디에도
// 데이터로 되살아나면 멈춘다(손 주석의 이력 문장은 따옴표가 없어 걸리지 않는다).
if (html.includes("Cho_MoldWarpDIC\"") || nodes.some((node) => node.id === "Cho_MoldWarpDIC") || edges.some((edge) => edge.from === "Cho_MoldWarpDIC" || edge.to === "Cho_MoldWarpDIC")) {
  throw new Error("Cho_MoldWarpDIC is back on the graph — retired on 2026-10-27");
}
for (const [from, to] of straightEdges) {
  if (!shownEdges.some((edge) => edge.from === from && edge.to === to)) {
    throw new Error(`STRAIGHT_EDGES ${from}->${to} is not a drawn edge`);
  }
}
for (const id of new Set(edges.map((edge) => edge.to))) {
  if (!shownEdges.some((edge) => edge.to === id)) {
    throw new Error(`${id} lost its last drawn parent to EDGE_PRUNE_PAIRS`);
  }
}

const positions = Object.assign(
  readJsonConstant("POS", "{"),
  readJsonConstant("CURATED_POSITIONS", "{"),
);
// 2026-11-01: PFTF_AsymTensor 노드를 내렸다(1편 병합·노트 개명 → PFTF_OrientCert, 생성기 HIDDEN_NODE_IDS). 노드·선·좌표로 되살아나면 멈춘다.
if (nodes.some((node) => node.id === "PFTF_AsymTensor") || edges.some((edge) => edge.from === "PFTF_AsymTensor" || edge.to === "PFTF_AsymTensor") || positions["PFTF_AsymTensor"]) {
  throw new Error("PFTF_AsymTensor is back on the graph — retired on 2026-11-01 (renamed to PFTF_OrientCert)");
}
// 2026-09-10: graph.html 의 POS + CURATED_POSITIONS 병합 결과 전체를 그대로 적는다.
const expectedPositions = {"Tomo_SFTF":{"x":340,"y":280},"Tomo_SFTFSoft":{"x":390,"y":20},"SFTF_Clustering":{"x":640,"y":150},"SFTF_OrientCand":{"x":520,"y":80},"PFTF":{"x":530,"y":420},"PartialCost":{"x":950,"y":50},"SFTF_Composite":{"x":830,"y":680},"SFTF_InjMold":{"x":140,"y":430},"AnisoShrink":{"x":300,"y":470},"PFTF_Compression":{"x":250,"y":680},"Tomo_DFSVR":{"x":120,"y":-90},"PFTF_VisCull_kDop":{"x":-420,"y":40},"SFTF_SewerPOC":{"x":950,"y":280},"SFTFSoft_GNN":{"x":-90,"y":150},"SFTF_DrapePrior":{"x":-610,"y":780},"PFTF_OrientCert":{"x":480,"y":550},"PFTF_DrapePrior_VisCull_kDop":{"x":-640,"y":520},"PFTF_GFiberCT":{"x":620,"y":680},"SFTF_QEM":{"x":130,"y":220},"SFTF_DynamicTargetSearch":{"x":-470,"y":370},"DFSVR_VisCull":{"x":-100,"y":-170},"SFTFSoft_GNN_DFSVR":{"x":-100,"y":-40},"SFTF_ActiveOverprint":{"x":-240,"y":460},"SFTF_DrapeOverprint":{"x":0,"y":550},"ColdOndol":{"x":950,"y":410},"ColdOndol_Positioning":{"x":1160,"y":350},"cfmsCIPC":{"x":-160,"y":1010},"TSE_SEM1_Bezier":{"x":1060,"y":680},"TSE_SEM2_Tensor":{"x":1060,"y":880},"TSE_SEM3_AutoTune":{"x":1060,"y":1110},"SFTF_HeatMethod":{"x":830,"y":880},"cfmsPINNDrape":{"x":-150,"y":1160},"cfmsDrape":{"x":-580,"y":1060},"cfmsMiindo":{"x":-180,"y":710},"SFTFSoft_DFSVR":{"x":430,"y":-170},"SFTF_UrbanTraffic":{"x":760,"y":350},"cfmsAutoSew":{"x":440,"y":1270},"cfmsAutoPlace_IJCST":{"x":100,"y":1260},"cfmsAutoPlace_JCDE":{"x":-550,"y":1320},"cfmsDrapeSCAN":{"x":250,"y":880},"cfmsDrapeInverse":{"x":250,"y":1120},"SFTF_Holonomy":{"x":830,"y":1120},"cfmsHipDetect":{"x":440,"y":1120},"cfmsDispersityKNN":{"x":620,"y":1120},"TSE_TomoSh4":{"x":440,"y":680},"TSE_TomoSh5":{"x":440,"y":880},"Jeon_DLPOrient":{"x":680,"y":-60},"cfmsDispersityProp":{"x":1060,"y":1320},"cfmsHMDispersity":{"x":830,"y":1320},"dynamicDispersity":{"x":620,"y":1320},"cfmsAnatomy":{"x":-450,"y":750},"cfmsAutoGrading":{"x":-140,"y":1360},"cfmsSXJacobian":{"x":-170,"y":850},"cfmsGNM":{"x":-330,"y":630}};
const hyperedges = readJsonConstant("hyperedges", "[");
const curatedHyperedgeMembers = readJsonConstant("CURATED_HYPEREDGE_MEMBERS", "{");
for (const [label, nodeIds] of Object.entries(curatedHyperedgeMembers)) {
  const hyperedge = hyperedges.find((item) => item.label === label);
  if (!hyperedge) throw new Error(`curated hyperedge ${label} is missing`);
  for (const nodeId of nodeIds) {
    if (!hyperedge.nodes.includes(nodeId)) hyperedge.nodes.push(nodeId);
  }
}
const ids = new Set(nodes.map((node) => String(node.id)));
const duplicateIds = nodes.length - ids.size;
const danglingEdges = edges.filter(
  (edge) => !ids.has(String(edge.from)) || !ids.has(String(edge.to)),
);
const missingPositions = nodes.filter((node) => !positions[node.id]);
const danglingHyperedges = hyperedges.flatMap((hyperedge) =>
  hyperedge.nodes
    .filter((nodeId) => !ids.has(String(nodeId)))
    .map((nodeId) => `${hyperedge.label}:${nodeId}`),
);
const urbanNode = nodes.find((node) => node.id === "SFTF_UrbanTraffic");
// 2026-09-14: 훌 구성이 바뀌었다. 발견1~6·METHOD·PIPELINE·도메인 오버레이에 이어 BASE 까지
// 걷어냈다 — 셋 다 SFTF → PFTF 일반화를 전제한 틀인데 그 일반화가 아직 논문이 아니다.
// 지금은 주제 하나(3D프린팅)와 공저자 셋이다. PFTF 노드는 어느 훌에도 들어가지 않는다.
// 구성원 정본은 볼트의 coauthors/coauthor 이고, layout_findings.py 의 HYPEREDGES 가 그
// 스냅샷이다. 여기서는 그 스냅샷이 배포본에 그대로 나갔는지만 본다.
const expectedHulls = {
  // 2026-09-21: DFSVR 넷이 Rendering 훌로 옮겨 가 열에서 여섯이 됐다(한 노드는 한 훌).
  // 2026-10-15: SFTF_ActiveOverprint 가 빠져 아래 Physics-AI 훌로 갔다(한 노드는 한 훌).
  // 2026-12-29: SFTF_OrientCand 를 생성기에 구웠다 — 12-03 부터 표(node_parent · node_hull)로만 붙어 오프라인 graph 에서 빠졌다.
  "3D프린팅": ["Tomo_SFTF", "Tomo_SFTFSoft", "SFTF_Clustering",
    "SFTFSoft_GNN", "SFTF_QEM", "SFTF_OrientCand"],
  // 2026-10-15: 2027 연구재단 핵심연구 신규 과제(「G-code를 넘어서: 로컬 Physics-AI 기반 자율 적응형
  // 3D프린팅」)의 훌. 과제의 축 [C] 자율 폐루프(관측→예측→재계획)에 해당하는 둘 — 일반 엔진 DTS 와
  // 그 3D 프린팅 인스턴스 AO. 제목은 사용자 지정. kind=grant. 정본은 layout_findings.py HYPEREDGES.
  // 2026-10-15: SFTF_DrapeOverprint(AO 의 자식, 과제 예비 실험 논문)가 들어왔다.
  "Physics-AI": ["SFTF_DynamicTargetSearch", "SFTF_ActiveOverprint", "SFTF_DrapeOverprint"],
  // 2026-09-21: 세 번째 주제 훌. 축은 렌더링 — DFSVR 이 곧
  // Differentiable First-Hit Support-Volume Rendering 이고(볼트 Tomo_DFSVR.md),
  // PFTF_VisCull_kDop 은 그 판정을 실제 엔진에서 하는 쪽이다(bvh · d3d12 · embree).
  "Rendering": ["Tomo_DFSVR", "SFTFSoft_DFSVR", "SFTFSoft_GNN_DFSVR",
    "DFSVR_VisCull", "PFTF_VisCull_kDop"],
  // 2026-09-21: 두 번째 주제 훌. cfmsDrape 엔진을 공유하는 여덟을 모았다.
  // cfmsDrapeSCAN 은 이름이 드레이프여도 이희란 교수님 훌 구성원이라 넣지 않는다(겹침 금지).
  // PFTF_VisCull_kDop 도 뺐다 — 넣으면 훌이 PFTF_Compression·cfmsDrapeSCAN 을 삼킨다.
  // 2026-09-22: 사용자 지시로 cfmsDrapeInverse ↔ cfmsAutoPlace_JCDE 를 이희란 훌과
  // 맞교환했다.
  // 2026-10-19: cfmsAutoGrading 을 넣었다(사용자 지시). 10-18 에 세운 ToDo 노드로 다른 훌에 없었다.
  // 2026-10-23: cfmsPINNCAD 가 빠졌다 — 노드를 내리고 cfmsHipDetect(이희란 훌)로 합쳤다(사용자 지시).
  // 2026-11-14: cfmsSXJacobian 을 넣었다(사용자 지시). cfmsDrape 엔진의 힘·Jacobian 생성기, 공저자 없음.
  "Drape": ["cfmsMiindo", "cfmsDrape", "cfmsCIPC", "cfmsPINNDrape",
    "cfmsAutoPlace_JCDE", "SFTF_DrapePrior", "PFTF_DrapePrior_VisCull_kDop", "cfmsAutoGrading",
    "cfmsSXJacobian",
    // 2026-12-30: cfmsGNM 을 생성기에 구웠다 — 12-29 부터 표(node_parent · node_hull)로만 붙어 오프라인 graph 에서 빠졌다.
    "cfmsGNM"],
  // 2026-09-20: SFTF_Clustering 을 뺐다 — 유일하게 두 훌에 동시에 들던 노드다.
  // 이희란 교수 공저 관계 자체는 그대로이고 노드 정보의 공저자 줄에 남는다.
  // 2026-09-22: cfmsAutoPlace_JCDE ↔ cfmsDrapeInverse 맞교환(사용자 지시).
  "이희란 교수님": ["PFTF_Compression", "cfmsAutoSew",
    "cfmsAutoPlace_IJCST", "cfmsDrapeInverse", "cfmsDrapeSCAN", "cfmsHipDetect",   // 2026-10-23 HIPDetect → cfmsHipDetect
    "TSE_TomoSh4", "TSE_TomoSh5"],
  // 2026-09-14: TSE_SEM3_AutoTune 이 빠졌다 — ③ 만 설인환 단독 저자로 바뀌었다.
  // 2026-09-16: PFTF_AsymTensor 가 들어왔다 — 은종현 교수 공저 확정.
  // 2026-09-19: cfmsDispersityProp 이 들어왔다 — 볼트에서 Jeon_DispersityProp 로 서 있던
  // 것이 개명되고 공저 후보가 전석진 → 은종현 으로 바뀌어 전석진 훌에서 옮겨 왔다.
  // 2026-09-22: TSE_SEM3_AutoTune 을 다시 넣었다(사용자 지시). 같은 날 ③ 의 저자가 다시
  // 공저(대학원생·은종현·설인환*)로 정해져 규약(공저자 확정만)대로다.
  // 2026-09-23: cfmsHMDispersity 를 넣었다(사용자 지시) — 볼트 coauthors: [은종현] 확정.
  "은종현 교수님": ["SFTF_Composite", "PFTF_GFiberCT", "TSE_SEM1_Bezier",
    "TSE_SEM2_Tensor", "TSE_SEM3_AutoTune", "SFTF_HeatMethod", "SFTF_Holonomy",
    "cfmsDispersityKNN", "cfmsDispersityProp", "cfmsHMDispersity"],
    // 2026-11-01 ~ 12-30 에는 PFTF_OrientCert 가 있었다. 2026-12-31 설인환 단독 저자로 바꿔 투고(사용자) — 훌 밖.
  "김우석 교수님": ["SFTF_SewerPOC", "ColdOndol", "ColdOndol_Positioning", "SFTF_UrbanTraffic"],
  // 2026-09-19: 사용자 지시로 세웠다. 두 노트가 가진 것은 coauthor_candidate(공저 후보)라
  // 「후보는 훌에 넣지 않는다」는 규약의 예외다 — layout_findings.py 의 HYPEREDGES 주석 참고.
  // 2026-09-21: 볼트가 coauthors: [전석진] 으로 확정해 예외가 아니게 됐다.
  "전석진 교수님": ["Jeon_DLPOrient"],
  // 2026-09-20: 세울 때는 후보 예외였으나 같은 날 볼트가 coauthors: [방대석] 으로
  // 확정했다. 둘을 묶는 실질 축은 금형(사출 성형 설계 · 수축 보정)이다.
  "방대석 교수님": ["AnisoShrink", "SFTF_InjMold"],
};

if (duplicateIds || danglingEdges.length || missingPositions.length || danglingHyperedges.length) {
  throw new Error(
    JSON.stringify({ duplicateIds, danglingEdges: danglingEdges.length, missingPositions: missingPositions.map((node) => node.id), danglingHyperedges }),
  );
}
if (ids.has("cfmsAutoPlace")) {
  throw new Error("legacy cfmsAutoPlace node still exists after the two-paper split");
}
if (JSON.stringify(positions) !== JSON.stringify(expectedPositions)) {
  const changed = Object.keys(expectedPositions).filter(
    (nodeId) => JSON.stringify(positions[nodeId]) !== JSON.stringify(expectedPositions[nodeId]),
  );
  const extras = Object.keys(positions).filter((nodeId) => !(nodeId in expectedPositions));
  throw new Error(`deployed POS differs from the exact ${Object.keys(expectedPositions).length}-node map: changed=${changed.join(",")} extras=${extras.join(",")}`);
}
if (!urbanNode) throw new Error("SFTF_UrbanTraffic node is missing");
if (hyperedges.length !== Object.keys(expectedHulls).length) {
  throw new Error(
    `hyperedges should be exactly [${Object.keys(expectedHulls).join(", ")}] `
    + `but the page has [${hyperedges.map((h) => h.label).join(", ")}]`,
  );
}
for (const [label, members] of Object.entries(expectedHulls)) {
  const hull = hyperedges.find((item) => item.label === label);
  if (!hull) throw new Error(`hyperedge ${label} is missing`);
  // 순서는 보지 않는다 — 큐레이션으로 뒤늦게 붙는 구성원(CURATED_HYPEREDGE_MEMBERS)은
  // 목록 끝에 덧붙으므로, 정본의 적힌 순서와 다를 수 있다. 집합이 같으면 된다.
  if ([...hull.nodes].sort().join(",") !== [...members].sort().join(",")) {
    throw new Error(`hyperedge ${label} membership drifted: ${hull.nodes.join(",")}`);
  }
  if (new Set(hull.nodes).size !== hull.nodes.length) {
    throw new Error(`hyperedge ${label} has duplicate members`);
  }
}
// 2026-08-28: 엣지는 활용 분야가 아니라 '개발 목표'만 담는다.
// 응용 전용 노드(SFTF_UrbanTraffic 등)는 연결 0개가 정상이므로 차수를 검사하지 않는다.
const GOAL_CATEGORIES = new Set(["확장", "가속", "정확도", "통합"]);
const badGoalEdges = edges.filter(
  (edge) => !edge.label || !GOAL_CATEGORIES.has(edge._rel),
);
if (badGoalEdges.length) {
  throw new Error(
    "edges missing a 개발 목표 label or category: "
    + badGoalEdges.map((edge) => `${edge.from}->${edge.to}`).join(", "),
  );
}
const expectedGarmentEdges = [
  ["cfmsAutoSew", "cfmsAutoPlace_JCDE", "CAD 배치", "통합", false],
  ["cfmsDrape", "cfmsAutoPlace_JCDE", "CAD 물리 검증", "정확도", false],
  ["cfmsAutoSew", "cfmsAutoPlace_IJCST", "패턴 배치", "통합", false],
  ["cfmsDrape", "cfmsAutoPlace_IJCST", "패턴 물리 검증", "정확도", false],
  ["cfmsDrape", "cfmsDrapeSCAN", "실행 기반", "통합", false],
  // 2026-10-23: cfmsPINNCAD 를 내리면서 그 노드의 큐레이션 엣지 셋(body atlas · 봉제 대응 · 저차원 예측)이 빠졌다.
  ["cfmsCIPC", "cfmsDrapeSCAN", "검증 오라클", "정확도", false],
  ["SFTF_DrapePrior", "cfmsDrapeSCAN", "부분 재사용", "확장", false],
  ["PFTF_GFiberCT", "cfmsDrapeSCAN", "조건부 QA", "정확도", false],
  ["cfmsDrapeSCAN", "PFTF_Compression", "후속 응용", "확장", false],
  ["cfmsAutoSew", "cfmsPINNDrape", "봉제 실험", "정확도", false],
];
for (const [from, to, label, relation, tentative] of expectedGarmentEdges) {
  const matches = edges.filter((edge) => edge.from === from && edge.to === to);
  const edge = matches[0];
  if (
    matches.length !== 1
    || edge.label !== label
    || edge._rel !== relation
    || Boolean(edge._tentative) !== tentative
  ) {
    throw new Error(`garment edge ${from}->${to} is missing, duplicated, or incorrect`);
  }
}
// 2026-10-31: 화살표를 투고 순서로 — SFTF_Holonomy(3) 가 보류된 SFTF_HeatMethod(4) 보다 먼저 나가므로 분리선은
// SFTF_Holonomy → SFTF_HeatMethod 로 그린다(EDGE_DIRECTION_FIXES). 라벨·관계는 그대로다.
// 2026-10-31 둘째: 투고 의존 선 SFTF_Holonomy → SFTF_Composite(점선, 아래)가 더해져 Holonomy 에 닿는 선이 둘이다 — 분리선만 고른다.
const holonomyEdges = edges.filter(
  (edge) => (edge.from === "SFTF_Holonomy" && edge.to === "SFTF_HeatMethod") || (edge.from === "SFTF_HeatMethod" && edge.to === "SFTF_Holonomy"),
);
if (
  holonomyEdges.length !== 1
  || holonomyEdges[0].from !== "SFTF_Holonomy"
  || holonomyEdges[0].to !== "SFTF_HeatMethod"
  || holonomyEdges[0].label !== "전단각 항등식"
  || holonomyEdges[0]._rel !== "정확도"
) {
  throw new Error("SFTF_Holonomy -> SFTF_HeatMethod split edge (flipped 2026-10-31) is missing or incorrect");
}
// 2026-10-31 둘째(사용자 「볼트의 submit dependency 로 화살표를」, 범위는 「의존 선 추가만」): 미투고 논문 간 투고 의존 선 넷 —
// 생성기 SUBMIT_DEPENDENCY_EDGES(점선·잠정, 범주 통합). 먼저 나가야 하는 편 → 기다리는 편. 선행 편이 나가면 실선으로 올리거나 걷는다.
const expectedSubmitDependencyEdges = [
  ["Tomo_SFTFSoft", "PartialCost", "IJAMT 게재확정 선행"],  // 2026-11-11 「결과 = 게재 확정」(사용자)
  ["Tomo_SFTFSoft", "SFTF_QEM", "IJAMT 게재확정 선행"],
  ["cfmsAutoPlace_IJCST", "cfmsAutoPlace_JCDE", "A 투고 뒤 B"],
  ["SFTF_Holonomy", "SFTF_Composite", "앞 편 accept 뒤"],
  // 2026-11-15 투고 순서 재편(볼트 2026-11-15 투고순서 점검 노트, 사용자 「점선도 더한다」): 형제 간격 셋.
  ["PartialCost", "SFTF_QEM", "4~6주 뒤"],
  ["SFTFSoft_GNN", "Tomo_DFSVR", "4~6주 뒤"],
  ["SFTF_InjMold", "AnisoShrink", "2~4주 뒤"],
];
for (const [from, to, label] of expectedSubmitDependencyEdges) {
  const matches = shownEdges.filter((edge) => edge.from === from && edge.to === to);
  if (matches.length !== 1 || matches[0].label !== label || !matches[0].dashes || matches[0]._rel !== "통합") {
    throw new Error(`submit-dependency edge ${from}->${to} is missing, duplicated, or not a dashed 통합 edge`);
  }
}
// 2026-09-10 ~ 2026-10-22: cfmsPINNCAD → HIPDetect 분리 화살표를 지켰다.
// 2026-10-23: 사용자 지시로 저장소를 cfmsHipDetect_dev 로 바꾸고 두 노드를 cfmsHipDetect 하나로 합쳤다.
// 옛 이름 둘 중 어느 것도 되살아나면 안 되고(HIDDEN·노드 id 개명), 합친 노드는 있어야 한다.
for (const oldId of ["cfmsPINNCAD", "HIPDetect"]) {
  if (ids.has(oldId) || edges.some((edge) => edge.from === oldId || edge.to === oldId)) {
    throw new Error(`${oldId} is back on the graph — it was merged into cfmsHipDetect on 2026-10-23`);
  }
}
if (!ids.has("cfmsHipDetect")) throw new Error("cfmsHipDetect node is missing");
// 2026-10-23: 합친 노드의 선은 TSE_TomoSh5 → cfmsHipDetect 점선 하나다 — 계측기의 여덟째 적격성 검사가
// ⑤의 둘레선 검사(원점 포함 판정)를 옮겨 쓴 부품 채택이라 계보 실선이 아니다(사용자 지시).
const hipDetectEdges = edges.filter(
  (edge) => edge.from === "cfmsHipDetect" || edge.to === "cfmsHipDetect",
);
if (
  hipDetectEdges.length !== 1
  || hipDetectEdges[0].from !== "TSE_TomoSh5"
  || hipDetectEdges[0].label !== "둘레선 원점 검사"
  || hipDetectEdges[0]._rel !== "정확도"
  || hipDetectEdges[0].dashes !== true
  || hipDetectEdges[0]._tentative !== true
) {
  throw new Error("TSE_TomoSh5 -> cfmsHipDetect dashed edge is missing or incorrect");
}
// 2026-09-10: SFTF_DynamicTargetSearch 의 계보. 부모는 Tomo_SFTF 하나(볼트
// Papers/SFTF_동적표적탐색_연구아이디어_2026-07-29.md §3·§6), 자식은 SFTF_ActiveOverprint 다.
// 2026-08-28 개발 목표 전환 때 떨어졌던 부모 화살표가 다시 사라지면 막는다.
// 2026-10-15: SFTF_ActiveOverprint 의 계보도 같이 지킨다 — 다음 과제(2026-11 연구재단 신규
// 공고)의 주 내용이라, 현 과제의 결과물 Tomo_SFTF 에서 이어지는 사슬이 있어야 한다. 같은 날
// 둘째 판(사용자 지적): AO 는 Tomo_SFTF 의 **손자**다 — 저장소 README 가 자신을 DTS 엔진의 3D 프린팅
// 응용 구성으로 적고 코드가 Tomo_SFTF 를 쓰지 않는다. 그래서 첫 판의 Tomo_SFTF → AO 실선은 걷었고,
// 대신 DTS 의 둘째 부모 Tomo_SFTFSoft(연속 증거 가중, DTS README·PROVENANCE)를 넣어
// Tomo_SFTF → Tomo_SFTFSoft → DTS → AO 네 단 사슬이 보인다. 정본은 layout_findings.py 의
// DYNAMIC_TARGET_SEARCH_GOAL_EDGES 다. 두 노드에 닿는 선은 이 다섯뿐이고 모두 점선·잠정이다.
const expectedLineageEdges = [
  ["Tomo_SFTF", "SFTF_DynamicTargetSearch", "표적 탐색", "확장", true],
  ["Tomo_SFTFSoft", "SFTF_DynamicTargetSearch", "연속 증거 가중", "정확도", true],
  ["SFTF_DynamicTargetSearch", "SFTF_ActiveOverprint", "표면 덧출력", "확장", true],
  ["SFTF_Clustering", "SFTF_ActiveOverprint", "표면 basin 압축", "가속", true],
  ["SFTF_DrapePrior", "SFTF_ActiveOverprint", "의복 접촉 상태", "확장", true],
  // 2026-10-15: AO 의 자식 SFTF_DrapeOverprint — 리포가 AO 를 부모로, cfmsMiindo 착장 메시를 입력으로 적는 실선 둘.
  ["SFTF_ActiveOverprint", "SFTF_DrapeOverprint", "의복 가상 재관측", "확장", false],
  ["cfmsMiindo", "SFTF_DrapeOverprint", "착장 형상", "통합", false],
];
for (const [from, to, label, relation, tentative] of expectedLineageEdges) {
  const matches = edges.filter((edge) => edge.from === from && edge.to === to);
  const edge = matches[0];
  if (
    matches.length !== 1
    || edge.label !== label
    || edge._rel !== relation
    || Boolean(edge._tentative) !== tentative
  ) {
    throw new Error(`lineage edge ${from}->${to} is missing, duplicated, or incorrect`);
  }
}
const lineageNodeIds = new Set(["SFTF_DynamicTargetSearch", "SFTF_ActiveOverprint", "SFTF_DrapeOverprint"]);
const lineageTouchingEdges = edges.filter(
  (edge) => lineageNodeIds.has(edge.from) || lineageNodeIds.has(edge.to),
);
if (edges.some((edge) => edge.from === "Tomo_SFTF" && edge.to === "SFTF_ActiveOverprint")) {
  throw new Error("Tomo_SFTF -> SFTF_ActiveOverprint direct edge is back; AO is a grandchild via SFTF_DynamicTargetSearch");
}
if (lineageTouchingEdges.length !== expectedLineageEdges.length) {
  throw new Error(
    "Tomo_SFTF -> SFTF_DynamicTargetSearch -> SFTF_ActiveOverprint lineage has stray edges: "
    + lineageTouchingEdges.map((edge) => `${edge.from}->${edge.to}`).join(", "),
  );
}
// 2026-09-11: TSE_SEM 한 저장소의 논문 3편이 세 노드로 갈라졌다. 옛 노드는 사라지고,
// 화살표는 SFTF_Composite → ① → ② → ③ 한 줄뿐이다.
// 2026-10-31: 화살표를 투고 순서로 — ①Bezier(투고, 1)가 SFTF_Composite(3) 보다 먼저라 첫 선만 ① → SFTF_Composite 로 뒤집혔다
// (EDGE_DIRECTION_FIXES). ② → ③ 은 순서(2 → 3)와 같아 그대로다.
// 2026-09-14: 이름을 TSE_SEM1_Bezier 꼴로 통일했다 — 포트폴리오 표·그래프·캡션이 모두
// 같은 낱말을 쓴다. 옛 이름 셋도 함께 막는다. 생성기가 걷어내기 전에는 재생성이 옛 노드를
// 남긴 채 새 노드를 더해 같은 논문이 두 번 서고, 좌표도 바깥 고리로 튀었다.
for (const legacy of ["TSE_SEM", "TSE_SEM_Bezier", "TSE_SEM_Tensor", "TSE_SEM_AutoTune"]) {
  if (ids.has(legacy)) {
    throw new Error(`legacy SEM node ${legacy} still exists after the three-paper split`);
  }
}
// 노드 목록만 보면 모자란다. STATUS_BADGES·REMAINING_BOTTLENECKS 는 생성기가 **병합**하는
// 상수라, 지우라고 적어 주지 않으면 그래프에 없는 옛 id 의 배지·병목이 파일에 남는다
// (2026-09-14 개명 때 실제로 남았다). 파일 전체에서 옛 이름 셋을 막는다 — 「TSE_SEM」 자체는
// source_file 로 정상적으로 쓰이므로 트랙 이름만 본다.
for (const legacy of ["TSE_SEM_Bezier", "TSE_SEM_Tensor", "TSE_SEM_AutoTune"]) {
  if (html.includes(legacy)) {
    throw new Error(`legacy SEM id ${legacy} still appears in graph.html (stale merged constant?)`);
  }
}
const expectedSemLabels = {
  TSE_SEM1_Bezier: "TSE_SEM1_Bezier",
  TSE_SEM2_Tensor: "TSE_SEM2_Tensor",
  TSE_SEM3_AutoTune: "TSE_SEM3_AutoTune",
};
for (const [nodeId, label] of Object.entries(expectedSemLabels)) {
  const node = nodes.find((candidate) => candidate.id === nodeId);
  if (!node || node.label !== label || node.source_file !== "TSE_SEM.md") {
    throw new Error(`SEM track node ${nodeId} is missing, mislabeled, or detached from TSE_SEM.md`);
  }
}
const expectedSemChain = [
  ["TSE_SEM1_Bezier", "SFTF_Composite", "섬유 계측", "확장"],
  ["TSE_SEM1_Bezier", "TSE_SEM2_Tensor", "배향 텐서장", "확장"],
  ["TSE_SEM2_Tensor", "TSE_SEM3_AutoTune", "자동 파라미터 선택", "정확도"],
];
const semEdges = edges.filter(
  (edge) => edge.from in expectedSemLabels || edge.to in expectedSemLabels,
);
if (semEdges.length !== expectedSemChain.length) {
  throw new Error(
    "SEM track edges must be exactly the Bezier -> SFTF_Composite (flipped 2026-10-31), Bezier -> Tensor -> AutoTune chain: "
    + semEdges.map((edge) => `${edge.from}->${edge.to}`).join(", "),
  );
}
for (const [from, to, label, relation] of expectedSemChain) {
  const matches = semEdges.filter((edge) => edge.from === from && edge.to === to);
  if (matches.length !== 1 || matches[0].label !== label || matches[0]._rel !== relation) {
    throw new Error(`SEM chain edge ${from}->${to} is missing, duplicated, or incorrect`);
  }
}
// 노드가 하나뿐인 훌도 그려야 한다(padded hull). 2026-09-14 에 짝이던 `ps.length < 1` 검사를
// 뺐다 — 그쪽은 발견 캡션 옆 기호를 그리던 루프의 것이었고, 그 기호를 통째로 걷어냈다.
if (!html.includes("if (positions.length < 1) return;")) {
  throw new Error("singleton hyperedge rendering guard is missing");
}
if (
  !html.includes("// EDGE_LABEL_LAYOUT_BEGIN")
  // 2026-10-23: 캡션은 직선 가운데가 아니라 vis 가 그리는 곡선 위에 놓인다(사용자 보고 — 휜 화살표 옆에 떠 있었다).
  // 2026-10-24: 자리는 곡선 매개변수 t 가 아니라 보이는 호 길이의 비율이다(사용자 보고 — 기본 continuous 곡선에서 캡션이 출발점 쪽 35~37 % 에 있었다).
  || !html.includes("const centre = _edgeCurveFrame(id, from, to, arcT(0.5));")
  || !html.includes("function _edgeArcMap(id, edge) {")
  || !html.includes("const p = edgeType.getPoint(t);")
  || html.includes("const midX = (from.x + to.x) / 2;")
  || !html.includes("_drawDynamicEdgeLabels(ctx);")
  || !html.includes("const POS_STORE_KEY = 'graphify_graph_positions_v5';")
) {
  throw new Error("on-curve edge-label layout or fresh position-store key is missing");
}
if (!/hidden: false,\s*label: '',/.test(html)) {
  throw new Error("vis-network built-in edge labels are still enabled");
}
// 2026-09-10: '개발 목표' 엣지는 기본 켜짐. 체크박스·런타임 상태·DataSet 이 함께 켜져야 한다.
if (!html.includes('id="edge-cb" checked>') || !html.includes("let showEdges = true;")) {
  throw new Error("개발 목표 edges must default to visible (edge-cb checked, showEdges = true)");
}
// 2026-09-10: 인접행렬의 첫 정렬은 논문 등급이 아니라 주제 가족이다.
if (!html.includes('<option value="family">정렬: 주제 가족</option>') || !html.includes("const FAMILY = ")) {
  throw new Error("matrix view must sort by 주제 가족 (family), not by quality community");
}
// 2026-09-10: '원거리(하) 표시' 토글은 걷어냈다 (far 노드가 없다). 되살아나면 막는다.
if (html.includes("horizon-cb") || html.includes("showFar")) {
  throw new Error("the removed 원거리(하) toggle is back in graph.html");
}

// 2026-11-21: 투고 사이트 버튼 — 투고(submitted)~인쇄중(inprint) 노드는 모두 저널의 투고 시스템을 찾아야 한다.
// 새 저널에 투고하고 stages.js 의 SUBMISSION_SITES 에 한 줄을 안 더하면 여기서 멈춘다(2026-11-21 에 layout_findings.py 에서 옮겼다).
{
  const begin = html.indexOf("// SUBMISSION_SITE_BEGIN");
  const end = html.indexOf("// SUBMISSION_SITE_END");
  if (begin < 0 || end < begin) throw new Error("SUBMISSION_SITE block is missing from graph.html");
  if (!html.includes("// VSCODE_BUTTON_END\n// SUBMISSION_SITE_BEGIN")) {
    throw new Error("SUBMISSION_SITE block must sit right after the VSCODE button block");
  }
  if (!html.includes("    ${submissionSiteField(nodeId)}\n    <div class=\"field\">Type: ")) {
    throw new Error("submission-site button must be the line right below the title (VSCODE) line in showInfo");
  }
  const block = html.slice(begin, end);
  // 주석이 「submission-details/…」를 낱말로 적고 있으므로 주소 꼴만 본다.
  if (/https?:\/\/[^\s'"]*submission-details\//.test(block)) throw new Error("per-manuscript SNAPP URL must not be in the public graph.html");
  const stages = readJsonConstant("VAULT_STAGES", "{");
  const badges = readJsonConstant("STATUS_BADGES", "{");
  if (/SUBMISSION_SITES\s*=/.test(block)) throw new Error("SUBMISSION_SITES must live in stages.js, not in graph.html");
  if (!html.includes('<script src="stages.js"></script>')) throw new Error("graph.html must load stages.js");
  const shared = {};
  runInNewContext(readFileSync(new URL("../stages.js", import.meta.url), "utf8"), shared);
  const sharedStages = shared.CFMS_STAGES;
  if (!sharedStages) throw new Error("stages.js did not define CFMS_STAGES");
  const api = {
    SUBMISSION_SITE_STAGES: sharedStages.SUBMISSION_SITE_STAGES,
    SUBMISSION_SITES: sharedStages.SUBMISSION_SITES,
    ...new Function("window", "document", "esc", "NODE_STAGE", "VAULT_STAGES", "STATUS_BADGES",
      block + "\nreturn { submissionSiteFor, submissionSiteField };",
    )({ CFMS_STAGES: sharedStages }, { addEventListener() {} }, (value) => String(value), stages, stages, badges),
  };
  for (const site of api.SUBMISSION_SITES) {
    if (!/^https?:\/\//.test(site.url)) throw new Error(`SUBMISSION_SITES ${site.key} has a bad url`);
  }
  const missing = Object.entries(stages)
    .filter(([id, stage]) => api.SUBMISSION_SITE_STAGES.has(stage) && !api.submissionSiteFor(id))
    .map(([id]) => `${id}(${badges[id] || "배지 없음"})`);
  if (missing.length) {
    throw new Error(`submitted–inprint nodes whose badge names no known journal — add it to SUBMISSION_SITES in stages.js: ${missing.join(", ")}`);
  }
  const extra = Object.entries(stages)
    .filter(([id, stage]) => !api.SUBMISSION_SITE_STAGES.has(stage) && api.submissionSiteField(id))
    .map(([id]) => id);
  if (extra.length) throw new Error(`submission-site button shown outside submitted–inprint: ${extra.join(", ")}`);
}

console.log(JSON.stringify({
  inlineScripts: inlineScripts.length,
  nodes: nodes.length,
  edges: edges.length,
  positions: Object.keys(positions).length,
  hyperedges: hyperedges.length,
  vaultGrades: Object.keys(expectedVaultGrades).length,
}));
