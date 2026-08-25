/* 숫자 카운트업. 최종 숫자는 HTML 에 이미 들어 있고 여기서는 표시만 바꾼다.
   스크립트가 실패해도 확정 숫자가 그대로 보인다. */

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function format(value, decimals) {
  return decimals > 0
    ? value.toFixed(decimals)
    : Math.round(value).toLocaleString('ko-KR');
}

function run(el) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const decimals = Number(el.dataset.countDecimals || 0);
  const prefix = el.dataset.countPrefix || '';
  const suffix = el.dataset.countSuffix || '';
  const final = prefix + format(target, decimals) + suffix;

  if (REDUCED()) { el.textContent = final; return; } // 최종 숫자를 바로 표시한다

  const duration = 900;
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = prefix + format(target * eased, decimals) + suffix;
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = final;
  }
  requestAnimationFrame(tick);
}

export function initCounters(root = document) {
  const nodes = root.querySelectorAll('[data-count]');
  if (!nodes.length) return;

  if (!('IntersectionObserver' in window)) {
    nodes.forEach(run);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        run(e.target); // 뷰포트 진입 시 1회
      }
    },
    { threshold: 0.4 }
  );
  nodes.forEach((el) => io.observe(el));
}
