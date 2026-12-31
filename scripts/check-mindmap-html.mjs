import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../mindmap.html", import.meta.url), "utf8");
if (/^(<<<<<<<|=======|>>>>>>>)/m.test(html)) {
  throw new Error("mindmap.html contains unresolved Git conflict markers");
}

const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/\bsrc\s*=/.test(match[0]))
  .map(match => match[1]);
if (!scripts.length) throw new Error("mindmap.html has no inline scripts");
for (const [index, script] of scripts.entries()) {
  try {
    new Function(script);
  } catch (error) {
    throw new Error(`mindmap.html inline script ${index + 1} is invalid: ${error.message}`);
  }
}

const expectedVaultGrades = {
  cfmsAutoPlace_IJCST: ["cfmsAutoPlace_IJCST", "medium"],
  cfmsAutoPlace_JCDE: ["cfmsAutoPlace_JCDE", "medium"],
  cfmsCIPC: ["n2dzarb3", "low"],   // 2026-09-14 中 → 下(투고한 저널의 급, 국내지)
  cfmsDrape: ["nptj5211", "none"],
  SFTF_DrapePrior: ["njkskwe4", "low"],
  SFTF_Holonomy: ["SFTF_Holonomy", "high"],
  HIPDetect: ["HIPDetect", "medium"],
  cfmsMiindo: ["cfmsdrape", "none"],
  cfmsPINNCAD: ["npp8yov2", "low"],
  cfmsPINNDrape: ["nf18t2n5", "low"],
  PFTF_GFiberCT: ["nzyk4gd6", "low"],   // 2026-09-22 medium → low: 투고 뒤에는 투고한 저널의 급(국내지)
  PFTF_Assembly: ["n1krev41", "low"],
  PFTF_AssetShock: ["gx_pftf_assetshock", "low"],
  PFTF_AsymTensor: ["nongkxm5", "medium"],
  PFTF_CNC: ["gx_pftf_cnc", "medium"],
  PFTF_Compression: ["nokpy3z1", "medium"],
  PFTF_DrapePrior_VisCull_kDop: ["gx_pftf_drapeprior_viscull_kdop", "none"],
  PFTF_FXShock: ["n28uhcb7", "medium"],
  PFTF_Inspection: ["n2jvi7n6", "low"],
  AnisoShrink: ["pftf_mold_submission", "medium"],
  PFTF_Radiotherapy: ["nece2i15", "low"],
  PFTF_RainNowcast: ["nj8l68c8", "low"],
  PFTF_Solar: ["n9udaty3", "low"],
  PFTF_subMarine: ["nqov6ls1", "low"],
  PFTF_Terrain: ["nywj24v4", "low"],
  SFTF_BatteryThermal: ["nca3mrq1", "low"],
  SFTF_DataCenterTraffic: ["nbarkbz3", "low"],
  SFTF_InjMold: ["n8t2x7d2", "medium"],
  SFTF_PDNElectric: ["nd8ctbq4", "low"],
  SFTF_ThermalChip: ["n8q2k963", "medium"],
  SFTF_WarehouseAGV: ["no1b3vw4", "low"],
  SFTFSoft_DFSVR: ["n6odcyc1", "medium"],
  cfmsDrapeSCAN: ["ngi2vmc1", "todo"],
  // 2026-09-25 ToDo → 中. 표는 지금 안 돌고(VAULT_GRADES_VERSION 고정) 실제 반영은
  // applyDispersityGrades20260925 이 한다 — 아래 테스트가 그쪽을 본다.
  // 2026-11-06 中 → 上(사용자 지정, 투고한 저널의 급).
  cfmsDispersityProp: ["cfmsDispersityProp", "high"],
  cfmsHMDispersity: ["cfmsHMDispersity", "high"],
};
for (const [projectId, [mindmapId, kind]] of Object.entries(expectedVaultGrades)) {
  const literal = `'${projectId}':{mindmapId:'${mindmapId}',kind:'${kind}'}`;
  if (!html.includes(literal)) throw new Error(`vault grade migration is missing ${projectId}`);
}
if (!html.includes("none:  {fill:'#94a3b8'") || !html.includes("none:'등급 없음'")) {
  throw new Error("mindmap.html is missing the 등급 없음 kind");
}

const pureMatch = html.match(/\/\/==PURE_START([\s\S]*?)\/\/==PURE_END/);
if (!pureMatch) throw new Error("mindmap.html pure model section is missing");
const context = {};
runInNewContext(
  `${pureMatch[1]}\nglobalThis.__applyVaultGrades=applyVaultGrades20260901;globalThis.__applyLinkDirection=applyLinkDirection20260907;globalThis.__applyHolonomySplit=applyHolonomySplit20260907;globalThis.__applyHipDetectSplit=applyHipDetectSplit20260910;globalThis.__applyLeeRoomGather=applyLeeRoomGather20260911;globalThis.__applyGFiberCTRename=applyGFiberCTRename20260911;globalThis.__applyEunRoomAsymTensor=applyEunRoomAsymTensor20260916;globalThis.__applyResearchOptimizeRetire=applyResearchOptimizeRetire20260918;globalThis.__applyTomoShTracks=applyTomoShTracks20260921;globalThis.__applyVaultStages=applyVaultStages20260922;globalThis.__applyDispersityGrades=applyDispersityGrades20260925;globalThis.__applyDispersityKNNRename=applyDispersityKNNRename20260924;globalThis.__applyTomoSftfAccepted=applyTomoSftfAccepted20261007;globalThis.__applyDrapePriorPublished=applyDrapePriorPublished20261031;globalThis.__applyTensorSubmitted=applyTensorSubmitted20261009;globalThis.__applyHipDetectMerge=applyHipDetectMerge20261023;globalThis.__applyTensorAccepted=applyTensorAccepted20261023;globalThis.__applyBezierSeedFix=applyBezierSeedFix20261023;globalThis.__applyAutoTunePathFix=applyAutoTunePathFix20261023;globalThis.__applyPartialCost=applyPartialCost20261024;globalThis.__applyOrientCert=applyOrientCert20261024;globalThis.__applyChoMoldWarpRetire=applyChoMoldWarpRetire20261027;globalThis.__applyHullRegroup=applyHullRegroup20261031;globalThis.__applyAsymTensorRetire=applyAsymTensorRetire20261101;globalThis.__applyTomoSftfPublished=applyTomoSftfPublished20261105;globalThis.__applyTomoSh5Accepted=applyTomoSh5Accepted20261108;globalThis.__applyTomoSh4Accepted=applyTomoSh4Accepted20261109;globalThis.__applyGFiberCTAccepted=applyGFiberCTAccepted20261111;globalThis.__applyBezierAccepted=applyBezierAccepted20261112;globalThis.__applySXJacobian=applySXJacobian20261114;globalThis.__applyDrapeOverprint=applyDrapeOverprint20261121;globalThis.__applyOrientCertSolo=applyOrientCertSolo20261231;globalThis.__attachTableNodes=attachTableNodes;globalThis.__rememberDismissed=rememberDismissed;globalThis.__SEED=TABLE_NODE_SEED_DISMISSED;globalThis.__validate=validate;`,
  context,
);
const sampleNodes = [...new Set(Object.values(expectedVaultGrades).map(([mindmapId]) => mindmapId))]
  .filter((mindmapId) => !["cfmsAutoPlace_IJCST", "cfmsAutoPlace_JCDE"].includes(mindmapId))
  .map((mindmapId) => ({ id: mindmapId, title: mindmapId, kind: "todo", children: [] }));
sampleNodes.push({
  id: "n3k56wq4",
  title: "cfmsAutoSew",
  kind: "low",
  children: [{ id: "cfmsAutoPlace", title: "cfmsAutoPlace", kind: "low", children: [] }],
});
const sample = { root: { id: "root", title: "root", kind: "group", children: sampleNodes }, links: [] };
if (!context.__applyVaultGrades(sample)) throw new Error("vault grade migration did not run");
const findSample = (id) => {
  let hit = null;
  const visit = (node) => {
    if (node.id === id) hit = node;
    for (const child of node.children || []) visit(child);
  };
  visit(sample.root);
  return hit;
};
for (const [projectId, [mindmapId, kind]] of Object.entries(expectedVaultGrades)) {
  const node = findSample(mindmapId);
  if (!node || node.kind !== kind) throw new Error(`vault grade migration failed for ${projectId}`);
}
if (findSample("cfmsAutoPlace")) throw new Error("legacy cfmsAutoPlace node survived migration");
const expectedAutoPlaceLinks = [
  ["n3k56wq4", "cfmsAutoPlace_JCDE", "CAD 배치"],
  ["nptj5211", "cfmsAutoPlace_JCDE", "CAD 물리 검증"],
  ["n3k56wq4", "cfmsAutoPlace_IJCST", "패턴 배치"],
  ["nptj5211", "cfmsAutoPlace_IJCST", "패턴 물리 검증"],
];
for (const [from, to, label] of expectedAutoPlaceLinks) {
  if (!sample.links.some((link) => link.from === from && link.to === to && link.label === label)) {
    throw new Error(`cfmsAutoPlace split link ${from}->${to} is missing`);
  }
}
const expectedDrapeScanLinks = [
  ["nptj5211", "ngi2vmc1", "실행 기반"],
  ["cfmsdrape", "ngi2vmc1", "구현 호스트"],
  ["npp8yov2", "ngi2vmc1", "body atlas"],
  ["n2dzarb3", "ngi2vmc1", "검증 오라클"],
  ["njkskwe4", "ngi2vmc1", "부분 재사용"],
  ["nzyk4gd6", "ngi2vmc1", "조건부 QA"],
  ["ngi2vmc1", "nokpy3z1", "후속 응용"],
];
for (const [from, to, label] of expectedDrapeScanLinks) {
  if (!sample.links.some((link) => link.from === from && link.to === to && link.label === label)) {
    throw new Error(`cfmsDrapeSCAN link ${from}->${to} is missing`);
  }
}

// 2026-09-07: SFTF_HeatMethod 에서 갈라져 나온 SFTF_Holonomy 가 앞 편 밑에 붙고,
// 관계선은 통일된 방향(앞 편 -> 갈라져 나온 편)으로 하나만 남는지 본다.
const splitSample = {
  root: {
    id: "root",
    title: "root",
    kind: "group",
    children: [{ id: "nro5uca3", title: "SFTF_HeatMethod", kind: "medium", children: [] }],
  },
  links: [],
};
if (!context.__applyHolonomySplit(splitSample)) throw new Error("Holonomy split migration did not run");
if (context.__applyHolonomySplit(splitSample)) throw new Error("Holonomy split migration is not idempotent");
const holonomy = splitSample.root.children[0].children.find((node) => node.id === "SFTF_Holonomy");
if (!holonomy || holonomy.kind !== "high" || holonomy.status !== "draft") {
  throw new Error("SFTF_Holonomy node is missing or has the wrong grade");
}
const holonomyLinks = splitSample.links.filter(
  (link) => link.from === "SFTF_Holonomy" || link.to === "SFTF_Holonomy",
);
if (
  holonomyLinks.length !== 1
  || holonomyLinks[0].from !== "nro5uca3"
  || holonomyLinks[0].label !== "전단각 항등식"
) {
  throw new Error("SFTF_HeatMethod -> SFTF_Holonomy link is missing or points the old way");
}

// 2026-09-10: cfmsPINNCAD 에서 갈라져 나온 HIPDetect 도 같은 규칙으로 앞 편 밑에 붙는다.
const hipDetectSample = {
  root: {
    id: "root",
    title: "root",
    kind: "group",
    children: [{ id: "npp8yov2", title: "cfmsPINNCAD", kind: "low", children: [] }],
  },
  links: [],
};
if (!context.__applyHipDetectSplit(hipDetectSample)) throw new Error("HIPDetect split migration did not run");
if (context.__applyHipDetectSplit(hipDetectSample)) throw new Error("HIPDetect split migration is not idempotent");
const hipDetect = hipDetectSample.root.children[0].children.find((node) => node.id === "HIPDetect");
if (!hipDetect || hipDetect.kind !== "medium" || hipDetect.status !== "draft") {
  throw new Error("HIPDetect node is missing or has the wrong grade");
}
const hipDetectLinks = hipDetectSample.links.filter(
  (link) => link.from === "HIPDetect" || link.to === "HIPDetect",
);
if (
  hipDetectLinks.length !== 1
  || hipDetectLinks[0].from !== "npp8yov2"
  || hipDetectLinks[0].label !== "엉덩이높이 기준점"
) {
  throw new Error("cfmsPINNCAD -> HIPDetect link is missing or points the old way");
}

// 이미 저장된 문서의 거꾸로 된 관계선도 같은 규칙으로 돌아가는지 본다.
const legacyLinks = [
  { from: "cfmsAutoPlace_JCDE", to: "nptj5211", label: "CAD 물리 검증" },
  { from: "cfmsAutoPlace_IJCST", to: "nptj5211", label: "패턴 물리 검증" },
  { from: "ngi2vmc1", to: "nptj5211", label: "실행 기반" },
  { from: "ngi2vmc1", to: "cfmsdrape", label: "구현 호스트" },
  { from: "ngi2vmc1", to: "npp8yov2", label: "body atlas" },
  { from: "ngi2vmc1", to: "n2dzarb3", label: "검증 오라클" },
  { from: "ngi2vmc1", to: "njkskwe4", label: "부분 재사용" },
  { from: "ngi2vmc1", to: "nzyk4gd6", label: "조건부 QA" },
  { from: "ngi2vmc1", to: "nokpy3z1", label: "후속 응용" },
];
const directionSample = { root: { id: "root", title: "root", kind: "group", children: [] }, links: legacyLinks.map((link) => ({ ...link })) };
if (!context.__applyLinkDirection(directionSample)) throw new Error("link direction migration did not run");
if (context.__applyLinkDirection(directionSample)) throw new Error("link direction migration is not idempotent");
for (const legacy of legacyLinks.slice(0, 8)) {
  if (directionSample.links.some((link) => link.from === legacy.from && link.to === legacy.to)) {
    throw new Error(`link ${legacy.from}->${legacy.to} still points the old way`);
  }
  if (!directionSample.links.some((link) => link.from === legacy.to && link.to === legacy.from && link.label === legacy.label)) {
    throw new Error(`flipped link ${legacy.to}->${legacy.from} is missing`);
  }
}
if (!directionSample.links.some((link) => link.from === "ngi2vmc1" && link.to === "nokpy3z1")) {
  throw new Error("후속 응용 link must keep its direction");
}
// 2026-09-11: 이희란 교수님 꾸러미 노드 넷이 「이희란 교수님방」으로 모이고(군 E 사슬 A → {B, AutoSew}),
// 공저가 아닌 cfmsPINNDrape 는 cfmsAutoSew 자리를 이어받아 cfmsSew 에 남으며,
// 끊긴 계보(Tomo_SFTF → SFTF_Cluster, cfmsAutoSew → cfmsPINNDrape)만 관계선으로 남는지 본다.
const mk = (id, children = []) => ({ id, title: id, kind: "medium", children });
const leeRoomSample = {
  root: mk("root", [
    mk("sftf", [mk("ny0tqz74"), mk("tomo_sftf")]),
    mk("cfmsdrape", [
      mk("na25mau3", [mk("nq1owe91", [mk("nf18t2n5", [mk("cfmsAutoPlace_JCDE"), mk("cfmsAutoPlace_IJCST")])])]),
      mk("nptj5211"),
    ]),
    mk("nkrb7xj2", [mk("nowmyrt1"), mk("HIPDetect", [mk("nokpy3z1", [mk("ngi2vmc1")])])]),
    mk("nffg4ou5"),
  ]),
  links: [{ from: "nptj5211", to: "cfmsAutoPlace_IJCST", label: "패턴 물리 검증", type: "engine" }],
};
if (!context.__applyLeeRoomGather(leeRoomSample)) throw new Error("이희란 room migration did not run");
if (context.__applyLeeRoomGather(leeRoomSample)) throw new Error("이희란 room migration is not idempotent");
const findIn = (rootNode, id) => {
  let hit = null;
  const visit = (n) => { if (n.id === id) hit = n; (n.children || []).forEach(visit); };
  visit(rootNode);
  return hit;
};
const childIds = (n) => (n.children || []).map((c) => c.id).join(",");
const expectedShape = [
  ["nkrb7xj2", "nowmyrt1,HIPDetect,cfmsAutoPlace_IJCST,tomo_sftf"],
  ["cfmsAutoPlace_IJCST", "cfmsAutoPlace_JCDE,nq1owe91"],
  ["HIPDetect", "nokpy3z1"],
  ["na25mau3", "nf18t2n5"],
  ["nf18t2n5", ""],
  ["nq1owe91", ""],
  ["sftf", "ny0tqz74"],
];
for (const [id, expected] of expectedShape) {
  const n = findIn(leeRoomSample.root, id);
  const actual = n ? childIds(n) : "(missing)";
  if (actual !== expected) throw new Error(`이희란 room: ${id} children are [${actual}], expected [${expected}]`);
}
for (const [from, to, label] of [["sftf", "tomo_sftf", "메시 분할"], ["nq1owe91", "nf18t2n5", "초기배치 이완"]]) {
  if (!leeRoomSample.links.some((l) => l.from === from && l.to === to && l.label === label && l.type === "engine")) {
    throw new Error(`이희란 room: link ${from}->${to} is missing`);
  }
}
if (leeRoomSample.links.length !== 3) throw new Error("이희란 room migration touched unrelated links");
const leeRoomValidation = context.__validate(leeRoomSample);
if (!leeRoomValidation.ok) throw new Error(`이희란 room sample is invalid: ${leeRoomValidation.errors[0]}`);

// 가지가 안 끊긴 문서(방이 없는 기본 관계도)에서는 계보 선을 덧그리지 않는다.
const noRoomSample = { root: mk("root", [mk("sftf", [mk("tomo_sftf")])]), links: [] };
context.__applyLeeRoomGather(noRoomSample);
if (noRoomSample.links.length) throw new Error("이희란 room migration drew a link over an intact branch");

// 2026-09-11: PFTF_alpha 노드(nzyk4gd6)의 제목·저장소 주소·폴더가 PFTF_GFiberCT 로 바뀌고,
// 노드 id 는 그대로이며, 사용자가 손으로 붙인 다른 제목은 건드리지 않는지 본다.
const renameSample = {
  root: mk("root", [mk("nffg4ou5", [Object.assign(mk("nzyk4gd6"), {
    title: "PFTF_alpha ",
    url: "https://github.com/cfms-lab/PFTF_alpha_dev",
    projectPath: "D:\\__PFTF_Projects(2026)\\PFTF_alpha_dev",
  })])]),
  links: [],
};
if (!context.__applyGFiberCTRename(renameSample)) throw new Error("PFTF_GFiberCT rename migration did not run");
if (context.__applyGFiberCTRename(renameSample)) throw new Error("PFTF_GFiberCT rename migration is not idempotent");
const renamed = findIn(renameSample.root, "nzyk4gd6");
if (!renamed) throw new Error("PFTF_GFiberCT rename changed the node id");
if (renamed.title !== "PFTF_GFiberCT") throw new Error(`PFTF_GFiberCT rename left title [${renamed.title}]`);
if (renamed.url !== "https://github.com/cfms-lab/PFTF_GFiberCT_dev") throw new Error(`PFTF_GFiberCT rename left url [${renamed.url}]`);
if (renamed.projectPath !== "D:\\__PFTF_Projects(2026)\\PFTF_GFiberCT_dev") throw new Error(`PFTF_GFiberCT rename left projectPath [${renamed.projectPath}]`);
const customTitleSample = { root: mk("root", [Object.assign(mk("nzyk4gd6"), { title: "GFiberCT (손으로 붙인 제목)" })]), links: [] };
context.__applyGFiberCTRename(customTitleSample);
if (findIn(customTitleSample.root, "nzyk4gd6").title !== "GFiberCT (손으로 붙인 제목)") {
  throw new Error("PFTF_GFiberCT rename overwrote a user-chosen title");
}
const renameValidation = context.__validate(renameSample);
if (!renameValidation.ok) throw new Error(`PFTF_GFiberCT rename sample is invalid: ${renameValidation.errors[0]}`);

// 2026-09-16: PFTF_AsymTensor(nongkxm5)가 SFTF_QEM(nafefnc3) 밑에서 「은종현 교수님방」(nffg4ou5) 맨 뒤로 옮겨지고,
// 끊긴 계보는 관계선 SFTF_QEM → PFTF_AsymTensor 하나로 남으며, 두 번째 실행은 아무것도 안 하는지 본다.
const eunRoomSample = {
  root: mk("root", [
    mk("sftf", [mk("nafefnc3", [mk("nongkxm5")])]),
    mk("nffg4ou5", [mk("nc593kj6"), mk("nro5uca3")]),
  ]),
  links: [],
};
if (!context.__applyEunRoomAsymTensor(eunRoomSample)) throw new Error("은종현 room AsymTensor migration did not run");
if (context.__applyEunRoomAsymTensor(eunRoomSample)) throw new Error("은종현 room AsymTensor migration is not idempotent");
for (const [id, expected] of [["nffg4ou5", "nc593kj6,nro5uca3,nongkxm5"], ["nafefnc3", ""], ["sftf", "nafefnc3"]]) {
  const n = findIn(eunRoomSample.root, id);
  const actual = n ? childIds(n) : "(missing)";
  if (actual !== expected) throw new Error(`은종현 room: ${id} children are [${actual}], expected [${expected}]`);
}
if (eunRoomSample.links.length !== 1 || eunRoomSample.links[0].from !== "nafefnc3" || eunRoomSample.links[0].to !== "nongkxm5"
    || eunRoomSample.links[0].label !== "지지 점수 시험" || eunRoomSample.links[0].type !== "engine") {
  throw new Error("은종현 room: SFTF_QEM -> PFTF_AsymTensor link is missing or wrong");
}
const eunRoomValidation = context.__validate(eunRoomSample);
if (!eunRoomValidation.ok) throw new Error(`은종현 room sample is invalid: ${eunRoomValidation.errors[0]}`);
// 사용자가 이미 방 안으로 옮겨 둔 문서에서는 자리를 건드리지 않고, 계보 선만 긋는다.
const eunRoomMovedSample = { root: mk("root", [mk("nafefnc3"), mk("nffg4ou5", [mk("nzyk4gd6", [mk("nongkxm5")])])]), links: [] };
context.__applyEunRoomAsymTensor(eunRoomMovedSample);
if (childIds(findIn(eunRoomMovedSample.root, "nzyk4gd6")) !== "nongkxm5") throw new Error("은종현 room: migration moved a node the user had already placed");
if (eunRoomMovedSample.links.length !== 1) throw new Error("은종현 room: lineage link is missing for a user-moved node");
// 노드가 없는 문서(기본 관계도)에서는 선을 긋지 않는다.
const eunRoomNoNodeSample = { root: mk("root", [mk("nafefnc3"), mk("nffg4ou5")]), links: [] };
context.__applyEunRoomAsymTensor(eunRoomNoNodeSample);
if (eunRoomNoNodeSample.links.length) throw new Error("은종현 room: migration drew a link to a missing node");

// 2026-09-18: PFTF_ResearchOptimize(gx_pftf_researchoptimize)가 빠지되, 그 밑에 달려 있던
// 가지(SFTF_DynamicTargetSearch)는 같은 칸으로 올라오고 관계선만 걷히는지 본다.
// 자식을 함께 버리면 사용자가 쌓아 둔 하위 노드가 소리 없이 사라진다 — 그것이 이 검사의 이유다.
const retireSample = {
  root: mk("root", [
    mk("pftf_submission_lane_20260806", [
      mk("nh2ivjs1"),
      mk("gx_pftf_researchoptimize", [mk("nkbfa3m1", [mk("n7hixqe5")])]),
      mk("n0llvuh1"),
    ]),
  ]),
  links: [
    { from: "n0llvuh1", to: "gx_pftf_researchoptimize", label: "투고 순서", type: "engine" },
    { from: "nh2ivjs1", to: "n0llvuh1", label: "충돌 축약", type: "engine" },
  ],
};
if (!context.__applyResearchOptimizeRetire(retireSample)) throw new Error("ResearchOptimize retire migration did not run");
if (context.__applyResearchOptimizeRetire(retireSample)) throw new Error("ResearchOptimize retire migration is not idempotent");
if (findIn(retireSample.root, "gx_pftf_researchoptimize")) throw new Error("PFTF_ResearchOptimize node survived the retire migration");
if (childIds(findIn(retireSample.root, "pftf_submission_lane_20260806")) !== "nh2ivjs1,nkbfa3m1,n0llvuh1") {
  throw new Error(`ResearchOptimize retire left [${childIds(findIn(retireSample.root, "pftf_submission_lane_20260806"))}]`);
}
if (!findIn(retireSample.root, "n7hixqe5")) throw new Error("ResearchOptimize retire dropped a grandchild branch");
if (retireSample.links.length !== 1 || retireSample.links[0].from !== "nh2ivjs1") {
  throw new Error("ResearchOptimize retire did not drop exactly the links touching the node");
}
const retireValidation = context.__validate(retireSample);
if (!retireValidation.ok) throw new Error(`ResearchOptimize retire sample is invalid: ${retireValidation.errors[0]}`);
// 노드가 없는 문서(기본 관계도)에서는 아무것도 건드리지 않는다.
const retireNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [{ from: "n0llvuh1", to: "nh2ivjs1", label: "x", type: "engine" }] };
context.__applyResearchOptimizeRetire(retireNoNodeSample);
if (retireNoNodeSample.links.length !== 1 || childIds(retireNoNodeSample.root) !== "n0llvuh1") {
  throw new Error("ResearchOptimize retire touched a document that never had the node");
}

// 2026-09-21: Tomo_Shell2026 두 트랙. 제목을 graph 의 id(TSE_TomoSh4·TSE_TomoSh5)로 맞추고
// draft 만 submitted 로 올린다. 사람이 다르게 적은 제목·더 올려 둔 단계는 되감지 않고, 앞선
// 마이그레이션의 죽은 도장은 지우며, 노드가 없는 문서에서도 버전만 올리고 조용히 지나간다.
const tomoShSample = {
  root: mk("root", [
    { id: "nowmyrt1", title: "TomoSh4", kind: "low", status: "draft", children: [
      { id: "ny81ju21", title: "TomoSh5", kind: "low", status: "submitted", children: [] },
    ] },
    { id: "n8t2x7d2", title: "InjectionMold", kind: "medium", status: "draft", children: [] },
  ]),
  links: [],
  tomoSh4SubmittedVersion: "2026-09-21",
};
if (!context.__applyTomoShTracks(tomoShSample)) throw new Error("TomoSh tracks migration did not run");
if (context.__applyTomoShTracks(tomoShSample)) throw new Error("TomoSh tracks migration is not idempotent");
const sh4 = findIn(tomoShSample.root, "nowmyrt1"), sh5 = findIn(tomoShSample.root, "ny81ju21");
if (sh4.title !== "TSE_TomoSh4" || sh5.title !== "TSE_TomoSh5") throw new Error(`TomoSh titles not renamed: ${sh4.title} / ${sh5.title}`);
if (sh4.status !== "submitted" || sh5.status !== "submitted") throw new Error(`TomoSh statuses wrong: ${sh4.status} / ${sh5.status}`);
if (childIds(sh4) !== "ny81ju21") throw new Error("TomoSh migration moved TomoSh5 out from under TomoSh4");
if (findIn(tomoShSample.root, "n8t2x7d2").status !== "draft") throw new Error("TomoSh migration touched a neighbouring node");
if ("tomoSh4SubmittedVersion" in tomoShSample) throw new Error("TomoSh migration left the superseded version stamp behind");
const tomoShValidation = context.__validate(tomoShSample);
if (!tomoShValidation.ok) throw new Error(`TomoSh sample is invalid: ${tomoShValidation.errors[0]}`);
const tomoShHandSample = { root: mk("root", [
  { id: "nowmyrt1", title: "분할 강건화 (④)", kind: "low", status: "accepted", children: [] },
]), links: [] };
context.__applyTomoShTracks(tomoShHandSample);
const hand = findIn(tomoShHandSample.root, "nowmyrt1");
if (hand.title !== "분할 강건화 (④)") throw new Error("TomoSh migration overwrote a hand-written title");
if (hand.status !== "accepted") throw new Error("TomoSh migration demoted a hand-advanced status");
const tomoShNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyTomoShTracks(tomoShNoNodeSample)) throw new Error("TomoSh migration must still stamp its version on a document without the nodes");
if (childIds(tomoShNoNodeSample.root) !== "n0llvuh1") throw new Error("TomoSh migration touched a document that never had the nodes");

// 2026-09-22: 세 노드를 볼트 단계로. 투고 둘은 submitted, AutoTune 은 blocked(일정 보류, ⛔).
// ②Tensor 는 ① 의 접수번호를 기다리는 초고라 그대로여야 하고, 손으로 더 올린 값은 되감지 않는다.
const vaultStagesSample = {
  root: mk("root", [
    mk("nffg4ou5", [
      { id: "nzyk4gd6", title: "PFTF_GFiberCT", kind: "medium", status: "draft", children: [] },
      { id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "draft", children: [
        { id: "n9ccnpv1", title: "TSE_SEM2_Tensor", kind: "low", status: "draft", children: [] },
      ] },
    ]),
    { id: "nggbas52", title: "TSE_SEM3_AutoTune", kind: "low", status: "draft", children: [] },
  ]),
  links: [],
  kcrSubmittedVersion: "2026-09-22",
};
if (!context.__applyVaultStages(vaultStagesSample)) throw new Error("vault stage migration did not run");
if (context.__applyVaultStages(vaultStagesSample)) throw new Error("vault stage migration is not idempotent");
for (const [id, want] of [["nzyk4gd6", "submitted"], ["nuzx6yz7", "submitted"], ["nggbas52", "blocked"]]) {
  const got = findIn(vaultStagesSample.root, id).status;
  if (got !== want) throw new Error(`vault stage migration left ${id} at ${got}, wanted ${want}`);
}
if (findIn(vaultStagesSample.root, "n9ccnpv1").status !== "draft") throw new Error("vault stage migration advanced TSE_SEM2_Tensor, which has not been submitted");
// 등급 한 칸도 같이 옮긴다 — applyVaultGrades 를 다시 돌릴 수 없어서다(그 주석 참고).
if (findIn(vaultStagesSample.root, "nzyk4gd6").kind !== "low") throw new Error("vault stage migration did not lower PFTF_GFiberCT to low");
if (findIn(vaultStagesSample.root, "nuzx6yz7").kind !== "low") throw new Error("vault stage migration changed a kind it should not touch");
if ("kcrSubmittedVersion" in vaultStagesSample) throw new Error("vault stage migration left the superseded version stamp behind");
const vaultStagesValidation = context.__validate(vaultStagesSample);
if (!vaultStagesValidation.ok) throw new Error(`vault stage sample is invalid: ${vaultStagesValidation.errors[0]}`);
const vaultStagesAheadSample = { root: mk("root", [
  { id: "nzyk4gd6", title: "PFTF_GFiberCT", kind: "high", status: "accepted", children: [] },
  { id: "nggbas52", title: "TSE_SEM3_AutoTune", kind: "low", status: "submitted", children: [] },
]), links: [] };
context.__applyVaultStages(vaultStagesAheadSample);
if (findIn(vaultStagesAheadSample.root, "nzyk4gd6").status !== "accepted") throw new Error("vault stage migration demoted a hand-advanced status");
if (findIn(vaultStagesAheadSample.root, "nzyk4gd6").kind !== "high") throw new Error("vault stage migration overrode a hand-set kind");
if (findIn(vaultStagesAheadSample.root, "nggbas52").status !== "submitted") throw new Error("vault stage migration overrode a hand-set AutoTune status");
const vaultStagesNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyVaultStages(vaultStagesNoNodeSample)) throw new Error("vault stage migration must still stamp its version on a document without the nodes");
if (childIds(vaultStagesNoNodeSample.root) !== "n0llvuh1") throw new Error("vault stage migration touched a document that never had the nodes");

// 2026-09-24: cfmsDispersity 노드(nc593kj6)의 제목·저장소 주소·폴더가 cfmsDispersityKNN 으로 바뀌고,
// 노드 id·자식(Prop·HMD)은 그대로이며, 손으로 붙인 다른 제목은 건드리지 않는지 본다.
const knnSample = {
  root: mk("root", [mk("nffg4ou5", [Object.assign(mk("nc593kj6", [mk("cfmsDispersityProp"), mk("cfmsHMDispersity")]), {
    title: "Dispersity",
    url: "https://github.com/cfms-lab/cfmsDispersity2026_Dev",
    projectPath: "D:\\__VSCode_Projects\\cfmsDispersity2026_Dev",
  })])]),
  links: [],
};
if (!context.__applyDispersityKNNRename(knnSample)) throw new Error("cfmsDispersityKNN rename migration did not run");
if (context.__applyDispersityKNNRename(knnSample)) throw new Error("cfmsDispersityKNN rename migration is not idempotent");
const knn = findIn(knnSample.root, "nc593kj6");
if (!knn) throw new Error("cfmsDispersityKNN rename changed the node id");
if (knn.title !== "cfmsDispersityKNN") throw new Error(`cfmsDispersityKNN rename left title [${knn.title}]`);
if (knn.url !== "https://github.com/cfms-lab/cfmsDispersityKNN_Dev") throw new Error(`cfmsDispersityKNN rename left url [${knn.url}]`);
if (knn.projectPath !== "D:\\__KIT_projects\\cfmsDispersityKNN_Dev") throw new Error(`cfmsDispersityKNN rename left projectPath [${knn.projectPath}]`);
if (childIds(knn) !== "cfmsDispersityProp,cfmsHMDispersity") throw new Error(`cfmsDispersityKNN rename moved children [${childIds(knn)}]`);
const knnCustom = { root: mk("root", [Object.assign(mk("nc593kj6"), { title: "분산도 (손으로 붙인 제목)" })]), links: [] };
context.__applyDispersityKNNRename(knnCustom);
if (findIn(knnCustom.root, "nc593kj6").title !== "분산도 (손으로 붙인 제목)") {
  throw new Error("cfmsDispersityKNN rename overwrote a user-chosen title");
}
const knnValidation = context.__validate(knnSample);
if (!knnValidation.ok) throw new Error(`cfmsDispersityKNN rename sample is invalid: ${knnValidation.errors[0]}`);

// 2026-09-25: 분산도 둘의 등급 ToDo → 中. 단계는 이미 draft 라 손대지 않고, 사람이 달리 정한
// 등급은 되감지 않으며, 이웃 노드와 노드 없는 문서는 건드리지 않는다.
const dispGradeSample = {
  root: mk("root", [
    { id: "cfmsDispersityProp", title: "cfmsDispersityProp", kind: "todo", status: "draft", children: [] },
    { id: "cfmsHMDispersity", title: "cfmsHMDispersity", kind: "todo", status: "draft", children: [] },
    { id: "ngi2vmc1", title: "cfmsDrapeSCAN", kind: "todo", status: "blocked", children: [] },
  ]),
  links: [],
};
if (!context.__applyDispersityGrades(dispGradeSample)) throw new Error("dispersity grade migration did not run");
if (context.__applyDispersityGrades(dispGradeSample)) throw new Error("dispersity grade migration is not idempotent");
for (const id of ["cfmsDispersityProp", "cfmsHMDispersity"]) {
  const n = findIn(dispGradeSample.root, id);
  if (n.kind !== "medium") throw new Error(`dispersity grade migration left ${id} at kind ${n.kind}`);
  if (n.status !== "draft") throw new Error(`dispersity grade migration touched ${id} status`);
}
if (findIn(dispGradeSample.root, "ngi2vmc1").kind !== "todo") throw new Error("dispersity grade migration touched cfmsDrapeSCAN");
const dispGradeValidation = context.__validate(dispGradeSample);
if (!dispGradeValidation.ok) throw new Error(`dispersity grade sample is invalid: ${dispGradeValidation.errors[0]}`);
const dispGradeHandSample = { root: mk("root", [
  { id: "cfmsDispersityProp", title: "cfmsDispersityProp", kind: "high", status: "draft", children: [] },
]), links: [] };
context.__applyDispersityGrades(dispGradeHandSample);
if (findIn(dispGradeHandSample.root, "cfmsDispersityProp").kind !== "high") throw new Error("dispersity grade migration overrode a hand-set kind");
const dispGradeNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyDispersityGrades(dispGradeNoNodeSample)) throw new Error("dispersity grade migration must still stamp its version without the nodes");
if (childIds(dispGradeNoNodeSample.root) !== "n0llvuh1") throw new Error("dispersity grade migration touched a document that never had the nodes");

// 2026-10-07: Tomo_SFTF TDP 게재확정. 문서의 sftf 단계를 submitted → accepted 로 올리고, 옛 씨앗
// 제목·메모일 때만 갈아 끼운다. 손으로 둔 제목·메모와 더 올려 둔 단계는 되감지 않는다.
const sftfAcceptedSample = { root: mk("root", [
  { id: "sftf", title: "#1 Tomo_SFTF — TDP submit 完 (3DP-2026-0119)", kind: "high", status: "submitted",
    note: "2026-08-12 특허 3건 출원 → 2026-08-13 TDP 제출(3DP-2026-0119, Under Review). 원칙은 여전히 … 2026-09-16 1차 리뷰 도착 → revision 준비 중.",
    children: [{ id: "ny0tqz74", title: "SFTFsoft", kind: "high", status: "draft", children: [] }] },
]), links: [] };
if (!context.__applyTomoSftfAccepted(sftfAcceptedSample)) throw new Error("Tomo_SFTF accepted migration did not run");
if (context.__applyTomoSftfAccepted(sftfAcceptedSample)) throw new Error("Tomo_SFTF accepted migration is not idempotent");
const sftfAccepted = findIn(sftfAcceptedSample.root, "sftf");
if (sftfAccepted.status !== "accepted") throw new Error(`Tomo_SFTF accepted migration left sftf at ${sftfAccepted.status}`);
if (sftfAccepted.title !== "#1 Tomo_SFTF — TDP 게재확정 (3DP-2026-0119.R1)") throw new Error("Tomo_SFTF accepted migration did not retitle the old seed title");
if (!/2026-10-07 게재확정/.test(sftfAccepted.note) || /Under Review/.test(sftfAccepted.note)) throw new Error("Tomo_SFTF accepted migration did not replace the seed note");
if (findIn(sftfAcceptedSample.root, "ny0tqz74").status !== "draft") throw new Error("Tomo_SFTF accepted migration touched SFTFsoft");
const sftfAcceptedValidation = context.__validate(sftfAcceptedSample);
if (!sftfAcceptedValidation.ok) throw new Error(`Tomo_SFTF accepted sample is invalid: ${sftfAcceptedValidation.errors[0]}`);
const sftfHandSample = { root: mk("root", [
  { id: "sftf", title: "Tomo_SFTF", kind: "high", status: "published", note: "손으로 쓴 메모", children: [] },
]), links: [] };
context.__applyTomoSftfAccepted(sftfHandSample);
const sftfHand = findIn(sftfHandSample.root, "sftf");
if (sftfHand.status !== "published" || sftfHand.title !== "Tomo_SFTF" || sftfHand.note !== "손으로 쓴 메모") throw new Error("Tomo_SFTF accepted migration overrode a hand-set field");
const sftfNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyTomoSftfAccepted(sftfNoNodeSample)) throw new Error("Tomo_SFTF accepted migration must still stamp its version without the node");
if (childIds(sftfNoNodeSample.root) !== "n0llvuh1") throw new Error("Tomo_SFTF accepted migration touched a document that never had the node");

// 2026-10-08: SFTF_DrapePrior 한국섬유공학회지 63권 5호 출판(2026-10-31). 문서의 njkskwe4 단계를
// accepted → published 로 올리고, 옛 볼트 메모일 때만 갈아 끼운다. 자식(cfmsCIPC)과 손으로 둔 값은 그대로.
const drapePubSample = { root: mk("root", [
  { id: "njkskwe4", title: "SFTF_DrapePrior", kind: "low", status: "accepted",
    note: "섬유공학회지. 2026-08 투고 → 2026-09-17 게재확정.",
    children: [{ id: "n2dzarb3", title: "cfmsCIPC", kind: "low", status: "submitted", children: [] }] },
]), links: [] };
if (!context.__applyDrapePriorPublished(drapePubSample)) throw new Error("DrapePrior published migration did not run");
if (context.__applyDrapePriorPublished(drapePubSample)) throw new Error("DrapePrior published migration is not idempotent");
const drapePub = findIn(drapePubSample.root, "njkskwe4");
if (drapePub.status !== "published") throw new Error(`DrapePrior published migration left njkskwe4 at ${drapePub.status}`);
if (drapePub.note !== "섬유공학회지 63권 5호. 2026-08 투고 → 2026-09-17 게재확정 → 2026-10-31 발행.") throw new Error("DrapePrior published migration did not replace the vault note");
if (drapePub.title !== "SFTF_DrapePrior") throw new Error("DrapePrior published migration touched the title");
if (findIn(drapePubSample.root, "n2dzarb3").status !== "submitted") throw new Error("DrapePrior published migration touched cfmsCIPC");
const drapePubValidation = context.__validate(drapePubSample);
if (!drapePubValidation.ok) throw new Error(`DrapePrior published sample is invalid: ${drapePubValidation.errors[0]}`);
const drapeHandSample = { root: mk("root", [
  { id: "njkskwe4", title: "SFTF_DrapePrior", kind: "low", status: "cancelled", note: "손으로 쓴 메모", children: [] },
]), links: [] };
context.__applyDrapePriorPublished(drapeHandSample);
const drapeHand = findIn(drapeHandSample.root, "njkskwe4");
if (drapeHand.status !== "cancelled" || drapeHand.note !== "손으로 쓴 메모") throw new Error("DrapePrior published migration overrode a hand-set field");
const drapeNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyDrapePriorPublished(drapeNoNodeSample)) throw new Error("DrapePrior published migration must still stamp its version without the node");
if (childIds(drapeNoNodeSample.root) !== "n0llvuh1") throw new Error("DrapePrior published migration touched a document that never had the node");

// 2026-10-09: TSE_SEM2_Tensor 한국섬유공학회지 투고. n9ccnpv1(②)과 문서에 draft 로 남은 nuzx6yz7(①)을
// submitted 로 올리고, ② 의 옛 씨앗 메모·복사된 projectPath 만 갈아 끼운다. 같은 방의 AutoTune(nggbas52)·
// GFiberCT(nzyk4gd6)와 제목, 손으로 둔 값은 건드리지 않는다.
const tensorSample = {
  root: mk("root", [
    mk("nffg4ou5", [
      { id: "nzyk4gd6", title: "PFTF_GFiberCT", kind: "low", status: "submitted", children: [] },
      { id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "draft", note: "선빈. 2026-10",
        projectPath: "D:\\__AI_automatized\\TSE_SEM2026_dev\\draft1_Bezier", children: [
        { id: "n9ccnpv1", title: "TSE_SEM2_Tensor", kind: "low", status: "draft", note: "선빈. 2026-12",
          projectPath: "D:\\__AI_automatized\\TSE_SEM2026_dev\\draft1_Bezier", children: [
          { id: "nggbas52", title: "TSE_SEM3_AutoTune", kind: "low", status: "blocked", note: "2027-04월호(교내과제결과물)", children: [] },
        ] },
      ] },
    ]),
  ]),
  links: [],
};
if (!context.__applyTensorSubmitted(tensorSample)) throw new Error("Tensor submitted migration did not run");
if (context.__applyTensorSubmitted(tensorSample)) throw new Error("Tensor submitted migration is not idempotent");
const tensorNode = findIn(tensorSample.root, "n9ccnpv1");
if (tensorNode.status !== "submitted") throw new Error(`Tensor submitted migration left n9ccnpv1 at ${tensorNode.status}`);
if (tensorNode.note !== "한국섬유공학회지 투고 2026-10-09 (학문후속세대논문상 트랙, 박명진·은종현*·설인환) → 논문 ID 대기.") throw new Error("Tensor submitted migration did not replace the seed note");
if (tensorNode.projectPath !== "D:\\__KIT_projects\\TSE_SEM2026_dev\\draft2_Tensor") throw new Error("Tensor submitted migration did not fix the copied projectPath");
if (tensorNode.title !== "TSE_SEM2_Tensor" || childIds(tensorNode) !== "nggbas52") throw new Error("Tensor submitted migration touched the title or children");
const bezierNode = findIn(tensorSample.root, "nuzx6yz7");
if (bezierNode.status !== "submitted") throw new Error(`Tensor submitted migration left nuzx6yz7 at ${bezierNode.status}`);
if (bezierNode.note !== "선빈. 2026-10" || bezierNode.projectPath !== "D:\\__AI_automatized\\TSE_SEM2026_dev\\draft1_Bezier") throw new Error("Tensor submitted migration touched Bezier's note or path");
if (findIn(tensorSample.root, "nggbas52").status !== "blocked") throw new Error("Tensor submitted migration touched TSE_SEM3_AutoTune");
if (findIn(tensorSample.root, "nzyk4gd6").status !== "submitted") throw new Error("Tensor submitted migration touched PFTF_GFiberCT");
const tensorValidation = context.__validate(tensorSample);
if (!tensorValidation.ok) throw new Error(`Tensor submitted sample is invalid: ${tensorValidation.errors[0]}`);
const tensorHandSample = { root: mk("root", [
  { id: "n9ccnpv1", title: "Tensor", kind: "low", status: "accepted", note: "손으로 쓴 메모", projectPath: "E:\\somewhere", children: [] },
  { id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "revision", children: [] },
]), links: [] };
context.__applyTensorSubmitted(tensorHandSample);
const tensorHand = findIn(tensorHandSample.root, "n9ccnpv1");
if (tensorHand.status !== "accepted" || tensorHand.note !== "손으로 쓴 메모" || tensorHand.projectPath !== "E:\\somewhere" || tensorHand.title !== "Tensor") throw new Error("Tensor submitted migration overrode a hand-set field");
if (findIn(tensorHandSample.root, "nuzx6yz7").status !== "revision") throw new Error("Tensor submitted migration demoted a hand-advanced Bezier status");
const tensorNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyTensorSubmitted(tensorNoNodeSample)) throw new Error("Tensor submitted migration must still stamp its version without the nodes");
if (childIds(tensorNoNodeSample.root) !== "n0llvuh1") throw new Error("Tensor submitted migration touched a document that never had the nodes");

// 2026-10-23: cfmsPINNCAD(npp8yov2)·HIPDetect 를 cfmsHipDetect 하나로 합친다(사용자 지시, 저장소 cfmsHipDetect_dev 로 개명).
const hipMergeSample = {
  root: mk("root", [
    mk("nptj5211"),
    mk("nf18t2n5", [
      { id: "npp8yov2", title: "cfmsPINNCAD", kind: "low", status: "blocked",
        url: "https://github.com/cfms-lab/cfmsPINNCAD_dev", projectPath: "D:\\__CFMS_Projects\\cfmsPINNCAD_dev",
        children: [mk("orphanChild")] },
    ]),
    mk("nkrb7xj2", [
      { id: "HIPDetect", title: "HIPDetect", kind: "medium", status: "submitted",
        url: "https://github.com/cfms-lab/cfmsPINNCAD_dev", projectPath: "D:\\__VSCode_Projects\\cfmsPINNCAD_dev",
        children: [mk("nokpy3z1")] },
    ]),
  ]),
  links: [
    { from: "nptj5211", to: "npp8yov2", label: "trusted verifier" },
    { from: "npp8yov2", to: "HIPDetect", label: "엉덩이높이 기준점" },
    { from: "nptj5211", to: "nf18t2n5", label: "warm-start hook" },
  ],
};
if (!context.__applyHipDetectMerge(hipMergeSample)) throw new Error("HipDetect merge migration did not run");
if (context.__applyHipDetectMerge(hipMergeSample)) throw new Error("HipDetect merge migration is not idempotent");
if (findIn(hipMergeSample.root, "npp8yov2")) throw new Error("HipDetect merge migration left cfmsPINNCAD (npp8yov2) in the tree");
if (childIds(findIn(hipMergeSample.root, "nf18t2n5")) !== "orphanChild") throw new Error("HipDetect merge migration lost npp8yov2's child");
const hipMerged = findIn(hipMergeSample.root, "HIPDetect");
if (!hipMerged || hipMerged.title !== "cfmsHipDetect" || hipMerged.status !== "submitted" || childIds(hipMerged) !== "nokpy3z1") {
  throw new Error("HipDetect merge migration did not rename HIPDetect or touched its status/children");
}
if (hipMerged.url !== "https://github.com/cfms-lab/cfmsHipDetect_dev" || hipMerged.projectPath !== "D:\\__CFMS_Projects\\cfmsHipDetect_dev") {
  throw new Error("HipDetect merge migration did not move the repository address/path");
}
if (hipMergeSample.links.some((l) => l.from === "npp8yov2" || l.to === "npp8yov2") || hipMergeSample.links.length !== 1) {
  throw new Error("HipDetect merge migration left a link on npp8yov2 or dropped an unrelated one");
}
const hipMergeValidation = context.__validate(hipMergeSample);
if (!hipMergeValidation.ok) throw new Error("HipDetect merge sample is invalid: " + hipMergeValidation.errors[0]);
const hipHandSample = { root: mk("root", [{ id: "HIPDetect", title: "엉덩이높이 논문", kind: "medium", children: [] }]), links: [] };
context.__applyHipDetectMerge(hipHandSample);
if (findIn(hipHandSample.root, "HIPDetect").title !== "엉덩이높이 논문") throw new Error("HipDetect merge migration overwrote a hand-edited title");
const hipNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyHipDetectMerge(hipNoNodeSample)) throw new Error("HipDetect merge migration must still stamp its version without the nodes");
if (childIds(hipNoNodeSample.root) !== "n0llvuh1") throw new Error("HipDetect merge migration touched a document that never had the nodes");

// 2026-10-23: TSE_SEM2_Tensor 게재가. n9ccnpv1(②)만 accepted 로 올리고, 표가 되덮어 남아 있던 옛 씨앗 메모·
// 복사된 projectPath 를 고친다. ①(nuzx6yz7)·③(nggbas52)·제목·자식과 손으로 둔 값은 건드리지 않는다.
const tensorAcceptedSample = {
  root: mk("root", [
    mk("nffg4ou5", [
      { id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "submitted", note: "선빈. 2026-10",
        projectPath: "D:\\__AI_automatized\\TSE_SEM2026_dev\\draft1_Bezier", children: [
        { id: "n9ccnpv1", title: "TSE_SEM2_Tensor", kind: "low", status: "submitted", note: "선빈. 2026-12",
          projectPath: "D:\\__AI_automatized\\TSE_SEM2026_dev\\draft1_Bezier", children: [
          { id: "nggbas52", title: "TSE_SEM3_AutoTune", kind: "low", status: "blocked", children: [] },
        ] },
      ] },
    ]),
  ]),
  links: [],
};
if (!context.__applyTensorAccepted(tensorAcceptedSample)) throw new Error("Tensor accepted migration did not run");
if (context.__applyTensorAccepted(tensorAcceptedSample)) throw new Error("Tensor accepted migration is not idempotent");
const tensorAccepted = findIn(tensorAcceptedSample.root, "n9ccnpv1");
if (tensorAccepted.status !== "accepted") throw new Error(`Tensor accepted migration left n9ccnpv1 at ${tensorAccepted.status}`);
if (!tensorAccepted.note.includes("2026-10-23 게재가")) throw new Error("Tensor accepted migration did not replace the seed note");
if (tensorAccepted.projectPath !== "D:\\__KIT_projects\\TSE_SEM2026_dev\\draft2_Tensor") throw new Error("Tensor accepted migration did not fix the copied projectPath");
if (tensorAccepted.title !== "TSE_SEM2_Tensor" || childIds(tensorAccepted) !== "nggbas52") throw new Error("Tensor accepted migration touched the title or children");
const tensorAcceptedBezier = findIn(tensorAcceptedSample.root, "nuzx6yz7");
if (tensorAcceptedBezier.status !== "submitted" || tensorAcceptedBezier.note !== "선빈. 2026-10") throw new Error("Tensor accepted migration touched TSE_SEM1_Bezier");
if (findIn(tensorAcceptedSample.root, "nggbas52").status !== "blocked") throw new Error("Tensor accepted migration touched TSE_SEM3_AutoTune");
const tensorAcceptedValidation = context.__validate(tensorAcceptedSample);
if (!tensorAcceptedValidation.ok) throw new Error(`Tensor accepted sample is invalid: ${tensorAcceptedValidation.errors[0]}`);
const tensorAcceptedHand = { root: mk("root", [
  { id: "n9ccnpv1", title: "Tensor", kind: "low", status: "published", note: "손으로 쓴 메모", projectPath: "E:\\somewhere", children: [] },
]), links: [] };
context.__applyTensorAccepted(tensorAcceptedHand);
const tensorAcceptedHandNode = findIn(tensorAcceptedHand.root, "n9ccnpv1");
if (tensorAcceptedHandNode.status !== "published" || tensorAcceptedHandNode.note !== "손으로 쓴 메모" || tensorAcceptedHandNode.projectPath !== "E:\\somewhere") throw new Error("Tensor accepted migration overrode a hand-set field");
const tensorAcceptedNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyTensorAccepted(tensorAcceptedNoNode)) throw new Error("Tensor accepted migration must still stamp its version without the node");
if (childIds(tensorAcceptedNoNode.root) !== "n0llvuh1") throw new Error("Tensor accepted migration touched a document that never had the node");

// 2026-10-23: TSE_SEM1_Bezier 옛 씨앗 정리. nuzx6yz7 의 메모 「선빈. 2026-10」·없는 폴더 경로만 고치고,
// 단계·제목·자식과 ②(n9ccnpv1), 손으로 둔 값은 건드리지 않는다.
const bezierSeedSample = {
  root: mk("root", [
    mk("nffg4ou5", [
      { id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "submitted", note: "선빈. 2026-10",
        projectPath: "D:\\__AI_automatized\\TSE_SEM2026_dev\\draft1_Bezier", children: [
        { id: "n9ccnpv1", title: "TSE_SEM2_Tensor", kind: "low", status: "accepted", note: "② 메모",
          projectPath: "D:\\__KIT_projects\\TSE_SEM2026_dev\\draft2_Tensor", children: [] },
      ] },
    ]),
  ]),
  links: [],
};
if (!context.__applyBezierSeedFix(bezierSeedSample)) throw new Error("Bezier seed migration did not run");
if (context.__applyBezierSeedFix(bezierSeedSample)) throw new Error("Bezier seed migration is not idempotent");
const bezierSeed = findIn(bezierSeedSample.root, "nuzx6yz7");
if (!bezierSeed.note.includes("S-26-0085")) throw new Error("Bezier seed migration did not replace the seed note");
if (bezierSeed.projectPath !== "D:\\__KIT_projects\\TSE_SEM2026_dev\\draft1_Bezier") throw new Error("Bezier seed migration did not fix the projectPath");
if (bezierSeed.status !== "submitted" || bezierSeed.title !== "TSE_SEM1_Bezier" || childIds(bezierSeed) !== "n9ccnpv1") throw new Error("Bezier seed migration touched the status, title or children");
const bezierSeedTensor = findIn(bezierSeedSample.root, "n9ccnpv1");
if (bezierSeedTensor.note !== "② 메모" || bezierSeedTensor.status !== "accepted") throw new Error("Bezier seed migration touched TSE_SEM2_Tensor");
const bezierSeedValidation = context.__validate(bezierSeedSample);
if (!bezierSeedValidation.ok) throw new Error(`Bezier seed sample is invalid: ${bezierSeedValidation.errors[0]}`);
const bezierSeedHand = { root: mk("root", [
  { id: "nuzx6yz7", title: "Bezier", kind: "low", status: "submitted", note: "손으로 쓴 메모", projectPath: "E:\\somewhere", children: [] },
]), links: [] };
context.__applyBezierSeedFix(bezierSeedHand);
const bezierSeedHandNode = findIn(bezierSeedHand.root, "nuzx6yz7");
if (bezierSeedHandNode.note !== "손으로 쓴 메모" || bezierSeedHandNode.projectPath !== "E:\\somewhere") throw new Error("Bezier seed migration overrode a hand-set field");
const bezierSeedNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyBezierSeedFix(bezierSeedNoNode)) throw new Error("Bezier seed migration must still stamp its version without the node");
if (childIds(bezierSeedNoNode.root) !== "n0llvuh1") throw new Error("Bezier seed migration touched a document that never had the node");

// 2026-10-23: TSE_SEM3_AutoTune 경로만 정리. nggbas52 의 없는 폴더 경로만 고치고 메모·단계·제목은 그대로 둔다.
const autoTuneSample = { root: mk("root", [
  { id: "nggbas52", title: "TSE_SEM3_AutoTune", kind: "low", status: "draft", note: "2027-04월호(교내과제결과물)",
    projectPath: "D:\\__AI_automatized\\TSE_SEM2026_dev\\draft3_AutoTune", children: [] },
]), links: [] };
if (!context.__applyAutoTunePathFix(autoTuneSample)) throw new Error("AutoTune path migration did not run");
if (context.__applyAutoTunePathFix(autoTuneSample)) throw new Error("AutoTune path migration is not idempotent");
const autoTuneNode = findIn(autoTuneSample.root, "nggbas52");
if (autoTuneNode.projectPath !== "D:\\__KIT_projects\\TSE_SEM2026_dev\\draft3_AutoTune") throw new Error("AutoTune path migration did not fix the projectPath");
if (autoTuneNode.note !== "2027-04월호(교내과제결과물)" || autoTuneNode.status !== "draft" || autoTuneNode.title !== "TSE_SEM3_AutoTune") throw new Error("AutoTune path migration touched the note, status or title");
const autoTuneHand = { root: mk("root", [
  { id: "nggbas52", title: "AutoTune", kind: "low", status: "draft", projectPath: "E:\\somewhere", children: [] },
]), links: [] };
context.__applyAutoTunePathFix(autoTuneHand);
if (findIn(autoTuneHand.root, "nggbas52").projectPath !== "E:\\somewhere") throw new Error("AutoTune path migration overrode a hand-set path");
const autoTuneNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyAutoTunePathFix(autoTuneNoNode)) throw new Error("AutoTune path migration must still stamp its version without the node");

// 2026-10-24: PFTF 보류·ToDo, PartialCost 를 PFTF(n0llvuh1) 밑에 신설. 기존 자식·제목은 그대로, 다시 돌리면 아무것도 안 한다.
const partialCostSample = { root: mk("root", [
  { id: "n0llvuh1", title: "PFTF framework", kind: "medium", status: "draft",
    note: "TDP 단독 투고 준비 완료(2026-10-19). 원고 주제가 바뀌어 이론편·cross-domain synthesis 는 P592 에서 원고에서 뺐다(legacy 보존).",
    children: [{ id: "nece2i15", title: "PFTF_Compression", kind: "medium", status: "draft", children: [] }] },
]), links: [] };
if (!context.__applyPartialCost(partialCostSample)) throw new Error("PartialCost migration did not run");
if (context.__applyPartialCost(partialCostSample)) throw new Error("PartialCost migration is not idempotent");
const pcPftf = findIn(partialCostSample.root, "n0llvuh1");
if (pcPftf.status !== "blocked" || pcPftf.kind !== "todo" || !pcPftf.note.startsWith("2026-10-24 보류")) throw new Error("PartialCost migration did not block PFTF");
if (pcPftf.title !== "PFTF framework" || childIds(pcPftf) !== "nece2i15,PartialCost") throw new Error(`PartialCost migration put the node in the wrong place: ${childIds(pcPftf)}`);
const pcNode = findIn(partialCostSample.root, "PartialCost");
if (pcNode.kind !== "medium" || pcNode.status !== "draft" || pcNode.projectPath !== "D:\\__PFTF_Projects(2026)\\PFTF_dev") throw new Error("PartialCost node has the wrong fields");
const partialCostValidation = context.__validate(partialCostSample);
if (!partialCostValidation.ok) throw new Error(`PartialCost sample is invalid: ${partialCostValidation.errors[0]}`);
const partialCostHand = { root: mk("root", [
  { id: "n0llvuh1", title: "PFTF", kind: "high", status: "submitted", note: "손으로 쓴 메모",
    children: [{ id: "PartialCost", title: "내가 만든 PartialCost", kind: "low", status: "submitted", children: [] }] },
]), links: [] };
context.__applyPartialCost(partialCostHand);
const pcHandPftf = findIn(partialCostHand.root, "n0llvuh1");
if (pcHandPftf.status !== "submitted" || pcHandPftf.kind !== "high" || pcHandPftf.note !== "손으로 쓴 메모") throw new Error("PartialCost migration overrode a hand-set PFTF field");
if (childIds(pcHandPftf) !== "PartialCost" || findIn(partialCostHand.root, "PartialCost").title !== "내가 만든 PartialCost") throw new Error("PartialCost migration touched an existing PartialCost node");
const partialCostNoNode = { root: mk("root", [mk("n0llvuh2")]), links: [] };
if (!context.__applyPartialCost(partialCostNoNode)) throw new Error("PartialCost migration must still stamp its version without PFTF");
if (childIds(partialCostNoNode.root) !== "n0llvuh2") throw new Error("PartialCost migration added a node to a document without PFTF");

// 2026-10-24: PFTF_AsymTensor(nongkxm5) 밑에 2편 PFTF_OrientCert 노드 신설. 부모는 그대로, 다시 돌리면 아무것도 안 한다.
const orientCertSample = { root: mk("root", [
  { id: "nongkxm5", title: "PFTF_AsymTensor", kind: "medium", status: "draft", note: "손으로 쓴 메모", children: [] },
]), links: [] };
if (!context.__applyOrientCert(orientCertSample)) throw new Error("OrientCert migration did not run");
if (context.__applyOrientCert(orientCertSample)) throw new Error("OrientCert migration is not idempotent");
const ocParent = findIn(orientCertSample.root, "nongkxm5");
if (ocParent.status !== "draft" || ocParent.kind !== "medium" || ocParent.note !== "손으로 쓴 메모" || ocParent.title !== "PFTF_AsymTensor") throw new Error("OrientCert migration changed the parent");
if (childIds(ocParent) !== "PFTF_OrientCert") throw new Error(`OrientCert migration put the node in the wrong place: ${childIds(ocParent)}`);
const ocNode = findIn(orientCertSample.root, "PFTF_OrientCert");
if (ocNode.kind !== "medium" || ocNode.status !== "draft" || ocNode.projectPath !== "D:\\__PFTF_Projects(2026)\\PFTF_AsymTensor_dev" || ocNode.url !== "https://github.com/cfms-lab/PFTF_AsymTensor_dev") throw new Error("OrientCert node has the wrong fields");
const orientCertValidation = context.__validate(orientCertSample);
if (!orientCertValidation.ok) throw new Error(`OrientCert sample is invalid: ${orientCertValidation.errors[0]}`);
const orientCertHand = { root: mk("root", [
  { id: "nongkxm5", title: "PFTF_AsymTensor", kind: "medium", status: "draft",
    children: [{ id: "PFTF_OrientCert", title: "내가 만든 OrientCert", kind: "low", status: "submitted", children: [] }] },
]), links: [] };
context.__applyOrientCert(orientCertHand);
if (childIds(findIn(orientCertHand.root, "nongkxm5")) !== "PFTF_OrientCert" || findIn(orientCertHand.root, "PFTF_OrientCert").title !== "내가 만든 OrientCert") throw new Error("OrientCert migration touched an existing PFTF_OrientCert node");
const orientCertNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyOrientCert(orientCertNoNode)) throw new Error("OrientCert migration must still stamp its version without PFTF_AsymTensor");
if (childIds(orientCertNoNode.root) !== "n0llvuh1") throw new Error("OrientCert migration added a node to a document without PFTF_AsymTensor");

// 2026-10-27: Cho_MoldWarpDIC 내림(진행 계획 없음). 노드만 빼고 자식은 그 자리로, 그 노드의 관계선만 걷는다. 형제·부모는 그대로.
const choRetireSample = { root: mk("root", [
  mk("pftf_mold_submission", [
    mk("n8t2x7d2", [
      mk("sibBefore"),
      { id: "Cho_MoldWarpDIC", title: "Cho_MoldWarpDIC", kind: "todo", status: "draft", children: [mk("choChild")] },
      mk("sibAfter"),
    ]),
  ]),
]), links: [
  { from: "n8t2x7d2", to: "Cho_MoldWarpDIC", label: "휨 실측 대조" },
  { from: "sibBefore", to: "sibAfter", label: "남는 선" },
] };
if (!context.__applyChoMoldWarpRetire(choRetireSample)) throw new Error("Cho_MoldWarpDIC retire migration did not run");
if (context.__applyChoMoldWarpRetire(choRetireSample)) throw new Error("Cho_MoldWarpDIC retire migration is not idempotent");
if (findIn(choRetireSample.root, "Cho_MoldWarpDIC")) throw new Error("Cho_MoldWarpDIC retire migration left the node in the tree");
if (childIds(findIn(choRetireSample.root, "n8t2x7d2")) !== "sibBefore,choChild,sibAfter") throw new Error(`Cho_MoldWarpDIC retire migration misplaced the children: ${childIds(findIn(choRetireSample.root, "n8t2x7d2"))}`);
if (choRetireSample.links.length !== 1 || choRetireSample.links[0].label !== "남는 선") throw new Error("Cho_MoldWarpDIC retire migration left its link or dropped an unrelated one");
const choRetireValidation = context.__validate(choRetireSample);
if (!choRetireValidation.ok) throw new Error(`Cho_MoldWarpDIC retire sample is invalid: ${choRetireValidation.errors[0]}`);
const choRetireNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyChoMoldWarpRetire(choRetireNoNode)) throw new Error("Cho_MoldWarpDIC retire migration must still stamp its version without the node");
if (childIds(choRetireNoNode.root) !== "n0llvuh1") throw new Error("Cho_MoldWarpDIC retire migration touched a document without the node");

// 2026-10-31: graph.html 훌 기준 재편. 구성원은 자기 훌 가지로 가되, 가장 가까운 훌 조상(구성원 또는 가지)이
// 같은 훌이면 그 밑에 남아 계보를 지킨다. 훌에 없는 노드는 부모를 따라가고, 끊긴 계보는 관계선 「계보」로
// 남긴다(부모가 그룹이면 안 긋고, 이미 선이 있으면 안 겹친다). 기존 방은 그대로 가지가 되고 옛 제목만
// 바꾸며, 주제 훌은 구성원이 문서에 있을 때만 새로 선다. 샘플은 2026-10-31 실제 문서의 축소판이다.
const hullCount = (n) => 1 + (n.children || []).reduce((s, c) => s + hullCount(c), 0);
const hullSample = {
  root: mk("root", [
    mk("sftf", [                                                        // Tomo_SFTF (3D프린팅)
      mk("ny0tqz74", [mk("nf7nopp2"), mk("nkytwti1", [mk("nu3n7ge9")])]),  // SFTFsoft(3D) → GNN(3D) · Tomo_DFSVR(Rendering) → DFSVR_VisCull(Rendering)
      mk("tomo_sftf", [mk("nio1pg21")]),                                // SFTF_Clustering(3D) → cfmsDrapeInverse(이희란)
      { id: "pftf_submission_lane_20260806", title: "PFTF", kind: "group", children: [
        mk("nh2ivjs1", [mk("gx_pftf_drapeprior_viscull_kdop")]),        // VisCull_kDop(Rendering) → DrapePrior_VisCull(Drape)
        mk("n0llvuh1", [mk("PartialCost")]),                             // PFTF framework(훌 없음) — 부모를 따라 남는다
        mk("nkbfa3m1", [mk("nvospyb8"), mk("n7hixqe5")]),                // DTS(Physics-AI) → Earthquake(없음) · AO(Physics-AI)
      ] },
    ]),
    mk("cfmsdrape", [mk("nptj5211", [mk("njkskwe4")])]),                // 미인도(Drape) → cfmsDrape(Drape) → DrapePrior(Drape)
    { id: "nkrb7xj2", title: "이희란 교수님방", kind: "group", children: [
      mk("HIPDetect", [mk("nokpy3z1")]),                                 // 둘 다 이희란 — 계보 유지
      mk("cfmsAutoPlace_IJCST", [mk("nq1owe91", [mk("nf18t2n5")])]),     // AutoSew(이희란) → cfmsPINNDrape(Drape)
    ] },
    { id: "nu2cia21", title: "건축/토목", kind: "group", children: [mk("nv1x2vl2", [mk("n01wecm2")])] },
    { id: "n1078rc1", title: "방대석 교수님", kind: "group", children: [mk("pftf_mold_submission")] },
    { id: "np282z71", title: "기타", kind: "group", children: [mk("nd8ctbq4")] },
  ]),
  links: [{ from: "nq1owe91", to: "nf18t2n5", label: "초기배치 이완", type: "engine" }],
};
const hullCountBefore = hullCount(hullSample.root);
if (!context.__applyHullRegroup(hullSample)) throw new Error("hull regroup migration did not run");
if (context.__applyHullRegroup(hullSample)) throw new Error("hull regroup migration is not idempotent");
const hr = (id) => findIn(hullSample.root, id);
if (childIds(hullSample.root) !== "hull_3dprint,hull_physics_ai,hull_rendering,hull_drape,nkrb7xj2,nu2cia21,n1078rc1,np282z71") {
  throw new Error(`hull regroup root order wrong: ${childIds(hullSample.root)}`);
}
if (hr("nffg4ou5") || hr("jeon_room")) throw new Error("hull regroup created a room that has no member in the document");
for (const id of ["hull_3dprint", "hull_physics_ai", "hull_rendering", "hull_drape"]) {
  if (hr(id).kind !== "group") throw new Error(`hull regroup group ${id} is not kind group`);
}
if (childIds(hr("hull_3dprint")) !== "sftf") throw new Error(`3D프린팅 children wrong: ${childIds(hr("hull_3dprint"))}`);
if (childIds(hr("sftf")) !== "ny0tqz74,tomo_sftf,pftf_submission_lane_20260806") throw new Error(`Tomo_SFTF children wrong: ${childIds(hr("sftf"))}`);
if (childIds(hr("ny0tqz74")) !== "nf7nopp2") throw new Error("hull regroup left Tomo_DFSVR under SFTFsoft");
if (childIds(hr("tomo_sftf")) !== "") throw new Error("hull regroup left cfmsDrapeInverse under SFTF_Clustering");
if (childIds(hr("pftf_submission_lane_20260806")) !== "n0llvuh1") throw new Error(`PFTF lane children wrong: ${childIds(hr("pftf_submission_lane_20260806"))}`);
if (childIds(hr("n0llvuh1")) !== "PartialCost") throw new Error("hull regroup touched a non-hull subtree");
if (childIds(hr("hull_rendering")) !== "nkytwti1,nh2ivjs1") throw new Error(`Rendering children wrong: ${childIds(hr("hull_rendering"))}`);
if (childIds(hr("nkytwti1")) !== "nu3n7ge9") throw new Error("hull regroup pulled DFSVR_VisCull out from under Tomo_DFSVR (same hull)");
if (childIds(hr("nh2ivjs1")) !== "") throw new Error("hull regroup left DrapePrior_VisCull under VisCull_kDop");
if (childIds(hr("hull_physics_ai")) !== "nkbfa3m1") throw new Error(`Physics-AI children wrong: ${childIds(hr("hull_physics_ai"))}`);
if (childIds(hr("nkbfa3m1")) !== "nvospyb8,n7hixqe5") throw new Error(`DTS children wrong: ${childIds(hr("nkbfa3m1"))}`);
if (childIds(hr("hull_drape")) !== "cfmsdrape,nf18t2n5,gx_pftf_drapeprior_viscull_kdop") throw new Error(`Drape children wrong: ${childIds(hr("hull_drape"))}`);
if (childIds(hr("nptj5211")) !== "njkskwe4") throw new Error("hull regroup broke the Drape lineage");
if (childIds(hr("nkrb7xj2")) !== "HIPDetect,cfmsAutoPlace_IJCST,nio1pg21") throw new Error(`이희란 room children wrong: ${childIds(hr("nkrb7xj2"))}`);
if (childIds(hr("HIPDetect")) !== "nokpy3z1") throw new Error("hull regroup pulled PFTF_Compression out from under HIPDetect (same hull)");
if (childIds(hr("nq1owe91")) !== "") throw new Error("hull regroup left cfmsPINNDrape under cfmsAutoSew");
if (hr("nu2cia21").title !== "김우석 교수님방" || hr("n1078rc1").title !== "방대석 교수님방") throw new Error("hull regroup did not rename the old room titles");
if (childIds(hr("nu2cia21")) !== "nv1x2vl2" || childIds(hr("nv1x2vl2")) !== "n01wecm2") throw new Error("hull regroup disturbed the 김우석 room");
if (childIds(hr("np282z71")) !== "nd8ctbq4") throw new Error("hull regroup disturbed 기타");
const hullLinkKeys = hullSample.links.map((l) => `${l.from}>${l.to}:${l.label}`).sort().join(" ");
if (hullLinkKeys !== "nh2ivjs1>gx_pftf_drapeprior_viscull_kdop:계보 nq1owe91>nf18t2n5:초기배치 이완 ny0tqz74>nkytwti1:계보 tomo_sftf>nio1pg21:계보") {
  throw new Error(`hull regroup links wrong: ${hullLinkKeys}`);
}
if (hullCount(hullSample.root) !== hullCountBefore + 4) throw new Error(`hull regroup changed the node count: ${hullCount(hullSample.root)} vs ${hullCountBefore} + 4`);
const hullValidation = context.__validate(hullSample);
if (!hullValidation.ok) throw new Error(`hull regroup sample is invalid: ${hullValidation.errors[0]}`);
const hullRoomSample = { root: mk("root", [mk("sftf", [{ id: "nkrb7xj2", title: "내 방", kind: "group", children: [mk("HIPDetect")] }])]), links: [] };
context.__applyHullRegroup(hullRoomSample);
if (childIds(hullRoomSample.root) !== "hull_3dprint,nkrb7xj2") throw new Error(`hull regroup did not lift a nested room to root: ${childIds(hullRoomSample.root)}`);
if (findIn(hullRoomSample.root, "nkrb7xj2").title !== "내 방") throw new Error("hull regroup overwrote a hand-written room title");
const hullNoNodeSample = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyHullRegroup(hullNoNodeSample)) throw new Error("hull regroup migration must still stamp its version on a document without the nodes");
if (childIds(hullNoNodeSample.root) !== "n0llvuh1") throw new Error("hull regroup touched a document that never had the nodes");

// 2026-11-01: PFTF_AsymTensor(nongkxm5) 내림 — 1편을 2편 OrientCert 에 병합하고 노트·폴더가 PFTF_OrientCert 로 개명됐다. 노드만 빼고 자식은
// 그 자리로, 그 노드에 걸린 관계선은 PFTF_OrientCert 로 승계(자기 선·중복 제거), 상속자의 폴더 경로·10-24 메모는 새 이름으로. 상속자가 없는
// 문서에서는 그 관계선을 걷고, 노드가 없는 문서에서는 도장만 찍는다.
const asymRetireSample = { root: mk("root", [
  mk("nafefnc3"),
  mk("nffg4ou5", [
    mk("nc593kj6"),
    { id: "nongkxm5", title: "PFTF_AsymTensor", kind: "medium", status: "blocked", children: [
      { id: "PFTF_OrientCert", title: "PFTF_OrientCert", kind: "medium", status: "draft", note: "PFTF_AsymTensor 의 2편(2026-10-24 착수). …", projectPath: "D:\\__PFTF_Projects(2026)\\PFTF_AsymTensor_dev", url: "https://github.com/cfms-lab/PFTF_AsymTensor_dev", children: [] },
      mk("asymOtherChild"),
    ] },
    mk("nzyk4gd6"),
  ]),
]), links: [
  { from: "nafefnc3", to: "nongkxm5", label: "지지 점수 시험", type: "engine" },
  { from: "nc593kj6", to: "nongkxm5", label: "이미 상속자에게 있는 선", type: "engine" },
  { from: "PFTF_OrientCert", to: "nc593kj6", label: "상속자의 기존 선", type: "engine" },
  { from: "nongkxm5", to: "PFTF_OrientCert", label: "자기 선이 될 것", type: "engine" },
  { from: "nzyk4gd6", to: "nc593kj6", label: "남는 선", type: "engine" },
] };
if (!context.__applyAsymTensorRetire(asymRetireSample)) throw new Error("AsymTensor retire migration did not run");
if (context.__applyAsymTensorRetire(asymRetireSample)) throw new Error("AsymTensor retire migration is not idempotent");
if (findIn(asymRetireSample.root, "nongkxm5")) throw new Error("AsymTensor retire left nongkxm5 in the tree");
if (childIds(findIn(asymRetireSample.root, "nffg4ou5")) !== "nc593kj6,PFTF_OrientCert,asymOtherChild,nzyk4gd6") throw new Error(`AsymTensor retire misplaced the children: ${childIds(findIn(asymRetireSample.root, "nffg4ou5"))}`);
const asymLinks = asymRetireSample.links.map((l) => `${l.from}>${l.to}:${l.label}`).sort().join(" ");
if (asymLinks !== "PFTF_OrientCert>nc593kj6:상속자의 기존 선 nafefnc3>PFTF_OrientCert:지지 점수 시험 nzyk4gd6>nc593kj6:남는 선") throw new Error(`AsymTensor retire links wrong: ${asymLinks}`);
const asymHeir = findIn(asymRetireSample.root, "PFTF_OrientCert");
if (asymHeir.projectPath !== "D:\\__PFTF_Projects(2026)\\PFTF_OrientCert_dev" || asymHeir.url !== "https://github.com/cfms-lab/PFTF_OrientCert_dev" || !asymHeir.note.startsWith("2026-11-01 통합편")) throw new Error("AsymTensor retire did not rename the heir's path/url/note");
const asymRetireValidation = context.__validate(asymRetireSample);
if (!asymRetireValidation.ok) throw new Error(`AsymTensor retire sample is invalid: ${asymRetireValidation.errors[0]}`);
const asymNoHeir = { root: mk("root", [mk("nafefnc3"), mk("nongkxm5", [mk("x1")])]), links: [{ from: "nafefnc3", to: "nongkxm5", label: "지지 점수 시험", type: "engine" }] };
context.__applyAsymTensorRetire(asymNoHeir);
if (childIds(asymNoHeir.root) !== "nafefnc3,x1" || asymNoHeir.links.length !== 0) throw new Error("AsymTensor retire without an heir must drop the node's links and lift its children");
const asymNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyAsymTensorRetire(asymNoNode)) throw new Error("AsymTensor retire migration must still stamp its version without the node");
if (childIds(asymNoNode.root) !== "n0llvuh1") throw new Error("AsymTensor retire touched a document without the node");

// 2026-11-05: Tomo_SFTF TDP 온라인 게재. 문서의 sftf 단계를 accepted → published 로 올리고, 옛 씨앗 제목·옛 볼트 메모일 때만
// 갈아 끼운다. 자식과 손으로 둔 값은 그대로.
const sftfPubSample = { root: mk("root", [
  { id: "sftf", title: "#1 Tomo_SFTF — TDP 게재확정 (3DP-2026-0119.R1)", kind: "high", status: "accepted",
    note: "2026-08-12 특허 3건 출원 → 2026-08-13 TDP 제출(3DP-2026-0119) → 2026-09-16 1차 리뷰 → 2026-09-17 수정본 제출(R1) → 2026-10-07 게재확정. 2026-08-13 확정된 예외 — Tomo_SFTFSoft·SFTF_Clustering·SFTFSoft_GNN(2026-09-20 부터 SFTF_QEM 도)은 이 논문의 accept 후에 제출한다 — 의 게이트가 이날 열렸다.",
    children: [{ id: "sftfPubChild", title: "SFTF_Clustering", kind: "medium", status: "draft", children: [] }] },
]), links: [] };
if (!context.__applyTomoSftfPublished(sftfPubSample)) throw new Error("Tomo_SFTF published migration did not run");
if (context.__applyTomoSftfPublished(sftfPubSample)) throw new Error("Tomo_SFTF published migration is not idempotent");
const sftfPub = findIn(sftfPubSample.root, "sftf");
if (sftfPub.status !== "published") throw new Error(`Tomo_SFTF published migration left sftf at ${sftfPub.status}`);
if (sftfPub.title !== "#1 Tomo_SFTF — TDP 출판 (2026-11-05 온라인 게재)") throw new Error("Tomo_SFTF published migration did not retitle the old seed title");
if (sftfPub.note !== "2026-08-12 특허 3건 출원 → 2026-08-13 TDP 제출(3DP-2026-0119) → 2026-09-16 1차 리뷰 → 2026-09-17 수정본 제출(R1) → 2026-10-07 게재확정 → 2026-11-05 온라인 게재(권/호 미정). 2026-08-13 확정된 예외 — Tomo_SFTFSoft·SFTF_Clustering·SFTFSoft_GNN(2026-09-20 부터 SFTF_QEM 도)은 이 논문의 accept 후에 제출한다 — 의 게이트는 2026-10-07 에 열렸다.") throw new Error("Tomo_SFTF published migration did not replace the vault note");
if (findIn(sftfPubSample.root, "sftfPubChild").status !== "draft") throw new Error("Tomo_SFTF published migration touched a child");
const sftfPubValidation = context.__validate(sftfPubSample);
if (!sftfPubValidation.ok) throw new Error(`Tomo_SFTF published sample is invalid: ${sftfPubValidation.errors[0]}`);
const sftfPubHand = { root: mk("root", [{ id: "sftf", title: "Tomo_SFTF", kind: "high", status: "cancelled", note: "손으로 쓴 메모", children: [] }]), links: [] };
context.__applyTomoSftfPublished(sftfPubHand);
const sftfPubHandNode = findIn(sftfPubHand.root, "sftf");
if (sftfPubHandNode.status !== "cancelled" || sftfPubHandNode.note !== "손으로 쓴 메모" || sftfPubHandNode.title !== "Tomo_SFTF") throw new Error("Tomo_SFTF published migration overrode a hand-set field");
const sftfPubNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyTomoSftfPublished(sftfPubNoNode)) throw new Error("Tomo_SFTF published migration must still stamp its version without the node");
if (childIds(sftfPubNoNode.root) !== "n0llvuh1") throw new Error("Tomo_SFTF published migration touched a document without the node");
// 2026-11-08: TSE_TomoSh5 게재가. 문서의 ny81ju21 단계를 submitted → accepted 로 올린다. 제목·메모·자식·부모 TomoSh4(nowmyrt1)와
// 사람이 달리 정한 단계(inprint·published·cancelled 등)는 그대로.
const sh5AccSample = { root: mk("root", [
  { id: "nowmyrt1", title: "TSE_TomoSh4", kind: "low", status: "submitted", note: "④ 메모", children: [
    { id: "ny81ju21", title: "TSE_TomoSh5", kind: "low", status: "submitted", note: "⑤ 메모", children: [] },
  ] },
]), links: [] };
if (!context.__applyTomoSh5Accepted(sh5AccSample)) throw new Error("TomoSh5 accepted migration did not run");
if (context.__applyTomoSh5Accepted(sh5AccSample)) throw new Error("TomoSh5 accepted migration is not idempotent");
const sh5Acc = findIn(sh5AccSample.root, "ny81ju21"), sh4AccParent = findIn(sh5AccSample.root, "nowmyrt1");
if (sh5Acc.status !== "accepted") throw new Error(`TomoSh5 accepted migration left ny81ju21 at ${sh5Acc.status}`);
if (sh5Acc.title !== "TSE_TomoSh5" || sh5Acc.note !== "⑤ 메모") throw new Error("TomoSh5 accepted migration touched title or note");
if (sh4AccParent.status !== "submitted" || sh4AccParent.note !== "④ 메모") throw new Error("TomoSh5 accepted migration touched TomoSh4");
if (childIds(sh4AccParent) !== "ny81ju21") throw new Error("TomoSh5 accepted migration moved TomoSh5 out from under TomoSh4");
const sh5AccValidation = context.__validate(sh5AccSample);
if (!sh5AccValidation.ok) throw new Error(`TomoSh5 accepted sample is invalid: ${sh5AccValidation.errors[0]}`);
const sh5AccHand = { root: mk("root", [{ id: "ny81ju21", title: "TSE_TomoSh5", kind: "low", status: "published", children: [] }]), links: [] };
context.__applyTomoSh5Accepted(sh5AccHand);
if (findIn(sh5AccHand.root, "ny81ju21").status !== "published") throw new Error("TomoSh5 accepted migration rewound a later stage");
const sh5AccNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyTomoSh5Accepted(sh5AccNoNode)) throw new Error("TomoSh5 accepted migration must still stamp its version without the node");
if (childIds(sh5AccNoNode.root) !== "n0llvuh1") throw new Error("TomoSh5 accepted migration touched a document without the node");
// 2026-11-09: TSE_TomoSh4 게재가. 문서의 nowmyrt1 단계를 submitted → accepted 로 올린다. 제목·메모·자식 ⑤(ny81ju21)와
// 사람이 달리 정한 단계(inprint·published·cancelled 등)는 그대로.
const sh4AccSample = { root: mk("root", [
  { id: "nowmyrt1", title: "TSE_TomoSh4", kind: "low", status: "submitted", note: "④ 메모", children: [
    { id: "ny81ju21", title: "TSE_TomoSh5", kind: "low", status: "accepted", note: "⑤ 메모", children: [] },
  ] },
]), links: [] };
if (!context.__applyTomoSh4Accepted(sh4AccSample)) throw new Error("TomoSh4 accepted migration did not run");
if (context.__applyTomoSh4Accepted(sh4AccSample)) throw new Error("TomoSh4 accepted migration is not idempotent");
const sh4Acc = findIn(sh4AccSample.root, "nowmyrt1"), sh5AccChild = findIn(sh4AccSample.root, "ny81ju21");
if (sh4Acc.status !== "accepted") throw new Error(`TomoSh4 accepted migration left nowmyrt1 at ${sh4Acc.status}`);
if (sh4Acc.title !== "TSE_TomoSh4" || sh4Acc.note !== "④ 메모") throw new Error("TomoSh4 accepted migration touched title or note");
if (sh5AccChild.status !== "accepted" || sh5AccChild.note !== "⑤ 메모") throw new Error("TomoSh4 accepted migration touched TomoSh5");
if (childIds(sh4Acc) !== "ny81ju21") throw new Error("TomoSh4 accepted migration moved TomoSh5 out from under TomoSh4");
const sh4AccValidation = context.__validate(sh4AccSample);
if (!sh4AccValidation.ok) throw new Error(`TomoSh4 accepted sample is invalid: ${sh4AccValidation.errors[0]}`);
const sh4AccHand = { root: mk("root", [{ id: "nowmyrt1", title: "TSE_TomoSh4", kind: "low", status: "published", children: [] }]), links: [] };
context.__applyTomoSh4Accepted(sh4AccHand);
if (findIn(sh4AccHand.root, "nowmyrt1").status !== "published") throw new Error("TomoSh4 accepted migration rewound a later stage");
const sh4AccNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyTomoSh4Accepted(sh4AccNoNode)) throw new Error("TomoSh4 accepted migration must still stamp its version without the node");
if (childIds(sh4AccNoNode.root) !== "n0llvuh1") throw new Error("TomoSh4 accepted migration touched a document without the node");
// 2026-11-11: PFTF_GFiberCT 게재가(한국복합재료학회지 PAPER-26-080, 2차 심사). 문서의 nzyk4gd6 단계를 submitted → accepted 로
// 올린다. 제목·메모·자식과 사람이 달리 정한 단계(inprint·published·cancelled 등)는 그대로.
const gfAccSample = { root: mk("root", [
  { id: "nzyk4gd6", title: "PFTF_GFiberCT", kind: "low", status: "submitted", note: "두 겹 메모", children: [mk("nchild01")] },
]), links: [] };
if (!context.__applyGFiberCTAccepted(gfAccSample)) throw new Error("GFiberCT accepted migration did not run");
if (context.__applyGFiberCTAccepted(gfAccSample)) throw new Error("GFiberCT accepted migration is not idempotent");
const gfAcc = findIn(gfAccSample.root, "nzyk4gd6");
if (gfAcc.status !== "accepted") throw new Error(`GFiberCT accepted migration left nzyk4gd6 at ${gfAcc.status}`);
if (gfAcc.title !== "PFTF_GFiberCT" || gfAcc.note !== "두 겹 메모") throw new Error("GFiberCT accepted migration touched title or note");
if (childIds(gfAcc) !== "nchild01") throw new Error("GFiberCT accepted migration touched the children");
const gfAccValidation = context.__validate(gfAccSample);
if (!gfAccValidation.ok) throw new Error(`GFiberCT accepted sample is invalid: ${gfAccValidation.errors[0]}`);
const gfAccRevision = { root: mk("root", [{ id: "nzyk4gd6", title: "PFTF_GFiberCT", kind: "low", status: "revision", children: [] }]), links: [] };
context.__applyGFiberCTAccepted(gfAccRevision);
if (findIn(gfAccRevision.root, "nzyk4gd6").status !== "accepted") throw new Error("GFiberCT accepted migration skipped a revision stage");
const gfAccHand = { root: mk("root", [{ id: "nzyk4gd6", title: "PFTF_GFiberCT", kind: "low", status: "published", children: [] }]), links: [] };
context.__applyGFiberCTAccepted(gfAccHand);
if (findIn(gfAccHand.root, "nzyk4gd6").status !== "published") throw new Error("GFiberCT accepted migration rewound a later stage");
const gfAccNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyGFiberCTAccepted(gfAccNoNode)) throw new Error("GFiberCT accepted migration must still stamp its version without the node");
if (childIds(gfAccNoNode.root) !== "n0llvuh1") throw new Error("GFiberCT accepted migration touched a document without the node");

// 2026-11-12: TSE_SEM1_Bezier 게재가(한국복합재료학회지 S-26-0085, 수정본 11-12). 문서의 nuzx6yz7 단계를 submitted → accepted 로
// 올린다. 제목·메모·자식과 사람이 달리 정한 단계(inprint·published·cancelled 등), 이웃 트랙 n9ccnpv1(Tensor)은 그대로.
const bzAccSample = { root: mk("root", [
  { id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "submitted", note: "두 겹 메모", children: [mk("nchild02")] },
  { id: "n9ccnpv1", title: "TSE_SEM2_Tensor", kind: "low", status: "accepted", children: [] },
]), links: [] };
if (!context.__applyBezierAccepted(bzAccSample)) throw new Error("Bezier accepted migration did not run");
if (context.__applyBezierAccepted(bzAccSample)) throw new Error("Bezier accepted migration is not idempotent");
const bzAcc = findIn(bzAccSample.root, "nuzx6yz7");
if (bzAcc.status !== "accepted") throw new Error(`Bezier accepted migration left nuzx6yz7 at ${bzAcc.status}`);
if (bzAcc.title !== "TSE_SEM1_Bezier" || bzAcc.note !== "두 겹 메모") throw new Error("Bezier accepted migration touched title or note");
if (childIds(bzAcc) !== "nchild02") throw new Error("Bezier accepted migration touched the children");
if (findIn(bzAccSample.root, "n9ccnpv1").status !== "accepted") throw new Error("Bezier accepted migration touched TSE_SEM2_Tensor");
const bzAccValidation = context.__validate(bzAccSample);
if (!bzAccValidation.ok) throw new Error(`Bezier accepted sample is invalid: ${bzAccValidation.errors[0]}`);
const bzAccRevision = { root: mk("root", [{ id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "revision", children: [] }]), links: [] };
context.__applyBezierAccepted(bzAccRevision);
if (findIn(bzAccRevision.root, "nuzx6yz7").status !== "accepted") throw new Error("Bezier accepted migration skipped a revision stage");
const bzAccHand = { root: mk("root", [{ id: "nuzx6yz7", title: "TSE_SEM1_Bezier", kind: "low", status: "published", children: [] }]), links: [] };
context.__applyBezierAccepted(bzAccHand);
if (findIn(bzAccHand.root, "nuzx6yz7").status !== "published") throw new Error("Bezier accepted migration rewound a later stage");
const bzAccNoNode = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyBezierAccepted(bzAccNoNode)) throw new Error("Bezier accepted migration must still stamp its version without the node");
if (childIds(bzAccNoNode.root) !== "n0llvuh1") throw new Error("Bezier accepted migration touched a document without the node");

// 2026-11-14: cfmsSXJacobian 신설 — cfmsDrape(nptj5211) 밑 끝에 ToDo 노드 하나. 부모의 필드·자식·접힘과 관계선은 그대로,
// 이미 있는 노드는 건드리지 않고, 부모가 없으면 Drape 가지 → root 순으로 물러나되 버전 도장은 찍는다.
const sxjSample = { root: mk("root", [
  { id: "hull_drape", title: "Drape", kind: "group", children: [
    { id: "nptj5211", title: "cfmsDrape", kind: "none", status: "draft", note: "엔진 메모", collapsed: false,
      children: [mk("njkskwe4")] },
  ] },
]), links: [{ from: "nptj5211", to: "njkskwe4", label: "integrated M1", type: "engine" }] };
if (!context.__applySXJacobian(sxjSample)) throw new Error("SXJacobian migration did not run");
if (context.__applySXJacobian(sxjSample)) throw new Error("SXJacobian migration is not idempotent");
const sxjParent = findIn(sxjSample.root, "nptj5211");
if (childIds(sxjParent) !== "njkskwe4,cfmsSXJacobian") throw new Error(`SXJacobian migration put the node in the wrong place: ${childIds(sxjParent)}`);
if (sxjParent.title !== "cfmsDrape" || sxjParent.kind !== "none" || sxjParent.status !== "draft" || sxjParent.note !== "엔진 메모" || sxjParent.collapsed !== false) throw new Error("SXJacobian migration changed the parent");
if (sxjSample.links.length !== 1) throw new Error("SXJacobian migration touched the links");
const sxjNode = findIn(sxjSample.root, "cfmsSXJacobian");
if (sxjNode.kind !== "todo" || sxjNode.status !== "draft" || sxjNode.title !== "cfmsSXJacobian"
  || sxjNode.url !== "https://github.com/cfms-lab/cfmsSXJacobian_dev" || sxjNode.projectPath !== "D:\\__CFMS_Projects\\cfmsSXJacobian_dev") throw new Error("SXJacobian node has the wrong fields");
if (/GO|PASS|FAIL|L[0-9]/.test(`${sxjNode.brief} ${sxjNode.note}`)) throw new Error("SXJacobian node leaks gate verdicts onto the public page");
const sxjValidation = context.__validate(sxjSample);
if (!sxjValidation.ok) throw new Error(`SXJacobian sample is invalid: ${sxjValidation.errors[0]}`);
const sxjHand = { root: mk("root", [
  { id: "nptj5211", title: "cfmsDrape", kind: "none", children: [
    { id: "cfmsSXJacobian", title: "내가 만든 SXJacobian", kind: "low", status: "submitted", children: [] }] },
]), links: [] };
context.__applySXJacobian(sxjHand);
if (childIds(findIn(sxjHand.root, "nptj5211")) !== "cfmsSXJacobian" || findIn(sxjHand.root, "cfmsSXJacobian").title !== "내가 만든 SXJacobian") throw new Error("SXJacobian migration touched an existing node");
const sxjNoEngine = { root: mk("root", [{ id: "hull_drape", title: "Drape", kind: "group", children: [mk("nf18t2n5")] }]), links: [] };
context.__applySXJacobian(sxjNoEngine);
if (childIds(findIn(sxjNoEngine.root, "hull_drape")) !== "nf18t2n5,cfmsSXJacobian") throw new Error("SXJacobian migration did not fall back to the Drape branch");
const sxjBare = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applySXJacobian(sxjBare)) throw new Error("SXJacobian migration must still stamp its version without the engine node");
if (childIds(sxjBare.root) !== "n0llvuh1,cfmsSXJacobian") throw new Error("SXJacobian migration did not fall back to the root");

// 2026-11-21: SFTF_DrapeOverprint 신설 — Physics-AI 가지의 SFTF_ActiveOverprint(n7hixqe5) 첫 자식. 부모의 필드·자식·접힘과
// 관계선은 그대로, 이미 있는 노드는 건드리지 않고, 부모가 없으면 Physics-AI 가지 → root 순으로 물러나되 버전 도장은 찍는다.
const dopSample = { root: mk("root", [
  { id: "hull_physics_ai", title: "Physics-AI", kind: "group", children: [
    { id: "nkbfa3m1", title: "SFTF_DynamicTargetSearch", kind: "todo", status: "blocked", children: [
      { id: "n7hixqe5", title: "SFTF_ActiveOverprint", kind: "todo", status: "blocked", note: "AO 메모", collapsed: false,
        children: [mk("nkj1hir1"), mk("nr8ssdt1")] },
    ] },
  ] },
]), links: [{ from: "nkbfa3m1", to: "n7hixqe5", label: "계보", type: "engine" }] };
if (!context.__applyDrapeOverprint(dopSample)) throw new Error("DrapeOverprint migration did not run");
if (context.__applyDrapeOverprint(dopSample)) throw new Error("DrapeOverprint migration is not idempotent");
const dopParent = findIn(dopSample.root, "n7hixqe5");
if (childIds(dopParent) !== "SFTF_DrapeOverprint,nkj1hir1,nr8ssdt1") throw new Error(`DrapeOverprint migration put the node in the wrong place: ${childIds(dopParent)}`);
if (dopParent.title !== "SFTF_ActiveOverprint" || dopParent.kind !== "todo" || dopParent.status !== "blocked" || dopParent.note !== "AO 메모" || dopParent.collapsed !== false) throw new Error("DrapeOverprint migration changed the parent");
if (dopSample.links.length !== 1) throw new Error("DrapeOverprint migration touched the links");
const dopNode = findIn(dopSample.root, "SFTF_DrapeOverprint");
if (dopNode.kind !== "low" || dopNode.status !== "submitted" || dopNode.title !== "SFTF_DrapeOverprint"
  || dopNode.url !== "https://github.com/cfms-lab/SFTF_DrapeOverprint_dev" || dopNode.projectPath !== "D:\\__SFTF_Projects(2026)\\SFTF_DrapeOverprint_dev") throw new Error("DrapeOverprint node has the wrong fields");
if (/리젝|reject|심사자|reviewer/i.test(`${dopNode.brief} ${dopNode.note || ""}`)) throw new Error("DrapeOverprint node leaks review details onto the public page");
const dopValidation = context.__validate(dopSample);
if (!dopValidation.ok) throw new Error(`DrapeOverprint sample is invalid: ${dopValidation.errors[0]}`);
const dopHand = { root: mk("root", [
  { id: "n7hixqe5", title: "SFTF_ActiveOverprint", kind: "todo", children: [
    { id: "SFTF_DrapeOverprint", title: "내가 만든 DrapeOverprint", kind: "high", status: "accepted", children: [] }] },
]), links: [] };
context.__applyDrapeOverprint(dopHand);
if (childIds(findIn(dopHand.root, "n7hixqe5")) !== "SFTF_DrapeOverprint" || findIn(dopHand.root, "SFTF_DrapeOverprint").title !== "내가 만든 DrapeOverprint") throw new Error("DrapeOverprint migration touched an existing node");
const dopNoAO = { root: mk("root", [{ id: "hull_physics_ai", title: "Physics-AI", kind: "group", children: [mk("nkbfa3m1")] }]), links: [] };
context.__applyDrapeOverprint(dopNoAO);
if (childIds(findIn(dopNoAO.root, "hull_physics_ai")) !== "nkbfa3m1,SFTF_DrapeOverprint") throw new Error("DrapeOverprint migration did not fall back to the Physics-AI branch");
const dopBare = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyDrapeOverprint(dopBare)) throw new Error("DrapeOverprint migration must still stamp its version without the parent");
if (childIds(dopBare.root) !== "n0llvuh1,SFTF_DrapeOverprint") throw new Error("DrapeOverprint migration did not fall back to the root");
// 2026-11-21 b: 미인도 프로젝트(cfmsdrape) → SFTF_DrapeOverprint 「착장 형상」 관계선. 두 끝이 다 있을 때만, 한 번만, 어느 방향이든
// 같은 쌍이 있으면 더하지 않는다. 첫 판 도장('2026-11-21')이 찍힌 문서에서는 선만 더하고 노드를 겹치지 않는다.
const dopMiindo = () => ({ id: "cfmsdrape", title: "미인도 프로젝트", kind: "none", children: [mk("nptj5211")] });
const dopLinkSample = { root: mk("root", [
  { id: "hull_drape", title: "Drape", kind: "group", children: [dopMiindo()] },
  { id: "hull_physics_ai", title: "Physics-AI", kind: "group", children: [mk("n7hixqe5")] },
]), links: [{ from: "nptj5211", to: "n7hixqe5", label: "기존 선", type: "engine" }] };
if (!context.__applyDrapeOverprint(dopLinkSample)) throw new Error("DrapeOverprint migration did not run with Miindo present");
if (context.__applyDrapeOverprint(dopLinkSample)) throw new Error("DrapeOverprint link migration is not idempotent");
const dopLinks = dopLinkSample.links.filter((l) => l.from === "cfmsdrape" && l.to === "SFTF_DrapeOverprint");
if (dopLinks.length !== 1 || dopLinks[0].label !== "착장 형상" || dopLinks[0].type !== "engine" || dopLinkSample.links.length !== 2) throw new Error(`DrapeOverprint 착장 형상 link is wrong: ${JSON.stringify(dopLinkSample.links)}`);
const dopLinkValidation = context.__validate(dopLinkSample);
if (!dopLinkValidation.ok) throw new Error(`DrapeOverprint link sample is invalid: ${dopLinkValidation.errors[0]}`);
const dopStamped = { drapeOverprintVersion: "2026-11-21", root: mk("root", [
  dopMiindo(),
  { id: "n7hixqe5", title: "SFTF_ActiveOverprint", kind: "todo", children: [mk("SFTF_DrapeOverprint")] },
]), links: [] };
if (!context.__applyDrapeOverprint(dopStamped)) throw new Error("DrapeOverprint b did not rerun on a document stamped with the first version");
if (childIds(findIn(dopStamped.root, "n7hixqe5")) !== "SFTF_DrapeOverprint" || dopStamped.links.length !== 1) throw new Error("DrapeOverprint b must only add the link on a stamped document");
const dopReverse = { root: mk("root", [dopMiindo(), mk("n7hixqe5")]),
  links: [{ from: "SFTF_DrapeOverprint", to: "cfmsdrape", label: "사용자가 그은 선", type: "engine" }] };
context.__applyDrapeOverprint(dopReverse);
if (dopReverse.links.length !== 1) throw new Error("DrapeOverprint migration duplicated a link the user already drew the other way");
if (dopBare.links.length !== 0 || dopNoAO.links.length !== 0) throw new Error("DrapeOverprint migration drew a link without the Miindo node");

// 2026-12-31: PFTF_OrientCert 설인환 단독 — 은종현 교수님방 아래에서 PFTF(pftf_submission_lane_20260806) 밑 끝으로. 관계선 · 필드는 그대로,
// 사용자가 다른 데로 옮겨 둔 노드는 두고, 메모는 저자 문구만 고치고, 노드가 없어도 도장은 찍고, 한 번만 돈다.
const ocsNode = (note) => ({ id: "PFTF_OrientCert", title: "PFTF_OrientCert", kind: "medium", status: "draft", note, children: [] });
const ocsSample = { root: mk("root", [
  { id: "hull_3dprint", title: "3D프린팅", kind: "group", children: [
    { id: "nqzatnjz", title: "Tomo_SFTF", kind: "high", children: [
      { id: "pftf_submission_lane_20260806", title: "PFTF", kind: "group", collapsed: false, children: [mk("n0llvuh1"), mk("PartialCost")] },
      mk("nafefnc3")] }] },
  { id: "nffg4ou5", title: "은종현 교수님방", kind: "group", children: [
    { id: "nhol0001", title: "SFTF_Holonomy", kind: "medium", children: [
      { id: "nxt5kwi1", title: "SFTF_Composite", kind: "high", children: [
        ocsNode("2026-11-01 통합편 — Computer-Aided Design 예정, 저자 박명진 · 은종현 · 설인환*")] }] }] },
]), links: [{ from: "nafefnc3", to: "PFTF_OrientCert", label: "지지 점수 시험", type: "engine" }] };
if (!context.__applyOrientCertSolo(ocsSample)) throw new Error("OrientCertSolo migration did not run");
if (context.__applyOrientCertSolo(ocsSample)) throw new Error("OrientCertSolo migration is not idempotent");
if (childIds(findIn(ocsSample.root, "pftf_submission_lane_20260806")) !== "n0llvuh1,PartialCost,PFTF_OrientCert") throw new Error(`OrientCertSolo put the node in the wrong place: ${childIds(findIn(ocsSample.root, "pftf_submission_lane_20260806"))}`);
if (childIds(findIn(ocsSample.root, "nxt5kwi1")) !== "") throw new Error("OrientCertSolo left the node under SFTF_Composite");
if (ocsSample.links.length !== 1 || ocsSample.links[0].from !== "nafefnc3" || ocsSample.links[0].to !== "PFTF_OrientCert") throw new Error(`OrientCertSolo touched the links: ${JSON.stringify(ocsSample.links)}`);
const ocsMoved = findIn(ocsSample.root, "PFTF_OrientCert");
if (ocsMoved.note !== "2026-11-01 통합편 — Computer-Aided Design 예정, 저자 설인환 단독(2026-12-31~)" || ocsMoved.kind !== "medium" || ocsMoved.status !== "draft") throw new Error(`OrientCertSolo changed the wrong fields: ${JSON.stringify(ocsMoved)}`);
if (findIn(ocsSample.root, "pftf_submission_lane_20260806").collapsed !== false) throw new Error("OrientCertSolo changed the PFTF fold");
const ocsValidation = context.__validate(ocsSample);
if (!ocsValidation.ok) throw new Error(`OrientCertSolo sample is invalid: ${ocsValidation.errors[0]}`);
const ocsHand = { root: mk("root", [
  { id: "pftf_submission_lane_20260806", title: "PFTF", kind: "group", children: [mk("PartialCost")] },
  { id: "nffg4ou5", title: "은종현 교수님방", kind: "group", children: [mk("nxt5kwi1")] },
  { id: "np282z71", title: "기타", kind: "group", children: [ocsNode("내 메모")] },
]), links: [] };
if (!context.__applyOrientCertSolo(ocsHand)) throw new Error("OrientCertSolo must still stamp a document where the user moved the node");
if (childIds(findIn(ocsHand.root, "np282z71")) !== "PFTF_OrientCert" || childIds(findIn(ocsHand.root, "pftf_submission_lane_20260806")) !== "PartialCost"
  || findIn(ocsHand.root, "PFTF_OrientCert").note !== "내 메모") throw new Error("OrientCertSolo moved a node the user had already placed");
const ocsBare = { root: mk("root", [mk("n0llvuh1")]), links: [] };
if (!context.__applyOrientCertSolo(ocsBare) || ocsBare.orientCertSoloVersion !== "2026-12-31" || childIds(ocsBare.root) !== "n0llvuh1") throw new Error("OrientCertSolo must only stamp a document without the node");

// 2026-11-06: 진도 아이콘 색 = graph.html 노드 색(등급). 단계색으로 되돌아가거나 팔레트가 갈라지면 여기서 잡는다.
const graphForIcons = readFileSync(new URL("../graph.html", import.meta.url), "utf8");
const graphConst = (name) => {
  const found = graphForIcons.match(new RegExp(`const ${name} = (\\{[^\\n]*?\\});`));
  if (!found) throw new Error(`graph.html has no ${name}`);
  return JSON.parse(found[1]);
};
const graphFill = graphConst("QUALITY_COLORS");
const graphBorder = graphConst("QUALITY_BORDERS");
const sourceOf = (source, pattern, what) => {
  const found = source.match(pattern);
  if (!found) throw new Error(`cannot find ${what}`);
  return found[0];
};
// 2026-11-21: 아이콘 규칙(단계표 · pieInk · 깜빡임 · SVG 기하)은 stages.js 한 곳이다 — graph · portfolio · upjuk 도 같은 파일을 읽는다.
if (!html.includes('<script src="stages.js"></script>')) throw new Error("mindmap.html must load stages.js");
if (/const BLINK_STAGES=|const BLINK_T_SLOW=|const PROGRESS=\{/.test(html)) throw new Error("mindmap.html has its own stage table or blink rules again — they live in stages.js");
const sharedStagesContext = {};
runInNewContext(readFileSync(new URL("../stages.js", import.meta.url), "utf8"), sharedStagesContext);
const SHARED_STAGES = sharedStagesContext.CFMS_STAGES;
if (!SHARED_STAGES) throw new Error("stages.js did not define CFMS_STAGES");
const iconColors = runInNewContext(
  `const INK="#0b0b0b";const STAGES=globalThis.__S;${sourceOf(html, /const KIND=\{[\s\S]*?\n\};/, "mindmap.html KIND")}\n${sourceOf(html, /function progInk\(kind\)\{[\s\S]*?\n\}/, "mindmap.html progInk")}\n({KIND, progInk});`,
  { __S: SHARED_STAGES },
);
const kindGrades = { group: "그룹", none: "등급 없음", high: "상", medium: "중", low: "하", todo: "ToDo", closed: "Closed" };
for (const [kind, grade] of Object.entries(kindGrades)) {
  const entry = iconColors.KIND[kind];
  if (entry.fill !== graphFill[grade]) throw new Error(`mindmap KIND.${kind}.fill ${entry.fill} differs from graph ${grade} ${graphFill[grade]}`);
  if (entry.stroke !== graphBorder[grade]) throw new Error(`mindmap KIND.${kind}.stroke ${entry.stroke} differs from graph ${grade} ${graphBorder[grade]}`);
  const ink = SHARED_STAGES.pieInk(graphFill[grade], graphBorder[grade]);
  if (iconColors.progInk(kind) !== ink) throw new Error(`mindmap progress icon for ${kind} is ${iconColors.progInk(kind)}, graph draws ${ink}`);
}
if (!html.includes("progIcon(nodeStage(n), 22, titleY-4.5, progInk(n.kind),")) throw new Error("mindmap node icons must use the grade colour (progInk) and the table stage (nodeStage)");

// 2026-11-21 (사용자 지시 — 투고 현황 아이콘 현행화): 진도 아이콘 어휘·모양 = stages.js 의 PIE(graph 노드 파이와 같은 표).
// PROGRESS 는 그 표를 옮긴 것이다 — 옮기다 단계가 빠지거나 모양(채움·점·⛔·✕)이 갈라지면 여기서 잡는다.
const graphStagePie = SHARED_STAGES.PIE;
const progressSrc = sourceOf(html, /const PROGRESS=\(function\(\)\{[\s\S]*?\n\}\)\(\);/, "mindmap.html PROGRESS");
const legacySrc = sourceOf(html, /const LEGACY_STATUS=\{[^\n]*\};/, "mindmap.html LEGACY_STATUS");
const stageSrc = sourceOf(html, /const TABLE_STAGE=new Map\(\);[\s\S]*?const isPaperNode=[^\n]*\n/, "mindmap.html TABLE_STAGE … isPaperNode");
const hasProgSrc = sourceOf(html, /function hasProg\(n\)\{[\s\S]*?\n\}/, "mindmap.html hasProg");
const progRadiusSrc = sourceOf(html, /const PROG_R_MAX=[\s\S]*?function progRadius\(status\)\{[\s\S]*?\n\}/, "mindmap.html PROG_R_* … progRadius");
const progIconSrc = sourceOf(html, /function progIcon\(status, cx, cy, color, checkColor, outline\)\{[\s\S]*?\n\}/, "mindmap.html progIcon");
const mm = runInNewContext(`const STAGES=globalThis.__S;\n${legacySrc}\nconst progStatus=st=>LEGACY_STATUS[st]||st;\n${progressSrc}\n${stageSrc}\n${hasProgSrc}\n${progRadiusSrc}\n${progIconSrc}\n({PROGRESS, progStatus, TABLE_STAGE, PAPER_NODE_IDS, nodeStage, hasProg, progRadius, progIcon});`,
  { __S: SHARED_STAGES });
// 범례 순서 = 진도가 낮은 것부터(같은 진도는 stages.js 순서 — 미정 · 보류 · 취소), idea 는 미정으로 접혀 따로 없다.
const wantLegend = "undecided,blocked,cancelled,draft,submitted,revision,revision2,accepted,inprint,published";
if (Object.keys(mm.PROGRESS).join(",") !== wantLegend) throw new Error(`mindmap PROGRESS order is ${Object.keys(mm.PROGRESS).join(",")}, expected ${wantLegend}`);
// 노드 아이콘: 깜빡이는 단계만 pie-anim 이고, 주기는 stages.js 다. 크기 사다리(출판 9 · 보류 4 · 투고 4.5)는 그대로다.
for (const stage of Object.keys(mm.PROGRESS)) {
  const icon = mm.progIcon(stage, 22, 10, "#e02020", "#ffffff", "#ffffff");
  if (!icon.startsWith("<g") || !icon.includes('fill="#e02020"') && !icon.includes('stroke="#e02020"')) throw new Error(`mindmap icon for ${stage} is not drawn: ${icon}`);
  const blinking = icon.startsWith('<g class="pie-anim"');
  if (blinking !== SHARED_STAGES.blinks(stage)) throw new Error(`mindmap icon for ${stage} blink=${blinking}, stages.js says ${SHARED_STAGES.blinks(stage)}`);
  if (blinking && !icon.includes(`animation-duration:${SHARED_STAGES.blinkPeriod(stage)}ms`)) throw new Error(`mindmap blink period for ${stage} differs from stages.js`);
}
if (mm.progRadius("published") !== 9 || mm.progRadius("blocked") !== 4 || mm.progRadius("submitted") !== 4.5 || mm.progRadius("draft") !== 4) throw new Error("mindmap icon size ladder changed");
if (mm.progIcon("submit", 0, 0, "#000", "#fff") !== mm.progIcon("submitted", 0, 0, "#000", "#fff")) throw new Error("legacy 'submit' must draw like submitted");
if (mm.progIcon("idea", 0, 0, "#000", "#fff") !== mm.progIcon("undecided", 0, 0, "#000", "#fff")) throw new Error("idea must draw like undecided in the mindmap");
const shapeOf = (s) => s.done ? "done" : s.xx ? "xx" : s.x ? "x" : s.dot ? "dot"
  : (s.fill ?? s.frac) ? `pie:${Number(s.fill ?? s.frac).toFixed(4)}` : "empty";
for (const [stage, pie] of Object.entries(graphStagePie)) {
  const mine = mm.PROGRESS[mm.progStatus(stage)];
  if (!mine) throw new Error(`mindmap has no progress icon for graph stage ${stage}`);
  if (shapeOf(mine) !== shapeOf(pie)) throw new Error(`mindmap icon for ${stage} is ${shapeOf(mine)}, graph draws ${shapeOf(pie)}`);
  if (!pie.done && !pie.x && !pie.xx && (pie.frac || 0) > 0 && mine.frac !== pie.frac) throw new Error(`mindmap frac for ${stage} is ${mine.frac}, graph ${pie.frac}`);
}
for (const stage of Object.keys(mm.PROGRESS)) {
  if (!graphStagePie[stage]) throw new Error(`mindmap draws ${stage} but graph STAGE_PIE has no such stage`);
}
// 초고·미정·취소는 논문 노드에만, 투고 뒤 단계는 늘. 아이콘 단계는 접지 않은 표 단계다.
mm.PAPER_NODE_IDS.add("PartialCost");
mm.TABLE_STAGE.set("n2dzarb3", "revision2");
mm.TABLE_STAGE.set("nptj5211", "undecided");
mm.TABLE_STAGE.set("ideaPaper", "idea");
mm.PAPER_NODE_IDS.add("nptj5211");
mm.PAPER_NODE_IDS.add("ideaPaper");
const gateCases = [
  [{ id: "ncdfshf2", kind: "todo", status: "draft" }, false, "draft"],          // 부품 노드(볼트 노트 없음)
  [{ id: "PartialCost", kind: "medium", status: "draft" }, true, "draft"],      // 논문 노드
  [{ id: "nggbas52", kind: "medium", status: "draft" }, true, "draft"],         // 손 SQL 트랙(SEM3)
  [{ id: "n2dzarb3", kind: "high", status: "submitted" }, true, "revision2"],   // status 는 접혀도 아이콘은 2차 수정
  [{ id: "nptj5211", kind: "none", status: "draft" }, true, "undecided"],       // 미정은 빈 원
  [{ id: "ideaPaper", kind: "todo", status: "draft" }, true, "undecided"],      // idea 는 미정 모양
  [{ id: "loose", kind: "todo", status: "submitted" }, true, "submitted"],      // 표 없이도 투고 뒤 단계는 그린다
  [{ id: "nzk1z3i1x", kind: "todo", status: "cancelled" }, false, "cancelled"], // 논문 아닌 취소는 그리지 않는다
  [{ id: "grp", kind: "group", status: "published" }, false, "published"],     // 그룹은 늘 뺀다
];
for (const [node, want, stage] of gateCases) {
  if (mm.nodeStage(node) !== stage) throw new Error(`nodeStage(${node.id}) is ${mm.nodeStage(node)}, expected ${stage}`);
  if (mm.hasProg(node) !== want) throw new Error(`hasProg(${node.id}) is ${mm.hasProg(node)}, expected ${want}`);
}
if (!html.includes("if(r.stage)TABLE_STAGE.set(node.id,r.stage); else TABLE_STAGE.delete(node.id);")
  || !html.includes("if(r.vault_note)PAPER_NODE_IDS.add(node.id);")) {
  throw new Error("overlayFromTable must record the table stage and vault-backed paper nodes for the icons");
}
if (/PROG_GREEN|PROG_YELLOW|PROG_RED|progColor/.test(html)) throw new Error("mindmap.html still has stage colours for progress icons");

// 표에서 노드 붙이기 (2026-11-21, 3단계). 부모 칸(node_parent)이 있는 행만, 부모 밑(없으면 같은 이름의 최상위 가지 밑)에 붙이고,
// 지운 노드(문서 dismissedTableNodes · 씨앗 목록)와 이미 있는 노드는 건너뛴다. 부모도 새 노드면 부모부터.
{
  const mk = (id, title, children = []) => ({ id, title, kind: "todo", status: "draft", children });
  const doc = {
    root: mk("root", "root", [
      mk("hull_physics_ai", "Physics-AI", [mk("n7hixqe5", "SFTF_ActiveOverprint")]),
      mk("nffg4ou5", "은종현 교수님방", [mk("nro9xxxx", "SFTF_Composite")]),
      mk("SFTF_DrapeOverprint", "SFTF_DrapeOverprint"),
    ]),
    links: [],
    dismissedTableNodes: ["ZZ_Gone"],
  };
  const rows = [
    { id: "SFTF_ActiveOverprint", mindmap_id: "n7hixqe5", grade: "ToDo", stage: "blocked" },
    { id: "ZZ_Grand", mindmap_id: "ZZ_Grand", grade: "하", stage: "draft", node_parent: "ZZ_Child" },       // 부모가 같은 묶음의 새 노드
    { id: "ZZ_Child", mindmap_id: "ZZ_Child", vault_note: "ZZ_Child", grade: "중", stage: "submitted", brief: "소개",
      url: "https://example.org/r", project_path: "D:/x", node_parent: "SFTF_ActiveOverprint", node_hull: "Physics-AI" },
    { id: "ZZ_Hull", mindmap_id: "ZZ_Hull", grade: "하", stage: "draft", node_parent: "Nope", node_hull: "은종현 교수님" },
    { id: "ZZ_Lost", mindmap_id: "ZZ_Lost", grade: "하", stage: "draft", node_parent: "Nope" },
    { id: "ZZ_Gone", mindmap_id: "ZZ_Gone", grade: "하", stage: "draft", node_parent: "SFTF_ActiveOverprint" },
    { id: "SFTF_HeatMethod", mindmap_id: "nro5uca3", grade: "ToDo", stage: "blocked", node_parent: "SFTF_Composite" },   // 씨앗
    { id: "SFTF_DrapeOverprint", mindmap_id: "SFTF_DrapeOverprint", grade: "하", stage: "revision", node_parent: "SFTF_ActiveOverprint" },
    { id: "ZZ_NoParent", mindmap_id: "ZZ_NoParent", grade: "하", stage: "draft" },
  ];
  const kinds = { 상: "high", 중: "medium", 하: "low" };
  const opts = { kindOf: (r) => kinds[r.grade] || "todo", statusOf: (r) => (r.stage === "submitted" ? "submitted" : "draft") };
  const added = context.__attachTableNodes(doc, rows, opts);
  if (added.join(",") !== "ZZ_Child,ZZ_Grand,ZZ_Hull") throw new Error(`attachTableNodes added ${added.join(",")}`);
  const find = (id) => { let hit = null, parent = null; const visit = (n, p) => { if (n.id === id) { hit = n; parent = p; } (n.children || []).forEach((c) => visit(c, n)); }; visit(doc.root, null); return { hit, parent }; };
  const child = find("ZZ_Child");
  if (child.parent.id !== "n7hixqe5" || child.hit.kind !== "medium" || child.hit.status !== "submitted" || !child.hit.fromTable
    || child.hit.brief !== "소개" || child.hit.url !== "https://example.org/r" || child.hit.projectPath !== "D:/x" || child.hit.title !== "ZZ_Child") {
    throw new Error("attachTableNodes put ZZ_Child in the wrong place or with the wrong fields");
  }
  if (find("ZZ_Grand").parent.id !== "ZZ_Child") throw new Error("attachTableNodes did not chain a child under a new parent");
  if (find("ZZ_Hull").parent.id !== "nffg4ou5") throw new Error("attachTableNodes did not fall back to the hull branch");
  for (const id of ["ZZ_Lost", "ZZ_Gone", "nro5uca3", "ZZ_NoParent"]) if (find(id).hit) throw new Error(`attachTableNodes attached ${id}`);
  let dop = 0; const count = (n) => { if (n.id === "SFTF_DrapeOverprint") dop++; (n.children || []).forEach(count); }; count(doc.root);
  if (dop !== 1) throw new Error("attachTableNodes duplicated a node that was already in the document");
  if (context.__attachTableNodes(doc, rows, opts).length) throw new Error("attachTableNodes is not idempotent");
  if (!context.__validate(doc).ok) throw new Error("attachTableNodes produced an invalid document");
  if (!context.__SEED.includes("SFTF_HeatMethod") || !context.__SEED.includes("nro5uca3")) throw new Error("seed dismissed list lost SFTF_HeatMethod");
  // 지운 것 기억
  const d2 = { root: mk("root", "root") };
  if (context.__rememberDismissed(d2, ["A", "B", "A"]) !== 2 || d2.dismissedTableNodes.join(",") !== "A,B") throw new Error("rememberDismissed");
  if (context.__rememberDismissed(d2, ["A"]) !== 0) throw new Error("rememberDismissed is not idempotent");
}
if (!html.includes("const attached=attachTableNodes(DATA,rows,{kindOf:r=>GRADE_TO_KIND[r.grade]||'todo',statusOf:r=>STAGE_TO_NODE[r.stage]||'draft'});")) {
  throw new Error("overlayFromTable must attach table nodes before overlaying");
}
if (!html.includes("if(tableIds.length&&rememberDismissed(DATA,tableIds))")) throw new Error("del() must remember deleted table nodes");

const sampleValidation = context.__validate(sample);
if (!sampleValidation.ok) throw new Error(`migrated sample is invalid: ${sampleValidation.errors[0]}`);
console.log(`mindmap.html OK (${scripts.length} inline scripts, ${Object.keys(expectedVaultGrades).length} vault grades)`);
