const API_BASE = '';

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('ee_token');
  if (!token) {
    window.location.href = '/index.html';
    return null;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  if (res.status === 401) {
    localStorage.removeItem('ee_token');
    localStorage.removeItem('ee_user');
    window.location.href = '/index.html';
    return null;
  }

  return res;
}

function fmt(n) {
  return '₹' + parseFloat(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function esc(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

const CAT_CONFIG = {
  Food:          { icon: '🍽️', color: '#fb923c' },
  Travel:        { icon: '✈️',  color: '#60a5fa' },
  Shopping:      { icon: '🛍️', color: '#c084fc' },
  Bills:         { icon: '🧾', color: '#f87171' },
  Entertainment: { icon: '🎬', color: '#f472b6' },
  Health:        { icon: '💊', color: '#4ade80' },
  Education:     { icon: '📚', color: '#22d3ee' },
  Other:         { icon: '📌', color: '#94a3b8' },
};
function catCfg(c) {
  return CAT_CONFIG[c] || { icon: '📌', color: '#94a3b8' };
}

function initSidebar() {
  const user = JSON.parse(localStorage.getItem('ee_user') || '{}');
  const el = document.getElementById('user-email');
  if (el) el.textContent = user.email || '—';

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('ee_token');
      localStorage.removeItem('ee_user');
      window.location.href = '/index.html';
    });
  }
}

function requireAuth() {
  if (!localStorage.getItem('ee_token')) {
    window.location.href = '/index.html';
  }
}

requireAuth();
initSidebar();
