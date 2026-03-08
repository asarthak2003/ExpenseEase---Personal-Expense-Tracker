/**
 * modal.js — Add Expense modal, shared across all pages.
 * Include this after api.js on any page that has the modal HTML.
 */

function openModal() {
  document.getElementById('expense-modal').style.display = 'flex';
  document.getElementById('modal-date').value = new Date().toISOString().split('T')[0];
  clearModalErrors();
}

function closeModal() {
  document.getElementById('expense-modal').style.display = 'none';
  document.getElementById('modal-form').reset();
  clearModalErrors();
}

function clearModalErrors() {
  const alert = document.getElementById('modal-alert');
  if (alert) alert.style.display = 'none';
}

// Close when clicking the dark backdrop
document.getElementById('expense-modal')?.addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// Form submit — sends to Java POST /api/expenses
document.getElementById('modal-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearModalErrors();

  const saveBtn = document.getElementById('modal-save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  const body = {
    title:       document.getElementById('modal-title').value.trim(),
    amount:      parseFloat(document.getElementById('modal-amount').value),
    category:    document.getElementById('modal-category').value,
    date:        document.getElementById('modal-date').value,
    description: document.getElementById('modal-desc').value.trim(),
  };

  try {
    const res  = await apiFetch('/api/expenses', { method: 'POST', body: JSON.stringify(body) });
    if (!res) return;
    const json = await res.json();

    if (res.ok) {
      closeModal();
      // Refresh whichever page is currently loaded
      if (typeof loadDashboard === 'function') loadDashboard();
      if (typeof loadExpenses  === 'function') loadExpenses();
      if (typeof loadSummary   === 'function') loadSummary();
    } else {
      const alertEl = document.getElementById('modal-alert');
      alertEl.textContent = '❌  ' + (json.message || 'Something went wrong.');
      alertEl.style.display = 'block';
    }
  } catch {
    const alertEl = document.getElementById('modal-alert');
    alertEl.textContent = '❌  Cannot reach server.';
    alertEl.style.display = 'block';
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Expense';
  }
});