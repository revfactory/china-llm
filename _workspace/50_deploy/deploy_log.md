# 배포 기록

## 초기 배포 — 2026-08-26

| 항목 | 값 |
|------|-----|
| 저장소 | https://github.com/revfactory/china-llm (public) |
| 공개 주소 | https://revfactory.github.io/china-llm/ |
| Pages 소스 | `main` 브랜치의 `/docs` |
| 커밋 | `6bc0932` — 중국 LLM 조사·설명 웹페이지 초기 공개 |
| 파일 | 222개 |
| 조사 기준일 | 2026-08-25 |

### 배포 전 점검

`predeploy_check.sh` 8개 항목 전부 통과 — index.html 존재, `.nojekyll` 존재, 절대 경로 없음,
참조 자산 모두 존재, 대소문자 충돌 없음, 용량 2MB, 민감 파일 없음, JSON 형식 정상.

정적 검사는 blocker 0건. 남은 minor 1건은 "정정값을 쓴 게 맞는지 확인하라"는 안내이며 확인 결과 정상이다.

### 배포 후 확인

공개 주소에서 자산 15개 전수 확인 — 전부 200.
HTML·CSS·JS 5종·데이터 3종·이미지 2종·vendor 라이브러리 5종.

`docs/` 를 Pages 소스로 잡은 이유: 조사 산출물(`_workspace/`)과 하네스(`.claude/`)를 같은
저장소에 함께 공개하면서도 사이트만 서빙하기 위해서다. 사이트를 저장소 루트로 옮겼다면
조사 자료가 웹에 그대로 노출됐을 것이다.

### 제외한 것

이미지 원본 PNG 25MB(`_workspace/30_visual/raw/`)는 `.gitignore` 로 뺐다.
사이트에는 WebP 로 최적화한 713KB 만 올라간다.

### 다시 확인해야 할 것

`_workspace/12_verified/reverify_priority.json` 참조. 밝혀지면 본문 결론이 바뀌는 항목 5건과
구조적 위험 2건을 기록해 뒀다.
