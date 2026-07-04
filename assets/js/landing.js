/**
 * TajBi — Landing Page Logic v2.0
 * Renders all sections dynamically from Store.
 * Editorial, clean aesthetic with zero emojis.
 */
let settings = null;

document.addEventListener('DOMContentLoaded', () => {
  const loader = new TajBi.LoadingScreen();
  loader.show();

  Store.trackVisit('home');
  settings = Store.getSettings();

  document.title = `${settings.brand} — ${settings.tagline}`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', settings.description);

  const scrollReveal = new TajBi.ScrollReveal();

  buildNavbar();
  buildHero();
  buildStats();
  buildCategories();
  buildTestimonials();
  buildPartners();
  buildBlog();
  buildCTA();
  buildContact();
  buildFooter();
  buildWhatsApp();
  buildScrollProgress();

  setTimeout(() => {
    scrollReveal.observe();
    loader.hide();
    initCounters();
    initNavbarScroll();
    initMobileMenu();
    initHeroInteraction();
  }, 200);

  window.addEventListener('store-updated', () => {
    settings = Store.getSettings();
    buildNavbar();
    buildHero();
    buildStats();
    buildCategories();
    buildTestimonials();
    buildPartners();
    buildBlog();
    buildCTA();
    buildContact();
    buildFooter();
    initHeroInteraction();
  });
});

  /* ── NAVBAR ─────────────────────────────────────────────── */
  function buildNavbar() {
    const menuItems = Store.getMenu('main');
    const nav = document.getElementById('navbar');
    if (!nav) return;

    const itemsHTML = menuItems.map(item => {
      const hasChildren = item.children?.length > 0;
      const childrenHTML = hasChildren
        ? `<div class="dropdown-menu">${item.children.map(c => `
            <a href="${c.url === '#services' ? 'service.html' : c.url}" target="${c.target || '_self'}" class="dropdown-item">${c.label}</a>
          `).join('')}</div>`
        : '';
      
      const itemUrl = item.url === '#services' ? 'service.html' : item.url;
      const clickHandler = item.url === '#services' 
        ? '' 
        : (item.type === 'anchor' ? `event.preventDefault();TajBi.smoothScrollTo('${item.url}')` : '');

      return `
        <li>
          <a href="${itemUrl}" target="${item.target || '_self'}"
             class="navbar-link ${hasChildren ? 'has-dropdown' : ''}"
             onclick="${clickHandler}">
            ${item.label} ${hasChildren ? TajBi.icon('chevron-down', 12, 'nav-arrow') : ''}
            ${childrenHTML}
          </a>
        </li>`;
    }).join('');

    nav.innerHTML = `
      <div class="container">
        <div class="navbar-inner">
          <a href="index.html" class="navbar-logo">
            <div class="navbar-logo-icon">U</div>
            <span class="navbar-brand">${settings.brand}</span>
          </a>
          <ul class="navbar-nav">${itemsHTML}</ul>
          <div class="navbar-actions">
            <a href="admin/login.html" class="btn btn-outline btn-sm hide-mobile">Sign In</a>
            <a href="service.html" class="btn btn-primary btn-sm">Get Started</a>
            <button class="navbar-mobile-toggle" id="mobile-menu-toggle" aria-label="Toggle menu">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </div>
      <!-- Mobile Menu -->
      <div id="mobile-menu" style="display:none;padding:16px;border-top:1px solid var(--border-light);background:var(--warm-white)">
        ${menuItems.map(item => {
          const itemUrl = item.url === '#services' ? 'service.html' : item.url;
          return `<a href="${itemUrl}" class="dropdown-item" style="display:block;padding:12px 16px;color:var(--charcoal);font-size:15px;border-radius:8px">${item.label}</a>`;
        }).join('')}
        <hr class="divider" style="margin:12px 0">
        <a href="admin/login.html" class="btn btn-outline btn-sm" style="display:inline-flex;margin-top:8px">Admin Portal</a>
      </div>
    `;
  }

  function initNavbarScroll() {
    const nav = document.getElementById('navbar');
    const onScroll = () => {
      nav?.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', () => {
      const open = menu.style.display !== 'none';
      menu.style.display = open ? 'none' : 'block';
      btn.querySelectorAll('span').forEach((s, i) => {
        s.style.transform = open ? '' : ['rotate(45deg) translate(5px, 5px)', 'opacity:0', 'rotate(-45deg) translate(5px, -5px)'][i].split(',')[0];
        if (i === 1) s.style.opacity = open ? '1' : '0';
      });
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.style.display = 'none'; }));
  }

  /* ── SCROLL PROGRESS ─────────────────────────────────────── */
  function buildScrollProgress() {
    let bar = document.querySelector('.scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'scroll-progress';
      document.body.prepend(bar);
    }
    window.addEventListener('scroll', () => {
      const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
      bar.style.width = Math.min(pct, 100) + '%';
    }, { passive: true });
  }

  /* ── HERO (Cinematic Layout inspired by Costa Rica Reference) ── */
  function buildHero() {
    const el = document.getElementById('hero');
    if (!el) return;

    const services = Store.getServices({ visible: true, featured: true }).slice(0, 3);
    if (!services.length) return;

    const defaultHeroImg = settings.heroImage || 'assets/images/hero.png';

    el.innerHTML = `
      <div class="hero-bg">
        <img id="hero-main-img" src="${defaultHeroImg}" alt="${settings.heroTitle}">
      </div>
      <div class="hero-overlay"></div>
      <div class="hero-overlay-bottom"></div>

      <!-- Vertical Social Links on the Left -->
      <div class="hero-social">
        <a href="${settings.socialLinks.facebook || '#'}" target="_blank" class="hero-social-link">Facebook</a>
        <a href="${settings.socialLinks.instagram || '#'}" target="_blank" class="hero-social-link">Instagram</a>
        <a href="${settings.socialLinks.linkedin || '#'}" target="_blank" class="hero-social-link">LinkedIn</a>
      </div>

      <div class="container" style="position:relative;z-index:2;display:grid;grid-template-columns:1.2fr 0.8fr;gap:40px;align-items:center;min-height:100vh">
        <div class="hero-content">
          <div class="hero-label reveal">
            <span class="hero-label-line"></span>
            ${settings.brand} Platform
          </div>
          <h1 class="hero-title reveal">
            ${settings.heroTitle.replace(/(Enterprise|Precision|Excellence|Future)/g, '<span class="accent">$1</span>')}
          </h1>
          <p class="hero-subtitle reveal">${settings.heroSubtitle}</p>
          <div class="hero-actions reveal">
            <a href="service.html" class="btn btn-primary btn-lg">
              ${settings.heroCTA} ${TajBi.icon('arrow-right', 14)}
            </a>
            <a href="#contact" class="btn btn-outline-light btn-lg" onclick="event.preventDefault();TajBi.smoothScrollTo('#contact')">
              ${settings.heroCTA2}
            </a>
          </div>

          <!-- Curved Journey Dots matching reference aesthetic -->
          <div class="hero-journey-map hide-mobile" style="margin-top:50px;position:relative;height:60px;width:100%">
            <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" overflow="visible">
              <path d="M 0,40 Q 120,0 240,40 T 480,20" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" stroke-dasharray="4 4" />
              <circle cx="80" cy="27" r="4" fill="var(--gold)" />
              <circle cx="280" cy="37" r="4" fill="rgba(255,255,255,0.4)" />
              <circle cx="440" cy="22" r="4" fill="rgba(255,255,255,0.4)" />
            </svg>
            <span style="position:absolute;left:55px;top:40px;font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:rgba(255,255,255,0.5)">Technology</span>
            <span style="position:absolute;left:260px;top:48px;font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:rgba(255,255,255,0.5)">Consulting</span>
            <span style="position:absolute;left:415px;top:32px;font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:rgba(255,255,255,0.5)">Creative</span>
          </div>
        </div>

        <!-- Right Side Vertical Carousel Slide Selection -->
        <div class="hero-sidebar hide-mobile" style="display:flex;flex-direction:column;gap:20px;justify-self:end;align-items:flex-end">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.2em;color:rgba(255,255,255,0.4);margin-bottom:10px">Selected Work</div>
          ${services.map((svc, idx) => `
            <div class="hero-side-slide" data-bg="${svc.heroImage || defaultHeroImg}" data-title="${svc.name}" data-index="${idx}"
                 style="display:flex;align-items:center;gap:15px;cursor:pointer;opacity:${idx === 0 ? '1' : '0.5'};transition:all var(--dur-normal)">
              <div style="text-align:right">
                <div style="font-size:10px;color:rgba(255,255,255,0.4);letter-spacing:0.1em">0${idx + 1}</div>
                <div style="font-family:var(--font-display);font-size:15px;font-weight:600;color:white">${svc.name}</div>
              </div>
              <div style="width:50px;height:70px;border-radius:4px;overflow:hidden;border:1px solid rgba(255,255,255,0.2)">
                <img src="${svc.cardImage || svc.heroImage || defaultHeroImg}" alt="${svc.name}" style="width:100%;height:100%;object-fit:cover">
              </div>
            </div>
          `).join('')}

          <div style="display:flex;align-items:center;gap:20px;margin-top:20px">
            <span style="font-size:11px;letter-spacing:0.1em;color:rgba(255,255,255,0.4);display:flex;align-items:center;gap:6px">
              ${TajBi.icon('play', 12)} PLAY VIDEO
            </span>
            <button class="btn-icon-sm" style="border:1px solid rgba(255,255,255,0.2);border-radius:50%;color:white;display:flex;align-items:center;justify-content:center;cursor:pointer"
                    onclick="TajBi.smoothScrollTo('#about')">
              ${TajBi.icon('chevron-down', 14)}
            </button>
          </div>
        </div>
      </div>

      <div class="hero-scroll-hint hide-desktop">
        <span class="hero-scroll-text">Scroll</span>
        <div class="hero-scroll-line"></div>
      </div>
    `;
  }

  function initHeroInteraction() {
    const slides = document.querySelectorAll('.hero-side-slide');
    const mainImg = document.getElementById('hero-main-img');
    if (!slides.length || !mainImg) return;

    slides.forEach(slide => {
      slide.addEventListener('click', () => {
        slides.forEach(s => s.style.opacity = '0.5');
        slide.style.opacity = '1';
        const bgUrl = slide.dataset.bg;
        mainImg.style.opacity = '0';
        setTimeout(() => {
          mainImg.src = bgUrl;
          mainImg.style.opacity = '1';
        }, 300);
      });
    });
  }

  /* ── STATS ───────────────────────────────────────────────── */
  function buildStats() {
    const el = document.getElementById('stats');
    if (!el) return;
    const stats = Store.getStats();
    el.innerHTML = `
      <div class="container">
        <div class="stats-grid">
          ${stats.map(s => `
            <div class="stat-item reveal">
              <span class="stat-icon">${TajBi.icon(s.iconId || 'award', 20)}</span>
              <div class="stat-number" data-target="${s.value}" data-suffix="${s.suffix}">0</div>
              <div class="stat-label">${s.label}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function initCounters() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const el = e.target;
          const target = parseFloat(el.dataset.target);
          const suffix = el.dataset.suffix || '';
          TajBi.animateCounter(el, target, 2000, '', suffix);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-number').forEach(el => io.observe(el));
  }

  /* ── CATEGORIES ──────────────────────────────────────────── */
  function buildCategories() {
    const el = document.getElementById('categories');
    if (!el) return;
    const cats = Store.getCategories();

    el.innerHTML = `
      <div class="container">
        <div class="categories-scroll">
          ${cats.map(cat => `
            <a href="service.html?category=${cat.id}" class="category-pill">
              ${cat.image ? `<img src="${cat.image}" style="width:16px;height:16px;object-fit:cover;border-radius:4px;margin-right:2px">` : TajBi.icon(cat.iconId || 'grid', 14)}
              <span>${cat.name}</span>
            </a>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ── TESTIMONIALS ────────────────────────────────────────── */
  function buildTestimonials() {
    const el = document.getElementById('testimonials');
    if (!el) return;
    const items = Store.getTestimonials().filter(t => t.featured);

    el.innerHTML = `
      <div class="container">
        <div class="section-header">
          <div class="section-label"><span class="section-label-line"></span>Endorsements</div>
          <h2 class="section-title">Partner Feedback</h2>
          <p class="section-subtitle">Read firsthand reviews from organization leadership and technology executives.</p>
        </div>
        <div class="testimonials-grid">
          ${items.map(t => {
            const initials = t.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
            const colors = ['#4A5D23','#2B6CB0','#9B4DCA','#C8A96E','#2D7D46'];
            const color = colors[t.name.charCodeAt(0) % colors.length];
            return `
            <div class="testimonial-card reveal">
              <div class="testimonial-stars">
                ${Array(t.rating||5).fill(0).map(() => TajBi.icon('star', 12)).join('')}
              </div>
              <p class="testimonial-text">"${t.text}"</p>
              <div class="testimonial-author">
                <div class="testimonial-avatar-wrap" style="width:44px;height:44px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:14px;flex-shrink:0;font-family:var(--font-display)">${initials}</div>
                <div>
                  <div class="testimonial-name">${t.name}</div>
                  <div class="testimonial-role">${t.role}</div>
                </div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* ── PARTNERS ────────────────────────────────────────────── */
  function buildPartners() {
    const el = document.getElementById('partners');
    if (!el) return;
    const partners = Store.getPartners();
    const doubled = [...partners, ...partners];

    el.innerHTML = `
      <div class="partners-section">
        <div class="container">
          <div class="section-label" style="justify-content:center;margin-bottom:2.5rem"><span class="section-label-line"></span>Trusted By Industry Leaders<span class="section-label-line"></span></div>
        </div>
        <div class="marquee-wrapper">
          <div class="marquee-track">
            ${doubled.map(p => `
              <a href="${p.url}" target="_blank" class="partner-logo-text" rel="noopener" aria-label="${p.name}">
                ${p.name}
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ── BLOG ────────────────────────────────────────────────── */
  function buildBlog() {
    const el = document.getElementById('blog');
    if (!el) return;
    const posts = Store.getBlog().slice(0, 3);

    el.innerHTML = `
      <div class="container">
        <div class="section-header">
          <div class="section-label"><span class="section-label-line"></span>Resources</div>
          <h2 class="section-title">Publications</h2>
          <p class="section-subtitle">Strategic analysis, system reports, and design research from the ${settings.brand} team.</p>
        </div>
        <div class="blog-grid">
          ${posts.map((post, i) => `
            <a href="#" class="blog-card reveal" data-delay="${i * 100}">
              <div class="blog-img-wrap">
                <img src="${post.image}" alt="${post.title}" class="blog-img" loading="lazy">
              </div>
              <div class="blog-body">
                <div class="blog-meta">
                  <span class="blog-category-tag">${post.category}</span>
                  <span class="blog-date">${post.date} · ${post.readTime} read</span>
                </div>
                <h3 class="blog-title">${post.title}</h3>
                <p class="blog-excerpt">${post.excerpt}</p>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ── CTA ─────────────────────────────────────────────────── */
  function buildCTA() {
    const el = document.getElementById('cta');
    if (!el) return;
    el.innerHTML = `
      <div class="container">
        <div class="cta-content">
          <div class="section-label" style="display:inline-flex;margin-bottom:var(--sp-6)">
            <span class="section-label-line"></span>Deployment
          </div>
          <h2 class="cta-title">Optimize Your Enterprise Operations</h2>
          <p class="cta-subtitle">Configure your custom portal parameters and deploy modular services immediately.</p>
          <div style="display:flex;justify-content:center;gap:16px;flex-wrap:wrap">
            <a href="service.html" class="btn btn-primary btn-lg">
              Explore Services
            </a>
            <a href="admin/login.html" class="btn btn-outline-light btn-lg">
              Launch Console
            </a>
          </div>
        </div>
      </div>
    `;
  }

  /* ── CONTACT ─────────────────────────────────────────────── */
  function buildContact() {
    const el = document.getElementById('contact');
    if (!el) return;

    el.innerHTML = `
      <div class="container">
        <div class="contact-grid">
          <div class="contact-info reveal-left">
            <div class="section-label"><span class="section-label-line"></span>Contact</div>
            <h3 style="margin-top:10px">Initiate Engagement</h3>
            <p style="color:var(--gray-500);margin-bottom:2rem;line-height:1.7;font-size:14px">
              Submit your operational specifications below. A technical solutions director will respond to schedule a consultation.
            </p>
            <div class="contact-details">
              <div class="contact-detail-item">
                <div class="contact-detail-icon">${TajBi.icon('mail', 18)}</div>
                <div>
                  <div class="contact-detail-label">Secure Email</div>
                  <div class="contact-detail-value">${settings.email}</div>
                </div>
              </div>
              <div class="contact-detail-item">
                <div class="contact-detail-icon">${TajBi.icon('phone', 18)}</div>
                <div>
                  <div class="contact-detail-label">Direct Line</div>
                  <div class="contact-detail-value">${settings.phone}</div>
                </div>
              </div>
              <div class="contact-detail-item">
                <div class="contact-detail-icon">${TajBi.icon('map-pin', 18)}</div>
                <div>
                  <div class="contact-detail-label">Headquarters</div>
                  <div class="contact-detail-value">${settings.address}</div>
                </div>
              </div>
            </div>
            ${settings.whatsapp ? `
            <div style="margin-top:2rem">
              <a href="https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}" target="_blank" rel="noopener" class="btn" style="display:inline-flex;align-items:center;gap:8px;background:#25D366;border-color:#25D366;color:white;width:100%;justify-content:center">
                ${TajBi.icon('message-circle', 16)}
                <span>Chat on WhatsApp</span>
              </a>
            </div>
            ` : ''}
          </div>
          <div class="contact-form-card reveal-right">
            <form id="contact-form" novalidate>
              <div class="form-row" style="margin-bottom:var(--sp-4)">
                <div class="input-group">
                  <label class="input-label" for="contact-name">Full Name</label>
                  <input class="input" id="contact-name" name="name" type="text" placeholder="John Doe" required autocomplete="name">
                </div>
                <div class="input-group">
                  <label class="input-label" for="contact-email">Email Address</label>
                  <input class="input" id="contact-email" name="email" type="email" placeholder="john@company.com" required autocomplete="email">
                </div>
              </div>
              <div class="input-group" style="margin-bottom:var(--sp-4)">
                <label class="input-label" for="contact-subject">Subject</label>
                <input class="input" id="contact-subject" name="subject" type="text" placeholder="Service Request Summary">
              </div>
              <div class="input-group" style="margin-bottom:var(--sp-6)">
                <label class="input-label" for="contact-message">Requirements Detail</label>
                <textarea class="input" id="contact-message" name="message" rows="5" placeholder="Outline your technical parameters..." required style="resize:vertical"></textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-lg" style="width:100%;justify-content:center" id="contact-submit">
                Submit Consultation Request
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    document.getElementById('contact-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = document.getElementById('contact-submit');
      const data = Object.fromEntries(new FormData(e.target));
      if (!data.name || !data.email || !data.message) {
        TajBi.showToast('Please fill in all required fields.', 'error'); return;
      }
      btn.textContent = 'Submitting…';
      btn.classList.add('btn-loading');
      await new Promise(r => setTimeout(r, 800));
      Store.submitInquiry({ ...data, source: 'landing', page: 'home' });
      TajBi.showToast('Request submitted successfully.', 'success');
      e.target.reset();
      btn.textContent = 'Submit Consultation Request';
      btn.classList.remove('btn-loading');
    });
  }

  /* ── FOOTER ──────────────────────────────────────────────── */
  function buildFooter() {
    const el = document.getElementById('footer');
    if (!el) return;
    const social = settings.socialLinks || {};

    el.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="navbar-logo" style="text-decoration:none">
              <div class="navbar-logo-icon">U</div>
              <span class="navbar-brand">${settings.brand}</span>
            </a>
            <p class="footer-brand-desc">${settings.description}</p>
            <div class="footer-social">
              ${Object.entries(social).map(([platform, url]) => `
                <a href="${url}" target="_blank" rel="noopener" class="footer-social-link" aria-label="${platform}">
                  ${TajBi.icon(platform === 'twitter' ? 'x' : platform, 14)}
                </a>
              `).join('')}
            </div>
          </div>
          <div>
            <h4 class="footer-col-title">Services</h4>
            <div class="footer-links">
              ${Store.getServices({ visible: true }).slice(0, 5).map(s => `
                <a href="${s.redirectUrl || `service.html?id=${s.id}`}" class="footer-link">${s.name}</a>
              `).join('')}
            </div>
          </div>
          <div>
            <h4 class="footer-col-title">Company</h4>
            <div class="footer-links">
              <a href="#" class="footer-link">About Us</a>
              <a href="#" class="footer-link">Careers</a>
              <a href="#" class="footer-link">Blog</a>
              <a href="#contact" class="footer-link" onclick="event.preventDefault();TajBi.smoothScrollTo('#contact')">Contact</a>
              <a href="admin/login.html" class="footer-link">Admin Portal</a>
            </div>
          </div>
          <div>
            <h4 class="footer-col-title">Legal</h4>
            <div class="footer-links">
              <a href="#" class="footer-link">Privacy Policy</a>
              <a href="#" class="footer-link">Terms of Service</a>
              <a href="#" class="footer-link">Cookie Policy</a>
              <a href="#" class="footer-link">Sitemap</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="footer-copyright">© ${new Date().getFullYear()} ${settings.brand}. All rights reserved.</p>
          <p class="footer-copyright" style="color:rgba(255,255,255,0.3);font-size:12px">Enterprise Platform · Powered by ${settings.brand}</p>
        </div>
      </div>
    `;
  }

  /* ── WHATSAPP FLOAT ──────────────────────────────────────── */
  function buildWhatsApp() {
    if (!settings.whatsapp) return;
    const wa = document.createElement('div');
    wa.className = 'whatsapp-float';
    wa.innerHTML = `
      <a href="https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}" target="_blank" rel="noopener"
         class="whatsapp-btn" aria-label="Chat on WhatsApp">
        ${TajBi.icon('message-circle', 24)}
      </a>
    `;
    document.body.appendChild(wa);
  }
