/* 수치는 코드에 적지 않는다. 전부 ../../data/*.json 에서 읽는다.
   여기 있는 것은 '어떤 모양으로 그릴지'뿐이고, 값이 갱신되면 JSON 만 고치면 된다. */

const cache = new Map();

function css(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function palette() {
  return {
    cn: css('--c-cn', '#35d6bd'),
    us: css('--c-us', '#f2a65a'),
    c3: css('--c3', '#7bb2f0'),
    c4: css('--c4', '#c08bea'),
    c5: css('--c5', '#9aa8bd'),
    grid: css('--c-grid', 'rgba(200,208,222,0.14)'),
    tick: css('--c-tick', '#8d97a8'),
    fg: css('--fg', '#e6ebf3'),
    surface: css('--surface', '#1b2230'),
    line: css('--line', '#2b3446'),
  };
}

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function baseOptions(spec) {
  const p = palette();
  return {
    responsive: true,
    maintainAspectRatio: false,
    devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    animation: REDUCED() ? false : { duration: 750, easing: 'easeOutQuart' },
    interaction: { mode: 'nearest', intersect: false },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: p.fg, boxWidth: 12, boxHeight: 12, usePointStyle: true, padding: 14 },
      },
      tooltip: {
        backgroundColor: '#0b0d12',
        borderColor: p.line,
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: p.fg,
        footerColor: p.tick,
        footerFont: { weight: 'normal' },
        padding: 10,
        boxPadding: 4,
        callbacks: {
          // 조건이 붙은 수치는 조건을 함께 보여 준다. 이 사이트의 핵심 원칙이다.
          footer: () => (spec.source ? `출처: ${spec.source}` : ''),
        },
      },
    },
  };
}

function gridScale(p, label, extra = {}) {
  return {
    grid: { color: p.grid, drawBorder: false },
    border: { display: false },
    ticks: { color: p.tick, font: { size: 11 } },
    title: label ? { display: true, text: label, color: p.tick, font: { size: 11 } } : undefined,
    ...extra,
  };
}

/* 막대 끝에 짧은 라벨을 붙이는 작은 플러그인.
   datalabels 플러그인을 따로 벤더링하지 않으려고 직접 그린다. */
function endLabelPlugin(getText, opts = {}) {
  return {
    id: 'endLabel-' + Math.random().toString(36).slice(2),
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      const p = palette();
      ctx.save();
      ctx.font = `600 11px ${css('--font', 'system-ui')}`;
      ctx.textBaseline = 'middle';
      // 세로 막대는 막대 위에, 가로 막대·산점은 오른쪽에 붙인다.
      const vertical = chart.config.type === 'bar' && chart.options.indexAxis !== 'y';
      chart.data.datasets.forEach((ds, di) => {
        const meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        meta.data.forEach((el, i) => {
          const text = getText(di, i, chart);
          if (!text) return;
          ctx.fillStyle = opts.color || p.tick;
          if (vertical) {
            ctx.textAlign = 'center';
            ctx.fillText(text, el.x, el.y - 10);
          } else {
            ctx.textAlign = 'left';
            ctx.fillText(text, el.x + 8, el.y);
          }
        });
      });
      ctx.restore();
    },
  };
}

/* ── 차트별 어댑터 ────────────────────────────────────────── */
const ADAPTERS = {
  /* 출력 단가(로그) × 지능지수. 중국 모델과 비교군을 별도 시리즈·별도 색으로 나눈다. */
  'ch-price-perf'(spec) {
    const p = palette();
    const mk = (kind, label, color, style) => ({
      label,
      data: spec.scatter
        .filter((d) => d.kind === kind)
        .map((d) => ({ x: d.out_usd_per_m, y: d.aa_index, model: d.model, entity: d.entity, inp: d.in_usd_per_m })),
      backgroundColor: color,
      borderColor: color,
      pointStyle: style, // 색만으로 구분하지 않도록 형태도 다르게 둔다
      pointRadius: 8,
      pointHoverRadius: 11,
    });
    const opts = baseOptions(spec);
    opts.plugins.tooltip.callbacks.label = (ctx) => {
      const r = ctx.raw;
      return `${r.model} — 지능지수 ${r.y}, 출력 $${r.x}/1M (입력 $${r.inp})`;
    };
    opts.scales = {
      x: gridScale(p, spec.axis.x_label, {
        type: 'logarithmic',
        min: 3,
        max: 40,
        ticks: { color: p.tick, font: { size: 11 }, callback: (v) => ([5, 10, 25].includes(v) ? `$${v}` : '') },
      }),
      y: gridScale(p, spec.axis.y_label, { min: 54, max: 66 }),
    };
    opts.layout = { padding: { right: 96, top: 8 } }; // 점 옆 모델명이 잘리지 않게
    return {
      config: {
        type: 'scatter',
        data: { datasets: [mk('cn', '중국 모델', p.cn, 'circle'), mk('us', '비교군(미국 랩)', p.us, 'triangle')] },
        options: opts,
      },
      plugins: [
        endLabelPlugin((di, i, chart) => {
          const r = chart.data.datasets[di].data[i];
          return r ? r.model : '';
        }),
      ],
    };
  },

  /* 플랫폼별 목록에서 중국 모델이 차지한 비율. 모집단이 달라 비율끼리 비교하지 않도록 라벨에 원분수를 붙인다. */
  'ch-adoption-share'(spec) {
    const p = palette();
    const rows = spec.rows;
    const opts = baseOptions(spec);
    opts.plugins.legend.display = false;
    opts.plugins.tooltip.callbacks.label = (ctx) => {
      const r = rows[ctx.dataIndex];
      return `${r.cn_count} / ${r.total} (${((r.cn_count / r.total) * 100).toFixed(1)}%)`;
    };
    opts.plugins.tooltip.callbacks.afterLabel = (ctx) => {
      const r = rows[ctx.dataIndex];
      const bits = [`조회 ${r.as_of}`];
      if (r.salvageable) bits.push('기각 카드의 정정값');
      if (r.note) bits.push(r.note);
      return bits.join(' · ');
    };
    opts.indexAxis = 'y';
    opts.scales = {
      x: gridScale(p, '중국 모델 비율(%)', { min: 0, max: 100 }),
      y: gridScale(p, null, { grid: { display: false }, ticks: { color: p.fg, font: { size: 11 } } }),
    };
    opts.layout = { padding: { right: 64 } };
    return {
      config: {
        type: 'bar',
        data: {
          labels: rows.map((r) => r.platform),
          datasets: [
            {
              label: '중국 모델 비율',
              data: rows.map((r) => +((r.cn_count / r.total) * 100).toFixed(1)),
              backgroundColor: rows.map((r) => (r.salvageable ? p.c3 : p.cn)),
              borderRadius: 4,
              barThickness: 18,
            },
          ],
        },
        options: opts,
      },
      plugins: [
        endLabelPlugin((di, i) => `${rows[i].cn_count}/${rows[i].total}`),
      ],
    };
  },

  /* GGUF 월 다운로드. 파생 모델 수는 단위가 달라 이 축에 얹지 않고 캡션 옆 수치로 뺐다. */
  'ch-gguf'(spec) {
    const p = palette();
    const rows = spec.gguf_monthly;
    const opts = baseOptions(spec);
    opts.plugins.legend.display = false;
    opts.indexAxis = 'y';
    opts.plugins.tooltip.callbacks.label = (ctx) =>
      `${(ctx.parsed.x / 1e6).toFixed(1)}백만 회 / 월`;
    opts.scales = {
      x: gridScale(p, '월 다운로드(백만 회)', {
        min: 0,
        ticks: { color: p.tick, font: { size: 11 }, callback: (v) => (v / 1e6).toFixed(0) },
      }),
      y: gridScale(p, null, { grid: { display: false }, ticks: { color: p.fg } }),
    };
    opts.layout = { padding: { right: 56 } };
    return {
      config: {
        type: 'bar',
        data: {
          labels: rows.map((r) => r.family),
          datasets: [
            {
              label: '월 다운로드',
              data: rows.map((r) => r.downloads),
              backgroundColor: rows.map((r) => (r.kind === 'cn' ? p.cn : p.us)),
              borderRadius: 4,
              barThickness: 26,
            },
          ],
        },
        options: opts,
      },
      plugins: [endLabelPlugin((di, i) => `${(rows[i].downloads / 1e6).toFixed(1)}M`)],
    };
  },

  /* 오픈 모델 수 2022 vs 2025, 중국·미국 시리즈 분리 */
  'ch-open-counts'(spec) {
    const p = palette();
    const years = ['2022', '2025'];
    const opts = baseOptions(spec);
    opts.scales = {
      x: gridScale(p, null, { grid: { display: false }, ticks: { color: p.fg } }),
      y: gridScale(p, spec.axis_label, { beginAtZero: true, grace: '12%' }),
    };
    opts.plugins.tooltip.callbacks.afterBody = () => spec.caption_extra ? [spec.caption_extra.note] : [];
    return {
      config: {
        type: 'bar',
        data: {
          labels: years,
          datasets: spec.series.map((s) => ({
            label: s.name,
            data: years.map((y) => s.points[y]),
            backgroundColor: s.kind === 'cn' ? p.cn : p.us,
            borderRadius: 4,
            maxBarThickness: 64,
          })),
        },
        options: opts,
      },
      plugins: [
        endLabelPlugin((di, i, chart) => {
          const v = chart.data.datasets[di].data[i];
          return v == null ? '' : String(v);
        }),
      ],
    };
  },

  /* 2024-05 가격 인하. 인하 전(회색)과 인하 후·진입가(청록)를 나란히 둔다. */
  'ch-price-war'(spec) {
    const p = palette();
    const rows = spec.rows;
    const opts = baseOptions(spec);
    opts.indexAxis = 'y';
    opts.plugins.tooltip.callbacks.afterLabel = (ctx) => rows[ctx.dataIndex].basis;
    opts.plugins.tooltip.callbacks.title = (items) => {
      const r = rows[items[0].dataIndex];
      return `${r.model} · ${r.date}`;
    };
    opts.scales = {
      x: gridScale(p, `${spec.unit}`, { min: 0, max: 21 }),
      y: gridScale(p, null, { grid: { display: false }, ticks: { color: p.fg, font: { size: 11 } } }),
    };
    opts.layout = { padding: { right: 48 } };
    return {
      config: {
        type: 'bar',
        data: {
          // Chart.js 는 배열을 여러 줄 라벨로 그린다. 줄바꿈 문자로는 나뉘지 않는다.
          labels: rows.map((r) => [r.vendor, r.model]),
          datasets: [
            {
              label: '인하 전',
              data: rows.map((r) => r.before_cny_per_m),
              backgroundColor: p.c5,
              borderRadius: 3,
              barPercentage: 0.72,
            },
            {
              label: '인하 후 · 진입가',
              data: rows.map((r) => r.after_cny_per_m),
              backgroundColor: p.cn,
              borderRadius: 3,
              barPercentage: 0.72,
            },
          ],
        },
        options: opts,
      },
      plugins: [
        endLabelPlugin((di, i, chart) => {
          const v = chart.data.datasets[di].data[i];
          return v == null ? '' : `${v}위안`;
        }),
      ],
    };
  },

  /* 총 파라미터(로그) + 막대 끝에 활성 비율. 총/활성을 같은 축에 겹치면 활성이 안 보인다. */
  'ch-params-active'(spec) {
    const p = palette();
    const rows = spec.rows;
    const opts = baseOptions(spec);
    opts.indexAxis = 'y';
    opts.plugins.legend.display = false;
    opts.plugins.tooltip.callbacks.label = (ctx) => {
      const r = rows[ctx.dataIndex];
      const active = r.active_b == null ? '미공개' : `${r.active_b}B`;
      const pct = r.active_pct_is_upper_bound ? `< ${r.active_pct}%` : `${r.active_pct}%`;
      return `총 ${r.total_b}B · 활성 ${active} (${pct})`;
    };
    opts.plugins.tooltip.callbacks.afterLabel = (ctx) => rows[ctx.dataIndex].note || '';
    opts.scales = {
      x: gridScale(p, spec.axis_label, {
        type: 'logarithmic',
        min: 80,
        max: 4000,
        ticks: {
          color: p.tick,
          font: { size: 11 },
          callback: (v) => ([100, 300, 1000, 3000].includes(v) ? String(v) : ''),
        },
      }),
      y: gridScale(p, null, { grid: { display: false }, ticks: { color: p.fg, font: { size: 11 } } }),
    };
    opts.layout = { padding: { right: 74 } };
    return {
      config: {
        type: 'bar',
        data: {
          labels: rows.map((r) => r.model),
          datasets: [
            {
              label: '총 파라미터(B)',
              data: rows.map((r) => r.total_b),
              backgroundColor: rows.map((r) => (r.kind === 'cn' ? p.cn : p.us)),
              borderRadius: 4,
              barThickness: 18,
            },
          ],
        },
        options: opts,
      },
      plugins: [
        endLabelPlugin((di, i) => {
          const r = rows[i];
          return r.active_pct_is_upper_bound ? `활성 <${r.active_pct}%` : `활성 ${r.active_pct}%`;
        }),
      ],
    };
  },

  /* 국산 칩 4사 성장률. 기간이 회사마다 달라 라벨과 툴팁에 반드시 기간을 넣는다. */
  'ch-chip-revenue'(spec) {
    const p = palette();
    const rows = spec.rows;
    const opts = baseOptions(spec);
    opts.indexAxis = 'y';
    opts.plugins.legend.display = false;
    opts.plugins.tooltip.callbacks.title = (items) => {
      const r = rows[items[0].dataIndex];
      return `${r.ko} (${r.zh})`;
    };
    opts.plugins.tooltip.callbacks.label = (ctx) => {
      const r = rows[ctx.dataIndex];
      return `${r.period} 매출 ${r.revenue_cny_100m}억 위안 · 전년 동기 대비 +${r.growth_pct}%`;
    };
    opts.plugins.tooltip.callbacks.afterLabel = (ctx) => rows[ctx.dataIndex].note || '';
    opts.scales = {
      x: gridScale(p, spec.axis_label, { min: 0, max: 240 }),
      y: gridScale(p, null, { grid: { display: false }, ticks: { color: p.fg, font: { size: 11 } } }),
    };
    opts.layout = { padding: { right: 128 } };
    return {
      config: {
        type: 'bar',
        data: {
          labels: rows.map((r) => [r.ko, r.period]),
          datasets: [
            {
              label: '전년 동기 대비 성장률',
              data: rows.map((r) => r.growth_pct),
              backgroundColor: p.cn,
              borderRadius: 4,
              barThickness: 20,
            },
          ],
        },
        options: opts,
      },
      plugins: [
        endLabelPlugin((di, i) => `+${rows[i].growth_pct}% · ${rows[i].revenue_cny_100m}억 위안`),
      ],
    };
  },

  /* 중·미 라이선스 구성 100% 누적 가로 막대 */
  'ch-license-split'(spec) {
    const p = palette();
    const opts = baseOptions(spec);
    opts.indexAxis = 'y';
    opts.plugins.tooltip.callbacks.label = (ctx) => `${ctx.dataset.label} ${ctx.parsed.x}%`;
    opts.scales = {
      x: gridScale(p, '비율(%)', { stacked: true, min: 0, max: 100 }),
      y: gridScale(p, null, { stacked: true, grid: { display: false }, ticks: { color: p.fg } }),
    };
    return {
      config: {
        type: 'bar',
        data: {
          labels: [
            `${spec.cn.label} (${spec.cn.population}건)`,
            `${spec.us.label} (건수 미공개)`,
          ],
          datasets: [
            { label: 'Apache 2.0', data: [spec.cn.apache, null], backgroundColor: p.cn, borderRadius: 3, barThickness: 34 },
            { label: 'MIT', data: [spec.cn.mit, null], backgroundColor: p.c3, borderRadius: 3, barThickness: 34 },
            { label: 'Apache 2.0 + MIT', data: [null, spec.us.apache_mit], backgroundColor: p.c4, borderRadius: 3, barThickness: 34 },
            { label: '개발사 자체 약관', data: [null, spec.us.custom], backgroundColor: p.us, borderRadius: 3, barThickness: 34 },
            { label: '기타 · 미표기', data: [spec.cn.other, spec.us.none], backgroundColor: p.c5, borderRadius: 3, barThickness: 34 },
          ],
        },
        options: opts,
      },
      plugins: [],
    };
  },
};

async function loadSpec(url) {
  if (cache.has(url)) return cache.get(url);
  const promise = fetch(url).then((res) => {
    if (!res.ok) throw new Error(`${url} 를 불러오지 못했습니다 (${res.status})`);
    return res.json();
  });
  cache.set(url, promise);
  return promise;
}

function showError(canvas, message) {
  const holder = canvas.parentElement;
  if (!holder) return;
  const box = document.createElement('p');
  box.className = 'viz__error';
  box.textContent = message;
  canvas.replaceWith(box);
}

export async function initChart(canvas) {
  const { Chart } = window;
  if (!Chart) {
    showError(canvas, '차트 라이브러리를 불러오지 못했습니다. 아래 «수치 보기»에서 같은 값을 확인할 수 있습니다.');
    return null;
  }
  if (canvas.dataset.chartReady === '1') return null;
  canvas.dataset.chartReady = '1';

  const url = canvas.dataset.chart;
  const spec = await loadSpec(url);
  const id = canvas.dataset.chartId || spec.chart_id;
  const adapter = ADAPTERS[id];
  if (!adapter) throw new Error(`${id} 에 해당하는 차트 어댑터가 없습니다`);

  const { config, plugins } = adapter(spec);
  config.plugins = plugins;
  return new Chart(canvas, config);
}

export function initCharts(root = document) {
  const nodes = root.querySelectorAll('[data-chart]');
  nodes.forEach((canvas) => {
    initChart(canvas).catch((err) => {
      console.warn('[charts] 차트 하나를 그리지 못했습니다. 나머지는 그대로 둡니다.', err);
      showError(canvas, '이 차트를 불러오지 못했습니다. 아래 «수치 보기»에서 같은 값을 확인할 수 있습니다.');
    });
  });
}
