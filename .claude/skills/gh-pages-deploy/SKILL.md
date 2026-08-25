---
name: gh-pages-deploy
description: "정적 사이트를 GitHub 저장소에 올리고 GitHub Pages 로 공개하는 배포 스킬. 저장소 생성·연결, 커밋, 푸시, Pages 활성화, 공개 주소 확인, 재배포와 문제 해결 절차를 제공한다. github pages 배포, 웹사이트 공개, 저장소에 올리기, Pages 설정, 배포 주소 확인, 사이트 갱신 재배포, 배포 후 404 해결 작업에 반드시 이 스킬을 사용할 것. 저장소를 새로 만들거나 공개하기 전에는 반드시 사용자 확인을 받는다."
---

# GitHub Pages 배포

배포는 되돌리기 어렵고 바깥으로 나가는 행동이다. 그래서 이 스킬의 첫 단계는 명령이 아니라 확인이다.

## 0단계 — 먼저 확인받는다

다음을 사용자에게 확인하기 전에는 어떤 명령도 실행하지 않는다.

1. **저장소** — 새로 만드나, 기존 것을 쓰나. 이름은 무엇인가.
2. **공개 범위** — public인가 private인가. GitHub Pages를 무료 계정에서 쓰려면 public이어야 한다.
3. **배포 소스** — 브랜치 루트인가, `docs/`인가, `gh-pages` 브랜치인가.
4. **내용 공개 확인** — 이 사이트가 인터넷에 공개된다는 사실. 조사 내용에 공개하면 안 될 것이 없는지.

공개된 페이지는 검색 엔진에 수집될 수 있고, 나중에 지워도 캐시가 남는다. 이 점을 함께 알린다.

## 1단계 — 사전 점검

푸시 전에 반드시 통과해야 하는 항목이다. 배포 후에 발견하면 다시 올려야 한다.

```bash
bash scripts/predeploy_check.sh site
```

확인 항목:

- `site/.nojekyll` 존재 — 없으면 GitHub Pages가 Jekyll로 처리하면서 밑줄로 시작하는 경로와 일부 파일을 무시한다. 자산이 404가 되는 가장 흔한 원인이다.
- 절대 경로 없음 — 프로젝트 페이지 주소는 `https://{user}.github.io/{repo}/` 형태라 하위 경로가 붙는다. `/assets/...`로 참조한 것은 전부 404가 된다.
- 대소문자 — macOS 파일 시스템은 대소문자를 구분하지 않지만 GitHub Pages 서버는 구분한다. 로컬에서 되는데 배포하면 안 되는 원인이 여기인 경우가 많다.
- 용량 — 저장소 권장 한도(1GB)와 Pages 사이트 한도(1GB)를 넘지 않는지.
- 커밋하면 안 되는 파일 — `.env`, 토큰, 내부 문서.

## 2단계 — 저장소 준비

```bash
gh auth status          # 인증 확인. 실패하면 사용자에게 `gh auth login` 을 요청한다
```

인증을 대신 수행하지 않는다. 사용자가 직접 로그인해야 한다.

**새 저장소로 배포**

```bash
cd <프로젝트 루트>
git init -b main
git add -A
git commit -m "중국 LLM 조사 사이트 초기 배포"
gh repo create <저장소명> --public --source=. --push
```

**기존 저장소에 배포**

먼저 그 저장소에 무엇이 있는지 본다. 확인 없이 푸시하면 남의 작업을 덮을 수 있다.

```bash
gh repo view <소유자>/<저장소명> --json name,visibility,defaultBranchRef
git remote add origin https://github.com/<소유자>/<저장소명>.git
git fetch origin
git log --oneline origin/main | head
```

푸시가 거부되면(비-패스트포워드) **강제 푸시하지 않는다.** 원격 상태를 사용자에게 보고하고 판단을 받는다.

## 3단계 — Pages 활성화

```bash
gh api -X POST repos/<소유자>/<저장소명>/pages \
  -f "source[branch]=main" -f "source[path]=/" 2>/dev/null \
  || gh api -X PUT repos/<소유자>/<저장소명>/pages \
       -f "source[branch]=main" -f "source[path]=/"
```

이미 켜져 있으면 `POST`가 409로 실패한다. 그래서 `PUT`으로 이어서 시도한다.

`site/`가 저장소의 하위 디렉토리라면 배포 소스를 그쪽으로 맞춰야 한다. 방법은 두 가지다.

| 방법 | 언제 |
|------|------|
| `site/`의 내용을 저장소 루트로 옮긴다 | 이 저장소가 사이트 전용일 때. 가장 단순하다 |
| `site/`를 `docs/`로 이름을 바꾸고 `source[path]=/docs` | 저장소에 조사 자료도 함께 두고 싶을 때 |

`_workspace/`는 배포 대상이 아니다. `.gitignore`에 넣거나 `docs/` 방식을 쓴다.

## 4단계 — 확인

```bash
gh api repos/<소유자>/<저장소명>/pages --jq '{status: .status, url: .html_url}'
```

첫 배포는 반영까지 시간이 걸린다. 한 번 열어 404가 났다고 실패로 보고하지 않는다. 간격을 두고 다시 확인한다.

```bash
curl -sS -o /dev/null -w "%{http_code}\n" https://<소유자>.github.io/<저장소명>/
```

주 페이지가 200이면 자산도 확인한다. HTML은 뜨는데 이미지와 스크립트가 404인 경우가 흔하다.

```bash
curl -sS -o /dev/null -w "%{http_code} %{url_effective}\n" \
  https://<소유자>.github.io/<저장소명>/assets/css/main.css
```

**접속 확인까지 마쳤을 때만 완료라고 보고한다.** 푸시까지만 했으면 그렇게 적는다.

## 재배포

```bash
git add -A
git commit -m "본문 3절 수정, 벤치마크 데이터 갱신"
git push
```

- 커밋 메시지는 한글로 무엇을 바꿨는지 적는다.
- 반영에는 시간이 걸린다. 브라우저 캐시 때문에 안 바뀐 것처럼 보이면 강제 새로고침으로 확인한다.
- `_workspace/50_deploy/deploy_log.md`에 배포 시각, 커밋 해시, 변경 요약을 남긴다.

## 문제 해결

| 증상 | 원인 | 조치 |
|------|------|------|
| 페이지는 뜨는데 CSS·JS 가 전부 404 | 절대 경로 | 상대 경로로 바꾸고 다시 푸시 |
| 일부 파일만 404 | `.nojekyll` 누락 | `site/.nojekyll` 추가 |
| 로컬에선 되는데 배포하면 이미지 없음 | 파일명 대소문자 불일치 | 실제 파일명과 참조를 맞춘다 |
| Pages 활성화 API 가 409 | 이미 켜져 있음 | `PUT` 으로 설정만 갱신 |
| Pages 활성화 API 가 404 | 권한 부족 또는 저장소 없음 | `gh auth status` 확인, 저장소 설정에서 수동 활성화 안내 |
| 빌드 실패 알림 | Jekyll 이 처리하려다 실패 | `.nojekyll` 을 넣으면 대개 해결된다 |
| 커밋은 됐는데 페이지가 그대로 | 반영 지연 또는 캐시 | 간격을 두고 확인, 강제 새로고침 |

## 참고

- `scripts/predeploy_check.sh` — 푸시 전 점검
