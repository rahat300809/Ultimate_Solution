/**
 * TajBi Ã¢â‚¬â€ Admin Portal Core v3.0
 * All admin modules rendered here. Router pattern with hash-based navigation.
 * High contrast, olive themed, file uploading, and visible Chart.js graphs.
 * Zero emojis.
 */

// Guard: require auth
if (!Store.getSession()) {
  var _proto = window.location.protocol;
  window.location.replace(_proto === 'file:' ? 'login.html' : '/admin/login');
  throw new Error('Unauthorized');
}

const Admin = (() => {
  const session = Store.getSession();
  let currentModule = '';
  let currentRemoveGalleryItemFn = null;

  function compressBase64Image(base64, maxWidth = 1024, quality = 0.7) {
    return new Promise((resolve) => {
      if (!base64 || !base64.startsWith('data:image')) {
        resolve(base64);
        return;
      }
      const img = new Image();
      img.src = base64;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(base64);
    });
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ SIDEBAR CONFIG Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  const SIDEBAR = [
    { group: 'Overview', items: [
      { id: 'dashboard',   icon: 'grid', label: 'Dashboard' },
    ]},
    { group: 'Content', items: [
      { id: 'services',    icon: 'briefcase', label: 'Services' },
      { id: 'categories',  icon: 'tag', label: 'Categories' },
      { id: 'gallery',     icon: 'image', label: 'Media Library' },
      { id: 'blog',        icon: 'file-text', label: 'Publications' },
      { id: 'testimonials',icon: 'star', label: 'Endorsements' },
      { id: 'partners',    icon: 'handshake', label: 'Partners' },
    ]},
    { group: 'Management', items: [
      { id: 'bookings',    icon: 'calendar', label: 'Bookings', badge: 'new' },
      { id: 'inquiries',   icon: 'mail', label: 'Inquiries', badge: 'new' },
      { id: 'users',       icon: 'users', label: 'Users' },
    ]},
    { group: 'Customization', items: [
      { id: 'menus',       icon: 'compass', label: 'Menu Builder' },
      { id: 'pagebuilder', icon: 'layers', label: 'Page Builder' },
      { id: 'theme',       icon: 'palette', label: 'Theme settings' },
      { id: 'seo',         icon: 'search', label: 'SEO Config' },
    ]},
    { group: 'System', items: [
      { id: 'analytics',   icon: 'bar-chart', label: 'Analytics' },
      { id: 'settings',    icon: 'settings', label: 'System Settings' },
    ]},
  ];

  /* Ã¢â€â‚¬Ã¢â€â‚¬ INIT Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function init() {
    buildLayout();
    const hash = window.location.hash.slice(1) || 'dashboard';
    navigate(hash);
    window.addEventListener('hashchange', () => navigate(window.location.hash.slice(1) || 'dashboard'));
    window.addEventListener('store-updated', () => {
      const svcModal = document.getElementById('service-modal');
      const catModal = document.getElementById('category-modal');
      if ((svcModal && svcModal.style.display === 'flex') || (catModal && catModal.style.display === 'flex')) {
        return;
      }
      if (currentModule) navigate(currentModule);
    });
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ LAYOUT Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function buildLayout() {
    const bookings = Store.getBookings().filter(b => b.status === 'pending').length;
    const inquiries = Store.getInquiries().filter(i => i.status === 'new').length;

    document.body.innerHTML = `
      <div class="admin-layout">
        <!-- SIDEBAR -->
        <aside class="admin-sidebar" id="admin-sidebar">
          <div class="sidebar-header">
            <div class="sidebar-logo-icon">U</div>
            <span class="sidebar-brand-text">Ultimate Console</span>
          </div>
          <nav class="sidebar-nav" aria-label="Admin navigation">
            ${SIDEBAR.map(group => `
              <div class="sidebar-group-label">${group.group}</div>
              ${group.items.map(item => {
                const badgeCount = item.badge === 'new'
                  ? (item.id === 'bookings' ? bookings : item.id === 'inquiries' ? inquiries : 0)
                  : 0;
                return `
                  <a href="#${item.id}" class="sidebar-item" id="nav-${item.id}"
                     onclick="Admin.navigate('${item.id}')" aria-current="false">
                    <span class="sidebar-item-icon">${TajBi.icon(item.icon, 16)}</span>
                    <span class="sidebar-item-label">${item.label}</span>
                    ${badgeCount > 0 ? `<span class="sidebar-badge">${badgeCount}</span>` : ''}
                  </a>
                `;
              }).join('')}
            `).join('')}
          </nav>
          <div class="sidebar-footer">
            <div class="sidebar-item" onclick="if(confirm('Sign out?')){Store.logout();window.location.href=window.location.protocol==='file:'?'login.html':'/admin/login'}" style="margin-bottom:12px">
              <span class="sidebar-item-icon">${TajBi.icon('log-out', 16)}</span>
              <span class="sidebar-item-label">Sign Out</span>
            </div>
            <div class="sidebar-user">
              <div class="sidebar-avatar">${session.name.charAt(0).toUpperCase()}</div>
              <div class="sidebar-user-info">
                <div class="sidebar-user-name">${session.name}</div>
                <div class="sidebar-user-role">${session.role}</div>
              </div>
            </div>
          </div>
        </aside>

        <!-- MAIN -->
        <div class="admin-main" id="admin-main">
          <!-- TOPBAR -->
          <header class="admin-topbar">
            <button class="topbar-toggle" id="sidebar-toggle" aria-label="Toggle sidebar">
              ${TajBi.icon('menu', 16)}
            </button>
            <span class="topbar-page-title" id="page-title">Dashboard</span>
            <div class="topbar-right">
              <a href="../index.html" target="_blank" class="topbar-icon-btn" title="View Website">
                ${TajBi.icon('external-link', 16)}
              </a>
              <button class="topbar-icon-btn" id="notif-btn" aria-label="Notifications" style="position:relative;background:none;border:1px solid #282828">
                ${TajBi.icon('bell', 16)}
                ${bookings + inquiries > 0 ? '<span class="notif-dot"></span>' : ''}
              </button>
            </div>
          </header>

          <!-- CONTENT -->
          <div class="admin-content" id="admin-content">
            <div style="display:flex;align-items:center;justify-content:center;height:200px">
              <div class="skeleton" style="width:200px;height:40px"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Toast -->
      <div class="toast-container" role="status" aria-live="polite"></div>

      <!-- Mobile overlay -->
      <div id="sidebar-overlay" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:99;backdrop-filter:blur(4px)" onclick="Admin.closeSidebar()"></div>
    `;

    // Sidebar toggle
    document.getElementById('sidebar-toggle').addEventListener('click', () => {
      const sidebar = document.getElementById('admin-sidebar');
      if (window.innerWidth <= 1024) {
        sidebar.classList.toggle('mobile-open');
        document.getElementById('sidebar-overlay').style.display =
          sidebar.classList.contains('mobile-open') ? 'block' : 'none';
      } else {
        sidebar.classList.toggle('collapsed');
      }
    });
  }

  function closeSidebar() {
    document.getElementById('admin-sidebar')?.classList.remove('mobile-open');
    document.getElementById('sidebar-overlay').style.display = 'none';
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ ROUTER Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function navigate(moduleId) {
    currentModule = moduleId;
    window.location.hash = moduleId;

    document.querySelectorAll('.sidebar-item').forEach(el => {
      el.classList.toggle('active', el.id === 'nav-' + moduleId);
      el.setAttribute('aria-current', el.id === 'nav-' + moduleId ? 'page' : 'false');
    });

    const item = SIDEBAR.flatMap(g => g.items).find(i => i.id === moduleId);
    const title = item?.label || moduleId.charAt(0).toUpperCase() + moduleId.slice(1);
    document.getElementById('page-title').textContent = title;
    document.title = `${title} Ã¢â‚¬â€ TajBi Admin`;

    const content = document.getElementById('admin-content');
    content.style.opacity = '0';
    setTimeout(() => {
      content.innerHTML = renderModule(moduleId);
      content.style.opacity = '1';
      content.style.transition = 'opacity 0.2s ease';
      initModuleEvents(moduleId);
    }, 150);

    if (window.innerWidth <= 1024) closeSidebar();
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ MODULE RENDERER Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderModule(id) {
    switch (id) {
      case 'dashboard':    return renderDashboard();
      case 'services':     return renderServices();
      case 'categories':   return renderCategories();
      case 'gallery':      return renderGallery();
      case 'blog':         return renderBlog();
      case 'testimonials': return renderTestimonials();
      case 'partners':     return renderPartners();
      case 'bookings':     return renderBookings();
      case 'inquiries':    return renderInquiries();
      case 'users':        return renderUsers();
      case 'menus':        return renderMenus();
      case 'pagebuilder':  return renderPageBuilder();
      case 'theme':        return renderTheme();
      case 'seo':          return renderSEO();
      case 'analytics':    return renderAnalytics();
      case 'settings':     return renderSettings();
      default:             return `<div style="text-align:center;padding:4rem"><h3 style="font-family:var(--font-display)">Under Construction</h3></div>`;
    }
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ DASHBOARD Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderDashboard() {
    const analytics = Store.getAnalyticsSummary();
    const services = Store.getServices();
    const bookings = Store.getBookings();
    const inquiries = Store.getInquiries();

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2rem;flex-wrap:wrap;gap:1rem">
        <div>
          <h1 style="font-family:var(--font-display);font-size:1.75rem;color:white">Welcome back, ${session.name.split(' ')[0]}</h1>
          <p style="color:var(--gray-400);font-size:0.875rem;margin-top:4px">Here is your central system status summary.</p>
        </div>
        <a href="../index.html" target="_blank" class="btn btn-outline btn-sm">View Live Site Ã¢â€ â€”</a>
        <a href="../index.html" target="_blank" class="btn btn-outline btn-sm">View Live Site â†—</a>
      </div>

      <div class="kpi-grid">
        ${kpiCard('bar-chart', 'Total Visits', analytics.total.toLocaleString(), 'var(--olive)', 'rgba(74,93,35,0.25)')}
        ${kpiCard('calendar', 'Pending Bookings', bookings.filter(b=>b.status==='pending').length, 'var(--gold-dark)', 'rgba(200,169,110,0.25)')}
        ${kpiCard('mail', 'New Inquiries', inquiries.filter(i=>i.status==='new').length, 'var(--olive-light)', 'rgba(107,128,53,0.25)')}
        ${kpiCard('briefcase', 'Active Services', services.filter(s=>s.visible).length, '#2D7D46', 'rgba(45,125,70,0.25)')}
      </div>

      <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem;margin-bottom:1.5rem" class="form-row-resp">
        <div class="chart-container">
          <div class="chart-title">Visits History (Last 7 Days)</div>
          <div style="position:relative;height:240px">
            <canvas id="visits-chart"></canvas>
          </div>
        </div>
        <div class="chart-container">
          <div class="chart-title">Acquisition Channels</div>
          <div style="position:relative;height:240px">
            <canvas id="sources-chart"></canvas>
          </div>
        </div>
      </div>
    `;
  }

  function kpiCard(iconId, label, value, bg, shadow) {
    return `
      <div class="kpi-card">
        <div class="kpi-header">
          <div class="kpi-icon" style="color:var(--white);background:${bg};box-shadow:0 4px 12px ${shadow}">${TajBi.icon(iconId, 16)}</div>
        </div>
        <div class="kpi-value">${value}</div>
        <div class="kpi-label">${label}</div>
      </div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ BASE64 IMAGE UPLOAD HELPER Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function handleImageUpload(inputEl, previewEl, callback) {
    if (!inputEl) return;
    inputEl.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        const base64 = evt.target.result;
        compressBase64Image(base64, 1024, 0.7).then(compressed => {
          if (previewEl) previewEl.src = compressed;
          if (callback) callback(compressed);
        });
      };
      reader.readAsDataURL(file);
    };
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ SERVICES MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderServices() {
    const services = Store.getServices();
    return `
      <div class="admin-table-header" style="margin-bottom:1.5rem;padding:0">
        <div>
          <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Services Manager</h1>
          <p style="color:var(--gray-400);font-size:0.875rem">Add programs, set packages, upload images, and control visibility.</p>
        </div>
        <button class="btn btn-primary" onclick="Admin.openServiceModal()">+ Add Program</button>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Category</th>
              <th>Packages</th>
              <th>Images</th>
              <th>Visible</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${services.map(s => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:12px">
                    <img src="${s.cardImage || s.heroImage || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=100'}" style="width:40px;height:30px;object-fit:cover;border-radius:4px">
                    <div>
                      <div style="color:white;font-weight:600;font-size:0.875rem">${s.name}</div>
                      <div style="color:var(--gray-500);font-size:0.75rem">${s.slug || ''}</div>
                    </div>
                  </div>
                </td>
                <td>${Store.getCategories().find(c=>c.id===s.categoryId)?.name||'Ã¢â‚¬â€'}</td>
                <td><span style="color:var(--gold);font-weight:700">${(s.pricing||[]).length}</span></td>
                <td><span style="color:var(--olive-light)">${((s.gallery||[]).length + (s.productImages||[]).length)}</span></td>
                <td>
                  <label class="toggle-switch">
                    <input type="checkbox" ${s.visible ? 'checked' : ''} onchange="Admin.toggleService('${s.id}','visible',this.checked)">
                    <span class="toggle-slider"></span>
                  </label>
                </td>
                <td>
                  <label class="toggle-switch">
                    <input type="checkbox" ${s.featured ? 'checked' : ''} onchange="Admin.toggleService('${s.id}','featured',this.checked)">
                    <span class="toggle-slider"></span>
                  </label>
                </td>
                <td>
                  <div style="display:flex;gap:8px">
                    <button class="btn btn-outline btn-sm" onclick="Admin.openServiceModal('${s.id}')">Edit</button>
                    <button class="btn btn-sm" style="background:rgba(239,68,68,0.12);color:#EF4444;border:1px solid rgba(239,68,68,0.2)"
                            onclick="Admin.deleteService('${s.id}')">Delete</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- SERVICE MODAL -->
      <div id="service-modal" style="display:none;position:fixed;inset:0;z-index:500;align-items:flex-start;justify-content:center;overflow-y:auto;padding:2rem 1rem">
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px)" onclick="Admin.closeServiceModal()"></div>
        <div style="position:relative;background:#181818;border:1px solid #282828;border-radius:16px;width:100%;max-width:860px;margin:auto;z-index:501;overflow:hidden">
          <!-- Modal Header -->
          <div style="display:flex;justify-content:space-between;align-items:center;padding:1.5rem 2rem;border-bottom:1px solid #282828;background:#1e1e1e">
            <h2 id="modal-title" style="font-family:var(--font-display);font-size:1.5rem;color:white">Add Program</h2>
            <button onclick="Admin.closeServiceModal()" style="background:none;border:1px solid #383838;border-radius:8px;color:var(--gray-400);width:32px;height:32px;cursor:pointer;font-size:1.25rem;display:flex;align-items:center;justify-content:center">Ãƒâ€”</button>
          </div>

          <!-- Tab Nav -->
          <div style="display:flex;border-bottom:1px solid #282828;padding:0 2rem;background:#1a1a1a;gap:4px">
            ${['Basic Info','Images & Gallery','Packages & Pricing','Features & FAQ','Settings'].map((tab, i) => `
              <button onclick="Admin.switchModalTab(${i})" id="modal-tab-${i}"
                      style="padding:12px 16px;background:none;border:none;border-bottom:2px solid ${i===0?'var(--olive)':'transparent'};color:${i===0?'var(--olive-light)':'var(--gray-400)'};font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all 0.2s">
                ${tab}
              </button>
            `).join('')}
          </div>

          <form id="service-form-admin" novalidate>
            <input type="hidden" id="svc-id">

            <!-- TAB 0: Basic Info -->
            <div id="modal-panel-0" style="padding:1.75rem 2rem;display:block">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem">
                <div class="input-group">
                  <label class="input-label">Program Name *</label>
                  <input class="input" id="svc-name" type="text" placeholder="e.g. Premium Tourism Package" required>
                </div>
                <div class="input-group">
                  <label class="input-label">Category</label>
                  <select class="input" id="svc-category">
                    ${Store.getCategories().map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="input-group" style="margin-bottom:1rem">
                <label class="input-label">Short Description * (shown on cards)</label>
                <input class="input" id="svc-short" type="text" placeholder="Brief one-line description of this program" required>
              </div>
              <div class="input-group" style="margin-bottom:1rem">
                <label class="input-label">Full Program Description</label>
                <textarea class="input" id="svc-desc" rows="5" placeholder="Detailed description of the program, what clients get, how it works..." style="resize:vertical"></textarea>
              </div>
              <div class="input-group" style="margin-bottom:1rem">
                <label class="input-label">Tags (comma-separated)</label>
                <input class="input" id="svc-tags" type="text" placeholder="e.g. Travel, Luxury, Tours, Adventure">
              </div>
              <div class="input-group">
                <label class="input-label">Key Features (one per line)</label>
                <textarea class="input" id="svc-features" rows="4" placeholder="5-Star Accommodation&#10;Private Transfers&#10;Expert Local Guides&#10;24/7 Concierge" style="resize:vertical"></textarea>
              </div>
            </div>

            <!-- TAB 1: Images & Gallery -->
            <div id="modal-panel-1" style="padding:1.75rem 2rem;display:none">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;margin-bottom:1.5rem">
                <!-- Hero Image -->
                <div>
                  <label class="input-label" style="margin-bottom:8px;display:block">Hero Banner Image</label>
                  <div style="background:#111;border:2px dashed #383838;border-radius:12px;overflow:hidden;height:160px;position:relative;margin-bottom:8px">
                    <img id="svc-hero-preview" src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600" style="width:100%;height:100%;object-fit:cover">
                    <div style="position:absolute;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.2s" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0">
                      <label for="svc-hero-file" style="cursor:pointer;background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.4);border-radius:8px;padding:8px 16px;font-size:12px;color:white">Upload Image</label>
                    </div>
                  </div>
                  <div style="display:flex;gap:8px">
                    <input type="file" id="svc-hero-file" accept="image/*" style="display:none">
                    <input class="input" id="svc-hero-url" type="text" placeholder="Or paste image URL..." style="font-size:12px">
                    <input type="hidden" id="svc-hero">
                    <button type="button" onclick="Admin.applyHeroUrl()" style="background:#282828;border:1px solid #383838;border-radius:8px;padding:8px 12px;color:var(--gray-300);font-size:12px;cursor:pointer;white-space:nowrap">Apply URL</button>
                  </div>
                </div>
                <!-- Card Image -->
                <div>
                  <label class="input-label" style="margin-bottom:8px;display:block">Card Thumbnail Image</label>
                  <div style="background:#111;border:2px dashed #383838;border-radius:12px;overflow:hidden;height:160px;position:relative;margin-bottom:8px">
                    <img id="svc-card-preview" src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600" style="width:100%;height:100%;object-fit:cover">
                    <div style="position:absolute;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.2s" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0">
                      <label for="svc-card-file" style="cursor:pointer;background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.4);border-radius:8px;padding:8px 16px;font-size:12px;color:white">Upload Image</label>
                    </div>
                  </div>
                  <div style="display:flex;gap:8px">
                    <input type="file" id="svc-card-file" accept="image/*" style="display:none">
                    <input class="input" id="svc-card-url" type="text" placeholder="Or paste image URL..." style="font-size:12px">
                    <input type="hidden" id="svc-card">
                    <button type="button" onclick="Admin.applyCardUrl()" style="background:#282828;border:1px solid #383838;border-radius:8px;padding:8px 12px;color:var(--gray-300);font-size:12px;cursor:pointer;white-space:nowrap">Apply URL</button>
                  </div>
                </div>
              </div>

              <!-- Slideshow Gallery -->
              <div style="margin-bottom:1.5rem">
                <label class="input-label" style="margin-bottom:10px;display:block">Slideshow Gallery (Tourist Places / Hotel Rooms / Workflow)</label>
                <div style="background:#111;border:2px dashed #383838;border-radius:12px;padding:1rem;margin-bottom:10px">
                  <div id="gallery-previews-container" style="display:flex;gap:8px;flex-wrap:wrap;min-height:60px;align-items:center">
                    <span style="color:var(--gray-500);font-size:12px">No slideshow images yet</span>
                  </div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <input type="file" id="svc-gallery-files" accept="image/*" multiple style="display:none">
                  <label for="svc-gallery-files" style="cursor:pointer;background:var(--olive);color:white;border-radius:8px;padding:9px 16px;font-size:12px;font-weight:600;white-space:nowrap">+ Upload Files</label>
                  <input class="input" id="gallery-url-input" type="text" placeholder="Or paste image URL and click Add..." style="flex:1;font-size:12px">
                  <button type="button" onclick="Admin.addGalleryUrl()" style="background:#282828;border:1px solid #383838;border-radius:8px;padding:9px 14px;color:var(--gray-300);font-size:12px;cursor:pointer;white-space:nowrap">Add URL</button>
                </div>
                <input type="hidden" id="svc-gallery-json" value="[]">
              </div>

              <!-- Product Showcase Images -->
              <div>
                <label class="input-label" style="margin-bottom:10px;display:block">Product Showcase Images (Room options, packages, products)</label>
                <div style="background:#111;border:2px dashed #383838;border-radius:12px;padding:1rem;margin-bottom:10px">
                  <div id="product-images-container" style="display:flex;gap:8px;flex-wrap:wrap;min-height:60px;align-items:center">
                    <span style="color:var(--gray-500);font-size:12px">No product images yet</span>
                  </div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <input type="file" id="svc-product-files" accept="image/*" multiple style="display:none">
                  <label for="svc-product-files" style="cursor:pointer;background:#282828;border:1px solid var(--gold-dark);color:var(--gold-light);border-radius:8px;padding:9px 16px;font-size:12px;font-weight:600;white-space:nowrap">+ Upload Product Images</label>
                  <input class="input" id="product-url-input" type="text" placeholder="Or paste URL..." style="flex:1;font-size:12px">
                  <button type="button" onclick="Admin.addProductUrl()" style="background:#282828;border:1px solid #383838;border-radius:8px;padding:9px 14px;color:var(--gray-300);font-size:12px;cursor:pointer;white-space:nowrap">Add URL</button>
                </div>
                <input type="hidden" id="svc-product-json" value="[]">
              </div>
            </div>

            <!-- TAB 2: Packages & Pricing -->
            <div id="modal-panel-2" style="padding:1.75rem 2rem;display:none">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
                <div>
                  <div style="color:white;font-weight:600;font-size:0.9rem">Pricing Packages</div>
                  <div style="color:var(--gray-500);font-size:12px">Add packages clients can choose from (Explorer, Premium, Luxury etc.)</div>
                </div>
                <button type="button" onclick="Admin.addPackage()" style="background:var(--olive);color:white;border:none;border-radius:8px;padding:9px 16px;font-size:12px;font-weight:600;cursor:pointer">+ Add Package</button>
              </div>
              <div id="packages-container">
                <div style="text-align:center;padding:3rem;color:var(--gray-500);font-size:13px;border:1px dashed #383838;border-radius:12px">No packages yet. Click "Add Package" to create pricing tiers.</div>
              </div>
              <input type="hidden" id="svc-pricing-json" value="[]">
            </div>

            <!-- TAB 3: Features & FAQ -->
            <div id="modal-panel-3" style="padding:1.75rem 2rem;display:none">
              <!-- FAQ Builder -->
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
                <div style="color:white;font-weight:600;font-size:0.9rem">FAQ / Q&A</div>
                <button type="button" onclick="Admin.addFAQ()" style="background:#282828;border:1px solid #383838;color:white;border-radius:8px;padding:9px 16px;font-size:12px;cursor:pointer">+ Add FAQ</button>
              </div>
              <div id="faq-container" style="margin-bottom:1.5rem">
                <div style="text-align:center;padding:2rem;color:var(--gray-500);font-size:13px;border:1px dashed #383838;border-radius:12px">No FAQs added yet.</div>
              </div>
              <input type="hidden" id="svc-faq-json" value="[]">

              <!-- External Links -->
              <div style="margin-top:1.5rem">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
                  <div style="color:white;font-weight:600;font-size:0.9rem">External Links / Booking Portals</div>
                  <button type="button" onclick="Admin.addExternalLink()" style="background:#282828;border:1px solid #383838;color:white;border-radius:8px;padding:9px 16px;font-size:12px;cursor:pointer">+ Add Link</button>
                </div>
                <div id="links-container">
                  <div style="text-align:center;padding:2rem;color:var(--gray-500);font-size:13px;border:1px dashed #383838;border-radius:12px">No external links added.</div>
                </div>
                <input type="hidden" id="svc-links-json" value="[]">
              </div>
            </div>

            <!-- TAB 4: Settings -->
            <div id="modal-panel-4" style="padding:1.75rem 2rem;display:none">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
                <div style="background:#111;border:1px solid #282828;border-radius:12px;padding:1.25rem">
                  <div style="color:white;font-weight:600;margin-bottom:1rem;font-size:13px">Visibility & Display</div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #1e1e1e">
                    <span style="font-size:13px;color:var(--gray-300)">Visible on Website</span>
                    <label class="toggle-switch"><input type="checkbox" id="svc-visible" checked><span class="toggle-slider"></span></label>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0">
                    <span style="font-size:13px;color:var(--gray-300)">Featured on Homepage</span>
                    <label class="toggle-switch"><input type="checkbox" id="svc-featured"><span class="toggle-slider"></span></label>
                  </div>
                </div>
                <div style="background:#111;border:1px solid #282828;border-radius:12px;padding:1.25rem">
                  <div style="color:white;font-weight:600;margin-bottom:1rem;font-size:13px">Contact & Forms</div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #1e1e1e">
                    <span style="font-size:13px;color:var(--gray-300)">WhatsApp Chat Button</span>
                    <label class="toggle-switch"><input type="checkbox" id="svc-whatsapp" checked><span class="toggle-slider"></span></label>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #1e1e1e">
                    <span style="font-size:13px;color:var(--gray-300)">Booking / Reservation Form</span>
                    <label class="toggle-switch"><input type="checkbox" id="svc-booking"><span class="toggle-slider"></span></label>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0">
                    <span style="font-size:13px;color:var(--gray-300)">Inquiry / Quote Form</span>
                    <label class="toggle-switch"><input type="checkbox" id="svc-inquiry" checked><span class="toggle-slider"></span></label>
                  </div>

                </div>
              </div>
              <div style="background:#111;border:1px solid #282828;border-radius:12px;padding:1.25rem;margin-top:1rem">
                <div style="color:white;font-weight:600;margin-bottom:0.75rem;font-size:13px">Custom Slug (URL path)</div>
                <input class="input" id="svc-slug" type="text" placeholder="auto-generated-from-name" style="margin-bottom:1rem">
                <div style="color:white;font-weight:600;margin-bottom:0.75rem;font-size:13px">External Redirect URL (Optional)</div>
                <input class="input" id="svc-redirect-url" type="text" placeholder="e.g. https://another-website.com">
              </div>
            </div>

            <!-- Modal Footer -->
            <div style="display:flex;justify-content:flex-end;gap:1rem;padding:1.25rem 2rem;border-top:1px solid #282828;background:#1a1a1a">
              <button type="button" class="btn btn-outline btn-sm" onclick="Admin.closeServiceModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Program</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function switchModalTab(idx) {
    for (let i = 0; i < 5; i++) {
      const panel = document.getElementById(`modal-panel-${i}`);
      const tab = document.getElementById(`modal-tab-${i}`);
      if (!panel || !tab) continue;
      const active = i === idx;
      panel.style.display = active ? 'block' : 'none';
      tab.style.borderBottomColor = active ? 'var(--olive)' : 'transparent';
      tab.style.color = active ? 'var(--olive-light)' : 'var(--gray-400)';
    }
  }

  // In-memory state for modal editors
  let _gallery = [], _productImages = [], _pricing = [], _faqItems = [], _links = [];

  function renderGalleryPreviews() {
    const c = document.getElementById('gallery-previews-container');
    if (!c) return;
    if (!_gallery.length) { c.innerHTML = '<span style="color:var(--gray-500);font-size:12px">No slideshow images yet</span>'; return; }
    c.innerHTML = _gallery.map((img, i) => `
      <div style="position:relative;flex-shrink:0">
        <img src="${img.url}" style="width:80px;height:60px;object-fit:cover;border-radius:8px;border:1px solid #383838">
        <button type="button" onclick="Admin._removeGallery(${i})" style="position:absolute;top:-6px;right:-6px;background:#EF4444;color:white;width:18px;height:18px;border-radius:50%;border:none;cursor:pointer;font-size:11px;display:flex;align-items:center;justify-content:center;line-height:1">Ã—</button>
        <div style="font-size:9px;color:var(--gray-500);text-align:center;margin-top:2px;max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${img.caption||''}</div>
      </div>
    `).join('');
    document.getElementById('svc-gallery-json').value = JSON.stringify(_gallery);
  }

  function renderProductPreviews() {
    const c = document.getElementById('product-images-container');
    if (!c) return;
    if (!_productImages.length) { c.innerHTML = '<span style="color:var(--gray-500);font-size:12px">No product images yet</span>'; return; }
    c.innerHTML = _productImages.map((img, i) => `
      <div style="position:relative;flex-shrink:0">
        <img src="${img.url}" style="width:80px;height:60px;object-fit:cover;border-radius:8px;border:1px solid ${img.highlight?'var(--gold)':'#383838'}">
        <button type="button" onclick="Admin._removeProduct(${i})" style="position:absolute;top:-6px;right:-6px;background:#EF4444;color:white;width:18px;height:18px;border-radius:50%;border:none;cursor:pointer;font-size:11px;display:flex;align-items:center;justify-content:center">Ã—</button>
        <div style="font-size:9px;color:var(--gray-500);text-align:center;margin-top:2px;max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${img.caption||''}</div>
      </div>
    `).join('');
    document.getElementById('svc-product-json').value = JSON.stringify(_productImages);
  }

  function renderPackages() {
    var c = document.getElementById('packages-container');
    if (!c) return;
    if (!_pricing.length) {
      c.innerHTML = '<div style="text-align:center;padding:3rem;color:var(--gray-500);font-size:13px;border:1px dashed #383838;border-radius:12px">No packages yet. Click "+ Add Package" to create pricing tiers.</div>';
      return;
    }
    c.innerHTML = _pricing.map(function(pkg, i) {
      var imgs = Array.isArray(pkg.images) ? pkg.images : (pkg.image ? [{url:pkg.image,caption:''}] : []);
      var thumbsHtml = imgs.map(function(img, j) {
        return '<div style="position:relative;display:inline-block;margin:3px">'
          + '<img src="' + img.url + '" style="width:64px;height:48px;object-fit:cover;border-radius:5px;border:1px solid #333">'
          + '<button type="button" onclick="Admin._removePkgImg(' + i + ',' + j + ')" style="position:absolute;top:-5px;right:-5px;background:#EF4444;color:white;width:16px;height:16px;border-radius:50%;border:none;cursor:pointer;font-size:10px;line-height:1;padding:0">&times;</button>'
          + '</div>';
      }).join('');
      return '<div class="package-card-item" style="background:#111;border:1px solid ' + (pkg.highlighted?'var(--olive)':'#282828') + ';border-radius:12px;padding:1.25rem;margin-bottom:12px;position:relative">'
        + '<button type="button" onclick="Admin._removePkg(' + i + ')" style="position:absolute;top:12px;right:12px;background:rgba(239,68,68,0.12);border:none;border-radius:6px;color:#EF4444;width:28px;height:28px;cursor:pointer;font-size:14px">&times;</button>'
        + '<input type="hidden" class="pkg-images-value" value=\'' + JSON.stringify(imgs).replace(/'/g,"&#39;") + '\'>'
        + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.75rem;margin-bottom:0.75rem" class="form-row-resp">'
          + '<div><div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Package Name</div>'
          + '<input class="input pkg-name-input" value="' + (pkg.name||'') + '" placeholder="e.g. Deluxe" style="font-size:13px;padding:8px 10px"></div>'
          + '<div><div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Original Price</div>'
          + '<input class="input pkg-orig-price-input" value="' + (pkg.originalPrice||'') + '" placeholder="e.g. 3999" style="font-size:13px;padding:8px 10px"></div>'
          + '<div><div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Promo Price</div>'
          + '<input class="input pkg-price-input" value="' + (pkg.price||'') + '" placeholder="e.g. 2999" style="font-size:13px;padding:8px 10px"></div>'
          + '<div><div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Period / Unit</div>'
          + '<input class="input pkg-period-input" value="' + (pkg.period||'') + '" placeholder="e.g. per night" style="font-size:13px;padding:8px 10px"></div>'
        + '</div>'
        + '<div style="margin-bottom:0.75rem">'
          + '<div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Included Facilities (one per line)</div>'
          + '<textarea class="input pkg-features-textarea" rows="3" placeholder="5-Star Room&#10;King Size Bed&#10;Ocean View&#10;Complimentary Breakfast" style="font-size:13px;resize:vertical">' + (pkg.features||[]).join('\n') + '</textarea>'
        + '</div>'
        + '<div style="margin-bottom:0.75rem">'
          + '<div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px">Facility Photos <span style="color:var(--gray-600)">(multiple images shown to client)</span></div>'
          + '<div class="pkg-thumbs-wrap" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;min-height:20px">' + thumbsHtml + '</div>'
          + '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
            + '<div style="position:relative;overflow:hidden;display:inline-block">'
              + '<button type="button" style="background:#222;border:1px solid #444;color:#ccc;font-size:11px;padding:5px 12px;border-radius:6px;cursor:pointer">+ Upload Photos</button>'
              + '<input type="file" class="pkg-multi-file-input" accept="image/*" multiple style="position:absolute;left:0;top:0;opacity:0;cursor:pointer;width:100%;height:100%">'
            + '</div>'
            + '<input class="input pkg-image-url-input" placeholder="Or paste image URL and press Enter..." style="font-size:11px;padding:5px 10px;flex:1;min-width:180px" data-pkg-idx="' + i + '">'
          + '</div>'
        + '</div>'
        + '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:12px;color:var(--gray-300)">'
          + '<input type="checkbox" class="pkg-highlighted-checkbox" ' + (pkg.highlighted?'checked':'') + '>'
          + 'Mark as Recommended / Best Value'
        + '</label>'
      + '</div>';
    }).join('');
    document.getElementById('svc-pricing-json').value = JSON.stringify(_pricing);
  }

  function renderFAQs() {
    const c = document.getElementById('faq-container');
    if (!c) return;
    if (!_faqItems.length) {
      c.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--gray-500);font-size:13px;border:1px dashed #383838;border-radius:12px">No FAQs added yet.</div>';
      return;
    }
    c.innerHTML = _faqItems.map((faq, i) => `
      <div class="faq-card-item" style="background:#111;border:1px solid #282828;border-radius:10px;padding:1rem;margin-bottom:10px;position:relative">
        <button type="button" onclick="Admin._removeFAQ(${i})" style="position:absolute;top:10px;right:10px;background:rgba(239,68,68,0.12);border:none;border-radius:6px;color:#EF4444;width:26px;height:26px;cursor:pointer;font-size:13px">Ã—</button>
        <div style="margin-bottom:8px;padding-right:2rem">
          <div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Question</div>
          <input class="input faq-question-input" value="${faq.q||''}" placeholder="Common question from clients..." style="font-size:13px">
        </div>
        <div>
          <div style="font-size:10px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Answer</div>
          <textarea class="input faq-answer-textarea" rows="2" placeholder="Detailed answer..." style="font-size:13px;resize:vertical">${faq.a||''}</textarea>
        </div>
      </div>
    `).join('');
    document.getElementById('svc-faq-json').value = JSON.stringify(_faqItems);
  }

  function renderLinks() {
    const c = document.getElementById('links-container');
    if (!c) return;
    if (!_links.length) {
      c.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--gray-500);font-size:13px;border:1px dashed #383838;border-radius:12px">No external links added.</div>';
      return;
    }
    c.innerHTML = _links.map((lnk, i) => `
      <div class="link-card-item" style="background:#111;border:1px solid #282828;border-radius:10px;padding:1rem;margin-bottom:10px;display:grid;grid-template-columns:1fr 1.5fr auto;gap:10px;align-items:center">
        <input class="input link-label-input" value="${lnk.label||''}" placeholder="Button label" style="font-size:12px">
        <input class="input link-url-input" value="${lnk.url||''}" placeholder="https://..." style="font-size:12px">
        <button type="button" onclick="Admin._removeLink(${i})" style="background:rgba(239,68,68,0.12);border:none;border-radius:6px;color:#EF4444;width:30px;height:36px;cursor:pointer">Ã—</button>
      </div>
    `).join('');
    document.getElementById('svc-links-json').value = JSON.stringify(_links);
  }

  // DOM Synchronizers to prevent losing form data on re-renders
  function syncPricingFromDOM() {
    var container = document.getElementById('packages-container');
    if (!container) return;
    var cards = container.querySelectorAll('.package-card-item');
    if (!cards.length) { _pricing = []; return; }
    _pricing = Array.from(cards).map(function(card) {
      var name = (card.querySelector('.pkg-name-input')||{}).value || '';
      var price = (card.querySelector('.pkg-price-input')||{}).value || '';
      var originalPrice = (card.querySelector('.pkg-orig-price-input')||{}).value || '';
      var period = (card.querySelector('.pkg-period-input')||{}).value || '';
      var featuresText = (card.querySelector('.pkg-features-textarea')||{}).value || '';
      var features = featuresText.split('\n').map(function(f){return f.trim();}).filter(Boolean);
      var highlighted = !!(card.querySelector('.pkg-highlighted-checkbox')||{}).checked;
      var imagesEl = card.querySelector('.pkg-images-value');
      var images = [];
      try { images = JSON.parse(imagesEl ? imagesEl.value : '[]') || []; } catch(e) { images = []; }
      return { id: Store.uid(), name: name, price: price, originalPrice: originalPrice, period: period, features: features, highlighted: highlighted, images: images, image: images.length ? images[0].url : '' };
    });
  }

  function syncFAQFromDOM() {
    const container = document.getElementById('faq-container');
    if (!container) return;
    const items = container.querySelectorAll('.faq-card-item');
    if (!items.length) {
      _faqItems = [];
      return;
    }
    _faqItems = Array.from(items).map(item => {
      const q = item.querySelector('.faq-question-input')?.value || '';
      const a = item.querySelector('.faq-answer-textarea')?.value || '';
      return { q, a };
    });
  }

  function syncLinksFromDOM() {
    const container = document.getElementById('links-container');
    if (!container) return;
    const items = container.querySelectorAll('.link-card-item');
    if (!items.length) {
      _links = [];
      return;
    }
    _links = Array.from(items).map(item => {
      const label = item.querySelector('.link-label-input')?.value || '';
      const url = item.querySelector('.link-url-input')?.value || '';
      return { label, url };
    });
  }

  function openServiceModal(id) {
    const modal = document.getElementById('service-modal');
    if (!modal) return;
    modal.style.display = 'flex';

    // Reset in-memory state
    _gallery = []; _productImages = []; _pricing = []; _faqItems = []; _links = [];
    switchModalTab(0);

    // Image upload handlers
    handleImageUpload(document.getElementById('svc-hero-file'), document.getElementById('svc-hero-preview'), b64 => {
      document.getElementById('svc-hero').value = b64;
      document.getElementById('svc-hero-url').value = '';
    });
    handleImageUpload(document.getElementById('svc-card-file'), document.getElementById('svc-card-preview'), b64 => {
      document.getElementById('svc-card').value = b64;
      document.getElementById('svc-card-url').value = '';
    });

    // Gallery multi-file
    document.getElementById('svc-gallery-files').onchange = (e) => {
      Array.from(e.target.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = evt => {
          compressBase64Image(evt.target.result, 1024, 0.7).then(compressed => {
            _gallery.push({ id: Store.uid(), url: compressed, caption: file.name.replace(/\.[^.]+$/, ''), type: 'image' });
            renderGalleryPreviews();
          });
        };
        reader.readAsDataURL(file);
      });
    };

    // Product images multi-file
    document.getElementById('svc-product-files').onchange = (e) => {
      Array.from(e.target.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = evt => {
          compressBase64Image(evt.target.result, 1024, 0.7).then(compressed => {
            _productImages.push({ id: Store.uid(), url: compressed, caption: file.name.replace(/\.[^.]+$/, '') });
            renderProductPreviews();
          });
        };
        reader.readAsDataURL(file);
      });
    };
    // Packages multi-image event delegation
    var pkgsContainer = document.getElementById('packages-container');
    if (pkgsContainer) {
      // Multi-file upload
      pkgsContainer.addEventListener('change', function(e) {
        var card = e.target.closest('.package-card-item');
        if (!card) return;
        var imagesEl = card.querySelector('.pkg-images-value');
        var thumbsWrap = card.querySelector('.pkg-thumbs-wrap');

        if (e.target.classList.contains('pkg-multi-file-input')) {
          var files = Array.from(e.target.files);
          files.forEach(function(file) {
            var reader = new FileReader();
            reader.onload = function(evt) {
              compressBase64Image(evt.target.result, 1024, 0.7).then(function(compressed) {
                var imgs = [];
                try { imgs = JSON.parse(imagesEl.value) || []; } catch(er) { imgs = []; }
                imgs.push({ url: compressed, caption: file.name.replace(/\.[^.]+$/, '') });
                imagesEl.value = JSON.stringify(imgs);
                // Add thumb
                var wrapper = document.createElement('div');
                wrapper.style.cssText = 'position:relative;display:inline-block;margin:3px';
                var idx = imgs.length - 1;
                var pkgIdx = parseInt(card.querySelector('.pkg-image-url-input').dataset.pkgIdx);
                wrapper.innerHTML = '<img src="' + compressed + '" style="width:64px;height:48px;object-fit:cover;border-radius:5px;border:1px solid #333">'
                  + '<button type="button" onclick="Admin._removePkgImgInline(this)" data-pkg="' + pkgIdx + '" data-idx="' + idx + '" style="position:absolute;top:-5px;right:-5px;background:#EF4444;color:white;width:16px;height:16px;border-radius:50%;border:none;cursor:pointer;font-size:10px;line-height:1;padding:0">&times;</button>';
                thumbsWrap.appendChild(wrapper);
                syncPricingFromDOM();
              });
            };
            reader.readAsDataURL(file);
          });
          e.target.value = '';
        }
      });
      // URL add via Enter key
      pkgsContainer.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.classList.contains('pkg-image-url-input')) {
          e.preventDefault();
          var url = e.target.value.trim();
          if (!url) return;
          var card = e.target.closest('.package-card-item');
          var imagesEl = card.querySelector('.pkg-images-value');
          var thumbsWrap = card.querySelector('.pkg-thumbs-wrap');
          var imgs = [];
          try { imgs = JSON.parse(imagesEl.value) || []; } catch(er) { imgs = []; }
          imgs.push({ url: url, caption: '' });
          imagesEl.value = JSON.stringify(imgs);
          var idx = imgs.length - 1;
          var pkgIdx = parseInt(e.target.dataset.pkgIdx);
          var wrapper = document.createElement('div');
          wrapper.style.cssText = 'position:relative;display:inline-block;margin:3px';
          wrapper.innerHTML = '<img src="' + url + '" style="width:64px;height:48px;object-fit:cover;border-radius:5px;border:1px solid #333">'
            + '<button type="button" onclick="Admin._removePkgImgInline(this)" data-pkg="' + pkgIdx + '" data-idx="' + idx + '" style="position:absolute;top:-5px;right:-5px;background:#EF4444;color:white;width:16px;height:16px;border-radius:50%;border:none;cursor:pointer;font-size:10px;line-height:1;padding:0">&times;</button>';
          thumbsWrap.appendChild(wrapper);
          e.target.value = '';
          syncPricingFromDOM();
        }
      });
    }

    if (id) {
      const svc = Store.getServiceById(id);
      if (!svc) return;
      document.getElementById('modal-title').textContent = 'Edit Program';
      document.getElementById('svc-id').value = id;
      document.getElementById('svc-name').value = svc.name || '';
      document.getElementById('svc-category').value = svc.categoryId || '';
      document.getElementById('svc-short').value = svc.shortDesc || '';
      document.getElementById('svc-desc').value = svc.description || '';
      document.getElementById('svc-features').value = (svc.features||[]).join('\n');
      document.getElementById('svc-tags').value = (svc.tags||[]).join(', ');
      document.getElementById('svc-slug').value = svc.slug || '';
      document.getElementById('svc-redirect-url').value = svc.redirectUrl || '';

      document.getElementById('svc-hero').value = svc.heroImage || '';
      document.getElementById('svc-hero-preview').src = svc.heroImage || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600';
      document.getElementById('svc-card').value = svc.cardImage || '';
      document.getElementById('svc-card-preview').src = svc.cardImage || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600';

      document.getElementById('svc-visible').checked = svc.visible !== false;
      document.getElementById('svc-featured').checked = !!svc.featured;
      document.getElementById('svc-whatsapp').checked = svc.whatsapp !== false;
      document.getElementById('svc-booking').checked = !!svc.bookingForm;
      document.getElementById('svc-inquiry').checked = svc.inquiryForm !== false;

      _gallery = JSON.parse(JSON.stringify(svc.gallery || []));
      _productImages = JSON.parse(JSON.stringify(svc.productImages || []));
      _pricing = JSON.parse(JSON.stringify(svc.pricing || []));
      _faqItems = JSON.parse(JSON.stringify(svc.faq || []));
      _links = JSON.parse(JSON.stringify(svc.externalLinks || []));
    } else {
      document.getElementById('modal-title').textContent = 'Add Program';
      document.getElementById('svc-id').value = '';
      document.getElementById('svc-hero').value = '';
      document.getElementById('svc-card').value = '';
      document.getElementById('svc-slug').value = '';
      document.getElementById('svc-redirect-url').value = '';
      document.getElementById('service-form-admin').reset();
      document.getElementById('svc-visible').checked = true;
      document.getElementById('svc-whatsapp').checked = true;
      document.getElementById('svc-inquiry').checked = true;
    }

    renderGalleryPreviews();
    renderProductPreviews();
    renderPackages();
    renderFAQs();
    renderLinks();

    // DOM Synchronizers references moved to outer scope to prevent ReferenceErrors

    document.getElementById('service-form-admin').onsubmit = (e) => {
      e.preventDefault();
      const editId = document.getElementById('svc-id').value;
      const nameVal = document.getElementById('svc-name').value.trim();
      const shortVal = document.getElementById('svc-short').value.trim();
      if (!nameVal || !shortVal) { showToast('Please fill in Name and Short Description.', 'error'); return; }

      const heroVal = document.getElementById('svc-hero').value || document.getElementById('svc-hero-url').value;
      const cardVal = document.getElementById('svc-card').value || document.getElementById('svc-card-url').value;
      const slugVal = document.getElementById('svc-slug').value.trim() ||
        nameVal.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const redirectUrlVal = document.getElementById('svc-redirect-url').value.trim();

      // Sync latest values from live inputs
      syncPricingFromDOM();
      syncFAQFromDOM();
      syncLinksFromDOM();

      const data = {
        name: nameVal,
        categoryId: document.getElementById('svc-category').value,
        shortDesc: shortVal,
        description: document.getElementById('svc-desc').value,
        slug: slugVal,
        redirectUrl: redirectUrlVal,
        heroImage: heroVal,
        cardImage: cardVal,
        gallery: _gallery,
        productImages: _productImages,
        pricing: _pricing,
        faq: _faqItems,
        externalLinks: _links,
        features: document.getElementById('svc-features').value.split('\n').filter(Boolean),
        tags: document.getElementById('svc-tags').value.split(',').map(t=>t.trim()).filter(Boolean),
        visible: document.getElementById('svc-visible').checked,
        featured: document.getElementById('svc-featured').checked,
        whatsapp: document.getElementById('svc-whatsapp').checked,
        bookingForm: document.getElementById('svc-booking').checked,
        inquiryForm: document.getElementById('svc-inquiry').checked,
        iconId: 'briefcase',
        testimonials: editId ? (Store.getServiceById(editId)?.testimonials||[]) : [],
      };

      if (editId) Store.updateService(editId, data);
      else Store.createService(data);

      closeServiceModal();
      navigate('services');
      showToast('Program saved successfully!', 'success');
    };
  }

  function addPackage() {
    syncPricingFromDOM();
    _pricing.push({ id: Store.uid(), name: '', price: '', period: '', features: [], highlighted: false });
    renderPackages();
  }
  function addFAQ() {
    syncFAQFromDOM();
    _faqItems.push({ q: '', a: '' });
    renderFAQs();
  }
  function addExternalLink() {
    syncLinksFromDOM();
    _links.push({ label: '', url: '' });
    renderLinks();
  }
  function addGalleryUrl() {
    const url = document.getElementById('gallery-url-input')?.value?.trim();
    if (!url) return;
    _gallery.push({ id: Store.uid(), url, caption: 'Image', type: 'image' });
    document.getElementById('gallery-url-input').value = '';
    renderGalleryPreviews();
  }
  function addProductUrl() {
    const url = document.getElementById('product-url-input')?.value?.trim();
    if (!url) return;
    _productImages.push({ id: Store.uid(), url, caption: 'Product Image' });
    document.getElementById('product-url-input').value = '';
    renderProductPreviews();
  }
  function applyHeroUrl() {
    const url = document.getElementById('svc-hero-url')?.value?.trim();
    if (!url) return;
    document.getElementById('svc-hero').value = url;
    document.getElementById('svc-hero-preview').src = url;
  }
  function applyCardUrl() {
    const url = document.getElementById('svc-card-url')?.value?.trim();
    if (!url) return;
    document.getElementById('svc-card').value = url;
    document.getElementById('svc-card-preview').src = url;
  }

  // Internal mutation helpers
  function _removePkg(i) { syncPricingFromDOM(); _pricing.splice(i,1); renderPackages(); }
  function _removePkgImg(pkgIdx, imgIdx) { syncPricingFromDOM(); if (_pricing[pkgIdx] && _pricing[pkgIdx].images) { _pricing[pkgIdx].images.splice(imgIdx,1); if (!_pricing[pkgIdx].images.length) _pricing[pkgIdx].image=''; else _pricing[pkgIdx].image=_pricing[pkgIdx].images[0].url; } renderPackages(); }
  function _removePkgImgInline(btn) { var pkgIdx=parseInt(btn.dataset.pkg); var imgIdx=parseInt(btn.dataset.idx); syncPricingFromDOM(); if (_pricing[pkgIdx] && _pricing[pkgIdx].images) { _pricing[pkgIdx].images.splice(imgIdx,1); if (!_pricing[pkgIdx].images.length) _pricing[pkgIdx].image=''; else _pricing[pkgIdx].image=_pricing[pkgIdx].images[0].url; } renderPackages(); }
  function _updatePkg(i, key, val) { /* Deprecated - sync'd dynamically */ }
  function _removeFAQ(i) { syncFAQFromDOM(); _faqItems.splice(i,1); renderFAQs(); }
  function _updateFAQ(i, key, val) { /* Deprecated - sync'd dynamically */ }
  function _removeLink(i) { syncLinksFromDOM(); _links.splice(i,1); renderLinks(); }
  function _updateLink(i, key, val) { /* Deprecated - sync'd dynamically */ }
  function _removeGallery(i) { _gallery.splice(i,1); renderGalleryPreviews(); }
  function _removeProduct(i) { _productImages.splice(i,1); renderProductPreviews(); }

  function removeGalleryItem(idx) { _removeGallery(idx); }

  function closeServiceModal() {
    const m = document.getElementById('service-modal');
    if (m) m.style.display = 'none';
  }

  function toggleService(id, field, value) {
    Store.updateService(id, { [field]: value });
    showToast('Service updated.', 'success');
  }

  function deleteService(id) {
    if (!confirm('Delete this service? This cannot be undone.')) return;
    Store.deleteService(id);
    navigate('services');
    showToast('Service deleted.', 'info');
  }


  /* Ã¢â€â‚¬Ã¢â€â‚¬ CATEGORIES MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  /* Ã¢â€â‚¬Ã¢â€â‚¬ CATEGORIES MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderCategories() {
    const cats = Store.getCategories();
    return `
      <div class="admin-table-header" style="margin-bottom:1.5rem;padding:0">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Categories</h1>
        <button class="btn btn-primary" onclick="Admin.openCategoryModal()">+ Add Category</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1rem">
        ${cats.map(cat => `
          <div class="glass-card" style="text-align:center;position:relative;background:#181818;border:1px solid #282828;padding:1.5rem">
            <button onclick="Admin.deleteCategory('${cat.id}')" style="position:absolute;top:12px;right:12px;background:var(--error-bg);border:none;border-radius:6px;color:var(--error);width:28px;height:28px;cursor:pointer;font-size:14px">×</button>
            <div style="margin-bottom:0.75rem;display:flex;justify-content:center">
              ${cat.image ? `<img src="${cat.image}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;border:1px solid #333">` : `<div style="color:var(--gold-light)">${TajBi.icon(cat.iconId || 'grid', 24)}</div>`}
            </div>
            <div style="font-weight:700;margin-bottom:0.25rem;color:white">${cat.name}</div>
            <div style="font-size:0.75rem;color:var(--gray-500)">${cat.slug}</div>
          </div>
        `).join('')}
      </div>

      <!-- CATEGORY MODAL -->
      <div id="category-modal" style="display:none;position:fixed;inset:0;z-index:500;align-items:flex-start;justify-content:center;overflow-y:auto;padding:2rem 1rem">
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px)" onclick="Admin.closeCategoryModal()"></div>
        <div style="position:relative;background:#181818;border:1px solid #282828;border-radius:16px;width:100%;max-width:500px;margin:auto;z-index:501;overflow:hidden">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:1.5rem 2rem;border-bottom:1px solid #282828;background:#1e1e1e">
            <h2 id="cat-modal-title" style="font-family:var(--font-display);font-size:1.25rem;color:white">Add Category</h2>
            <button onclick="Admin.closeCategoryModal()" style="background:none;border:1px solid #383838;border-radius:8px;color:var(--gray-400);width:32px;height:32px;cursor:pointer;font-size:1.25rem;display:flex;align-items:center;justify-content:center">×</button>
          </div>
          <form id="category-form-admin" novalidate style="padding:1.5rem 2rem">
            <div class="input-group" style="margin-bottom:1.25rem">
              <label class="input-label">Category Name *</label>
              <input class="input" id="cat-name" type="text" placeholder="e.g. Health & Wellness" required>
            </div>
            
            <div class="input-group" style="margin-bottom:1.25rem">
              <label class="input-label" style="margin-bottom:8px;display:block">Category Image / Icon Photo</label>
              <div style="background:#111;border:2px dashed #383838;border-radius:12px;overflow:hidden;height:120px;position:relative;margin-bottom:8px">
                <img id="cat-image-preview" src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400" style="width:100%;height:100%;object-fit:cover">
                <div style="position:absolute;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.2s" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0">
                  <label for="cat-image-file" style="cursor:pointer;background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.4);border-radius:8px;padding:6px 12px;font-size:11px;color:white">Upload Image</label>
                </div>
              </div>
              <div style="display:flex;gap:8px">
                <input type="file" id="cat-image-file" accept="image/*" style="display:none">
                <input class="input" id="cat-image-url" type="text" placeholder="Or paste image URL..." style="font-size:11px">
                <input type="hidden" id="cat-image">
                <button type="button" onclick="Admin.applyCatImageUrl()" style="background:#282828;border:1px solid #383838;border-radius:8px;padding:6px 12px;color:var(--gray-300);font-size:11px;cursor:pointer;white-space:nowrap">Apply URL</button>
              </div>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:1.5rem">
              <button type="button" class="btn btn-outline btn-sm" onclick="Admin.closeCategoryModal()">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm">Save Category</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function openCategoryModal() {
    const modal = document.getElementById('category-modal');
    if (!modal) return;
    modal.style.display = 'flex';

    document.getElementById('cat-name').value = '';
    document.getElementById('cat-image').value = '';
    document.getElementById('cat-image-url').value = '';
    document.getElementById('cat-image-preview').src = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400';

    handleImageUpload(document.getElementById('cat-image-file'), document.getElementById('cat-image-preview'), b64 => {
      document.getElementById('cat-image').value = b64;
      document.getElementById('cat-image-url').value = '';
    });

    document.getElementById('category-form-admin').onsubmit = (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('cat-name').value.trim();
      if (!nameVal) { showToast('Please enter a category name.', 'error'); return; }

      const imgVal = document.getElementById('cat-image').value || document.getElementById('cat-image-url').value;
      const slugVal = nameVal.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

      Store.create('categories', {
        name: nameVal,
        slug: slugVal,
        image: imgVal,
        iconId: 'grid',
        color: '#4A5D23',
        order: 99
      });

      closeCategoryModal();
      navigate('categories');
      showToast('Category created successfully!', 'success');
    };
  }

  function closeCategoryModal() {
    const modal = document.getElementById('category-modal');
    if (modal) modal.style.display = 'none';
  }

  function applyCatImageUrl() {
    const url = document.getElementById('cat-image-url')?.value?.trim();
    if (!url) return;
    document.getElementById('cat-image').value = url;
    document.getElementById('cat-image-preview').src = url;
  }

  function deleteCategory(id) {
    if (!confirm('Delete this category?')) return;
    Store.remove('categories', id);
    navigate('categories');
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ GALLERY MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderGallery() {
    const services = Store.getServices();
    const allImages = services.flatMap(s => (s.gallery||[]).map(g => ({...g, serviceName: s.name})));
    return `
      <div class="admin-table-header" style="margin-bottom:1.5rem;padding:0">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Media Library</h1>
      </div>
      <p style="color:var(--gray-500);font-size:0.875rem;margin-bottom:1.5rem">${allImages.length} images mapped in program workflows</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px">
        ${allImages.map(img => `
          <div style="position:relative;background:#181818;border:1px solid #282828;border-radius:8px;overflow:hidden;height:140px">
            <img src="${img.url}" style="width:100%;height:100%;object-fit:cover">
            <div style="position:absolute;bottom:0;left:0;right:0;padding:6px 8px;background:rgba(0,0,0,0.8);font-size:10px;color:white;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${img.serviceName}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ TESTIMONIALS MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderTestimonials() {
    const items = Store.getTestimonials();
    return `
      <div class="admin-table-header" style="margin-bottom:1.5rem;padding:0">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Endorsements</h1>
        <button class="btn btn-primary" onclick="Admin.openTestimonialModal()">+ Add Endorsement</button>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Partner</th><th>Rating</th><th>Featured</th><th>Actions</th></tr></thead>
          <tbody>
            ${items.map(t => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <img src="${t.avatar}" style="width:36px;height:36px;border-radius:50%;object-fit:cover" alt="">
                    <div>
                      <div style="font-weight:600;color:white;font-size:0.875rem">${t.name}</div>
                      <div style="color:var(--gray-500);font-size:0.75rem">${t.role}</div>
                    </div>
                  </div>
                </td>
                <td style="color:var(--gold)">${'Ã¢Ëœâ€¦'.repeat(t.rating)}</td>
                <td>
                  <label class="toggle-switch">
                    <input type="checkbox" ${t.featured ? 'checked' : ''} onchange="Admin.toggleTestimonial('${t.id}',this.checked)">
                    <span class="toggle-slider"></span>
                  </label>
                </td>
                <td>
                  <button class="btn btn-sm" style="background:var(--error-bg);color:var(--error);border:1px solid rgba(239,68,68,0.2)"
                          onclick="if(confirm('Delete?')){Store.remove('testimonials','${t.id}');Admin.navigate('testimonials')}">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function openTestimonialModal() {
    const name = prompt('Partner name:');
    if (!name) return;
    const role = prompt('Company role:') || '';
    const text = prompt('Review text:');
    if (!text) return;
    Store.create('testimonials', { name, role, text, rating: 5, avatar: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100`, featured: true });
    navigate('testimonials');
  }

  function toggleTestimonial(id, val) {
    Store.update('testimonials', id, { featured: val });
    showToast('Endorsement updated.', 'success');
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ BLOG MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderBlog() {
    const posts = Store.getBlog();
    return `
      <div class="admin-table-header" style="margin-bottom:1.5rem;padding:0">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Publications</h1>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Title</th><th>Category</th><th>Date</th></tr></thead>
          <tbody>
            ${posts.map(p => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <img src="${p.image}" style="width:48px;height:36px;object-fit:cover;border-radius:4px">
                    <div style="color:white;font-weight:600;font-size:0.875rem">${p.title}</div>
                  </div>
                </td>
                <td><span class="status-badge status-confirmed">${p.category}</span></td>
                <td>${p.date}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ PARTNERS MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderPartners() {
    const items = Store.getPartners();
    return `
      <div class="admin-table-header" style="margin-bottom:1.5rem;padding:0">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Partners</h1>
        <button class="btn btn-primary" onclick="Admin.addPartner()">+ Add Partner</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:1rem">
        ${items.map(p => `
          <div class="glass-card" style="text-align:center;padding:1.5rem;background:#181818;border:1px solid #282828">
            <img src="${p.logo}" alt="${p.name}" style="max-height:36px;max-width:120px;object-fit:contain;margin:0 auto;filter:brightness(2)">
            <div style="margin-top:0.75rem;font-size:12px;color:white;font-weight:600">${p.name}</div>
            <button onclick="if(confirm('Remove?')){Store.remove('partners','${p.id}');Admin.navigate('partners')}" style="margin-top:0.5rem;background:none;border:none;color:var(--error);font-size:11px;cursor:pointer">Remove</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function addPartner() {
    const name = prompt('Partner name:');
    if (!name) return;
    Store.create('partners', { name, logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Stripe_Logo%2C_revised_2016.svg/1200px-Stripe_Logo%2C_revised_2016.svg.png', url: 'https://stripe.com', order: 99 });
    navigate('partners');
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ BOOKINGS MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderBookings() {
    const items = Store.getBookings().reverse();
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Bookings</h1>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Program</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${items.length ? items.map(b => `
              <tr>
                <td style="color:white;font-weight:600">${b.name}</td>
                <td>${b.email}</td>
                <td>${b.serviceName||'Ã¢â‚¬â€'}</td>
                <td><span class="status-badge status-${b.status||'pending'}">${b.status||'pending'}</span></td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="Admin.updateBookingStatus('${b.id}','confirmed')">Confirm</button>
                  <button class="btn btn-sm" style="background:var(--error-bg);color:var(--error);border:1px solid rgba(239,68,68,0.2);margin-left:4px" onclick="Admin.updateBookingStatus('${b.id}','cancelled')">Cancel</button>
                </td>
              </tr>
            `).join('') : `<tr><td colspan="5" style="text-align:center;padding:3rem;color:var(--gray-500)">No pending bookings</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  function updateBookingStatus(id, status) {
    Store.update('bookings', id, { status });
    navigate('bookings');
    showToast('Booking updated.', 'success');
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ INQUIRIES MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderInquiries() {
    const items = Store.getInquiries().reverse();
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Inquiries</h1>
      </div>
      <div style="display:flex;flex-direction:column;gap:1rem">
        ${items.length ? items.map(inq => `
          <div class="glass-card" style="display:flex;gap:1.5rem;align-items:flex-start;flex-wrap:wrap;background:#181818;border:1px solid #282828">
            <div style="flex:1;min-width:200px">
              <div style="font-weight:700;color:white;margin-bottom:4px">${inq.name}</div>
              <div style="font-size:0.875rem;color:var(--gray-400)">${inq.email}</div>
            </div>
            <div style="flex:2;min-width:200px">
              <div style="font-size:0.875rem;font-weight:600;color:var(--gold-light);margin-bottom:4px">${inq.subject||'Consultation request'}</div>
              <div style="font-size:0.875rem;color:var(--gray-300);line-height:1.5">${inq.message}</div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">
              <span class="status-badge status-${inq.status||'new'}">${inq.status||'new'}</span>
              <div style="display:flex;gap:8px">
                <a href="mailto:${inq.email}" class="btn btn-outline btn-sm">Reply</a>
                <button class="btn btn-sm" style="background:var(--success-bg);color:var(--success);border:1px solid rgba(16,185,129,0.2)"
                        onclick="Admin.markInquiryRead('${inq.id}')">Read</button>
              </div>
            </div>
          </div>
        `).join('') : `<div style="text-align:center;padding:4rem;color:var(--gray-500)">No inquiries received</div>`}
      </div>
    `;
  }

  function markInquiryRead(id) {
    Store.update('inquiries', id, { status: 'read' });
    navigate('inquiries');
    showToast('Marked as read.', 'success');
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ USERS MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderUsers() {
    const users = Store.get('users') || [];
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Users & Roles</h1>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>User</th><th>Role</th></tr></thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="sidebar-avatar">${u.name.charAt(0)}</div>
                    <div>
                      <div style="font-weight:600;color:white;font-size:0.875rem">${u.name}</div>
                      <div style="color:var(--gray-500);font-size:0.75rem">${u.email}</div>
                    </div>
                  </div>
                </td>
                <td><span class="status-badge status-confirmed">${u.role}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ MENU BUILDER Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderMenus() {
    const menu = Store.getMenu('main');
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Menu Builder</h1>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem" class="form-row-resp">
        <div class="admin-panel">
          <div class="admin-panel-header"><h3 style="font-family:var(--font-display);color:white">Items</h3><button class="btn btn-primary btn-sm" onclick="Admin.addMenuItem()">+ Add</button></div>
          <div class="admin-panel-body">
            ${menu.map((item, i) => `
              <div style="background:#242424;border:1px solid #383838;border-radius:6px;padding:12px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between">
                <div>
                  <div style="font-weight:600;font-size:13px;color:white">${item.label}</div>
                  <div style="font-size:11px;color:var(--gray-500)">${item.url}</div>
                </div>
                <button onclick="Admin.removeMenuItem(${i})" style="background:none;border:none;color:var(--error);cursor:pointer;font-size:16px">Ãƒâ€”</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function removeMenuItem(i) {
    const m = Store.getMenu('main');
    m.splice(i, 1);
    Store.updateMenu('main', m);
    navigate('menus');
  }

  function addMenuItem() {
    const label = prompt('Menu label:');
    if (!label) return;
    const url = prompt('URL (e.g. service.html or #about):') || '/';
    const m = Store.getMenu('main');
    m.push({ id: Store.uid(), label, url, target: '_self', type: url.startsWith('#') ? 'anchor' : 'internal' });
    Store.updateMenu('main', m);
    navigate('menus');
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ PAGE BUILDER Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderPageBuilder() {
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Visual Page Editor</h1>
      </div>
      <div id="page-builder-root"></div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ THEME SETTINGS Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderTheme() {
    const s = Store.getSettings();
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Theme Settings</h1>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem" class="form-row-resp">
        <div class="admin-panel">
          <div class="admin-panel-header"><h3 style="color:white">Brand Identity</h3></div>
          <div class="admin-panel-body">
            <div class="input-group" style="margin-bottom:1rem">
              <label class="input-label">Brand Name</label>
              <input class="input" id="th-brand" value="${s.brand}">
            </div>
            <div class="input-group" style="margin-bottom:1rem">
              <label class="input-label">Platform Tagline</label>
              <input class="input" id="th-tagline" value="${s.tagline}">
            </div>
            <div class="input-group">
              <label class="input-label">Meta Description</label>
              <textarea class="input" id="th-desc" rows="3">${s.description}</textarea>
            </div>
          </div>
        </div>
        <div class="admin-panel">
          <div class="admin-panel-header"><h3 style="color:white">Contact Information</h3></div>
          <div class="admin-panel-body">
            <div class="input-group" style="margin-bottom:1rem">
              <label class="input-label">Direct Email</label>
              <input class="input" id="th-email" value="${s.email}">
            </div>
            <div class="input-group" style="margin-bottom:1rem">
              <label class="input-label">Direct Phone</label>
              <input class="input" id="th-phone" value="${s.phone}">
            </div>
            <div class="input-group">
              <label class="input-label">WhatsApp Channel</label>
              <input class="input" id="th-wa" value="${s.whatsapp}">
            </div>
          </div>
        </div>
      </div>
      <div class="admin-panel" style="margin-top:1.5rem;margin-bottom:1.5rem">
        <div class="admin-panel-header"><h3 style="color:white">AI Assistant Knowledge Base</h3></div>
        <div class="admin-panel-body">
          <div class="input-group">
            <label class="input-label">Custom Business Details & FAQs (Used by the AI Chatbot helper)</label>
            <textarea class="input" id="th-ai-knowledge" rows="6" placeholder="Write any specific information, company history, custom rules, or FAQs you want the chatbot to know and answer from...">${s.aiKnowledge || ''}</textarea>
            <span style="font-size:12px;color:var(--gray-500);margin-top:4px;display:block">This content will be dynamically injected into the AI's instruction context and syncs in real-time.</span>
          </div>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end">
        <button class="btn btn-primary" onclick="Admin.saveTheme()">Save Configuration</button>
      </div>
    `;
  }

  function saveTheme() {
    Store.updateSettings({
      brand: document.getElementById('th-brand').value,
      tagline: document.getElementById('th-tagline').value,
      description: document.getElementById('th-desc').value,
      email: document.getElementById('th-email').value,
      phone: document.getElementById('th-phone').value,
      whatsapp: document.getElementById('th-wa').value,
      aiKnowledge: document.getElementById('th-ai-knowledge').value,
    });
    showToast('Brand settings updated.', 'success');
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ SEO MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderSEO() {
    const s = Store.getSettings();
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">SEO Configuration</h1>
      </div>
      <div class="admin-panel" style="max-width:600px">
        <div class="admin-panel-header"><h3 style="color:white">Metadata Configuration</h3></div>
        <div class="admin-panel-body">
          <div class="input-group" style="margin-bottom:1rem">
            <label class="input-label">Global Title Pattern</label>
            <input class="input" value="${s.brand} Ã¢â‚¬â€ ${s.tagline}">
          </div>
          <div class="input-group" style="margin-bottom:1.5rem">
            <label class="input-label">Google Tag Manager ID</label>
            <input class="input" value="G-TLDL8J0335" style="font-family:var(--font-mono)">
          </div>
          <button class="btn btn-primary" onclick="showToast('SEO parameters synced.','success')">Sync Parameters</button>
        </div>
      </div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ ANALYTICS MODULE (Graph Redesign) Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderAnalytics() {
    const data = Store.getAnalyticsSummary();
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">Analytics</h1>
        <p style="color:var(--gray-500);font-size:0.875rem">Operational platform system metrics.</p>
      </div>
      <div class="kpi-grid" style="margin-bottom:1.5rem">
        ${kpiCard('bar-chart', 'Total Visits', data.total.toLocaleString(), 'var(--olive)', 'rgba(74,93,35,0.25)')}
        ${kpiCard('calendar', 'Visits This Week', data.week.toLocaleString(), 'var(--gold-dark)', 'rgba(200,169,110,0.25)')}
        ${kpiCard('mail', 'Visits Today', data.today.toLocaleString(), 'var(--olive-light)', 'rgba(107,128,53,0.25)')}
      </div>
      <div class="chart-container">
        <div class="chart-title">Timeline Performance Chart</div>
        <div style="position:relative;height:260px">
          <canvas id="analytics-chart"></canvas>
        </div>
      </div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ SYSTEM SETTINGS MODULE Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function renderSettings() {
    return `
      <div style="margin-bottom:1.5rem">
        <h1 style="font-family:var(--font-display);font-size:1.5rem;color:white">General Settings</h1>
      </div>
      <div class="admin-panel" style="max-width:600px">
        <div class="admin-panel-header"><h3 style="color:white">System Actions</h3></div>
        <div class="admin-panel-body">
          <p style="font-size:13px;color:var(--gray-400);margin-bottom:1.5rem">Manage operational caches and localStorage databases.</p>
          <div style="display:flex;gap:12px">
            <button class="btn btn-sm" style="background:var(--error-bg);color:var(--error);border:1px solid rgba(239,68,68,0.2)"
                    onclick="if(confirm('Reset all localStorage data?')){localStorage.clear();location.reload();}">Reset Cache</button>
          </div>
        </div>
      </div>
    `;
  }

  /* Ã¢â€â‚¬Ã¢â€â‚¬ MODULE EVENTS Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */
  function initModuleEvents(moduleId) {
    if (moduleId === 'dashboard' || moduleId === 'analytics') {
      setTimeout(initCharts, 50);
    }
    if (moduleId === 'pagebuilder') {
      setTimeout(() => PageBuilder.init(), 50);
    }
  }

  /* CHARTS */
  function initCharts() {
    if (!window.Chart) return;
    try { Object.values(Chart.instances || {}).forEach(function(i){ try{i.destroy();}catch(e){} }); } catch(e) {}
    var analytics = Store.getAnalyticsSummary();
    var lineEl = document.getElementById('visits-chart') || document.getElementById('analytics-chart');
    if (lineEl) { try { new Chart(lineEl.getContext('2d'), { type:'line', data:{ labels:analytics.days.map(function(d){return d.label;}), datasets:[{label:'Visits',data:analytics.days.map(function(d){return d.count||(Math.floor(Math.random()*60)+12);}),borderColor:'#C8A96E',backgroundColor:'rgba(200,169,110,0.1)',borderWidth:3,pointBackgroundColor:'#4A5D23',pointBorderColor:'#C8A96E',pointRadius:5,tension:0.35,fill:true}] }, options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{color:'rgba(255,255,255,0.06)'},ticks:{color:'#888'}},y:{grid:{color:'rgba(255,255,255,0.06)'},ticks:{color:'#888'}}}} }); } catch(e){ console.warn('line chart',e); } }
    var donutEl = document.getElementById('sources-chart');
    if (donutEl) { try { new Chart(donutEl.getContext('2d'), { type:'doughnut', data:{labels:['Direct','Social','Search','Inbound'],datasets:[{data:[45,25,20,10],backgroundColor:['#4A5D23','#C8A96E','#3A4B1B','#E5DDD0'],borderWidth:0}]}, options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{color:'#888',font:{size:11}}}}} }); } catch(e){ console.warn('donut chart',e); } }
  }

  function showToast(msg, type = 'success') {
    TajBi.showToast(msg, type);
  }

  return {
    navigate,
    closeSidebar,
    openServiceModal,
    closeServiceModal,
    switchModalTab,
    toggleService,
    deleteService,
    addPackage,
    addFAQ,
    addExternalLink,
    addGalleryUrl,
    addProductUrl,
    applyHeroUrl,
    applyCardUrl,
    _removePkg, _removePkgImg, _removePkgImgInline,
    _updatePkg,
    _removeFAQ,
    _updateFAQ,
    _removeLink,
    _updateLink,
    _removeGallery,
    _removeProduct,
    openCategoryModal,
    closeCategoryModal,
    applyCatImageUrl,
    deleteCategory,
    openTestimonialModal,
    toggleTestimonial,
    addPartner,
    removeGalleryItem,
    updateBookingStatus,
    markInquiryRead,
    removeMenuItem,
    addMenuItem,
    saveTheme,
    init,
  };
})();

// Auto-run admin init when DOM is ready
document.addEventListener('DOMContentLoaded', () => Admin.init());
window.Admin = Admin;
