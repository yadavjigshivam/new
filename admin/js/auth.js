/* ═══════════════════════════════════════════════════
   Admin auth.js — Login, Logout, Token Guard
   ═══════════════════════════════════════════════════ */

/* ─── Auth Guard: call on every page except login ─── */
function requireAuth() {
  if (!localStorage.getItem('kmla_token')) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

/* ─── Login handler (for login.html) ─── */
function initLoginPage() {
  // If already logged in, go to dashboard
  if (localStorage.getItem('kmla_token')) {
    window.location.href = 'dashboard.html';
    return;
  }

  const form = document.getElementById('loginForm');
  const card = document.getElementById('loginCard');
  const btn = document.getElementById('loginBtn');
  const errorEl = document.getElementById('loginError');
  const passToggle = document.getElementById('passToggle');
  const passInput = document.getElementById('loginPassword');

  // Password toggle
  if (passToggle && passInput) {
    passToggle.addEventListener('click', () => {
      passInput.type = passInput.type === 'password' ? 'text' : 'password';
      passToggle.textContent = passInput.type === 'password' ? '👁' : '🙈';
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = passInput.value;
      if (!email || !password) { errorEl.textContent = 'Please fill in all fields'; return; }

      btn.disabled = true;
      btn.innerHTML = '<span class="btn-spinner"></span> Logging in...';
      errorEl.textContent = '';

      try {
        const res = await fetch(API + '/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (res.ok && data.token) {
          localStorage.setItem('kmla_token', data.token);
          localStorage.setItem('kmla_user', JSON.stringify(data.user));
          window.location.href = 'dashboard.html';
        } else {
          throw new Error(data.error || 'Invalid credentials');
        }
      } catch (err) {
        errorEl.textContent = err.message || 'Login failed';
        if (card) { card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 400); }
        btn.disabled = false;
        btn.innerHTML = 'Login to Admin →';
      }
    });
  }
}
