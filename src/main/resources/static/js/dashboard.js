async function loadDashboard() {
  const res = await apiFetch('/api/expenses/summary');
  if (!res) return;
  const json = await res.json();
  const d = json.data;
  if (!d) return;

  document.getElementById('d-total').textContent       = fmt(d.totalAmount);
  document.getElementById('d-count').textContent       = d.totalExpenses ?? 0;
  document.getElementById('d-month').textContent       = fmt(d.monthTotal);
  document.getElementById('d-month-label').textContent = d.monthLabel || '';

  const topEl = document.getElementById('d-top-cat');
  if (d.topCategory) {
    const c = catCfg(d.topCategory);
    topEl.textContent = `${c.icon} ${d.topCategory}`;
  } else {
    topEl.textContent = '—';
  }

  renderRecentExpenses(d.recentExpenses || []);
  renderCategoryBars(d.categoryBreakdown || {});
}

function renderRecentExpenses(list) {
  const el = document.getElementById('recent-list');
  if (!list.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon">💸</div>
      <p>No expenses yet. <a href="#" onclick="openModal();return false;">Add your first!</a></p>
    </div>`;
    return;
  }
  el.innerHTML = list.map(e => {
    const c = catCfg(e.category);
    return `<div class="exp-row">
      <div class="exp-info">
        <div class="exp-title-txt">${esc(e.title)}</div>
        <div class="exp-meta">${e.date}</div>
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

function renderCategoryBars(catMap) {
  const el = document.getElementById('cat-bar-list');
  const entries = Object.entries(catMap);
  if (!entries.length) {
    el.innerHTML = '<div class="no-data">No data yet</div>';
    return;
  }
  el.innerHTML = entries.map(([cat, amt]) => {
    const c = catCfg(cat);
    return `<div class="cat-row">
      <div class="cat-row-top">
        <span class="cat-name">${c.icon} ${cat}</span>
        <span class="cat-amt">${fmt(amt)}</span>
      </div>
    </div>`;
  }).join('');
}

async function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  const res = await apiFetch(`/api/expenses/${id}`, { method: 'DELETE' });
  if (res && res.ok) loadDashboard();
}

loadDashboard();