import { initHero3D } from './hero3d.js';
import { initScroll } from './scroll.js';
import { initChart } from './charts.js';
import { initSliders } from './slider.js';
import { initCounters } from './counters.js';
import { initDiagrams } from './diagrams.js';
import { initLicenseTable } from './licenses.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 모듈마다 따로 감싼다. 3D 가 실패해도 차트는 돌아야 한다. */
function safely(name, fn) {
  try {
    const r = fn();
    if (r && typeof r.catch === 'function') {
      r.catch((err) => console.warn(`[${name}] 초기화 실패 — 이 기능만 비활성화합니다.`, err));
    }
    return r;
  } catch (err) {
    console.warn(`[${name}] 초기화 실패 — 이 기능만 비활성화합니다.`, err);
    return null;
  }
}

safely('scroll', () => initScroll({ reduced: REDUCED }));
safely('slider', () => initSliders());
safely('licenses', () => initLicenseTable());
safely('diagrams', () => initDiagrams());
safely('counters', () => initCounters());

/* 첫 화면 로딩을 지키려고 3D 와 차트는 화면에 들어올 때 초기화한다. */
const lazy = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      lazy.unobserve(e.target);
      if (e.target.matches('[data-hero3d]')) {
        safely('hero3d', () => initHero3D(e.target, { reduced: REDUCED }));
      }
      if (e.target.matches('[data-chart]')) {
        safely(`chart:${e.target.dataset.chartId || ''}`, () =>
          initChart(e.target).catch((err) => {
            console.warn('[charts] 차트 하나를 그리지 못했습니다.', err);
            const box = document.createElement('p');
            box.className = 'viz__error';
            box.textContent =
              '이 차트를 불러오지 못했습니다. 아래 «수치 보기»에서 같은 값을 확인할 수 있습니다.';
            e.target.replaceWith(box);
          })
        );
      }
    }
  },
  { rootMargin: '250px 0px' }
);

document.querySelectorAll('[data-hero3d], [data-chart]').forEach((el) => lazy.observe(el));

/* 라이브러리가 하나도 안 올라온 경우를 콘솔이 아니라 문서에도 남긴다. */
if (!window.gsap || !window.Chart || !window.Swiper) {
  const missing = [
    !window.gsap && 'GSAP',
    !window.Chart && 'Chart.js',
    !window.Swiper && 'Swiper',
    !window.Lenis && 'Lenis',
  ].filter(Boolean);
  console.warn(`[vendor] 다음 라이브러리를 불러오지 못했습니다: ${missing.join(', ')}. 해당 기능만 꺼집니다.`);
  document.documentElement.dataset.vendorMissing = missing.join(',');
}
