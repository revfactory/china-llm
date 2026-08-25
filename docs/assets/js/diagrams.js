/* SVG 다이어그램의 움직임.
   그림 자체는 HTML 안에 <svg> 로 이미 그려져 있고, 여기서는 클래스만 바꾼다.
   스크립트가 실패하면 markup 에 미리 넣어 둔 '완성 상태'가 그대로 남는다. */

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* dg-moe: 토큰 세 개가 차례로 지나가며 전문가 격자에서 두세 칸만 켜진다.
   HTML 의 각 칸에 data-on="0,1" 처럼 '어느 단계에서 켜지는가'를 적어 두었다. */
function moeSequence(svg, step) {
  svg.querySelectorAll('[data-on]').forEach((cell) => {
    const steps = cell.dataset.on.split(',').map(Number);
    cell.classList.toggle('is-on', steps.includes(step));
  });
  svg.querySelectorAll('[data-token]').forEach((t) => {
    t.style.opacity = Number(t.dataset.token) === step ? '1' : '0.18';
  });
  const label = svg.querySelector('[data-moe-step-label]');
  if (label) label.textContent = `토큰 ${step + 1} — 전문가 16개 중 2개만 켠다`;
}

/* dg-sparse-attn: 완전 어텐션 쪽 칸이 스크롤에 따라 지워지며 희소 쪽 모양이 된다. */
function sparseProgress(svg, p) {
  svg.querySelectorAll('[data-drop]').forEach((cell) => {
    const threshold = Number(cell.dataset.drop);
    cell.style.opacity = p >= threshold ? '0.08' : '1';
  });
}

export function initDiagrams(root = document) {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const reduced = REDUCED();

  const moe = root.querySelector('[data-diagram="dg-moe"]');
  if (moe) {
    if (reduced || !gsap || !ScrollTrigger) {
      moeSequence(moe, 2); // 점등이 완성된 정지 상태
    } else {
      const holder = moe.closest('.viz') || moe;
      let last = -1;
      ScrollTrigger.create({
        trigger: holder,
        start: 'top 75%',
        end: 'bottom 35%',
        scrub: true,
        onUpdate(self) {
          const step = Math.min(2, Math.floor(self.progress * 3));
          if (step !== last) { last = step; moeSequence(moe, step); }
        },
      });
      moeSequence(moe, 0);
    }
  }

  const sparse = root.querySelector('[data-diagram="dg-sparse-attn"]');
  if (sparse) {
    if (reduced || !gsap || !ScrollTrigger) {
      sparseProgress(sparse, 1); // 희소 어텐션 쪽이 완성된 정지 상태
    } else {
      const holder = sparse.closest('.viz') || sparse;
      ScrollTrigger.create({
        trigger: holder,
        start: 'top 78%',
        end: 'bottom 40%',
        scrub: true,
        onUpdate(self) { sparseProgress(sparse, self.progress); },
      });
      sparseProgress(sparse, 0);
    }
  }

  /* dg-chip-timeline: 노드가 왼쪽에서 오른쪽으로 순서대로 켜진다. */
  const chip = root.querySelector('[data-diagram="dg-chip-timeline"]');
  if (chip) {
    const nodes = chip.querySelectorAll('[data-chip-node]');
    if (reduced || !gsap || !ScrollTrigger) {
      nodes.forEach((n) => n.classList.add('is-on'));
    } else {
      const holder = chip.closest('.viz') || chip;
      const light = (p) => {
        const lit = Math.round(p * nodes.length);
        nodes.forEach((n, i) => n.classList.toggle('is-on', i < lit));
      };
      ScrollTrigger.create({
        trigger: holder,
        start: 'top 78%',
        end: 'bottom 45%',
        scrub: true,
        onUpdate: (self) => light(self.progress),
      });
      // markup 에는 전부 켜진 상태로 적어 두었다(스크립트 실패 대비). 여기서 되돌린다.
      light(0);
    }
  }
}
