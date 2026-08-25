/* 라이선스 표의 행 확장과 '지역 제외' 필터.
   표 본문은 HTML 에 이미 다 들어 있고, 상세 행은 처음에 hidden 으로 접혀 있을 뿐이다.
   스크립트가 실패하면 아래 initLicenseTable 의 catch 에서 전부 펼쳐 둔다. */

export function initLicenseTable(root = document) {
  const table = root.querySelector('[data-license-table]');
  if (!table) return;

  const toggles = table.querySelectorAll('.lic__toggle');
  toggles.forEach((btn) => {
    const detail = document.getElementById(btn.getAttribute('aria-controls'));
    if (!detail) return;
    detail.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '상세';
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.textContent = open ? '상세' : '접기';
      detail.hidden = open;
    });
  });

  const filter = root.querySelector('[data-region-filter]');
  if (!filter) return;
  const status = root.querySelector('[data-license-count]');
  const rows = Array.from(table.querySelectorAll('.lic__row'));
  const total = rows.length;

  function apply(on) {
    let shown = 0;
    rows.forEach((tr) => {
      const match = !on || tr.dataset.regionExclusion === 'yes';
      tr.classList.toggle('is-dimmed', !match);
      tr.hidden = on && !match;
      const detail = document.getElementById(tr.dataset.detailId);
      if (detail && on && !match) {
        detail.hidden = true;
        const btn = tr.querySelector('.lic__toggle');
        if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.textContent = '상세'; }
      }
      if (match) shown += 1;
    });
    filter.setAttribute('aria-pressed', String(on));
    if (status) {
      status.textContent = on
        ? `지역 제외 조항이 있는 ${shown}행만 표시 중 (전체 ${total}행)`
        : `전체 ${total}행`;
    }
  }

  filter.addEventListener('click', () => {
    apply(filter.getAttribute('aria-pressed') !== 'true');
  });
  apply(false);
}
