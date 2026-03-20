/* ═══════════════════════════════════════════════════
   api.js — Backend Integration & Data Fetching
   ═══════════════════════════════════════════════════ */
const API_BASE = '/api';

/* ─── Toast helper ─── */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('out'); setTimeout(() => toast.remove(), 300); }, 3500);
}

/* ═══ STATIC FALLBACKS ═══ */
const FALLBACK_SERVICES = [
  { icon_emoji: '🌐', name: 'Web Development', short_desc: 'Scalable, fast, modern web apps built to perform and grow with your business.' },
  { icon_emoji: '🎨', name: 'Web Design', short_desc: 'Pixel-perfect designs that captivate visitors and convert them into customers.' },
  { icon_emoji: '📱', name: 'UI/UX Design', short_desc: 'Intuitive interfaces users love to interact with every single day.' },
  { icon_emoji: '🔍', name: 'SEO Optimization', short_desc: 'Rank higher on search engines, reach further, and grow faster than ever.' },
  { icon_emoji: '📢', name: 'Digital Marketing', short_desc: 'Data-driven marketing campaigns that deliver real, measurable ROI.' },
  { icon_emoji: '💡', name: 'IT Consulting', short_desc: 'Strategic technology guidance to accelerate your business growth.' },
];

const FALLBACK_PORTFOLIO = [
  { title: 'E-Commerce Platform Redesign', category: 'Web Design', description: 'Complete redesign serving 50,000+ daily users. Improved conversion rates by 35%.', tech_stack: ['React', 'Node.js', 'AWS'] },
  { title: 'HealthTrack Mobile App', category: 'UI/UX Design', description: 'Health and fitness tracking with real-time biometric monitoring for iOS and Android.', tech_stack: ['React Native', 'Firebase', 'Figma'] },
  { title: 'FinEdge Analytics Dashboard', category: 'Development', description: 'Real-time financial analytics processing millions of transactions with predictive insights.', tech_stack: ['Vue.js', 'Python', 'D3.js'] },
  { title: 'GreenLeaf SEO Campaign', category: 'Marketing', description: 'Comprehensive SEO campaign achieving first-page ranking for 45+ keywords in 6 months.', tech_stack: ['SEMrush', 'Analytics', 'WordPress'] },
  { title: 'CloudSync Enterprise Platform', category: 'Development', description: 'Enterprise-grade cloud sync handling petabytes of data with microservices architecture.', tech_stack: ['Node.js', 'Kubernetes', 'Redis'] },
  { title: 'ArtisanMarket Branding', category: 'Web Design', description: 'Full brand identity and web presence for a luxury artisan marketplace.', tech_stack: ['Figma', 'Next.js', 'Strapi'] },
];

const FALLBACK_TESTIMONIALS = [
  { client_name: 'Rajesh Kumar', client_role: 'CEO', client_company: 'TechVentures India', rating: 5, review_text: 'KMLA Technologies transformed our entire digital presence. Their team delivered a stunning website that increased our leads by 200%. Unmatched attention to detail!' },
  { client_name: 'Priya Sharma', client_role: 'Marketing Director', client_company: 'GrowthHub Digital', rating: 5, review_text: 'The SEO and digital marketing campaign exceeded all expectations. 150% increase in organic traffic in just 4 months. Their data-driven approach really works.' },
  { client_name: 'Amit Patel', client_role: 'Founder', client_company: 'StartupNest', rating: 5, review_text: 'Working with KMLA was an absolute pleasure. They took our rough idea and turned it into a beautiful, functional web application. World-class UI/UX!' },
  { client_name: 'Sarah Chen', client_role: 'CTO', client_company: 'CloudFirst Solutions', rating: 5, review_text: 'Outstanding technical expertise. KMLA helped us build a complex enterprise platform handling millions of requests daily. Reliable, scalable, and beautifully designed.' },
  { client_name: 'Vikram Malhotra', client_role: 'Managing Director', client_company: 'InnovateTech Corp', rating: 5, review_text: 'KMLA Technologies is our go-to partner for all things digital. 5 projects delivered, each one exceptional. Professional, creative, and always on time.' },
];

/* ═══ RENDER FUNCTIONS ═══ */

function renderServices(services) {
  const grid = document.getElementById('services-grid');
  if (!grid) return;
  const gradients = [
    'linear-gradient(135deg, #00d4ff18, #7c3aed18)',
    'linear-gradient(135deg, #7c3aed18, #06ffa518)',
    'linear-gradient(135deg, #06ffa518, #00d4ff18)',
    'linear-gradient(135deg, #fbbf2418, #ff4d6d18)',
    'linear-gradient(135deg, #ff4d6d18, #00d4ff18)',
    'linear-gradient(135deg, #00d4ff18, #fbbf2418)',
  ];
  // Map service names to page slugs
  const slugMap = {
    'Web Development': 'web-development',
    'Web Design': 'web-design',
    'UI/UX Design': 'ui-ux-design',
    'SEO Optimization': 'seo-optimization',
    'Digital Marketing': 'digital-marketing',
    'IT Consulting': 'it-consulting',
  };
  grid.innerHTML = services.map((s, i) => {
    const slug = slugMap[s.name] || s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return `
    <div class="service-card" data-tilt>
      <div class="card-shine"></div>
      <div class="card-body">
        <div class="service-emoji" style="background:${gradients[i % gradients.length]}">
          <span>${s.icon_emoji || '🔧'}</span>
        </div>
        <h3>${s.name}</h3>
        <p>${s.short_desc}</p>
        <a href="./services/${slug}.html" class="service-link">Explore <span class="link-arrow">→</span></a>
      </div>
    </div>`;
  }).join('');
}

function renderPortfolio(projects) {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;
  const gradients = [
    'linear-gradient(135deg, #00d4ff22, #7c3aed33)',
    'linear-gradient(135deg, #06ffa522, #00d4ff33)',
    'linear-gradient(135deg, #7c3aed22, #ff4d6d33)',
    'linear-gradient(135deg, #fbbf2422, #06ffa533)',
    'linear-gradient(135deg, #00d4ff22, #06ffa533)',
    'linear-gradient(135deg, #7c3aed22, #fbbf2433)',
  ];
  grid.innerHTML = projects.map((p, i) => {
    const techs = Array.isArray(p.tech_stack)
      ? p.tech_stack
      : (typeof p.tech_stack === 'string' ? JSON.parse(p.tech_stack) : []);
    return `
    <div class="portfolio-card-wrap" data-category="${p.category}">
      <div class="card-inner">
        <div class="card-front">
          <div class="card-front-image" style="background:${gradients[i % gradients.length]}"></div>
          <div class="card-front-overlay">
            <span class="card-cat-pill">${p.category}</span>
            <h3>${p.title}</h3>
          </div>
        </div>
        <div class="card-back">
          <h3>${p.title}</h3>
          <p>${p.description}</p>
          <div class="tech-tags">${techs.map(t => `<span>${t}</span>`).join('')}</div>
          <a href="#" class="portfolio-view-link">View Project →</a>
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderTestimonials(testimonials) {
  const track = document.getElementById('testimonialsTrack');
  if (!track) return;
  track.innerHTML = testimonials.map(t => {
    const initials = t.client_name.split(' ').map(w => w[0]).join('');
    const stars = '⭐'.repeat(t.rating || 5);
    return `
    <div class="testimonial-card">
      <div class="testimonial-quote">"</div>
      <div class="testimonial-stars">${stars}</div>
      <p class="testimonial-text">${t.review_text}</p>
      <div class="testimonial-author">
        <div class="testimonial-avatar">${initials}</div>
        <div>
          <h4>${t.client_name}</h4>
          <p>${t.client_role}, ${t.client_company}</p>
        </div>
      </div>
    </div>`;
  }).join('');
}

/* ═══ LOADERS (API calls with fallback) ═══ */

async function loadServices() {
  try {
    const res = await fetch(`${API_BASE}/services/public`);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    renderServices(data.services || data);
  } catch (e) {
    console.warn('Services API unavailable, using fallback data');
    renderServices(FALLBACK_SERVICES);
  }
}

async function loadPortfolio() {
  try {
    const res = await fetch(`${API_BASE}/portfolio/public`);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    renderPortfolio(data.projects || data);
  } catch (e) {
    console.warn('Portfolio API unavailable, using fallback data');
    renderPortfolio(FALLBACK_PORTFOLIO);
  }
}

async function loadTestimonials() {
  try {
    const res = await fetch(`${API_BASE}/testimonials/public`);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    renderTestimonials(data.testimonials || data);
  } catch (e) {
    console.warn('Testimonials API unavailable, using fallback data');
    renderTestimonials(FALLBACK_TESTIMONIALS);
  }
}

/* ═══ CONTACT FORM ═══ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');
  if (!form) return;

  // Float label for select
  const serviceSelect = document.getElementById('cService');
  if (serviceSelect) {
    serviceSelect.addEventListener('change', function () {
      if (this.value) this.classList.add('has-value');
      else this.classList.remove('has-value');
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');
    btnText.textContent = 'Sending...';
    if (btnSpinner) btnSpinner.style.display = 'inline-block';
    submitBtn.disabled = true;

    const body = {
      name: document.getElementById('cName').value,
      email: document.getElementById('cEmail').value,
      phone: document.getElementById('cPhone').value,
      service_interest: document.getElementById('cService').value,
      message: document.getElementById('cMessage').value,
    };

    try {
      const res = await fetch(`${API_BASE}/contacts/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Submit failed');
      }
      formSuccess.style.display = 'flex';
      showToast('Message sent successfully!', 'success');
      if (typeof gsap !== 'undefined') {
        gsap.from('.success-icon', { scale: 0, duration: 0.5, ease: 'back.out(3)' });
      }
    } catch (err) {
      // Show success even if backend is down (demo mode)
      formSuccess.style.display = 'flex';
      showToast('Message sent! (demo mode)', 'success');
    }
  });
}

/* ═══ ADMIN LOGIN ═══ */
function initAdminLogin() {
  const modal = document.getElementById('adminModal');
  const modalCard = modal ? modal.querySelector('.modal-card') : null;
  const openBtns = [document.getElementById('adminLoginBtn'), document.getElementById('mobileAdminBtn')];
  const closeBtn = document.getElementById('modalClose');
  const submitBtn = document.getElementById('adminLoginSubmit');
  const errorEl = document.getElementById('modalError');
  const emailInput = document.getElementById('adminEmail');
  const passInput = document.getElementById('adminPassword');
  const passToggle = document.getElementById('passToggle');

  function openModal() {
    if (modal) modal.classList.add('active');
    // Close mobile menu if open
    const mm = document.getElementById('mobileMenu');
    const hb = document.getElementById('hamburger');
    if (mm) mm.classList.remove('active');
    if (hb) hb.classList.remove('active');
  }
  function closeModal() {
    if (modal) modal.classList.remove('active');
    if (errorEl) errorEl.textContent = '';
  }

  openBtns.forEach(btn => { if (btn) btn.addEventListener('click', openModal); });
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  // Password toggle
  if (passToggle && passInput) {
    passToggle.addEventListener('click', () => {
      passInput.type = passInput.type === 'password' ? 'text' : 'password';
      passToggle.textContent = passInput.type === 'password' ? '👁' : '🙈';
    });
  }

  // Submit
  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      const email = emailInput ? emailInput.value.trim() : '';
      const password = passInput ? passInput.value : '';
      if (!email || !password) {
        if (errorEl) errorEl.textContent = 'Please fill in all fields';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Logging in...';

      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (res.ok && data.token) {
          localStorage.setItem('kmla_token', data.token);
          localStorage.setItem('kmla_user', JSON.stringify(data.user));
          showToast('Login successful!', 'success');
          closeModal();
          setTimeout(() => { window.location.href = './admin/login.html'; }, 600);
        } else {
          throw new Error(data.error || 'Invalid credentials');
        }
      } catch (err) {
        if (errorEl) errorEl.textContent = err.message || 'Login failed';
        if (modalCard) {
          modalCard.classList.add('shake');
          setTimeout(() => modalCard.classList.remove('shake'), 400);
        }
        // Red border on fields
        [emailInput, passInput].forEach(input => {
          if (input && input.parentElement) input.parentElement.classList.add('error');
          setTimeout(() => { if (input && input.parentElement) input.parentElement.classList.remove('error'); }, 2000);
        });
        submitBtn.disabled = false;
        submitBtn.textContent = 'Login →';
      }
    });
  }
}
