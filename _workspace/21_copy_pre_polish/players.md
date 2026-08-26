---
section_id: players
title: 선수 소개 — 누가 무엇을 내놓았나
lead: 모델만 만드는 전업 랩, 자기 서비스에 태우는 빅테크, 좁은 자리를 잡은 특화 기업이 나란히 프론티어급을 낸다.
fact_ids: [f-H3-010, f-A-open-011, f-A-open-015, f-A-open-016, f-A-open-021, f-A-open-028, f-A-open-031, f-A-open-033, f-A-open-034, f-A-open-035, f-A-open-044, f-A-open-045, f-A-open-047, f-A-open-048, f-A-open-049, f-A-open-054, f-A-open-057, f-A-open-059, f-A-open-060, f-A-open-062, f-A-open-064, f-A-open-067, f-A-open-070, f-A-open-073, f-F-outlook-061, f-B-bigtech-002, f-B-bigtech-003, f-B-bigtech-004, f-B-bigtech-005, f-B-bigtech-009, f-B-bigtech-010, f-B-bigtech-015, f-B-bigtech-016, f-B-bigtech-017, f-B-bigtech-020, f-B-bigtech-022, f-B-bigtech-031, f-B-bigtech-038, f-B-bigtech-040, f-B-bigtech-047, f-B-bigtech-053, f-B-bigtech-056, f-B-bigtech-060, f-C-multimodal-001, f-C-multimodal-009, f-C-multimodal-010, f-C-multimodal-013, f-C-multimodal-016, f-C-multimodal-018, f-C-multimodal-022, f-C-multimodal-025, f-C-multimodal-027, f-C-multimodal-028, f-C-multimodal-036, f-C-multimodal-037, f-C-multimodal-039, f-C-multimodal-054, f-C-multimodal-063, f-G2-016, f-G2-017, f-G2-018, f-G2-020]
thesis_ids: []
chars: 4461
placeholders: []
needs_fact:
  - "슬라이드 3 — GLM-5 총 파라미터는 개발사 발표 744B, HF safetensors 실측 753.9B, 기술보고서 본문 '750B'로 세 값이 공존한다(f-A-open-054 residual_risk). 어느 값을 사이트 표준으로 쓸지 정하는 카드가 필요하다."
  - "슬라이드 9 — SenseTime·Kunlun Tech·China Mobile·RWKV는 검증 카드가 자체 발표 주장이거나 제품 업데이트뿐이라 사양 카드가 없어 이번 카드에서 뺐다. 사양 카드가 생기면 추가 가능."
  - "슬라이드 11 — HunyuanImage-3.0의 라이선스 명칭과 상업적 사용 조건은 미확인이다(f-C-multimodal-029 note). 이미지 모델 라이선스 열을 채우려면 LICENSE 원문 대조가 필요하다."
glossary:
  - term: "전문가 혼합(MoE)"
    first_use_gloss: "부품을 여러 묶음으로 나눠 두고 질문마다 필요한 몇 묶음만 깨우는 구조"
  - term: "총 파라미터 / 활성 파라미터"
    first_use_gloss: "총은 모델 전체 크기, 활성은 답 하나를 만들 때 실제로 쓰는 양"
  - term: "컨텍스트"
    first_use_gloss: "한 번에 넣고 볼 수 있는 글의 길이"
  - term: "임베딩"
    first_use_gloss: "글을 숫자 목록으로 바꿔 서로 얼마나 비슷한지 재게 해 주는 모델"
  - term: "옴니모달"
    first_use_gloss: "텍스트·이미지·영상·음성을 한 모델이 함께 다루는 것"
---

중국에서 프론티어급 모델을 내는 곳은 크게 세 갈래다.

첫째는 모델만 만드는 전업 랩이다. DeepSeek, Moonshot AI, Zhipu AI, MiniMax. 팔 서비스가 따로 없으니 가중치 공개 자체가 유통 경로다.

둘째는 빅테크다. Alibaba Qwen, ByteDance Seed, Baidu ERNIE, Tencent Hunyuan, Ant Group, Huawei(华为), Xiaomi(小米). 태울 서비스와 굴릴 하드웨어를 이미 갖고 있다는 점이 다르다.

셋째는 좁은 자리를 잡은 곳들이다. 의료, 기기에서 직접 돌리는 소형 모델, 통신사 자체 모델이 그렇다. 영상·이미지·음성, 검색의 밑단에 깔리는 임베딩까지 같은 회사들이 낸다.

## 카드에 두 숫자가 나란히 적힌 이유

모델이 커질수록 답 하나를 만드는 계산도 늘어난다. 그래서 부품을 여러 묶음으로 나눠 두고 질문마다 필요한 몇 묶음만 깨우는 구조가 나왔다. 이것을 전문가 혼합, 줄여서 MoE라고 부른다. 카드에 "총 2.8조 · 활성 1,040억"처럼 두 숫자가 붙은 것은 그래서다. 앞은 전체 크기, 뒤는 한 번에 쓰는 양이다.

라이선스도 한 덩어리가 아니다. Alibaba Qwen은 Qwen3-Coder를 Apache 2.0으로 풀었지만 최상위 Qwen3.8-2.4T-A95B는 자체 라이선스다. 가중치를 공개했다는 말과 조건 없이 쓸 수 있다는 말은 다르다.

카드의 가격은 2026-08-25 조회 기준이고, "자체 발표"는 개발사가 낸 수치라는 뜻이다. 영상·이미지 모델은 사양까지만 적었다. 세계에서 어느 위치인지는 검증된 제3자 평가가 없어 말하지 않는다.

---

### 1 · DeepSeek — 전업 랩

- **대표** DeepSeek-V4-Pro (2026-04-24 프리뷰 공개)
- **규모** 총 1.6조 · 활성 490억 (발표 기준) · **컨텍스트** 100만 토큰
- **라이선스** MIT · **가격** 100만 토큰당 입력 $0.66 · 출력 $1.98 (오프피크)
- **한 줄** 가격 경쟁의 방아쇠를 당긴 곳. 코드와 가중치를 함께 MIT로 푼다.

### 2 · Moonshot AI — 전업 랩

- **대표** Kimi K3 (2026-07-16 발표, 가중치 07-27 공개)
- **규모** 총 2.8조 · 활성 1,040억 · **컨텍스트** 1,048,576 토큰
- **라이선스** Kimi K3 License(자체) · **가격** 입력 $3.00 / 캐시 적중 $0.30 · 출력 $15.00
- **한 줄** Moonshot AI가 공개한 가장 큰 모델이다.

### 3 · Zhipu AI — 전업 랩

- **대표** GLM-5 (2026-02-11) · GLM-5.2 (2026-06-16)
- **규모** 총 7,440억 · 활성 400억 (GLM-5, 개발사 발표) · **컨텍스트** 100만 토큰 (GLM-5.2)
- **가격** GLM-5.3 입력 $1.4 · 출력 $4.4
- **한 줄** GLM-5.3은 API가 먼저 열렸고 오픈웨이트 저장소는 확인되지 않았다.

### 4 · MiniMax — 전업 랩

- **대표** MiniMax-M3 (2026-06-01) — 텍스트·이미지·영상 입력을 함께 받는다
- **규모** 총 약 4,280억 · 활성 약 230억 · **컨텍스트** 100만 토큰
- **라이선스** minimax-community(표준 오픈소스가 아니다). M2는 표기가 엇갈려 받은 시점에 따라 표기가 다르다. 지금은 modified-mit 이고, 수정 조항은 월간 활성 이용자 1억 명 또는 연환산매출 3천만 달러를 넘는 상업 제품에 'MiniMax M2' 표기를 요구하는 것 하나다
- **한 줄** 긴 입력을 싸게 처리하는 쪽에 매달렸다. M1도 네이티브 100만 토큰이었다.

### 5 · Alibaba Qwen — 빅테크

- **대표** Qwen3.8-2.4T-A95B(오픈웨이트) / Qwen3.8-Max(API 전용, 2026-08-03)
- **규모** 총 2.4조 · 활성 950억 · **컨텍스트** 기본 262,144, 최대 1,010,000 토큰
- **라이선스** 최상위는 자체, Qwen3-Coder 등은 Apache 2.0 · **가격** Qwen3.8-Max 입력 $1.65~$2.00 · 출력 $4.951~$6.00 (리전별 상이)
- **한 줄** 라인업이 가장 넓다. 코드·비전·음성·임베딩을 같은 이름으로 낸다.

### 6 · ByteDance Seed — 빅테크

- **대표** Doubao 2.1 Pro (2026-06-23 Volcano Engine FORCE 출시)
- **규모** 총 2,300억 · 활성 230억 (Seed 1.6 사전학습) · **컨텍스트** 32K에서 256K로
- **사용 규모** 일일 토큰 호출 180조 건 (자체 발표)
- **한 줄** Seed 2.0-Code의 SWE-bench Verified 76.5점은 3자 리뷰 기준이고 측정 조건이 없다.

### 7 · Baidu ERNIE · Tencent Hunyuan — 빅테크

- **Baidu ERNIE** 5.0(2026-01-22) 총 2.4조, 활성 미공개. ERNIE 5.1(2026-05-09)은 가중치 공개가 확인되지 않는다. 어시스턴트 월간 활성 2억 명(자체 발표)
- **Tencent Hunyuan** Hy3(2026-07-06) 총 2,950억 · 활성 210억, 256K, Apache 2.0
- **한 줄** Baidu는 ERNIE X1이 DeepSeek-R1과 같은 성능을 절반 값에 낸다고 자체 발표했지만 벤치마크는 없다.

### 8 · Ant Group · Huawei · Xiaomi — 빅테크

- **Ant Group** Ling-2.6-1T 총 1조, 배포 설정 262,144 토큰, 코드는 MIT
- **Huawei** openPangu-2.0-Pro 총 약 5,050억 · 활성 약 180억, 512K. Ascend NPU로 학습했고 라이선스는 자체 제정한 openPangu 2.0
- **Xiaomi** MiMo-V2.5-Pro 총 1.02조 · 활성 420억, MIT. 100만 토큰은 확장값이다
- **한 줄** 세 곳 다 자기 결제·통신·기기 위에 모델을 얹는다.

### 9 · 특화·중견 — StepFun 외

- **StepFun** Step-3.7-Flash(2026-05-29) 활성 약 110억, 256K, Apache 2.0
- **Baichuan AI** 의료 특화. HealthBench 계열 1위는 자체 발표이고 측정 조건이 없다
- **Shanghai AI Laboratory** InternVL3.5 총 2,410억 · 활성 280억
- **ModelBest (面壁智能)** 기기에서 직접 돌리는 쪽. MiniCPM-o 4.5는 텍스트·이미지·영상·음성을 함께 다루는 90억 옴니모달
- **China Telecom** TeleChat3를 Ascend 910B와 MindSpore로만 학습했다고 발표

### 10 · 텍스트 밖 ① 영상

- **Kuaishou Kling** Kling 2.6(2025-12-03경). 음성과 영상을 한 번에 만든다(계열 최초)
- **ByteDance Seed** Seedance 2.5. API 2026-08-07 개방, 레퍼런스 자산 최대 50개
- **Alibaba Qwen** Wan2.2-T2V-A14B 총 270억 · 활성 140억, 480P·720P 5초
- **Tencent Hunyuan** HunyuanVideo-1.5(2025-11-20) 본체 83억. 자체 라이선스, EU 제한
- **Shengshu (Vidu, 生数科技)** Vidu Q2. 레퍼런스 이미지 최대 7장

### 11 · 텍스트 밖 ② 이미지·음성

- **이미지** HunyuanImage-3.0 총 800억 · 활성 130억 · Qwen-Image Apache 2.0 · Seedream 4.0 1,000장당 $30(2025-09 기준)
- **음성** MiniMax Speech는 6초 샘플로 목소리를 복제한다(API 기준) · Step-Audio 2 mini Apache 2.0 · GLM-4-Voice는 1초 음성을 12.5개 토큰으로 바꾼다
- **옴니모달** Qwen3-Omni는 119개 언어로 글을 주고받고 19개를 듣고 10개로 말한다

### 12 · 텍스트 밖 ③ 검색의 밑단, 임베딩

글을 숫자 목록으로 바꿔 비슷한 정도를 재는 모델을 임베딩이라 부른다.

- **BAAI (北京智源)** BGE-M3. 100개 넘는 언어, 최대 8,192 토큰, MIT. 월 다운로드 3,643만 회. 소형 bge-small-en-v1.5는 7,132만 회로 이번 조사 목록 최다
- **Alibaba Qwen** Qwen3-Embedding-8B. 80억 파라미터, 최대 4,096차원, 32K, Apache 2.0
- **한 줄** 눈에 띄지 않는 자리에서 가장 많이 쓰인다. 파이프라인에 한번 박히면 계속 호출된다.
