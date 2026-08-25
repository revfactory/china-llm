---
name: interactive-web
description: "빌드 도구 없이 GitHub Pages 에 그대로 올라가는 스크롤 스토리텔링 사이트를 만드는 스킬. three.js 3D 히어로, GSAP ScrollTrigger 스크롤 애니메이션, Swiper 슬라이드, Chart.js 데이터 시각화, Lenis 부드러운 스크롤을 버전 고정·로컬 벤더링으로 통합하고 반응형·접근성·성능까지 다룬다. 인터랙티브 웹페이지 구현, 3d.js/slide.js/animate.js 같은 라이브러리로 동적인 사이트 만들기, 스크롤 애니메이션, 차트 넣기, 히어로 3D 배경, 모바일 대응, 사이트 일부 수정·섹션 추가 작업에 반드시 이 스킬을 사용할 것. 이 프로젝트의 사이트를 만들거나 고치는 일은 범용 UI 디자인 스킬보다 이 스킬이 우선한다. 다만 이 사이트와 무관한 일반 웹 UI·컴포넌트 디자인은 frontend-design 스킬이 맡는다."
---

# 인터랙티브 정적 사이트 구현

이 스킬이 만드는 것은 **npm 빌드가 필요 없고, 저장소에 올리면 그대로 도는 사이트**다. GitHub Pages는 정적 파일을 그대로 내보내므로 빌드 단계를 만드는 순간 배포가 통째로 복잡해진다.

## 라이브러리 이름 정리

요청에서 자주 쓰이는 통칭과 실제 라이브러리는 다음과 같이 대응한다.

| 통칭 | 실제 라이브러리 | 쓰는 곳 |
|------|----------------|--------|
| 3d.js | **three.js** | 히어로 3D 장면, 배경 파티클 |
| animate.js | **GSAP + ScrollTrigger** | 스크롤 연동 애니메이션, 타임라인 |
| slide.js | **Swiper** | 가로 슬라이드, 카드 캐러셀 |
| — | **Lenis** | 부드러운 스크롤(관성) |
| — | **Chart.js** | 수치 시각화 |

`anime.js`는 GSAP과 역할이 겹친다. 둘 다 넣지 않는다. 애니메이션 라이브러리를 두 개 넣으면 스크롤 위치를 서로 다르게 계산해 화면이 튄다.

## 원칙

**하나. 내용이 먼저 있고 움직임은 그 위에 얹는다.**
본문 텍스트를 HTML에 그대로 넣는다. 자바스크립트로 본문을 만들어 넣으면 스크립트 하나가 실패했을 때 빈 페이지만 남는다. 애니메이션은 이미 있는 요소의 표시 상태만 바꾼다.

**둘. 라이브러리는 저장소에 함께 넣는다.**
CDN만 참조하면 네트워크가 막힌 환경에서 사이트가 백지가 된다. `site/vendor/`에 버전을 고정해 내려받고 그것을 참조한다. `scripts/vendor_libs.sh`가 이 작업을 한다.

**셋. 경로는 전부 상대 경로로 쓴다.**
GitHub Pages 프로젝트 주소는 `https://{user}.github.io/{repo}/` 형태라 하위 경로가 붙는다. `/assets/img/hero.webp`처럼 절대 경로로 쓰면 이 주소에서 전부 404가 된다. `./assets/img/hero.webp` 또는 `assets/img/hero.webp`로 쓴다.

**넷. 각 모듈은 독립적으로 초기화한다.**
3D가 실패해도 차트는 돌아야 한다. 모듈마다 `try/catch`로 감싸고, 실패하면 그 기능만 끈다. 초기화 코드를 한 덩어리로 묶으면 하나의 오류가 페이지 전체를 멈춘다.

**다섯. 움직임은 정보를 나를 때만 넣는다.**
"이 움직임이 독자에게 무엇을 보여 주는가"를 한 줄로 못 적으면 뺀다. 정보를 나르지 않는 애니메이션은 읽는 속도만 늦춘다.

## 파일 구조

```
site/
├── index.html
├── .nojekyll                    # 없으면 밑줄 시작 경로와 일부 파일이 무시된다
├── assets/
│   ├── css/main.css
│   ├── img/*.webp
│   └── js/
│       ├── main.js              # 각 모듈을 독립적으로 초기화
│       ├── hero3d.js            # three.js 장면
│       ├── scroll.js            # Lenis + GSAP ScrollTrigger
│       ├── charts.js            # Chart.js, 데이터는 JSON 에서 읽음
│       └── slider.js            # Swiper
├── data/
│   ├── timeline.json
│   └── benchmarks.json
└── vendor/                      # 버전 고정한 라이브러리 사본
```

데이터를 자바스크립트에 직접 적지 않는다. `data/*.json`에서 읽으면 수치가 갱신될 때 코드를 건드리지 않아도 된다.

## 라이브러리 준비

```bash
scripts/vendor_libs.sh site/vendor          # 기본 버전으로 내려받기
scripts/vendor_libs.sh site/vendor --check  # 현재 최신 버전만 조회
```

버전을 고정해 내려받고 `site/vendor/versions.json`에 기록한다. 스크립트에 적힌 기본 버전은 동작이 확인된 값이므로, 더 최신을 쓰고 싶으면 `--check`로 확인한 뒤 환경 변수로 넘긴다.

**불러오는 방식은 라이브러리마다 다르다.** three.js는 ES 모듈만 배포하므로 import map으로 연결하고, 나머지는 전역 변수를 만드는 UMD 빌드를 그대로 쓴다. 전부 ES 모듈로 통일하려다 보면 패키지마다 내부 경로가 달라 벤더링이 복잡해진다.

```html
<!-- UMD: 전역 gsap, ScrollTrigger, Swiper, Chart, Lenis 를 만든다 -->
<link rel="stylesheet" href="./vendor/swiper/swiper-bundle.min.css">
<link rel="stylesheet" href="./vendor/lenis/lenis.css">
<script src="./vendor/gsap/gsap.min.js"></script>
<script src="./vendor/gsap/ScrollTrigger.min.js"></script>
<script src="./vendor/swiper/swiper-bundle.min.js"></script>
<script src="./vendor/chartjs/chart.umd.js"></script>
<script src="./vendor/lenis/lenis.min.js"></script>

<!-- ESM: three.js 만 import map 으로 연결한다 -->
<script type="importmap">
{ "imports": {
    "three": "./vendor/three/three.module.js",
    "three/addons/": "./vendor/three/addons/"
} }
</script>
<script type="module" src="./assets/js/main.js"></script>
```

import map은 이를 사용하는 모듈 스크립트보다 **먼저** 나와야 한다. 순서가 바뀌면 브라우저가 무시한다.

## 스크롤 스토리텔링 구조

섹션마다 같은 골격을 쓴다. 골격이 같아야 스크롤 진행 계산이 단순해지고, 섹션을 추가해도 코드를 고칠 일이 없다.

```html
<section class="chapter" id="factors" data-chapter="2">
  <div class="chapter__sticky">   <!-- 시각 요소가 붙어 있는 자리 -->
    <figure class="chapter__visual" data-visual="chart" data-src="./data/benchmarks.json"></figure>
  </div>
  <div class="chapter__flow">     <!-- 스크롤에 따라 지나가는 본문 -->
    <p class="step" data-step="0">...</p>
    <p class="step" data-step="1">...</p>
  </div>
</section>
```

시각 요소는 `position: sticky`로 붙여 두고 본문이 그 옆을 지나가게 한다. 이 방식이 좁은 화면에서 가장 덜 깨진다. 모바일에서는 sticky를 풀고 시각 요소를 본문 위에 한 번만 보여 준다.

구현 코드는 `references/스캐폴드.md`에 있다.

## three.js 히어로

- **장면을 단순하게 만든다.** 히어로는 첫인상을 만드는 자리이지 성능을 시험하는 자리가 아니다. 파티클 또는 단순 지오메트리 하나면 충분하다.
- **기기에 맞춰 줄인다.** `devicePixelRatio`를 2로 제한하고, 좁은 화면이나 저성능 기기에서는 파티클 수를 줄이거나 정지 이미지로 대체한다.
- **화면 밖이면 멈춘다.** `IntersectionObserver`로 히어로가 보이지 않으면 렌더 루프를 멈춘다. 안 그러면 페이지 끝까지 GPU를 계속 쓴다.
- **WebGL이 없으면 이미지를 보여 준다.** 컨텍스트 생성에 실패하면 히어로 이미지로 대체한다.

## 접근성

이건 선택 사항이 아니다. 스크롤 애니메이션이 많은 사이트일수록 더 중요하다.

- **`prefers-reduced-motion`을 처리한다.** 이 설정을 켠 사용자에게 큰 움직임은 어지럼을 일으킨다. 스크롤 연동 애니메이션은 즉시 최종 상태로 표시하고, Lenis는 끄고, 3D는 정지 화면으로 바꾼다.
- **키보드로 전체를 볼 수 있어야 한다.** Swiper에 키보드 조작을 켜고, 건너뛰기 링크를 맨 앞에 둔다.
- **제목 단계를 건너뛰지 않는다.** `h1` 다음에 `h3`가 오면 화면 낭독기 사용자가 구조를 잃는다.
- **이미지에 alt를 넣는다.** 매니페스트의 문장을 그대로 쓴다.
- **색만으로 구분하지 않는다.** 차트 계열은 색과 함께 형태나 라벨로도 구분되게 한다.

## 성능

| 항목 | 기준 | 방법 |
|------|------|------|
| 첫 화면 | 히어로에 필요한 것만 먼저 | 나머지 모듈은 `IntersectionObserver`로 지연 초기화 |
| 이미지 | WebP, 긴 변 1600px 이하 | `loading="lazy"`, `width`/`height` 지정으로 레이아웃 밀림 방지 |
| 폰트 | 두 종류 이하 | `font-display: swap` |
| 스크롤 핸들러 | 매 프레임 계산 금지 | ScrollTrigger에 맡기고 직접 `scroll` 리스너를 붙이지 않는다 |
| 3D | 화면 밖이면 정지 | `IntersectionObserver` + `renderer.setPixelRatio(Math.min(dpr, 2))` |

## 자주 나는 문제

| 증상 | 원인 | 조치 |
|------|------|------|
| Pages 배포 후 자산 전부 404 | 절대 경로 사용 | 상대 경로로 바꾼다 |
| Pages 배포 후 일부 파일만 404 | `.nojekyll` 누락 | `site/.nojekyll`을 만든다 |
| 스크롤이 튀거나 두 번 움직임 | Lenis와 브라우저 기본 스크롤이 겹침 | `html { scroll-behavior: auto }`로 두고 Lenis 하나만 쓴다 |
| ScrollTrigger 위치가 어긋남 | 이미지 로딩 후 높이가 바뀜 | 이미지에 `width`/`height`를 지정하고 `ScrollTrigger.refresh()`를 호출한다 |
| 모바일에서 가로 스크롤 생김 | 100vw + 스크롤바 | `width: 100%`를 쓰고 `overflow-x: hidden`을 body에 건다 |
| import map이 무시됨 | 모듈 스크립트보다 뒤에 있음 | import map을 먼저 놓는다 |
| 차트가 흐릿함 | 캔버스 픽셀 비율 미설정 | Chart.js `devicePixelRatio` 옵션을 설정한다 |

## 참고

- `references/스캐폴드.md` — index.html, main.js, hero3d.js, scroll.js, charts.js 골격 코드
- `references/데이터-형식.md` — 차트가 읽는 JSON 형식
- `scripts/vendor_libs.sh` — 라이브러리 버전 고정 내려받기
- `scripts/serve.sh` — 로컬 확인용 정적 서버
