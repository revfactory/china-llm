/* Lenis 와 ScrollTrigger 는 한쪽이 스크롤을 몰아야 한다.
   둘을 따로 두면 위치 계산이 어긋나 화면이 튄다. */

export function initScroll({ reduced = false } = {}) {
  const { gsap, ScrollTrigger, Lenis } = window;

  if (!gsap || !ScrollTrigger) {
    // GSAP 이 없으면 애니메이션만 포기하고 내용은 그대로 둔다.
    revealAllStatically();
    initNavSpy();
    return null;
  }

  gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (!reduced && Lenis) {
    lenis = new Lenis({ smoothWheel: true, duration: 1.05 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    // 검수 도구가 스크롤을 직접 몰 수 있도록 인스턴스를 노출한다.
    window.__lenis = lenis;
  }
  initAnchors(lenis);

  /* 본문 스텝 리빌. reduced 면 최종 상태로 즉시 둔다. */
  const steps = document.querySelectorAll('.step');
  if (reduced) {
    gsap.set(steps, { opacity: 1, y: 0 });
  } else {
    steps.forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        }
      );
    });
  }

  /* 상단 진행 표시 */
  const bar = document.querySelector('[data-progress]');
  if (bar && !reduced) {
    gsap.to(bar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.2 },
    });
  }

  initTimeline({ gsap, ScrollTrigger, reduced });
  initNavSpy();

  /* 이미지가 늦게 로딩되면 높이가 바뀌어 트리거 위치가 어긋난다. 로딩 후 한 번 다시 계산한다. */
  window.addEventListener('load', () => ScrollTrigger.refresh());

  return { lenis };
}

/* ── 앵커 이동 ─────────────────────────────────────────────
   Lenis 가 켜져 있으면 브라우저 기본 앵커 점프와 Lenis 가 서로 스크롤 위치를
   다르게 잡아 화면이 튄다. 링크를 가로채 Lenis 한쪽으로만 몰아 준다.
   Lenis 가 없으면(모션 최소화 등) 브라우저 기본 동작을 그대로 둔다. */
function headerOffset() {
  const bar = document.querySelector('.topbar');
  return bar ? bar.getBoundingClientRect().height + 12 : 0;
}

function initAnchors(lenis) {
  if (!lenis) return;

  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    ev.preventDefault();
    lenis.scrollTo(el, {
      offset: -headerOffset(),
      duration: 0.9,
      /* 주소창 갱신과 초점 이동은 스크롤이 끝난 뒤에 한다.
         이동하는 도중에 주소를 바꾸면 브라우저의 스크롤 복원이 끼어들어
         방금 지나온 자리로 되돌아간다. */
      onComplete() {
        history.replaceState(null, '', `#${id}`);
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      },
    });
  });

  // 해시를 달고 들어온 경우에도 같은 경로로 처리한다.
  if (location.hash.length > 1) {
    const el = document.getElementById(location.hash.slice(1));
    if (el) requestAnimationFrame(() => lenis.scrollTo(el, { offset: -headerOffset(), immediate: true }));
  }
}

/* ── 타임라인 점등 ─────────────────────────────────────────
   스크롤 진행에 맞춰 이벤트 노드가 순서대로 켜진다.
   '뒤로 갈수록 이벤트가 몰린다'는 밀도 자체가 메시지다. */
function initTimeline({ gsap, ScrollTrigger, reduced }) {
  const items = document.querySelectorAll('.tl__item');
  if (!items.length) return;

  if (reduced) {
    // 모션 최소화 설정이면 전체를 켜진 상태로 펼쳐 둔다.
    items.forEach((el) => el.classList.add('is-lit'));
    return;
  }

  items.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      onEnter: () => el.classList.add('is-lit'),
      onLeaveBack: () => el.classList.remove('is-lit'),
    });
  });
}

/* ── 내비게이션 현재 위치 표시 ────────────────────────────── */
function initNavSpy() {
  const links = Array.from(document.querySelectorAll('.nav__list a[href^="#"]'));
  if (!links.length || !('IntersectionObserver' in window)) return;

  const map = new Map();
  links.forEach((a) => {
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (el) map.set(el, a);
  });

  let current = null;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const a = map.get(e.target);
        if (!a || a === current) continue;
        if (current) current.removeAttribute('aria-current');
        a.setAttribute('aria-current', 'true');
        current = a;
      }
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  map.forEach((_a, el) => io.observe(el));
}

function revealAllStatically() {
  document.querySelectorAll('.step').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
  document.querySelectorAll('.tl__item').forEach((el) => el.classList.add('is-lit'));
}
