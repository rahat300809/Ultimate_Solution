/**
 * TajBi â€” Dynamic Service Engine v3.0
 * Reads ?id= or ?slug= or ?category= from URL, renders service details or category lists.
 * If no parameter is passed, acts as the dedicated Services Directory (second page).
 * Zero emojis. Clean, premium typography.
 */
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const slug = params.get('slug');
  const catId = params.get('category');

  const root = document.getElementById('service-root');
  if (!root) return;

  const settings = Store.getSettings();

  // If NO parameters are passed, render the comprehensive Services Directory (matching reference image 2)
  if (!id && !slug && !catId) {
    renderServicesDirectory(root, settings);
    return;
  }

  // If a category query is passed, render a list of services in that category
  if (catId) {
    const category = Store.getCategories().find(c => c.id === catId);
    if (!category) {
      renderError(root);
      return;
    }
    renderCategoryList(root, category, settings);
    return;
  }

  const service = id ? Store.getServiceById(id) : slug ? Store.getServiceBySlug(slug) : null;
  if (!service) {
    renderError(root);
    return;
  }

  Store.trackVisit('service:' + service.slug);
  showService(service, settings);

  window.addEventListener('store-updated', () => {
    const freshSettings = Store.getSettings();
    if (!id && !slug && !catId) {
      renderServicesDirectory(root, freshSettings);
    } else if (catId) {
      const category = Store.getCategories().find(c => c.id === catId);
      if (category) renderCategoryList(root, category, freshSettings);
    } else {
      const freshService = id ? Store.getServiceById(id) : slug ? Store.getServiceBySlug(slug) : null;
      if (freshService) showService(freshService, freshSettings);
    }
  });

  function showService(service, settings) {
    document.title = `${service.name} â€” ${settings.brand}`;
    const allServices = Store.getServices({ visible: true }).filter(s => s.id !== service.id).slice(0, 4);
    buildServiceNavbar(settings);

    root.innerHTML = `
      ${buildHero(service, settings)}
      ${service.gallery?.length ? buildCarousel(service) : ''}
      ${buildDescription(service)}
      ${service.productImages?.length ? buildProductShowcase(service) : ''}
      ${service.features?.length ? buildFeatures(service) : ''}
      ${service.pricing?.length ? buildPricing(service) : ''}
      ${service.faq?.length ? buildFAQ(service) : ''}
      ${service.testimonials?.length ? buildTestimonials(service) : ''}
      ${buildBookingSection(service, settings)}
      ${allServices.length ? buildRelated(allServices) : ''}
    `;

    new TajBi.ScrollReveal().observe();
    initFAQ();
    initBookingForm(service, settings);
    buildScrollProgress();
    initAutoCarousel();
  }
});

function buildProductShowcase(service) {
  const items = service.productImages || [];
  return `
    <section class="section" style="background:var(--warm-white);border-top:1px solid rgba(0,0,0,0.05)">
      <div class="container">
        <div class="section-header" style="margin-bottom:3rem">
          <div class="section-label reveal"><span class="section-label-line"></span>Portfolio</div>
          <h2 class="section-title reveal">Product &amp; Offerings Showcase</h2>
          <p style="color:var(--gray-600);font-size:14px;max-width:600px;margin-top:10px" class="reveal">
            Detailed visual references of our spaces, equipment, systems, and solutions.
          </p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px" class="reveal">
          ${items.map((item, i) => `
            <div class="glass-card" style="padding:0;overflow:hidden;border-radius:16px;background:var(--white);box-shadow:var(--shadow-sm);transition:all var(--dur-normal)"
                 onmouseover="this.style.transform='translateY(-6px)';this.style.boxShadow='var(--shadow-lg)'"
                 onmouseout="this.style.transform='none';this.style.boxShadow='var(--shadow-sm)'">
              <div style="height:220px;overflow:hidden;position:relative">
                <img src="${item.url}" alt="${item.caption || 'Product'}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s ease"
                     onmouseover="this.style.transform='scale(1.05)'"
                     onmouseout="this.style.transform='scale(1)'">
              </div>
              <div style="padding:1.5rem">
                <h4 style="font-family:var(--font-display);font-size:1.15rem;font-weight:600;margin-bottom:6px;color:var(--charcoal)">
                  ${item.caption || 'Product Image'}
                </h4>
                <p style="font-size:12px;color:var(--gray-500);line-height:1.5">
                  Specification visual layout overview.
                </p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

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

function renderError(root) {
  root.innerHTML = `
    <div style="text-align:center;padding:120px 20px;background:var(--warm-white)">
      <div style="color:var(--olive);margin-bottom:20px">${TajBi.icon('search', 48)}</div>
      <h1 style="font-family:var(--font-display);font-size:2.5rem;margin-bottom:1rem">Resource Not Found</h1>
      <p style="color:var(--gray-500);max-width:500px;margin:0 auto 2rem;line-height:1.6">The requested service or category could not be resolved.</p>
      <a href="index.html" class="btn btn-primary">â† Back to Home</a>
    </div>
  `;
}

/* Dedicated Services Directory (second page) */
function renderServicesDirectory(root, settings) {
  buildServiceNavbar(settings);
  document.title = `Services Catalog â€” ${settings.brand}`;

  const categories = Store.getCategories();
  const services = Store.getServices({ visible: true });

  let rowsHTML = '';
  categories.forEach(cat => {
    const catServices = services.filter(s => s.categoryId === cat.id);
    if (!catServices.length) return;

    rowsHTML += `
      <div class="services-row" style="display:grid;grid-template-columns:300px 1fr;gap:40px;margin-bottom:80px;align-items:start">
        <div class="services-row-left" style="padding-top:10px">
          <h3 style="font-family:var(--font-accent);font-style:italic;font-size:1.75rem;color:var(--olive);margin-bottom:4px;font-weight:500">
            ${cat.name}
          </h3>
          <h4 style="font-family:var(--font-heading);font-size:1.5rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--charcoal);margin-bottom:16px">
            Programs
          </h4>
          <p style="font-size:13px;color:var(--gray-600);line-height:1.6;margin-bottom:24px">
            Bespoke initiatives and operational solutions customized for our global partners.
          </p>
          <a href="service.html?category=${cat.id}" class="btn-explore-circle" style="display:inline-flex;align-items:center;gap:12px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--olive)">
            <span class="explore-circle" style="width:36px;height:36px;border-radius:50%;background:var(--olive);color:white;display:flex;align-items:center;justify-content:center;transition:all var(--dur-normal)">
              ${TajBi.icon('arrow-right', 14)}
            </span>
            Explore All ${cat.name}
          </a>
        </div>

        <div class="services-row-right" style="position:relative;overflow:hidden">
          <div class="drag-scroll-container" style="display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:15px;cursor:grab;user-select:none">
            ${catServices.map(svc => `
              <div class="service-card" onclick="location.href='${svc.redirectUrl || `service.html?id=${svc.id}`}'"
                   style="flex:0 0 280px;scroll-snap-align:start;position:relative;border-radius:12px;overflow:hidden;height:350px">
                <div class="service-card-img" style="height:100%;width:100%">
                  <img src="${svc.cardImage || svc.heroImage || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600'}" alt="${svc.name}" style="height:100%;width:100%;object-fit:cover">
                </div>
                <div class="service-card-overlay">
                  <h5 style="font-family:var(--font-display);font-size:1.15rem;font-weight:600;color:white;margin-bottom:6px">${svc.name}</h5>
                  <p style="font-size:11px;color:rgba(255,255,255,0.7);line-height:1.4">${svc.shortDesc}</p>
                  <div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap">
                    ${svc.tags.slice(0, 2).map(t => `<span style="font-size:9px;background:rgba(255,255,255,0.25);color:white;padding:2px 8px;border-radius:10px">${t}</span>`).join('')}
                  </div>
                </div>
                <div class="service-card-arrow">${TajBi.icon('arrow-up-right', 14)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  });

  root.innerHTML = `
    <section class="section" style="background:var(--warm-white);min-height:90vh;padding-top:140px">
      <div class="container">
        <div class="section-header" style="text-align:left;margin-bottom:80px">
          <div class="section-label"><span class="section-label-line"></span>Services Catalog</div>
          <h2 class="section-title" style="margin-top:10px">Operational <span class="accent-text">Solutions</span></h2>
        </div>
        ${rowsHTML}
      </div>
    </section>
  `;

  initDragScroll();
  new TajBi.ScrollReveal().observe();
}


function initDragScroll() {
  const containers = document.querySelectorAll('.drag-scroll-container');
  containers.forEach(slider => {
    let isDown = false;
    let startX;
    let scrollLeft;

    slider.addEventListener('mousedown', (e) => {
      isDown = true;
      slider.style.cursor = 'grabbing';
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });
    slider.addEventListener('mouseleave', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });
    slider.addEventListener('mouseup', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });
    slider.addEventListener('mousemove', (e) => {
      if(!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 2;
      slider.scrollLeft = scrollLeft - walk;
    });
  });
}

function renderCategoryList(root, category, settings) {
  buildServiceNavbar(settings);
  document.title = `${category.name} Programs â€” ${settings.brand}`;

  const catServices = Store.getServices({ visible: true }).filter(s => s.categoryId === category.id);

  root.innerHTML = `
    <section class="section" style="background:var(--warm-white);min-height:90vh;padding-top:140px">
      <div class="container">
        <div style="display:grid;grid-template-columns:320px 1fr;gap:60px;align-items:start">
          <div>
            <a href="service.html" style="display:inline-flex;align-items:center;gap:8px;color:var(--gray-500);font-size:12px;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:2rem;text-decoration:none">
              ${TajBi.icon('arrow-left', 12)} All Services
            </a>
            <h1 style="font-family:var(--font-accent);font-style:italic;font-size:2.5rem;color:var(--olive);font-weight:500;margin-bottom:4px">
              ${category.name}
            </h1>
            <h2 style="font-family:var(--font-heading);font-size:2rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--charcoal);margin-bottom:1.5rem">
              Programs
            </h2>
            <p style="font-size:14px;color:var(--gray-600);line-height:1.7;margin-bottom:2rem">
              Explore our directory of custom enterprise programs and operational solutions.
            </p>
            <a href="index.html#contact" class="btn btn-primary" style="width:100%;justify-content:center">
              Request Consultation
            </a>
          </div>

          <div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
              ${catServices.map(svc => `
                <div class="service-card" onclick="location.href='${svc.redirectUrl || `service.html?id=${svc.id}`}'"
                     style="position:relative;border-radius:12px;overflow:hidden;height:380px;cursor:pointer">
                  <div class="service-card-img" style="height:100%;width:100%">
                    <img src="${svc.cardImage || svc.heroImage || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600'}" alt="${svc.name}" style="height:100%;width:100%;object-fit:cover">
                  </div>
                  <div class="service-card-overlay">
                    <h3 style="font-family:var(--font-display);font-size:1.25rem;font-weight:600;color:white;margin-bottom:6px">${svc.name}</h3>
                    <p style="font-size:12px;color:rgba(255,255,255,0.7);line-height:1.4">${svc.shortDesc}</p>
                    <div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap">
                      ${svc.tags.map(t => `<span style="font-size:9px;background:rgba(255,255,255,0.2);color:white;padding:2px 8px;border-radius:10px">${t}</span>`).join('')}
                    </div>
                  </div>
                  <div class="service-card-arrow" style="opacity:1;transform:none">
                    ${TajBi.icon('arrow-up-right', 14)}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  new TajBi.ScrollReveal().observe();
}


function buildServiceNavbar(settings) {
  let nav = document.getElementById('navbar');
  if (nav) nav.remove();

  nav = document.createElement('nav');
  nav.id = 'navbar';
  nav.className = 'navbar scrolled';
  nav.setAttribute('role', 'navigation');
  nav.innerHTML = `
    <div class="container">
      <div class="navbar-inner" style="display:flex;align-items:center;justify-content:space-between">
        <a href="index.html" class="navbar-logo" style="text-decoration:none">
          <div class="navbar-logo-icon">U</div>
          <span class="navbar-brand">${settings.brand}</span>
        </a>
        <div style="display:flex;gap:12px;align-items:center">
          <a href="index.html" class="btn btn-ghost btn-sm">Home</a>
          <a href="service.html" class="btn btn-ghost btn-sm">Services Directory</a>
          <a href="index.html#contact" class="btn btn-primary btn-sm">Get In Touch</a>
        </div>
      </div>
    </div>
  `;
  document.body.prepend(nav);
}

function buildHero(service, settings) {
  const bgImg = service.heroImage || 'assets/images/hero.png';
  return `
    <style>
      .service-hero-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 4.5rem;
        align-items: center;
      }
      @media (max-width: 991px) {
        .service-hero-grid {
          grid-template-columns: 1fr !important;
          gap: 2.5rem !important;
        }
        .service-hero-img-wrap {
          height: 320px !important;
        }
      }
    </style>
    <section style="position:relative;background:var(--charcoal);padding-top:140px;padding-bottom:6rem;overflow:hidden;border-bottom:1px solid rgba(255,255,255,0.05)">
      <div class="container" style="position:relative;z-index:2">
        <div class="service-hero-grid">
          
          <!-- LEFT: Text & Actions -->
          <div style="color:white">
            <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 12px;background:rgba(200,169,110,0.15);border:1px solid rgba(200,169,110,0.3);border-radius:999px;font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:var(--gold-light);margin-bottom:1.5rem">
              ${settings.brand} Program
            </div>
            <h1 style="font-family:var(--font-display);font-size:clamp(2.5rem,5.5vw,3.75rem);line-height:1.15;letter-spacing:-0.02em;margin-bottom:1.5rem;color:white">
              ${service.name}
            </h1>
            <p style="font-size:1.1rem;color:var(--gray-300);line-height:1.7;margin-bottom:2.5rem">
              ${service.description || service.shortDesc}
            </p>
            <div style="display:flex;gap:1rem;flex-wrap:wrap">
              ${service.bookingForm ? `<a href="#booking" class="btn btn-primary btn-lg" onclick="event.preventDefault();TajBi.smoothScrollTo('#booking')">Book Operations</a>` : ''}
              ${service.inquiryForm ? `<a href="#inquiry" class="btn btn-outline-light btn-lg" onclick="event.preventDefault();TajBi.smoothScrollTo('#inquiry')">Send Inquiry</a>` : ''}
            </div>
          </div>

          <!-- RIGHT: Styled Image Card -->
          <div class="service-hero-img-wrap" style="position:relative;width:100%;height:460px;border-radius:20px;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.7)">
            <img src="${bgImg}" alt="${service.name}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s ease" onmouseover="this.style.transform='scale(1.03)'" onmouseout="this.style.transform='none'">
            <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 40%)"></div>
          </div>

        </div>
      </div>
    </section>
  `;
}

/* Automated Sliding Carousel for Service Galleries (tourist places, hotel rooms, workflow steps) */
function buildCarousel(service) {
  const items = service.gallery || [];
  return `
    <section class="section-sm" style="background:var(--warm-white)">
      <div class="container">
        <div class="section-label reveal" style="margin-bottom:2rem"><span class="section-label-line"></span>Program Details & Gallery</div>
        
        <div class="carousel-slide-wrap reveal">
          ${items.map((item, i) => `
            <div class="carousel-slide-img ${i === 0 ? 'active' : ''}" data-index="${i}">
              <img src="${item.url}" alt="${item.caption || 'Gallery Image'}" loading="lazy">
              <div class="carousel-slide-overlay">
                <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:var(--gold-light);margin-bottom:4px">Visual Reference</div>
                <h4 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:8px">${item.caption || 'Service Environment'}</h4>
                <p style="font-size:13px;color:rgba(255,255,255,0.7);max-width:500px">Auto-rotating environment workflow slides.</p>
              </div>
            </div>
          `).join('')}

          <!-- Slider Indicators -->
          <div style="position:absolute;bottom:24px;right:32px;display:flex;gap:8px;z-index:3">
            ${items.map((_, i) => `
              <div class="carousel-indicator-dot" data-index="${i}" onclick="window.setCarouselIndex(${i})"
                   style="width:8px;height:8px;border-radius:50%;background:${i === 0 ? 'var(--gold)' : 'rgba(255,255,255,0.4)'};cursor:pointer;transition:all 0.3s"></div>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

function initAutoCarousel() {
  const slides = document.querySelectorAll('.carousel-slide-img');
  const dots = document.querySelectorAll('.carousel-indicator-dot');
  if (!slides.length) return;

  let currentIndex = 0;

  window.setCarouselIndex = (idx) => {
    currentIndex = idx;
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.style.background = 'rgba(255,255,255,0.4)');

    slides[idx].classList.add('active');
    dots[idx].style.background = 'var(--gold)';
  };

  setInterval(() => {
    let next = (currentIndex + 1) % slides.length;
    window.setCarouselIndex(next);
  }, 3500);
}

function buildDescription(service) {
  return `
    <section class="section" style="background:var(--cream)">
      <div class="container">
        <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:4rem;align-items:start" class="service-desc-grid">
          <div class="reveal-left">
            <div class="section-label" style="margin-bottom:1.5rem"><span class="section-label-line"></span>Engagement Overview</div>
            <h2 style="font-family:var(--font-display);font-size:2.25rem;margin-bottom:1.5rem">
              About the Program
            </h2>
            <div style="color:var(--gray-700);line-height:1.8;font-size:15px;white-space:pre-wrap;font-weight:500">${service.description}</div>
          </div>
          <div class="reveal-right">
            ${service.tags?.length ? `
              <div class="glass-card" style="background:var(--white);border-color:var(--gray-200)">
                <h4 style="font-family:var(--font-heading);font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1rem;color:var(--gray-500)">Program Classifications</h4>
                <div style="display:flex;flex-wrap:wrap;gap:8px">
                  ${service.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                </div>
              </div>
            ` : ''}
            <div class="glass-card" style="margin-top:1.5rem;background:var(--white);border-color:var(--gray-200)">
              <h4 style="font-family:var(--font-heading);font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1rem;color:var(--gray-500)">Specifications</h4>
              <div style="display:flex;flex-direction:column;gap:12px;font-size:14px;color:var(--gray-700)">
                ${service.whatsapp ? `<div style="display:flex;align-items:center;gap:8px">${TajBi.icon('message-circle', 16, 'text-olive')} Real-time consultation available</div>` : ''}
                ${service.bookingForm ? `<div style="display:flex;align-items:center;gap:8px">${TajBi.icon('calendar', 16, 'text-olive')} Structural scheduling active</div>` : ''}
                ${service.inquiryForm ? `<div style="display:flex;align-items:center;gap:8px">${TajBi.icon('mail', 16, 'text-olive')} Secure inquiries processed</div>` : ''}
                <div style="display:flex;align-items:center;gap:8px">${TajBi.icon('shield', 16, 'text-olive')} Fully certified operational quality</div>
              </div>
            </div>
          </div>
        </div>
        ${buildSectionLinks(service)}
      </div>
    </section>
  `;
}

function buildFeatures(service) {
  return `
    <section class="section-sm" style="background:var(--warm-white)">
      <div class="container">
        <div class="section-header">
          <div class="section-label reveal"><span class="section-label-line"></span>Deliverables</div>
          <h2 class="section-title reveal">Program Highlights</h2>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1.5rem">
          ${service.features.map((f, i) => `
            <div class="glass-card reveal" data-delay="${i*60}" style="display:flex;align-items:center;gap:12px;background:var(--white)">
              <div style="width:32px;height:32px;background:rgba(74,93,35,0.06);border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--olive)">
                ${TajBi.icon('check', 14)}
              </div>
              <span style="font-size:13px;font-weight:600;color:var(--charcoal)">${f}</span>
            </div>
          `).join('')}
        </div>
        ${buildSectionLinks(service)}
      </div>
    </section>
  `;
}

function buildPricing(service) {
  return `
    <section id="pricing" class="section" style="background:var(--cream)">
      <div class="container">
        <div class="section-header">
          <div class="section-label reveal"><span class="section-label-line"></span>Investment</div>
          <h2 class="section-title reveal">Engagement Rates</h2>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.5rem;align-items:start">
          ${service.pricing.map((p, i) => {
            // Support both images[] array and legacy single image
            const imgs = Array.isArray(p.images) && p.images.length ? p.images : (p.image ? [{url:p.image}] : []);
            const hasImgs = imgs.length > 0;
            const pkgId = 'pkg-slide-' + i;
            return `
              <div class="reveal" data-delay="${i*80}" style="background:var(--white);border:${p.highlighted ? '2px solid var(--olive)' : '1px solid var(--gray-200)'};border-radius:16px;overflow:hidden;position:relative;${p.highlighted ? 'transform:scale(1.02);box-shadow:var(--shadow-lg)' : ''}">
                ${p.highlighted ? `<div class="badge badge-olive" style="position:absolute;top:14px;right:14px;z-index:10;white-space:nowrap;background:var(--olive);color:white;box-shadow:0 2px 8px rgba(0,0,0,0.15)">Recommended</div>` : ''}

                ${hasImgs ? `
                  <div id="${pkgId}" style="position:relative;height:200px;overflow:hidden;background:#e5e7eb">
                    <div class="pkg-slides" style="display:flex;height:100%;transition:transform 0.4s ease;will-change:transform">
                      ${imgs.map(img => `<div style="min-width:100%;height:100%;flex-shrink:0"><img src="${img.url}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover" loading="lazy"></div>`).join('')}
                    </div>
                    ${imgs.length > 1 ? `
                    <button onclick="pkgSlide('${pkgId}',-1)" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.45);border:none;color:white;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;z-index:5">&#8249;</button>
                    <button onclick="pkgSlide('${pkgId}',1)" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.45);border:none;color:white;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;z-index:5">&#8250;</button>
                    <div style="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);display:flex;gap:5px;z-index:5">
                      ${imgs.map((_,di) => `<span class="pkg-dot" data-id="${pkgId}" data-dot="${di}" onclick="pkgGoTo('${pkgId}',${di})" style="width:6px;height:6px;border-radius:50%;background:${di===0?'white':'rgba(255,255,255,0.5)'};cursor:pointer;transition:background 0.2s"></span>`).join('')}
                    </div>
                    ` : ''}
                  </div>
                ` : ''}

                <div style="padding:2rem 1.75rem">
                  <h3 style="font-family:var(--font-heading);font-size:1.2rem;margin-bottom:0.5rem;font-weight:700">${p.name}</h3>
                  <div style="display:flex;align-items:baseline;gap:4px;margin-bottom:1.5rem;flex-wrap:wrap">
                    ${p.originalPrice ? `<span style="text-decoration:line-through;color:var(--gray-400);font-size:1.25rem;margin-right:8px">${typeof p.originalPrice === 'number' ? '$' + p.originalPrice.toLocaleString() : p.originalPrice}</span>` : ''}
                    <span style="font-family:var(--font-display);font-size:2.25rem;font-weight:700;color:var(--charcoal)">
                      ${typeof p.price === 'number' ? '$' + p.price.toLocaleString() : p.price}
                    </span>
                    ${p.period ? `<span style="color:var(--gray-500);font-size:13px">${p.period}</span>` : ''}
                  </div>
                  <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:2rem">
                    ${p.features.map(f => `
                      <div style="display:flex;align-items:center;gap:10px;font-size:13px;color:var(--gray-600)">
                        <span style="color:var(--olive)">${TajBi.icon('check', 12)}</span>
                        ${f}
                      </div>
                    `).join('')}
                  </div>
                  <a href="#inquiry" class="btn ${p.highlighted ? 'btn-primary' : 'btn-outline'}" style="width:100%;justify-content:center"
                     onclick="event.preventDefault();TajBi.smoothScrollTo('#inquiry')">
                    Select Option
                  </a>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${buildSectionLinks(service)}
      </div>
    </section>
  `;
}
function buildFAQ(service) {
  return `
    <section class="section-sm" style="background:var(--warm-white)">
      <div class="container">
        <div class="section-header">
          <div class="section-label reveal"><span class="section-label-line"></span>Resolution</div>
          <h2 class="section-title reveal">Program FAQs</h2>
        </div>
        <div style="max-width:800px;margin:0 auto" id="faq-list">
          ${service.faq.map((item, i) => `
            <div class="faq-item reveal" data-delay="${i*80}" style="border:1px solid var(--gray-200);border-radius:8px;margin-bottom:1rem;overflow:hidden;background:var(--white)">
              <button class="faq-q" aria-expanded="false" style="width:100%;text-align:left;padding:1.25rem 1.5rem;background:none;border:none;color:var(--charcoal);font-size:1rem;font-weight:600;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:1rem">
                <span>${item.q}</span>
                <span class="faq-icon" style="flex-shrink:0;transition:transform 0.3s">${TajBi.icon('plus', 16, 'text-olive')}</span>
              </button>
              <div class="faq-a" style="max-height:0;overflow:hidden;transition:max-height 0.4s var(--ease-smooth)">
                <p style="padding:0 1.5rem 1.25rem;color:var(--gray-600);line-height:1.7;font-size:14px;font-weight:500">${item.a}</p>
              </div>
            </div>
          `).join('')}
        </div>
        ${buildSectionLinks(service)}
      </div>
    </section>
  `;
}

function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const answer = btn.nextElementSibling;
      btn.setAttribute('aria-expanded', !expanded);
      answer.style.maxHeight = expanded ? '0' : answer.scrollHeight + 'px';
      btn.querySelector('.faq-icon').style.transform = expanded ? '' : 'rotate(45deg)';
    });
  });
}

function buildTestimonials(service) {
  return `
    <section class="section" style="background:var(--cream)">
      <div class="container">
        <div class="section-header">
          <div class="section-label reveal"><span class="section-label-line"></span>Testimonials</div>
          <h2 class="section-title reveal">Executive Reviews</h2>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.5rem">
          ${service.testimonials.map((t, i) => `
            <div class="glass-card reveal" data-delay="${i*80}" style="background:var(--white)">
              <div style="display:flex;gap:2px;margin-bottom:1rem;color:var(--gold)">
                ${Array(t.rating||5).fill(0).map(() => TajBi.icon('star', 12)).join('')}
              </div>
              <p style="color:var(--gray-700);font-style:italic;line-height:1.7;margin-bottom:1.5rem;font-family:var(--font-accent);font-weight:500">"${t.text}"</p>
              <div style="display:flex;align-items:center;gap:12px">
                ${t.avatar ? `<img src="${t.avatar}" alt="${t.name}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid var(--gray-200)">` : ''}
                <div>
                  <div style="font-weight:600;font-size:13px;color:var(--charcoal)">${t.name}</div>
                  <div style="font-size:11px;color:var(--gray-400)">${t.role||''}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function buildBookingSection(service, settings) {
  if (!service.bookingForm && !service.inquiryForm) return '';
  return `
    <section id="${service.bookingForm ? 'booking' : 'inquiry'}" class="section" style="background:var(--warm-white)">
      <div class="container">
        <div style="max-width:720px;margin:0 auto">
          <div class="section-header">
            <div class="section-label reveal"><span class="section-label-line"></span>Consultation</div>
            <h2 class="section-title reveal">${service.bookingForm ? 'Book Operations' : 'Inquire'}</h2>
            <p class="section-subtitle reveal">Please specify your requirements. An expert will prepare a response within one business day.</p>
          </div>
          <div class="glass-card reveal" style="margin-top:2rem;background:var(--white)">
            <form id="service-form" novalidate>
              <input type="hidden" name="serviceId" value="${service.id}">
              <input type="hidden" name="serviceName" value="${service.name}">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem" class="form-row-resp">
                <div class="input-group">
                  <label class="input-label" for="sf-name">Full Name</label>
                  <input class="input" id="sf-name" name="name" type="text" placeholder="John Doe" required autocomplete="name">
                </div>
                <div class="input-group">
                  <label class="input-label" for="sf-email">Email Address</label>
                  <input class="input" id="sf-email" name="email" type="email" placeholder="john@company.com" required autocomplete="email">
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem" class="form-row-resp">
                <div class="input-group">
                  <label class="input-label" for="sf-phone">Phone Number</label>
                  <input class="input" id="sf-phone" name="phone" type="tel" placeholder="+1 (555) 000-0000" autocomplete="tel">
                </div>
                ${service.bookingForm ? `
                  <div class="input-group">
                    <label class="input-label" for="sf-date">Preferred Date</label>
                    <input class="input" id="sf-date" name="date" type="date">
                  </div>
                ` : `
                  <div class="input-group">
                    <label class="input-label" for="sf-company">Company</label>
                    <input class="input" id="sf-company" name="company" type="text" placeholder="Your Company">
                  </div>
                `}
              </div>
              <div class="input-group" style="margin-bottom:1.5rem">
                <label class="input-label" for="sf-message">Details</label>
                <textarea class="input" id="sf-message" name="message" rows="5" placeholder="Specify your operational needs..." required style="resize:vertical"></textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-lg" style="width:100%;justify-content:center" id="sf-submit">
                Submit Consultation Spec
              </button>
            </form>
          </div>
        </div>
      </div>
      <style>@media(max-width:600px){.form-row-resp{grid-template-columns:1fr!important}}</style>
    </section>
    <span id="inquiry"></span>
  `;
}

function buildRelated(services) {
  return `
    <section class="section" style="background:var(--cream)">
      <div class="container">
        <div class="section-header">
          <div class="section-label reveal"><span class="section-label-line"></span>Explore</div>
          <h2 class="section-title reveal">Related Programs</h2>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1.5rem">
          ${services.map((svc, i) => `
            <a href="${svc.redirectUrl || `service.html?id=${svc.id}`}" class="glass-card reveal" data-delay="${i*80}" style="text-decoration:none;display:block;background:var(--white)">
              <span style="color:var(--olive);margin-bottom:0.75rem;display:block">${TajBi.icon(svc.iconId || 'briefcase', 24)}</span>
              <h3 style="font-family:var(--font-heading);font-size:1.15rem;margin-bottom:0.5rem;color:var(--charcoal);font-weight:700">${svc.name}</h3>
              <p style="font-size:13px;color:var(--gray-600);line-height:1.5">${svc.shortDesc}</p>
              <div style="margin-top:1rem;font-size:12px;color:var(--olive);font-weight:700;text-transform:uppercase;letter-spacing:0.05em">View Program â†’</div>
            </a>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function initBookingForm(service, settings) {
  const form = document.getElementById('service-form');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('sf-submit');
    const data = Object.fromEntries(new FormData(e.target));
    if (!data.name || !data.email || !data.message) {
      TajBi.showToast('Please fill in all required fields.', 'error'); return;
    }
    btn.textContent = 'Submittingâ€¦';
    btn.classList.add('btn-loading');
    await new Promise(r => setTimeout(r, 800));
    if (service.bookingForm) Store.submitBooking(data);
    else Store.submitInquiry(data);
    TajBi.showToast(`Request submitted! We will contact you soon.`, 'success');
    e.target.reset();
    btn.textContent = 'Submit Consultation Spec';
    btn.classList.remove('btn-loading');
  });
}

function buildSectionLinks(service) {
  const links = service.externalLinks || [];
  if (!links.length) return '';
  return `
    <div class="section-action-links reveal" style="display:flex;gap:1rem;justify-content:center;margin-top:3rem;flex-wrap:wrap">
      ${links.map((link, idx) => `
        <a href="${link.url}" target="_blank" rel="noopener" class="btn ${idx === 0 ? 'btn-primary' : 'btn-outline'}" style="display:inline-flex;align-items:center;gap:8px">
          <span>${link.label}</span>
          ${TajBi.icon('arrow-up-right', 13)}
        </a>
      `).join('')}
    </div>
  `;
}

// Global pricing slider index & controls
window._pkgSlideIdx = window._pkgSlideIdx || {};
window.pkgSlide = function(id, dir) {
  var wrap = document.getElementById(id);
  if (!wrap) return;
  var slides = wrap.querySelector('.pkg-slides');
  if (!slides) return;
  var count = slides.children.length;
  if (!count) return;
  var cur = window._pkgSlideIdx[id] || 0;
  cur = (cur + dir + count) % count;
  window._pkgSlideIdx[id] = cur;
  slides.style.transform = 'translateX(-' + (cur * 100) + '%)';
  wrap.querySelectorAll('.pkg-dot').forEach(function(d,i){ d.style.background = i===cur ? 'white' : 'rgba(255,255,255,0.5)'; });
};
window.pkgGoTo = function(id, idx) { window._pkgSlideIdx[id] = idx - 1; window.pkgSlide(id, 1); };
