async function loadSummary() {
  const res = await apiFetch('/api/expenses/summary');
  if (!res) return;
  const json = await res.json();
  const d = json.data;
  if (!d) return;

  // Stat cards
  document.getElementById('s-total').textContent       = fmt(d.totalAmount);
  document.getElementById('s-count').textContent       =
      `${d.totalExpenses ?? 0} expense record${d.totalExpenses !== 1 ? 's' : ''}`;
  document.getElementById('s-month').textContent       = fmt(d.monthTotal);
  document.getElementById('s-month-label').textContent = d.monthLabel || '';
  document.getElementById('s-avg').textContent         = fmt(d.average);

  const breakdown = d.categoryBreakdown || {};
  const total     = parseFloat(d.totalAmount) || 0;

  const percents = (d.categoryPercents && Object.keys(d.categoryPercents).length > 0)
      ? d.categoryPercents
      : computePercents(breakdown, total);

  renderCategoryCards(breakdown, percents);
  renderMonthlyList(d.monthlyTotals || {}, d.monthlyCounts || {});

  // Trend sections — computed here from Java's monthly data
  renderMonthlyTrend(d.monthlyTotals || {}, d.monthlyCounts || {});
  renderYearlyTrend(d.monthlyTotals || {}, d.monthlyCounts || {});
}

function computePercents(breakdown, total) {
  const out = {};
  if (total <= 0) return out;
  Object.entries(breakdown).forEach(([cat, amt]) => {
    out[cat] = Math.round((parseFloat(amt) / total) * 100);
  });
  return out;
}

// ── Monthly trend — current year only ────────────────────────────────────────
function renderMonthlyTrend(totals, counts) {
  const currentYear = new Date().getFullYear();
  document.getElementById('current-year').textContent = currentYear;

  // All 12 months of the current year, in order Jan→Dec
  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                   'Jul','Aug','Sep','Oct','Nov','Dec'];

  // Build data for current year from Java's monthly map (keys like "Mar 2026")
  const data = months.map(m => {
    const key = `${m} ${currentYear}`;
    return {
      label: m,
      amount: parseFloat(totals[key] || 0),
      count:  counts[key] || 0,
    };
  });

  const maxAmt = Math.max(...data.map(d => d.amount), 1);
  const el = document.getElementById('monthly-trend-list');

  const hasData = data.some(d => d.amount > 0);
  if (!hasData) {
    el.innerHTML = `<div class="no-data">No expenses in ${currentYear} yet</div>`;
    return;
  }

  el.innerHTML = data.map(d => {
    const pct   = Math.round((d.amount / maxAmt) * 100);
    // Highlight current month
    const now   = new Date();
    const isNow = d.label === months[now.getMonth()];
    return `<div class="trend-bar-wrap">
      <div class="trend-label" style="${isNow ? 'color:#f0c040;font-weight:600' : ''}">${d.label}</div>
      <div class="trend-bar-bg">
        <div class="trend-bar-fill" style="width:${pct}%;background:${isNow ? '#f0c040' : '#3b82f6'}"></div>
      </div>
      <div class="trend-amt">${d.amount > 0 ? fmt(d.amount) : '—'}</div>
      <div class="trend-count">${d.count > 0 ? d.count + ' exp' : '—'}</div>
    </div>`;
  }).join('');
}

// ── Yearly trend — group Java's monthly data by year ─────────────────────────
function renderYearlyTrend(totals, counts) {
  // Aggregate months into years
  const yearMap   = {};  // year → total amount
  const yearCount = {};  // year → expense count

  Object.entries(totals).forEach(([monthKey, amt]) => {
    // monthKey format: "Mar 2026"
    const year = monthKey.split(' ')[1];
    if (!year) return;
    yearMap[year]   = (yearMap[year]   || 0) + parseFloat(amt);
    yearCount[year] = (yearCount[year] || 0) + (counts[monthKey] || 0);
  });

  const el = document.getElementById('yearly-trend-list');

  if (!Object.keys(yearMap).length) {
    el.innerHTML = '<div class="no-data">No yearly data yet</div>';
    return;
  }

  // Sort years newest first
  const sorted = Object.entries(yearMap)
      .sort((a, b) => parseInt(b[0]) - parseInt(a[0]));

  const maxAmt     = Math.max(...sorted.map(e => e[1]), 1);
  const currentYear = new Date().getFullYear().toString();

  el.innerHTML = sorted.map(([year, amt]) => {
    const pct   = Math.round((amt / maxAmt) * 100);
    const isNow = year === currentYear;
    return `<div class="trend-bar-wrap">
      <div class="trend-label" style="${isNow ? 'color:#f0c040;font-weight:600' : ''}">${year}</div>
      <div class="trend-bar-bg">
        <div class="trend-bar-fill" style="width:${pct}%;background:${isNow ? '#f0c040' : '#a78bfa'}"></div>
      </div>
      <div class="trend-amt">${fmt(amt)}</div>
      <div class="trend-count">${yearCount[year]} exp</div>
    </div>`;
  }).join('');
}

// ── Category cards ────────────────────────────────────────────────────────────
function renderCategoryCards(breakdown, percents) {
  const el = document.getElementById('cbd-grid');
  const entries = Object.entries(breakdown);
  if (!entries.length) {
    el.innerHTML = `<div class="no-data" style="grid-column:1/-1">
      No expense data yet. <a href="/add-expense.html">Add your first expense</a>
    </div>`;
    return;
  }
  el.innerHTML = entries.map(([cat, amt]) => {
    const c   = catCfg(cat);
    const pct = percents[cat] ?? 0;
    return `<div class="cbd-item">
      <div class="cbd-icon" style="background:${c.color}22;font-size:22px">${c.icon}</div>
      <div class="cbd-info">
        <div class="cbd-cat">${cat}</div>
        <div class="cbd-val" style="color:${c.color}">${fmt(amt)}</div>
        <div class="cbd-bar-bg">
          <div class="cbd-bar" style="width:${pct}%;background:${c.color}"></div>
        </div>
        <div class="cbd-pct">${pct}% of total</div>
      </div>
    </div>`;
  }).join('');
}

// ── Last 12 months table ──────────────────────────────────────────────────────
function renderMonthlyList(totals, counts) {
  const el = document.getElementById('mc-list');
  const entries = Object.entries(totals);
  if (!entries.length) {
    el.innerHTML = '<div class="no-data">No data yet</div>';
    return;
  }
  el.innerHTML = entries.map(([month, total]) => `
    <div class="mc-row">
      <div>
        <div class="mc-month">${month}</div>
        <div class="mc-cnt">${counts[month] ?? 0} expense${counts[month] !== 1 ? 's' : ''}</div>
      </div>
      <div class="mc-amt">${fmt(total)}</div>
    </div>`).join('');
}

loadSummary();