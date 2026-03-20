/* ═══════════════════════════════════════════════════
   Admin api.js — Base API Handler + JWT Inject
   ═══════════════════════════════════════════════════ */
const API = '/api';

function getToken() { return localStorage.getItem('kmla_token'); }
function getUser() { try { return JSON.parse(localStorage.getItem('kmla_user')); } catch { return null; } }

async function request(method, endpoint, body = null, isFormData = false) {
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = isFormData ? body : JSON.stringify(body);

  try {
    const res = await fetch(API + endpoint, opts);
    if (res.status === 401) {
      localStorage.removeItem('kmla_token');
      localStorage.removeItem('kmla_user');
      window.location.href = 'login.html';
      return null;
    }
    // PDF download (binary)
    if (res.headers.get('content-type')?.includes('application/pdf')) {
      return res.blob();
    }
    return res.json();
  } catch (err) {
    console.error('API Error:', err);
    showToast('Network error — check if backend is running', 'error');
    return null;
  }
}

const api = {
  get:    (url)              => request('GET', url),
  post:   (url, data)        => request('POST', url, data),
  put:    (url, data)        => request('PUT', url, data),
  delete: (url)              => request('DELETE', url),
  upload: (url, formData)    => request('POST', url, formData, true),
};

/* ─── Toast Helper ─── */
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  t.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${message}</span>`;
  container.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3500);
}

/* ─── Confirm Dialog ─── */
function confirmAction(title, message) {
  return new Promise((resolve) => {
    let overlay = document.getElementById('confirm-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'confirm-overlay';
      overlay.className = 'confirm-overlay';
      overlay.innerHTML = `<div class="confirm-box"><h3 id="confirm-title"></h3><p id="confirm-msg"></p><div class="confirm-actions"><button class="btn btn-secondary" id="confirm-cancel">Cancel</button><button class="btn btn-danger" id="confirm-ok">Delete</button></div></div>`;
      document.body.appendChild(overlay);
    }
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-msg').textContent = message;
    overlay.classList.add('active');
    const cancel = document.getElementById('confirm-cancel');
    const ok = document.getElementById('confirm-ok');
    function cleanup() { overlay.classList.remove('active'); cancel.replaceWith(cancel.cloneNode(true)); ok.replaceWith(ok.cloneNode(true)); }
    document.getElementById('confirm-cancel').onclick = () => { cleanup(); resolve(false); };
    document.getElementById('confirm-ok').onclick = () => { cleanup(); resolve(true); };
  });
}

/* ─── Currency formatter ─── */
function formatCurrency(num) {
  if (!num && num !== 0) return '₹0';
  return '₹' + Number(num).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/* ─── Date formatter ─── */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/* ─── Status badge ─── */
function statusBadge(status) {
  const s = (status || 'draft').toLowerCase();
  return `<span class="badge badge-${s}">${s.charAt(0).toUpperCase() + s.slice(1)}</span>`;
}

/* ─── Init sidebar active state ─── */
function initSidebar(activePage) {
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.dataset.page === activePage) item.classList.add('active');
  });
  // Hamburger
  const hamburger = document.querySelector('.topbar-hamburger');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  if (hamburger && sidebar) {
    hamburger.onclick = () => { sidebar.classList.toggle('open'); if (overlay) overlay.classList.toggle('active'); };
    if (overlay) overlay.onclick = () => { sidebar.classList.remove('open'); overlay.classList.remove('active'); };
  }
  // Logout
  document.querySelectorAll('[data-action="logout"]').forEach(el => {
    el.onclick = (e) => { e.preventDefault(); localStorage.removeItem('kmla_token'); localStorage.removeItem('kmla_user'); window.location.href = 'login.html'; };
  });
  // User info in topbar
  const user = getUser();
  const nameEl = document.getElementById('topbar-user-name');
  const avatarEl = document.getElementById('topbar-avatar');
  if (user && nameEl) nameEl.textContent = user.name || 'Admin';
  if (user && avatarEl) avatarEl.textContent = (user.name || 'A').split(' ').map(w => w[0]).join('').toUpperCase();
}
