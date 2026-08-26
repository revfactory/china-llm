---
name: china-llm-site
description: "중국 LLM 조사부터 한국어 설명 웹페이지 제작·GitHub Pages 배포까지 전체 과정을 조율하는 오케스트레이터. 중국 LLM 조사해줘, 중국 AI 모델 정리, DeepSeek·Qwen·Kimi·GLM 조사, 중국 LLM 발전 요인 분석, 기술 차별성 정리, 조사 결과로 웹페이지 만들기, 인터랙티브 사이트 제작, github pages 에 올리기 요청 시 반드시 이 스킬을 사용할 것. 후속 작업에도 사용한다 — 다시 실행, 재실행, 업데이트, 최신 모델 추가, 내용 보완, 섹션 수정, 이미지 교체, 원고만 다시, 조사만 다시, 사이트 디자인 개선, 배포 갱신, 이전 결과 기반 개선 요청이 여기 해당한다. 한글이 어색하다·안 읽힌다·딱딱하다·자연스럽게 다시 써 달라는 지적도 여기서 처리한다."
---

# 중국 LLM 조사·웹페이지 오케스트레이터

조사한 사실이 한 문장도 근거를 잃지 않고 웹페이지까지 도달하게 만드는 것이 이 하네스의 목적이다. 그래서 모든 단계가 팩트카드 ID로 이어져 있다.

## 실행 모드: 하이브리드

| Phase | 모드 | 이유 |
|-------|------|------|
| 0 컨텍스트 확인 | 인라인 | 초기/부분/새 실행 판별 |
| 1 정찰 | 인라인 | 조사 축 목록을 확정해야 워크플로우 스크립트가 단순해진다 |
| 2 조사 + 검증 | **워크플로우** | 축 목록이 사전 확정되고 검증 기준이 코드로 표현된다 |
| 3 서사 설계 | 서브에이전트 1 | 전체를 한 컨텍스트에서 읽고 순서를 정해야 한다 |
| 4 원고 + 이미지 | 서브에이전트 병렬 | 서로 독립. 이미지는 생성 시간이 길어 먼저 띄운다 |
| 5 구현 | 서브에이전트 1 | 원고와 이미지가 모두 있어야 시작할 수 있다 |
| 6 검수 → 수정 | 서브에이전트 루프 | 발견 수가 미리 정해지지 않는다 |
| 7 배포 | 서브에이전트 1 | 사용자 확인이 앞에 붙는 기계적 절차 |

Phase 2가 `Workflow` 도구를 쓴다. 사용자가 이 스킬을 트리거한 것이 옵트인에 해당한다. **기본 규모는 13개 에이전트로 절제한다.** 사용자가 "철저히", "전수", "빠짐없이"를 요청했을 때만 축과 검증자를 늘린다.

## 에이전트 구성

| 에이전트 | 모델 | 담당 | 스킬 |
|---------|------|------|------|
| `cn-llm-scout` | sonnet | 모델 카탈로그 수집 (축 A·B·C) | `cn-llm-research` |
| `cn-llm-analyst` | opus | 발전 요인·기술·전망 분석 (축 D·E·F) | `cn-llm-research` |
| `fact-verifier` | opus | 축별 적대적 검증 | `cn-llm-research` |
| `narrative-architect` | fable | 사이트 구성 설계 | `explainer-korean` |
| `korean-writer` | opus | 섹션 원고 | `korean`, `explainer-korean` |
| `visual-director` | opus | 이미지 기획·생성 | `visual-assets`, `codex-image` |
| `web-builder` | opus | 사이트 구현 | `interactive-web` |
| `qa-inspector` | opus | 검수 | `site-qa` |
| `korean-polisher` | sonnet | 원고 문장 호흡 다듬기 | `korean-polish`, `codex-cli` |
| `deploy-operator` | sonnet | 배포 | `gh-pages-deploy` |

## 작업 공간

```
_workspace/
├── run_meta.json              # runId, 실행 시각, 단계별 상태
├── 10_research/{축ID}_scout.json
├── 11_analysis/{축ID}_analysis.json
├── 12_verified/verified_facts.json, refuted.json
├── 20_design/site_spec.json, site_spec.md
├── 21_copy/{section_id}.md
├── 22_polished/{section_id}.md, _report.json
├── 30_visual/art_direction.md, prompts.json, manifest.json, raw/
├── 40_qa/qa_report_{n}.json
└── 50_deploy/deploy_log.md
site/                          # 최종 산출물. 이것만 배포된다
```

`_workspace/`는 지우지 않는다. 사후에 "이 숫자 어디서 왔지"를 추적할 유일한 경로다.

---

## Phase 0 — 컨텍스트 확인

`_workspace/` 존재 여부로 갈린다.

| 상태 | 판단 | 행동 |
|------|------|------|
| 없음 | 초기 실행 | Phase 1부터 |
| 있음 + 부분 수정 요청 | 부분 재실행 | 해당 Phase만. Phase 2 재실행이면 `run_meta.json`의 `runId`로 `resumeFromRunId` 재개 |
| 있음 + 새 주제·새 범위 | 새 실행 | 기존 `_workspace/`를 `_workspace_{날짜}/`로 옮기고 처음부터 |

**부분 재실행 대응표** — 사용자 요청을 이 표로 옮긴다.

| 요청 | 다시 도는 Phase |
|------|----------------|
| "최신 모델 추가해줘" | 2(해당 축만 resume) → 3 → 4 원고 → 5 → 6 |
| "이 문단 더 쉽게" | 4 원고(해당 섹션만) → 5 → 6 |
| "한글이 어색하다·안 읽힌다" | **4.5 윤문** → 5 → 6 |
| "이미지 다시" | 4 이미지(해당 슬롯만) → 5 → 6 |
| "디자인 바꿔줘" | 5 → 6 |
| "다시 배포" | 7 |
| "이 숫자 맞아?" | 2 검증만(해당 카드) |

전체를 다시 돌리지 않는다. 이미 검수를 통과한 산출물을 흔들 이유가 없다.

## Phase 1 — 정찰 (인라인)

워크플로우를 시작하기 전에 축 목록을 확정한다. 형태를 알고 시작해야 스크립트가 단순해진다.

1. 사용자 요청에서 범위를 읽는다 — 기간, 강도("철저히" 여부), 특정 개발사 지정 여부.
2. `cn-llm-research` 스킬의 여섯 축을 기본으로 삼는다. 강도 요청이 있으면 축 B와 E를 쪼개 최대 열 축까지.
3. 오늘 날짜를 `as_of`로 확정한다. 워크플로우 스크립트에서는 `Date.now()`를 쓸 수 없으므로 `args.today`로 주입한다.
4. `_workspace/run_meta.json`을 만든다.

## Phase 2 — 조사 + 검증 (워크플로우)

`Workflow` 도구를 다음 스크립트로 호출한다. 축 목록과 오늘 날짜는 `args`로 넣는다.

```javascript
export const meta = {
  name: 'cn-llm-research-run',
  description: '중국 LLM 을 축별로 조사하고 축마다 적대적 검증을 붙인다',
  phases: [
    { title: '조사', detail: '축별 병렬 수집·분석' },
    { title: '검증', detail: '축별 고위험 주장 반박' },
    { title: '완전성', detail: '빠진 축·미검증 주장 점검' },
  ],
}

const CARDS = { type: 'object', required: ['axis', 'cards'], properties: {
  axis: { type: 'string' },
  cards: { type: 'array', items: { type: 'object',
    required: ['id', 'claim', 'category', 'entity', 'sources', 'confidence', 'as_of'],
    properties: {
      id: { type: 'string' }, claim: { type: 'string' }, category: { type: 'string' },
      entity: { type: 'string' }, model: { type: 'string' }, value: { type: 'string' },
      sources: { type: 'array', items: { type: 'object',
        required: ['url', 'tier'], properties: {
          url: { type: 'string' }, tier: { type: 'string' },
          published: { type: 'string' }, quote: { type: 'string' } } } },
      confidence: { type: 'string' }, as_of: { type: 'string' }, note: { type: 'string' } } } },
  coverage_gaps: { type: 'array', items: { type: 'string' } } } }

const VERDICTS = { type: 'object', required: ['verdicts'], properties: {
  verdicts: { type: 'array', items: { type: 'object',
    required: ['id', 'refuted', 'reason'], properties: {
      id: { type: 'string' }, refuted: { type: 'boolean' }, reason: { type: 'string' },
      corrected_value: { type: 'string' }, residual_risk: { type: 'string' } } } } } }

const GAPS = { type: 'object', required: ['missing'], properties: {
  missing: { type: 'array', items: { type: 'string' } },
  next_queries: { type: 'array', items: { type: 'string' } } } }

// 축별로 조사가 끝나는 즉시 그 축의 검증이 시작된다. 배리어를 두지 않는다.
const results = await pipeline(
  args.axes,
  (ax) => agent(
    `cn-llm-research 스킬의 규격을 따라 축 "${ax.id} — ${ax.name}" 을 조사하라.\n` +
    `범위: ${ax.scope}\n오늘 날짜(as_of): ${args.today}\n` +
    `학습된 기억이 아니라 웹 검색으로 확인하고, 모든 카드에 근거 URL 과 인용 문구를 넣어라.\n` +
    `찾지 못한 대상은 coverage_gaps 에 사유와 함께 반드시 적어라.`,
    { agentType: ax.kind === 'catalog' ? 'cn-llm-scout' : 'cn-llm-analyst',
      label: `조사:${ax.id}`, phase: '조사', schema: CARDS }),
  (res, ax) => {
    if (!res || !res.cards || !res.cards.length) return null
    // 수치·날짜·최상급이 들어간 카드가 틀리기 쉽다. 검증은 여기에 집중한다.
    const risky = res.cards.filter((c) =>
      /\d/.test(c.value || '') || /\d{4}/.test(c.claim) || /최초|최고|유일|처음/.test(c.claim))
    const target = risky.length ? risky : res.cards
    return agent(
      `다음 주장들을 반박하라. 확신이 서지 않으면 refuted=true 로 기울여라.\n` +
      `제시된 URL 을 실제로 열어 인용 문구가 원문과 같은지 확인하라.\n` +
      `${JSON.stringify(target)}`,
      { agentType: 'fact-verifier', label: `검증:${ax.id}`, phase: '검증',
        schema: VERDICTS, effort: 'high' })
      .then((v) => ({ axis: ax.id, cards: res.cards, gaps: res.coverage_gaps || [],
                      verdicts: (v && v.verdicts) || [] }))
  }
)

const alive = results.filter(Boolean)
const dropped = results.length - alive.length
if (dropped) log(`조사 실패로 제외된 축 ${dropped}개 — 보고서에 누락으로 명시할 것`)

const verified = [], refuted = []
for (const r of alive) {
  const byId = {}
  for (const v of r.verdicts) byId[v.id] = v
  for (const c of r.cards) {
    const v = byId[c.id]
    if (v && v.refuted) refuted.push({ ...c, reason: v.reason })
    else verified.push({ ...c, residual_risk: (v && v.residual_risk) || '' })
  }
}
log(`검증 통과 ${verified.length}건 / 기각 ${refuted.length}건`)

phase('완전성')
const critic = await agent(
  `다음은 중국 LLM 조사 결과다. 무엇이 빠졌는지만 답하라 — 안 다룬 개발사, ` +
  `안 돌린 조사 축, 근거 없이 남은 주장, 확인 안 한 출처.\n` +
  `축별 미확인 목록: ${JSON.stringify(alive.map((r) => ({ axis: r.axis, gaps: r.gaps })))}\n` +
  `통과 카드 요약: ${JSON.stringify(verified.slice(0, 80).map((c) => c.claim))}`,
  { label: '완전성비평', phase: '완전성', schema: GAPS })

return { verified, refuted, missing: (critic && critic.missing) || [],
         next_queries: (critic && critic.next_queries) || [], dropped_axes: dropped }
```

**결과 처리**

1. 반환값을 `_workspace/12_verified/verified_facts.json`과 `refuted.json`에 저장한다.
2. `missing`이 비어 있지 않고 사용자가 철저한 조사를 요청했다면, `next_queries`를 축으로 삼아 한 라운드 더 돈다. 두 라운드 연속 새 발견이 없으면 멈춘다.
3. `dropped_axes`와 `missing`은 **최종 보고에 반드시 적는다.** 침묵 절단은 "전부 봤다"로 읽힌다.
4. `runId`를 `run_meta.json`에 기록한다. 부분 재실행 때 `resumeFromRunId`로 쓴다.

**철저한 조사 요청 시** — 축을 열 개로 늘리고, 검증을 축당 한 명에서 세 명(출처·시점·비교 렌즈)으로 늘려 두 표 이상 생존 시 통과로 바꾼다. 규모가 커진다는 점을 사용자에게 먼저 알린다.

## Phase 3 — 서사 설계 (서브에이전트)

```
Agent(subagent_type: "narrative-architect", run_in_background: false,
      prompt: "_workspace/12_verified/verified_facts.json 과 11_analysis/ 를 모두 읽고
               site_spec.json 을 만들어라. 독자는 AI 를 업무에서 접하지만 논문은 읽지 않는 사람이다.
               섹션은 6~9개. 사용자 요구: 스크롤 스토리텔링, 3D 히어로, 슬라이드, 차트 포함.
               출력: _workspace/20_design/site_spec.json 과 site_spec.md")
```

동기 실행으로 부른다. 이 결과가 없으면 다음 단계를 시작할 수 없다.

**받은 뒤 확인할 것** — 섹션 수, 각 섹션의 `fact_ids`가 비어 있지 않은지, `image_list`가 8~12개인지, 인터랙션마다 `purpose`가 적혔는지. 비어 있으면 되돌려 보낸다.

## Phase 4 — 원고 + 이미지 (병렬)

**단일 메시지에서 두 갈래를 함께 띄운다.** 이미지 생성이 훨씬 오래 걸리므로 먼저 시작해야 전체 시간이 줄어든다.

```
Agent(subagent_type: "visual-director",
      prompt: "site_spec.json 의 image_list 로 아트 디렉션을 정하고 codex-image 로 5장씩
               배치 생성한 뒤 최적화까지 마쳐라. 결과는 site/assets/img/ 와 manifest.json.")

Agent(subagent_type: "korean-writer",
      prompt: "site_spec.json 의 섹션 {1~4} 원고를 _workspace/21_copy/ 에 써라.
               korean 스킬과 explainer-korean 스킬을 먼저 읽어라.
               fact_ids 밖의 사실은 쓰지 말고 needs_fact 에 적어라.")

Agent(subagent_type: "korean-writer",
      prompt: "... 섹션 {5~9} ...")
```

원고 집필자를 둘로 나눌 때는 **용어집을 공유시킨다.** 각자 다른 이름으로 같은 개념을 부르면 사이트 전체에서 용어가 갈린다. 첫 번째 집필자의 `glossary`를 두 번째 집필자 프롬프트에 넣는다.

`needs_fact`가 돌아오면 Phase 2를 해당 카드만 부분 재실행한다. 채워 넣지 않는다.

## Phase 4.5 — 윤문 (선택, 서브에이전트)

사용자가 "한글이 어색하다", "안 읽힌다", "딱딱하다"고 지적할 때만 돈다. 초기 실행에서는 건너뛴다.

**먼저 원인을 가른다.** "어색하다"는 원인이 여러 가지고 처방이 다르다.

```bash
python3 .claude/skills/korean-polish/scripts/diagnose.py _workspace/21_copy
```

| 진단 | 처방 |
|------|------|
| 번역투 패턴이 많다 | `korean-writer` 에게 `korean` 스킬로 재작성 지시 |
| 용어가 자리마다 다르다 | `korean-writer` 에게 용어집 재적용 지시 |
| 밀도 과다·리듬 없음·단서 패턴화 | `korean-polisher` 호출 (아래) |

```
Agent(subagent_type: "korean-polisher", run_in_background: false,
      prompt: "_workspace/21_copy/*.md 의 문장 호흡을 다듬어라. korean-polish 스킬을 먼저 읽어라.
               사실·조건·구조는 그대로 두고 호흡만 고친다. 대조 스크립트를 반드시 돌리고
               blocker 가 나온 섹션은 반려하라. 결과는 _workspace/22_polished/ 에.")
```

**통과한 섹션만 반영한다.** `_report.json` 의 `status` 가 `polished` 인 것만 `_workspace/21_copy/` 로 옮기고, 반려된 섹션은 원본을 유지한다. 반려 건수를 최종 보고에 적는다 — 몇 개가 반려됐는지가 이 작업의 신뢰도다.

반영 후에는 **Phase 5(구현)를 다시 돌려야 한다.** 원고가 바뀌었으므로 HTML 의 해당 문단을 교체해야 한다.

## Phase 5 — 구현 (서브에이전트)

```
Agent(subagent_type: "web-builder", run_in_background: false,
      prompt: "site_spec.json, _workspace/21_copy/*.md, 30_visual/manifest.json 으로 site/ 를 만들어라.
               interactive-web 스킬을 먼저 읽어라. vendor_libs.sh 로 라이브러리를 먼저 받아라.
               빌드 도구 없이 그대로 배포되는 정적 사이트여야 한다.")
```

## Phase 6 — 검수 → 수정 루프

```
Agent(subagent_type: "qa-inspector", run_in_background: false,
      prompt: "site/ 를 site_spec.json·21_copy·verified_facts.json·manifest.json 과 대조하라.
               site-qa 스킬의 절차를 따르고 브라우저로 실제 동작까지 확인하라.")
```

발견을 `suggested_owner`별로 묶어 해당 에이전트에게 넘긴다. **수정은 한 번에 한 담당자씩** 보낸다. 여러 에이전트가 같은 파일을 동시에 고치면 서로의 변경을 덮는다.

- blocker가 남아 있으면 배포하지 않는다.
- 같은 발견이 세 번째 재검수까지 남으면 사용자에게 판단을 요청한다.
- 최대 세 번 돌고 멈춘다. 그 이상은 검수자와 구현자의 기준이 다른 것이므로 사람이 정해야 한다.

## Phase 7 — 배포

**먼저 사용자에게 확인받는다.** 저장소 이름, 공개 범위, 새로 만들지 기존 것을 쓸지, 그리고 이 내용이 인터넷에 공개된다는 사실. 확인 전에는 어떤 배포 명령도 실행하지 않는다.

```
Agent(subagent_type: "deploy-operator", run_in_background: false,
      prompt: "gh-pages-deploy 스킬 절차로 site/ 를 배포하라.
               저장소: {확인받은 값}, 공개 범위: {확인받은 값}, 소스 경로: {확인받은 값}.
               predeploy_check.sh 를 먼저 통과시켜라. 공개 주소 접속 확인까지 마쳐라.")
```

## 최종 보고

사용자에게 다음을 함께 전한다.

- 공개 주소
- 조사 규모 — 확인한 개발사 수, 팩트카드 통과/기각 건수, 조사 기준일
- **다루지 못한 것** — 드랍된 축, `missing` 목록, 검수에서 미확인으로 남은 항목
- 남은 발견 — major·minor 중 넘긴 것

빠뜨린 것을 적지 않으면 보고가 "전부 다뤘다"로 읽힌다.

## 에러 핸들링

| 상황 | 대응 |
|------|------|
| `agent type not found` 로 전 축 실패 | 하네스를 만든 직후 같은 세션에서 워크플로우를 돌리면 커스텀 에이전트가 아직 등록되지 않아 전부 실패한다. 에이전트 목록에 9종이 보이는지 확인한 뒤 같은 스크립트로 다시 실행한다. 스크립트 문제가 아니므로 고치지 않는다 |
| 워크플로우의 `agent()` 개별 실패 | `.filter(Boolean)`으로 제외하고 드랍 수를 `log()`. 최종 보고에 누락 명시 |
| 워크플로우 결과가 비어 있음 | 성공으로 읽지 않는다. transcript 디렉토리의 `journal.jsonl`에서 각 에이전트의 실제 반환값을 확인한 뒤 판단 |
| 조사 결과가 축 전체에서 부족 | 섹션을 억지로 채우지 말고 줄이거나 합친다. 사유를 사양서와 보고에 남긴다 |
| 같은 사실에 상충하는 값 | 지우지 않는다. 양쪽을 출처와 함께 남기고 본문에서 "자료마다 다르다"로 서술 |
| 이미지 생성 불가(codex 미로그인 등) | 이미지 없이 진행한다. 프롬프트와 alt 만 산출하고 그 자리를 CSS 로 처리 |
| QA blocker 가 3회 남음 | 배포 중단. 사용자에게 판단 요청 |
| 배포 후 자산 404 | `.nojekyll`과 절대 경로부터 확인. 고치는 것은 `web-builder`가 한다 |

## 테스트 시나리오

**정상 흐름**

1. "중국 LLM 조사해서 웹페이지 만들어줘" → Phase 1에서 여섯 축 확정, `as_of` 주입
2. Phase 2 워크플로우: 조사 6 + 검증 6 + 완전성 1 = 13개 에이전트. 통과 카드 120건 안팎
3. Phase 3에서 7개 섹션 사양 생성 → Phase 4에서 원고 2명 + 이미지 1명 병렬
4. Phase 5 구현 → Phase 6 검수 1회차 blocker 2건 → 수정 → 2회차 통과
5. Phase 7 사용자 확인 후 배포, 공개 주소 접속 확인
6. 결과: `site/` 생성, 공개 URL, `_workspace/` 전체 보존

**에러 흐름**

1. Phase 2에서 축 `C-multimodal` 조사 에이전트가 `null` 반환
2. `.filter(Boolean)`로 제외, `log("조사 실패로 제외된 축 1개")`
3. Phase 3에서 멀티모달 섹션을 빼고 사양을 6개 섹션으로 구성, `coverage_note`에 사유 기록
4. 최종 보고에 "멀티모달·영상 모델 축은 조사 실패로 이번 사이트에서 빠졌습니다"를 명시

## 참고

- `references/트리거-검증.md` — 이 스킬이 불려야 할 요청과 불리면 안 될 요청, 다른 스킬과의 경계
- `cn-llm-research` — 조사 축, 팩트카드 스키마, 출처 등급
- `explainer-korean` — 기술을 쉬운 한국어로 바꾸는 규칙
- `visual-assets` / `interactive-web` / `site-qa` / `gh-pages-deploy` — 각 단계 실행 규격
