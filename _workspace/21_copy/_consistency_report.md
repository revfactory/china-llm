# 원고 일관성 정리 보고

- 작업일: 2026-08-26
- 대상: `_workspace/21_copy/` 원고 9개 (`hero` `timeline` `players` `position` `why` `tech` `chips` `outlook` `method`)
- 근거 지시: `_workspace/20_design/assembly_notes.json` 의 A1 · A4 · A5
- 원칙: 본문 내용은 새로 쓰지 않았다. 표기 통일, 자리표시자 치환, `method` 목록 갱신만 했다.

작업 도중 `chips.md` 가 도착해 함께 정리했다. 아래 수치에는 `chips` 가 포함돼 있다.

> **주의 — `chips.md` 는 정리 도중 집필자가 두 번 덮어썼다.** 07:05:23 저장으로 1차 수정이 통째로 날아가 현재 본문에 다시 적용했고(07:07:06), 그 뒤 추가 저장은 없다. `chips` 에 또 저장이 일어나면 아래 표기 수정 4건을 다시 확인해야 한다: `Z.ai` → `Zhipu AI` 2곳, `화웨이` → `Huawei` 1곳, `China Telecom(中国电信)` → `China Telecom` 1곳.

---

## 1. 중문명 병기 정리 (A1)

페이지 순서 `hero → timeline → players → position → why → tech → chips → outlook → method` 로 훑어 회사별 첫 등장 한 곳만 남겼다.

**병기 66회 → 27회, 중복 39건 제거.** 남은 27곳이 각 회사의 첫 등장이고 회사당 정확히 한 번씩이다.

정리 전 분포는 `timeline` 15 · `players` 30 · `why` 7 · `tech` 6 · `chips` 7 · `outlook` 1 이었다. `players` 는 도입부와 카드 제목에서 같은 회사를 두 번씩 불러 30회가 나왔다.

### 유지 (첫 등장)

| 섹션 | 회사 |
|---|---|
| `timeline` (15) | Zhipu AI(Z.ai, 智谱) · Baichuan AI(百川智能) · Shanghai AI Laboratory(上海人工智能实验室) · Alibaba Qwen(通义千问) · 01.AI(零一万物) · DeepSeek(深度求索) · ByteDance Seed(字节跳动) · Baidu ERNIE(百度文心) · MiniMax(稀宇科技) · Moonshot AI(月之暗面) · StepFun(阶跃星辰) · Tencent Hunyuan(腾讯混元) · Kuaishou Kling(快手可灵) · China Telecom(中国电信) · Ant Group(蚂蚁集团) |
| `players` (5) | Huawei(华为) · Xiaomi(小米) · ModelBest(面壁智能) · Shengshu(Vidu, 生数科技) · BAAI(北京智源) |
| `tech` (1) | Meituan(美团) |
| `chips` (6) | Moore Threads(摩尔线程) · MetaX(沐曦) · Biren(壁仞科技) · Enflame(燧原科技) · Cambricon(寒武纪) · Hygon(海光信息) |

### 제거 (중복 39건)

| 섹션 | 제거한 병기 |
|---|---|
| `players` | DeepSeek · Moonshot AI · Zhipu AI · MiniMax · Alibaba Qwen · ByteDance Seed · Baidu ERNIE · Tencent Hunyuan · Ant Group (도입부·카드 제목) / Huawei · Xiaomi (카드 8 제목, 도입부에 남김) / StepFun · Baichuan AI · Shanghai AI Laboratory · China Telecom · Kuaishou Kling (카드 9·10) |
| `why` | DeepSeek · Zhipu AI · ByteDance Seed · Alibaba Qwen · Xiaomi · Moonshot AI · Baidu ERNIE |
| `tech` | MiniMax · Huawei · Ant Group · Tencent Hunyuan · StepFun |
| `chips` | China Telecom |
| `outlook` | Shanghai AI Laboratory |

`players` 카드 제목에서 중문명을 뺀 것은 한 가지 대가가 있다. 카드는 원래 순서 없이 찾아보라고 만든 자리라 제목만으로 회사가 특정돼야 하는데, 이제 중문명은 `timeline` 에만 있다. 페이지를 위에서 아래로 읽는 독자에게는 문제가 없고, 카드로 바로 뛰는 독자에게만 정보가 하나 준다.

`Zhipu AI` 는 `timeline` 첫 등장에서 `Zhipu AI(Z.ai, 智谱)` 로 두어 `Z.ai` 라는 이름도 여기서 한 번 소개되게 했다. 이후 섹션은 `Zhipu AI` 로 통일했다.

---

## 2. 용어·이름 표기 통일

### 회사·제품 이름

| 고친 곳 | 전 | 후 | 사유 |
|---|---|---|---|
| `players` 카드 2 | Moonshot이 | Moonshot AI가 | 정규화 표기 |
| `outlook` | Moonshot 공식 API | Moonshot AI 공식 API | 정규화 표기 |
| `outlook` | Z.ai의 GLM-5.3 | Zhipu AI의 GLM-5.3 | 정규화 표기 |
| `chips` (2곳) | Z.ai는 | Zhipu AI는 | 정규화 표기 |
| `outlook` (2곳) | 텐센트의 / 텐센트 재량 | Tencent의 / Tencent 재량 | 한 페이지 안에서 음차와 원표기가 섞임 |
| `players` 카드 7 | 바이두는 | Baidu는 | 같음 |
| `chips` (1곳) | 화웨이 | Huawei | 같음 |
| `position` | Alibaba는 | Alibaba Qwen은 | 정규화 표기 |
| `timeline` 5막 | ByteDance Doubao 2.1 Pro | ByteDance Seed Doubao 2.1 Pro | 정규화 표기 |
| `players` 카드 7·8 | **Tencent** / **Baidu** / **Ant** | **Tencent Hunyuan** / **Baidu ERNIE** / **Ant Group** | 카드 안 항목 이름을 정규화 표기에 맞춤 |
| `timeline` 2막 | 두바오 | Doubao(두바오) | 페이지 첫 등장이라 음차를 병기 |
| `why` (2곳) | 두바오 | Doubao | 이후 등장 |

### 개념어

| 고친 곳 | 전 | 후 | 사유 |
|---|---|---|---|
| `timeline` · `why`(2곳) · `method` | 공개 모델 | 오픈 모델 | 같은 대상을 세 이름으로 부름 |
| `outlook` | 파인튜닝하거나 | 미세조정하거나 | `why` 가 미세조정으로 먼저 정의 |
| `players` 카드 9 | 총 2,410억·활성 280억 | 총 2,410억 · 활성 280억 | 다른 카드와 띄어쓰기 통일 |

**`오픈 모델` 과 `오픈웨이트` 는 하나로 합치지 않고 역할을 갈랐다.** 두 말이 원자료에서 서로 다른 것을 센다. `오픈 모델` 은 Epoch AI·허깅페이스가 세는 **단위**(32→337개, 178건)이고, `오픈웨이트` 는 Stanford AI Index 등이 쓰는 **공개 방식·상태**를 가리키는 말이다(폐쇄형 대 오픈웨이트). 셋째 이름이던 `공개 모델` 만 없앴다. 통합 용어집에 두 항목의 구분을 적어 뒀다.

### 추론 — 확인 결과 문제 없음

전체 원고에서 `추론` 은 6회 나오고 **전부 inference(모델을 돌려 답을 내는 일)** 이다.

- `why` "AI 학습·추론용 클라우드" / `tech` "추론당 활성 3% 미만" / `chips` "추론 배포", "추론 프레임워크", "추론에 맞춘 H20 물량"

reasoning 쪽은 어디서도 `추론` 이라 부르지 않는다. `position` 은 `사고 강도(reasoning effort)`, `tech` 는 `강화학습` 으로 따로 부른다. 두 뜻이 한 단어로 겹치는 곳은 없다. 통합 용어집에 이 규칙을 항목으로 남겼다.

### 파라미터 표기 — 확인 결과 문제 없음

총과 활성의 구분은 모든 섹션에서 지켜진다. 표기 틀은 두 가지인데 쓰임이 갈려 그대로 두었다.

- `players` — `총 A · 활성 B` (카드에서 값을 나열)
- `tech` — `총 A 중 B(약 N%)` (비율을 함께 말하는 문장)

활성 파라미터가 공개되지 않은 경우(`Baidu ERNIE 5.0`, `Ant Group Ling-2.6-1T`)는 모두 "활성 미공개"로 명시돼 있다.

---

## 3. 자리표시자 치환 (A4)

| 자리표시자 | 확정값 | 치환한 곳 |
|---|---|---|
| `{{VERIFIED_COUNT}}` | 426 | `hero` 1곳, `method` 1곳 |
| `{{REFUTED_COUNT}}` | 86 | `method` 1곳 |
| `{{UNVERIFIED_COUNT}}` | 113 | `method` 1곳 |
| `{{SALVAGED_COUNT}}` | 82 | `method` 1곳 |
| `{{ENTITY_COUNT}}` | 32 | `method` 1곳 |

**6곳 치환 완료.** `hero` 와 `method` 머리말의 `placeholders` 블록도 지웠다.

### 남은 자리표시자 2개 — 값 확인 필요

둘 다 `players.md` 에 있고, 확정값을 받지 못해 **그대로 두었다.** 이 상태로 빌드하면 페이지에 `{{...}}` 가 그대로 찍힌다.

| 자리표시자 | 위치 | 제안값 |
|---|---|---|
| `{{M2_LICENSE}}` | 카드 4 (MiniMax) — "M2는 표기가 엇갈려 {{M2_LICENSE}}" | `assembly_notes` A3 가 원인을 밝혀 뒀다(2025-10-25 Apache 2.0 → 이틀 뒤 MIT → 11-13 커밋에서 ARR 3,000만 달러 표기 조항). `outlook` 이 이미 같은 내용을 검증 근거로 서술한다. **"받은 시점에 따라 다르다"** 정도면 채워진다. |
| `{{VIDEO_POSITION}}` | 도입부 마지막 문단 — 영상·이미지 모델의 세계 내 위치 | H5 축 21장이 들어왔으나 `position` 이 코딩·에이전트에만 썼다. 영상 모델 순위 근거가 여전히 없으면 **자리표시자를 지우는 것**으로 끝난다(앞 문장이 이미 "말하지 않는다"로 완결된다). |

---

## 4. `method` 갱신 (A5)

### 검증 규모 문장

> (전) 재인용에 기댄 낮은 등급의 출처부터 먼저 검증했고, 조사 축마다 검증 건수에 상한을 두고 돌렸다.
>
> (후) 재인용에 기댄 낮은 등급의 출처부터 먼저 검증했다. 조사는 축 14개로 나눠 여러 라운드에 걸쳐 돌렸고, 라운드마다 축별 검증 건수에 상한을 뒀다.

### "확인하지 못한 것" 목록 — 5개 → 6개

| | 항목 |
|---|---|
| 뺌 | 모델별 코딩·에이전트 벤치마크 점수 (H5 21장 확보, `position` 둘째 절이 이 근거로 쓰임) |
| 뺌 | 2023~2024년 상반기 타임라인 (H2 19장 확보, `timeline` 1~2막이 이 근거로 쓰임) |
| 남김 | 영상·이미지 생성 모델의 세계 시장 위치 |
| 남김 | 중국 랩들의 수익 구조와 자금 조달 |
| 남김 | 한국 AI 기본법과의 관계 |
| 추가 | 강화학습 알고리즘의 계보 (GRPO에서 GSPO·CISPO로 갈라진 경로) |
| 추가 | Hunyuan 브랜드 전체의 라이선스 (조문을 직접 읽은 저장소가 두 곳뿐) |
| 추가 | Huawei openPangu 2.0 약관 (저장소 접근이 막혀 1.0까지만 확인) |

맺음 문장도 "이 다섯 가지" → "이 여섯 가지" 로 고쳤다. `method` 분량은 1,653자 → 1,698자 (허용 1,280~1,920).

---

## 5. 통합 용어집

`_workspace/21_copy/_glossary.json` — **48항목.** 형식은 `{term, gloss, first_section, first_use_ok, first_use_section}` 이고 페이지 순서로 정렬돼 있다.

병합한 중복:

- `MoE(전문가 혼합)`(players) + `전문가 혼합(MoE)`(tech) → **`전문가 혼합(MoE)`**, 정의 섹션 `players`
- `총 파라미터 / 활성 파라미터`(players) + `활성 파라미터`(tech) → 한 항목
- `지능지수`(hero) + `지능지수`(position) → 정의 섹션 `hero`
- `HBM(고대역폭 메모리)`(timeline) + `HBM`(chips) → 정의 섹션 `timeline`

없던 항목 추가: `양자화`, `증류`(본문에 쓰이지만 어디서도 풀지 않음), `추론`(용어 규칙), `오픈 모델`/`오픈웨이트` 구분.

### `first_use_ok: false` 10항목 — 풀이가 첫 사용보다 늦다

빌더와 검수자가 볼 목록이다. **본문을 고치는 일이라 이번 정리 범위 밖으로 두었다.**

| 용어 | 풀이 위치 | 먼저 쓰인 곳 | 무게 |
|---|---|---|---|
| 가중치 | `why`(5) | `timeline`(2) | 무겁다 — 타임라인이 "가중치 공개"로 시작한다 |
| 토큰 | `why`(5) | `timeline`(2) | 무겁다 — 2막 가격이 전부 "100만 토큰당"이다 |
| 오픈웨이트 | `why`(5) | `players`(3) | 무겁다 — Qwen 카드가 체크포인트 구분에 쓴다 |
| 대역폭 | `why`(5) | `timeline`(2) | 보통 |
| 상호연결 대역폭 | `chips`(7) | `timeline`(2) | 보통 |
| 파생 모델 | `why`(5) | `position`(4) | 가볍다 |
| 캐시 적중 | `position`(4) | `players`(3) | 가볍다 |
| Apache 2.0 | `outlook`(8) | `players`(3) | 가볍다 |
| 양자화 | 없음 | `position`(4) | 풀이 자체가 없다 |
| 증류 | 없음 | `outlook`(8) | 풀이 자체가 없다 |

무거운 셋은 `timeline` 도입부에 한 문장(가중치·토큰)과 `players` 카드 5에 괄호 하나(오픈웨이트)면 해소된다. `양자화`·`증류` 는 쓰인 문장 안에서 짧게 풀면 된다. 판단이 필요해 남겨 둔다.

---

## 6. 손대지 않고 남긴 것

- **`tech` 첫 문단의 MoE 재정의.** `players`(3) 가 이미 "이것을 전문가 혼합, 줄여서 MoE라고 부른다"로 풀었는데 `tech`(6) 가 거의 같은 문장으로 다시 푼다. `tech` 첫 절의 도입 문단이라 지우면 섹션이 시작되지 않는다. 집필자나 팀 리드 판단이 필요하다.
- **`position` 의 지능지수 재설명.** `hero` 가 "여러 벤치마크를 합친 지표"로 이미 풀었고 `position` 이 다시 푼다. 스크롤 간격이 멀어 그대로 두는 편이 나을 수도 있다.
- **`tech` 의 "추론당 활성 3% 미만".** 뜻은 inference 로 맞지만 강화학습·사고 절과 가까워 reasoning 으로 오독될 여지가 남는다. "모델 실행 한 번당" 으로 바꾸면 없어지는데, 본문 수정이라 남겨 둔다.

---

## 7. 분량 — 목표 범위를 벗어난 두 섹션

| 섹션 | 글자수 | 목표 | 허용(±20%) | |
|---|---|---|---|---|
| `position` | 4,084 | 3,400 | 2,720~4,080 | **4자 초과** |
| `chips` | 3,741 | 3,000 | 2,400~3,600 | **141자 초과** |

`position` 의 4자는 이 정리가 만든 것이다. `Alibaba는` → `Alibaba Qwen은` 으로 고치면서 5자가 늘어 4,079자에서 4,080 상한을 4자 넘겼다. 되돌리면 표기가 다시 어긋나므로 그대로 두었다. 본문 어디든 4자만 줄이면 해소된다.

`chips` 의 141자는 이 정리와 무관하다(정리로 늘어난 것은 10자 안쪽이다). 집필자나 팀 리드가 판단할 몫이다.

나머지 일곱 섹션은 모두 허용 범위 안이고, 머리말 `chars` 값도 실제 본문 길이에 맞춰 다시 계산해 두었다.


---

## 8. 추가 처리 (2차 요청분)

### `timeline` ↔ `why` 동일 문장 1건

두 섹션이 같은 두 문장으로 끝나고 있었다(`timeline` 2막 끝, `why` 동력 2 중간).

> 이 값들은 (모두) 보도 기준이고, 입력·출력을 나눠 적은 곳과 그러지 않은 곳이 섞여 있다. 회사끼리 곧바로 어느 쪽이 싸다고 가릴 수는 없다.

`timeline` 을 그대로 두고 `why` 만 고쳤다. `timeline` 은 사건에 붙는 단서로 그 자리가 맞고, `why` 는 가격 경쟁이 무엇을 밀어붙였는지를 논하는 자리라 **왜 견줄 수 없는지**를 밝히는 쪽으로 돌렸다.

> (후) 다만 이 값들을 회사끼리 곧바로 견줄 수는 없다. 보도 기준인 데다 각자 값을 붙인 모델이 다르고, 입력과 출력을 나눠 적은 곳과 그러지 않은 곳이 섞여 있다.

"각자 값을 붙인 모델이 다르고" 는 근거가 있다. `f-H2-016` 의 `residual_risk` 가 두바오는 등급별(Pro-32k·Lite) 가격이 달라 한 값으로 뭉뚱그리면 안 된다고 적었고, 네 회사가 값을 매긴 것도 DeepSeek-V2·GLM-3-Turbo·Doubao·Qwen-Long 으로 서로 다른 모델이다.

`why` 4,496자 → **4,505자** (허용 3,200~4,800).

### 섹션 간 동일 문장 전수 검사

30자 이상 문장을 섹션끼리 대조했다. 위 1건을 고친 뒤 **남은 중복 0건**이다.

### `_glossary.json` 재점검

48항목의 `first_section` 을 실제 본문과 다시 대조했다.

- **`전문가 혼합(MoE)` 은 `first_section: players` 로 이미 맞다.** `tech` 가 이어받는 형태로 바뀌어도 그대로 두면 된다.
- `총 파라미터 / 활성 파라미터` 도 `players` 가 맞다. `players` 도입부가 "앞은 전체 크기, 뒤는 한 번에 쓰는 양"으로 푼다.
- **`출처 등급` 한 항목을 고쳤다.** 이 이름이 본문 어디에도 없다. `method` 는 "재인용에 기댄 낮은 등급의 출처"로 풀어 쓴다. 항목을 지우는 대신 gloss 에 그 사정을 적어 검수자가 본문에서 찾을 문구를 알 수 있게 했다.
- 나머지 46항목은 `first_section` 이 실제 첫 등장·첫 풀이와 맞는다. `first_use_ok: false` 10항목은 그대로다(5절 표).

### 머리말 `chars` 동기화

`players` 4,378 → **4,461** 로 고쳤다. 다른 집필자가 본문을 고치면서 머리말 값을 갱신하지 않은 것이다. 나머지 여덟은 일치한다.

> **작업 중 파일이 계속 움직였다.** `players`·`position`·`tech`·`chips`·`outlook` 이 07:05~07:18 사이에 다시 저장됐다. 저장 시점마다 앞선 표기 수정이 살아 있는지 다시 확인했고 현재는 전부 유지되고 있다. 집필이 더 이어지면 2절의 표기 수정 15건을 다시 확인해야 한다.