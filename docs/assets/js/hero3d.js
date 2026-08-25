/* three.js 는 정적 import 로 가져오지 않는다.
   정적 import 로 두면 three.js 하나를 못 불러왔을 때 main.js 의 모듈 그래프 전체가
   실패해 차트·슬라이드·다이어그램까지 같이 죽는다. 여기서만 동적으로 부른다. */

/* 히어로 입자 수는 근거가 있는 숫자다.
   32 = 2022년 중국 오픈 모델 수, 337 = 2025년 수 (f-D-factors-015).
   장식이 아니라 이 페이지의 출발 사실을 그대로 그린 것이므로 임의로 바꾸지 않는다. */
const START_COUNT = 32;
const END_COUNT = 337;
const GROW_UNTIL = 0.2; // 문서 전체 스크롤의 20% 지점에서 337개가 된다

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/* 저사양 기기에서는 히어로에서 프레임이 끊기는 쪽이 더 나쁘다. 정지 이미지로 간다.
   화면이 좁다는 것만으로 끄지는 않는다. 요즘 휴대전화는 이 정도 장면은 무리 없이 그린다. */
function lowPowered() {
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === 'number' && cores > 0 && cores <= 2) return true;
  if (navigator.connection && navigator.connection.saveData) return true;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
  if (window.innerWidth < 360) return true;
  return false;
}

const isNarrow = () => window.innerWidth < 768;

function showFallback(container, reason) {
  const src = container.dataset.fallback;
  container.dataset.mode = reason;
  if (!src) return;
  const img = new Image();
  img.src = src;
  img.alt = '';
  img.decoding = 'async';
  img.width = 1536;
  img.height = 864;
  container.replaceChildren(img);
}

function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export async function initHero3D(container, { reduced = false } = {}) {
  if (reduced) { showFallback(container, 'reduced-motion'); return null; }
  if (!webglAvailable()) { showFallback(container, 'no-webgl'); return null; }
  if (lowPowered()) { showFallback(container, 'low-power'); return null; }

  let THREE;
  try {
    THREE = await import('three');
  } catch (err) {
    showFallback(container, 'no-three');
    console.warn('[hero3d] three.js 를 불러오지 못해 정지 이미지로 대체합니다.', err);
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (err) {
    showFallback(container, 'no-webgl');
    return null;
  }

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  // 2 를 넘기면 이득 없이 무거워진다. 좁은 화면에서는 한 단계 더 낮춘다.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isNarrow() ? 1.5 : 2));
  renderer.setSize(width, height, false);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.replaceChildren(renderer.domElement);
  container.dataset.mode = 'webgl';

  /* 세로로 긴 화면에서는 가로로 넓게 퍼뜨리면 입자가 화면 밖으로 나간다.
     퍼지는 폭 자체를 화면 비율에 맞춰 잡는다. */
  const narrow = isNarrow();
  const SPREAD_X = narrow ? 15 : 40;
  const SPREAD_Y = narrow ? 28 : 20;
  const FOV = 58;
  const HALF_TAN = Math.tan((FOV * Math.PI) / 360);

  function fitZ(aspect) {
    const needX = (SPREAD_X / 2 + 2.5) / (HALF_TAN * Math.max(aspect, 0.2));
    const needY = (SPREAD_Y / 2 + 2) / HALF_TAN;
    return Math.max(needX, needY);
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.1, 400);
  let baseZ = fitZ(width / height);
  camera.position.z = baseZ;

  /* 왼쪽에서 오른쪽으로 갈수록 촘촘해지도록 x 순으로 정렬해 둔다.
     drawRange 를 늘리면 왼쪽에서부터 입자가 불어나는 것처럼 보인다. */
  const raw = [];
  for (let i = 0; i < END_COUNT; i++) {
    const t = i / (END_COUNT - 1);
    const x = -SPREAD_X / 2 + Math.pow(t, 0.72) * SPREAD_X + (Math.random() - 0.5) * SPREAD_X * 0.085;
    const y = (Math.random() - 0.5) * SPREAD_Y * (1 - 0.35 * t);
    const z = (Math.random() - 0.5) * 16;
    raw.push([x, y, z]);
  }
  raw.sort((a, b) => a[0] - b[0]);

  const positions = new Float32Array(END_COUNT * 3);
  const sizes = new Float32Array(END_COUNT);
  raw.forEach((p, i) => {
    positions[i * 3] = p[0];
    positions[i * 3 + 1] = p[1];
    positions[i * 3 + 2] = p[2];
    sizes[i] = i < START_COUNT ? 1.5 : 1;
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    size: narrow ? 0.4 : 0.26, // 카메라가 더 뒤에 있는 좁은 화면에서 입자가 사라지지 않게
    color: new THREE.Color(cssVar('--accent', '#35d6bd')),
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);
  geometry.setDrawRange(0, START_COUNT);
  scene.add(points);

  /* 가까운 입자를 잇는 가는 선. 성좌처럼 보이게 하는 부분이고,
     한 번만 계산해 두므로 매 프레임 비용이 들지 않는다. */
  const linePos = [];
  const lineIdx = [];
  const maxNeighbor = isNarrow() ? 4 : 6; // 좁은 화면에서는 잇는 선을 줄인다
  for (let i = 0; i < END_COUNT; i++) {
    for (let j = i + 1; j < Math.min(i + maxNeighbor, END_COUNT); j++) {
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      if (dx * dx + dy * dy + dz * dz < (narrow ? 5 : 9)) {
        linePos.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
        linePos.push(positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]);
        lineIdx.push(j); // 이 선이 몇 번째 입자까지 보여야 나타나는지
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePos), 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(cssVar('--accent', '#35d6bd')),
    transparent: true,
    opacity: 0.16,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lineGeo.setDrawRange(0, 0);
  scene.add(lines);

  let running = true;
  let raf = 0;
  const clock = new THREE.Clock();
  let shown = START_COUNT;

  function scrollProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  function frame() {
    if (!running) return;
    const t = clock.getElapsedTime();

    /* 스크롤 위치는 매 프레임 한 번만 읽는다. scroll 리스너를 따로 붙이지 않는다. */
    const p = Math.min(1, scrollProgress() / GROW_UNTIL);
    const target = Math.round(START_COUNT + (END_COUNT - START_COUNT) * p);
    shown += (target - shown) * 0.08;
    const count = Math.max(START_COUNT, Math.round(shown));
    geometry.setDrawRange(0, count);

    let lineCount = 0;
    for (let k = 0; k < lineIdx.length; k++) {
      if (lineIdx[k] < count) lineCount = (k + 1) * 2;
    }
    lineGeo.setDrawRange(0, lineCount);

    points.rotation.y = Math.sin(t * 0.06) * 0.16;
    points.rotation.x = Math.sin(t * 0.09) * 0.05;
    lines.rotation.copy(points.rotation);

    camera.position.z = baseZ * (1 + p * 0.3); // 입자가 불어나는 동안 카메라가 뒤로 빠진다

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  frame();

  /* 히어로가 화면 밖이면 렌더를 멈춘다. 안 그러면 페이지 끝까지 GPU 를 계속 쓴다. */
  const io = new IntersectionObserver(
    ([e]) => {
      const next = e.isIntersecting;
      if (next === running) return;
      running = next;
      if (running) { clock.getDelta(); frame(); } else { cancelAnimationFrame(raf); }
    },
    { threshold: 0.01 }
  );
  io.observe(container);

  const onVisibility = () => {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (!running) { running = true; clock.getDelta(); frame(); }
  };
  document.addEventListener('visibilitychange', onVisibility);

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      baseZ = fitZ(camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }, 150);
  };
  window.addEventListener('resize', onResize, { passive: true });

  return {
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      lineGeo.dispose();
      material.dispose();
      lineMat.dispose();
      renderer.dispose();
      container.replaceChildren();
    },
  };
}
