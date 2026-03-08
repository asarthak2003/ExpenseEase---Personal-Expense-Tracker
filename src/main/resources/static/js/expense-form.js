function showAlert(msg, type) {
  const el = document.getElementById('alert');
  document.getElementById('alert-icon').textContent = type === 'ok' ? '✅' : '❌';
  document.getElementById('alert-msg').textContent  = msg;
  el.className = `alert alert-${type}`;
  el.style.display = 'flex';
}

function setLoading(on) {
  const btn = document.getElementById('save-btn');
  btn.disabled = on;
  btn.querySelector('.btn-label').style.display  = on ? 'none'   : 'inline';
  btn.querySelector('.btn-spinner').style.display = on ? 'inline' : 'none';
}

const params     = new URLSearchParams(window.location.search);
const editId     = params.get('id');
const isEdit     = !!editId;

document.getElementById('date').value = new Date().toISOString().split('T')[0];

if (isEdit) {
  document.getElementById('form-title').textContent = 'Edit Expense';
  document.getElementById('save-btn').querySelector('.btn-label').textContent = 'Update Expense';

  apiFetch(`/api/expenses/${editId}`).then(async res => {
    if (!res) return;
    const json = await res.json();
    const e    = json.data; 

    document.getElementById('expense-id').value   = e.id;
    document.getElementById('title').value         = e.title;
    document.getElementById('amount').value        = e.amount;
    document.getElementById('category').value      = e.category;
    document.getElementById('date').value          = e.date;
    document.getElementById('description').value   = e.description || '';
  });
}

document.getElementById('expense-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  setLoading(true);

  const body = {
    title:       document.getElementById('title').value.trim(),
    amount:      parseFloat(document.getElementById('amount').value),
    category:    document.getElementById('category').value,
    date:        document.getElementById('date').value,
    description: document.getElementById('description').value.trim(),
  };

  const url    = isEdit ? `/api/expenses/${editId}` : '/api/expenses';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const res  = await apiFetch(url, { method, body: JSON.stringify(body) });
    if (!res) return;
    const json = await res.json();

    if (res.ok) {
      window.location.href = '/expenses.html';
    } else {
      showAlert(json.message || 'Something went wrong. Please check your inputs.', 'bad');
    }
  } catch {
    showAlert('Cannot reach server. Is Spring Boot running?', 'bad');
  } finally {
    setLoading(false);
  }
});
