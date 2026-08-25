# 아트 디렉션 — 중국 LLM 설명 페이지

이 문서의 문장이 열 장 전부의 공통 접두다. 슬롯별 프롬프트는 여기에 장면 묘사와 구도만 덧붙인다.
장마다 즉흥으로 쓰면 열 장이 서로 다른 사이트에서 온 것처럼 보인다.

## 그림체

어두운 바탕 위의 미니멀 기하 벡터 일러스트. 굵은 면과 가는 선으로 이루어지고, 원근은 절제한다.
사진 실사, 3D 렌더 특유의 광택, 카툰·캐릭터풍, 손그림 질감은 모두 쓰지 않는다.
정보를 담는 그림이 아니라 그 옆에 놓일 한국어 본문의 분위기를 잡아 주는 그림이다.

## 색

사이트 CSS 변수와 같은 값을 쓴다. 구현자는 아래 값을 그대로 `:root` 에 넣는다.

| 역할 | 값 | 쓰임 |
|------|-----|------|
| 배경 | `#0b0d12` | 모든 이미지의 바탕 |
| 보조 면 | `#1b2230` | 두 번째 평면, 바닥, 패널 |
| 중립 형태 | `#c8d0de` | 강조가 아닌 대부분의 사물 |
| 강조 | `#35d6bd` | 초점 요소 한두 개에만 |
| 보조 강조 | `#f2a65a` | 화면의 15% 이하에서만 |

강조색은 한 장에 한 군데씩만 쓴다. 여러 곳에 뿌리면 시선이 흩어지고, 열 장을 이어 볼 때 색이 튄다.

## 조명

화면 안에 광원을 그리지 않는다. 강조색 요소 자체가 좁은 반경으로 은은하게 발광한다.
드롭섀도는 넣지 않는다. 배경 그러데이션은 넓고 흐린 방사형 하나까지만 허용한다.

## 시점

정면 정투영과 수직 톱뷰, 둘 중 하나만 쓴다. 비스듬한 3/4 원근은 쓰지 않는다.
톱뷰는 `img-players`, `img-method-desk`, `img-r1-moment`, `img-chips-wafer` 네 장에만 쓴다.

## 질감

전면에 아주 미세하고 균일한 필름 그레인. 그 밖의 텍스처, 종이 결, 노이즈 패턴은 넣지 않는다.

## 인물

넣지 않는다. 실루엣도, 손도, 얼굴도 넣지 않는다.

## 여백

프레임의 30% 이상을 비운다. 이미지 옆이나 위에 한국어 본문이 오기 때문에, 화면을 가득 채운 그림은
글을 밀어낸다. 바깥 8% 테두리 안에는 중요한 요소를 두지 않는다 — 브라우저에서 잘려 나간다.

## 금지

텍스트, 문자, 숫자, 한글, 한자, 로고, 기업 상표, 국기, 실존 인물, 워터마크, 이정표, 표지판,
UI 스크린샷, 차트 눈금과 축 라벨.

이미지 생성 모델은 한글과 한자를 거의 항상 망가뜨린다. 라벨과 캡션은 전부 HTML 텍스트로 넣는다.
특정 기업의 상표나 국기는 이 주제에서 오해를 부르므로 추상 형태로 대체한다.

## 프롬프트를 영어로 쓰는 이유

프롬프트 본문은 영어로 쓴다. 이미지 모델의 학습 캡션이 영어에 치우쳐 있어, 같은 지시라도 영어 쪽이
색 코드와 구도 지시를 덜 흘린다. 문서와 alt 텍스트는 한국어로 쓴다.

## 비율과 잘라내기

생성 모델은 임의 비율을 정확히 내주지 못한다. 열 장 모두 가로 방향(대략 3:2)으로 받고,
최적화 단계에서 슬롯별 목표 비율(16:9 / 4:3 / 21:9)로 가운데를 잘라낸다.
그래서 모든 프롬프트에 "중요한 것은 가운데 가로 띠에 두고 위아래 가장자리는 비워라"를 넣는다.

## 공통 접두 (모든 프롬프트 앞에 그대로 붙인다)

> Minimal geometric vector illustration on a very dark background. Strict palette: near-black
> #0b0d12 background, deep slate #1b2230 secondary planes, cool light grey #c8d0de for most shapes,
> one accent teal #35d6bd used on only one or two focal elements, and a sparing warm amber #f2a65a
> covering less than 15% of the frame. Flat filled shapes with thin hairline strokes, restrained
> perspective, no photographic realism, no glossy 3D render look, no cartoon or hand-drawn texture.
> No light source is drawn; only the accent elements emit a soft narrow glow. No drop shadows. At
> most one wide soft radial gradient in the background. Very fine uniform film grain over the whole
> image. Generous empty negative space, at least 30% of the frame. Keep the outer 8% margin clear
> and keep the essential content inside the central horizontal band. Calm, editorial, technical
> mood. No people, no silhouettes, no hands, no faces.

## 공통 금지 문구 (모든 프롬프트 끝에 그대로 붙인다)

> Absolutely no text, no letters, no numbers, no Chinese or Korean characters, no logos, no brand
> marks, no flags, no signposts or signage, no real people, no watermark, no user interface, no
> chart axes or tick labels.
