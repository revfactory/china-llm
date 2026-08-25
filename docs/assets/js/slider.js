/* Swiper 가 없거나 실패하면 카드는 CSS 그리드로 세로로 쌓여 그대로 읽힌다.
   (.slider:not(.swiper-initialized) 규칙이 main.css 에 있다) */

export function initSliders(root = document) {
  const { Swiper } = window;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.querySelectorAll('[data-slider]').forEach((el) => {
    if (el.dataset.sliderReady === '1') return;
    el.dataset.sliderReady = '1';

    let swiper = null;
    if (Swiper) {
      swiper = new Swiper(el, {
        slidesPerView: 1.06,
        spaceBetween: 16,
        speed: reduced ? 0 : 420, // 모션 최소화 설정이면 즉시 전환
        autoplay: false,
        keyboard: { enabled: true, onlyInViewport: true },
        // 한국어 페이지의 화면 낭독기 안내문은 전부 한국어여야 한다.
        // Swiper 기본값이 영어라 빠뜨린 항목은 영어로 읽힌다.
        a11y: {
          enabled: true,
          containerMessage: '개발사 카드 슬라이더',
          containerRoleDescriptionMessage: '캐러셀',
          itemRoleDescriptionMessage: '슬라이드',
          slideRole: 'group',
          slideLabelMessage: '전체 {{slidesLength}}장 중 {{index}}번째',
          prevSlideMessage: '이전 슬라이드',
          nextSlideMessage: '다음 슬라이드',
          firstSlideMessage: '첫 슬라이드입니다',
          lastSlideMessage: '마지막 슬라이드입니다',
          paginationBulletMessage: '{{index}}번 슬라이드로 이동',
          notificationClass: 'swiper-notification',
        },
        pagination: { el: el.querySelector('.swiper-pagination'), clickable: true },
        navigation: {
          prevEl: el.querySelector('.slider__btn--prev'),
          nextEl: el.querySelector('.slider__btn--next'),
        },
        breakpoints: {
          640: { slidesPerView: 1.7 },
          900: { slidesPerView: 2.3 },
          1200: { slidesPerView: 3.1 },
        },
      });
    }

    initTabs(el, swiper);
  });
}

/* 그룹 탭. Swiper 가 없어도 동작하도록 DOM 표시 상태로 거른다. */
function initTabs(sliderEl, swiper) {
  const deck = sliderEl.closest('[data-deck]');
  if (!deck) return;
  const tabs = deck.querySelectorAll('[data-group-filter]');
  if (!tabs.length) return;

  const slides = Array.from(sliderEl.querySelectorAll('.swiper-slide'));
  const status = deck.querySelector('[data-deck-status]');

  function apply(group) {
    let shown = 0;
    slides.forEach((s) => {
      const match = group === 'all' || s.dataset.group === group;
      s.hidden = !match;
      if (match) shown += 1;
    });
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.groupFilter === group)));
    if (status) {
      status.textContent = group === 'all' ? `카드 ${shown}장 전체` : `${group} · 카드 ${shown}장`;
    }
    if (swiper) {
      swiper.update();
      swiper.slideTo(0, 0);
    }
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => apply(t.dataset.groupFilter));
  });
  apply('all');
}
