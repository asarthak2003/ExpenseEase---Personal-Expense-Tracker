let currentParams = { search: '', category: '', sort: 'date-desc', page: 1 };
let searchTimer = null; // debounce timer for search input

async function loadExpenses(params = {}) {
  currentParams = { ...currentParams, ...params };
  const { search, category, sort, page } = currentParams;

  const qs = new URLSearchParams({ search, category, sort, page, size: 10 }).toString();
  const res = await apiFetch(`/api/expenses?${qs}`);
  if (!res) return;
  const json = await res.json();
  const d = json.data;
  if (!d) return;

  renderExpenseList(d.expenses || []);
  renderPagination(d);
  document.getElementById('total-count').textContent = d.totalItems ?? 0;
}

function renderExpenseList(list) {
  const el = document.getElementById('expense-list');
  if (!list.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon">💸</div>
      <p>No expenses found.</p>
    </div>`;
    return;
  }
  el.innerHTML = list.map(e => {
    const c = catCfg(e.category);
    return `<div class="exp-row">
      <div class="exp-info">
        <div class="exp-title-txt">${esc(e.title)}</div>
        <div class="exp-meta">
          ${e.date}${e.description ? ' · ' + esc(e.description).substring(0, 45) : ''}
        </div>
      </div>
      <span class="exp-cat" style="color:${c.color}">${c.icon} ${esc(e.category)}</span>
      <div class="exp-amt">${fmt(e.amount)}</div>
      <div class="exp-acts">
        <a href="/add-expense.html?id=${e.id}" class="ico-btn edit" title="Edit">✏️</a>
        <button class="ico-btn del" title="Delete" onclick="deleteExpense(${e.id})">🗑️</button>
      </div>
    </div>`;
  }).join('');
}

function renderPagination(d) {
  const el    = document.getElementById('pagination');
  const total = d.totalItems ?? 0;
  const pages = d.totalPages ?? 1;
  const cur   = d.page ?? 1;
  const start = d.pageStart ?? 0;
  const end   = d.pageEnd ?? 0;

  if (pages <= 1) { el.style.display = 'none'; return; }
  el.style.display = 'flex';

  document.getElementById('pag-info').textContent =
      `Showing ${start}–${end} of ${total}`;

  const btns = document.getElementById('pag-btns');
  let html = `<button class="pag-btn" ${cur === 1 ? 'disabled' : ''}
      onclick="loadExpenses({page:${cur - 1}})">‹ Prev</button>`;

  for (let p = Math.max(1, cur - 2); p <= Math.min(pages, cur + 2); p++) {
    html += `<button class="pag-btn ${p === cur ? 'current' : ''}"
        onclick="loadExpenses({page:${p}})">${p}</button>`;
  }

  html += `<button class="pag-btn" ${cur === pages ? 'disabled' : ''}
      onclick="loadExpenses({page:${cur + 1}})">Next ›</button>`;
  btns.innerHTML = html;
}

async function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  const res = await apiFetch(`/api/expenses/${id}`, { method: 'DELETE' });
  if (res && res.ok) loadExpenses();
}

// ── Dynamic listeners — no buttons needed ──────────────────────────────────

// Search: debounced 400ms so it doesn't fire on every keystroke
document.getElementById('search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadExpenses({
      search: document.getElementById('search').value.trim(),
      page: 1,
    });
  }, 400);
});

// Category dropdown: fires instantly on change
document.getElementById('cat-filter').addEventListener('change', () => {
  loadExpenses({
    category: document.getElementById('cat-filter').value,
    page: 1,
  });
});

// Sort dropdown: fires instantly on change
document.getElementById('sort-filter').addEventListener('change', () => {
  loadExpenses({
    sort: document.getElementById('sort-filter').value,
    page: 1,
  });
});

loadExpenses();