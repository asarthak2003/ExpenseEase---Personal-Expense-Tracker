if (localStorage.getItem('ee_token')) {
  window.location.href = '/dashboard.html';
}

function showAlert(msg, type) {
  const el = document.getElementById('alert');
  document.getElementById('alert-icon').textContent = type === 'ok' ? '✅' : '❌';
  document.getElementById('alert-msg').textContent  = msg;
  el.className = `alert alert-${type}`;
  el.style.display = 'flex';
}

function setLoading(on) {
  const btn = document.getElementById('submit-btn');
  btn.disabled = on;
  btn.querySelector('.btn-label').style.display  = on ? 'none'   : 'inline';
  btn.querySelector('.btn-spinner').style.display = on ? 'inline' : 'none';
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          email:    document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('ee_token', data.token);
        localStorage.setItem('ee_user',  JSON.stringify({
          name:  data.name,
          email: data.email,
          id:    data.userId,
        }));
        window.location.href = '/dashboard.html';
      } else {
        showAlert(data.message || 'Invalid email or password.', 'bad');
      }
    } catch {
      showAlert('Cannot reach server. Is Spring Boot running on port 8080?', 'bad');
    } finally {
      setLoading(false);
    }
  });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          name:     document.getElementById('name').value.trim(),
          email:    document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
        }),
      });
      const data = await res.json();
      if (res.ok || res.status === 201) {
        localStorage.setItem('ee_token', data.token);
        localStorage.setItem('ee_user',  JSON.stringify({
          name:  data.name,
          email: data.email,
          id:    data.userId,
        }));
        window.location.href = '/dashboard.html';
      } else {
        showAlert(data.message || 'Registration failed. Please try again.', 'bad');
      }
    } catch {
      showAlert('Cannot reach server. Is Spring Boot running on port 8080?', 'bad');
    } finally {
      setLoading(false);
    }
  });
}
