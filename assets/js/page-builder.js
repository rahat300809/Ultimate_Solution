/**
 * TajBi — Visual Drag & Drop Page Builder
 * Provides a component library, live canvas, property editor, and undo/redo.
 */
const PageBuilder = (() => {
  let blocks = [];
  let selectedId = null;
  let history = [];
  let historyIndex = -1;

  const COMPONENTS = [
    { type: 'hero',       label: 'Hero Section',    icon: '[Hero]', preview: '<div style="background:linear-gradient(135deg,rgba(139,92,246,0.3),rgba(236,72,153,0.2));padding:3rem 2rem;border-radius:12px;text-align:center"><h2 style="font-family:Calistoga,serif;font-size:2rem;margin-bottom:1rem">Your Hero Title</h2><p style="color:rgba(255,255,255,0.6)">Hero subtitle text goes here</p><a style="display:inline-block;margin-top:1rem;padding:12px 28px;background:#8B5CF6;color:white;border-radius:999px;font-size:14px;font-weight:600">Get Started</a></div>' },
    { type: 'text',       label: 'Rich Text',       icon: '[Text]', preview: '<div style="padding:1.5rem"><h3 style="font-family:Calistoga,serif;margin-bottom:0.75rem">Section Heading</h3><p style="color:rgba(255,255,255,0.6);line-height:1.6;font-size:0.9375rem">Add your content here. This block supports rich text formatting.</p></div>' },
    { type: 'cards',      label: 'Card Grid',       icon: '[Grid]', preview: '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;padding:1rem"><div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:1rem;text-align:center"><div style="font-size:0.8rem;color:rgba(255,255,255,0.7)">Card 1</div></div><div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:1rem;text-align:center"><div style="font-size:0.8rem;color:rgba(255,255,255,0.7)">Card 2</div></div><div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:1rem;text-align:center"><div style="font-size:0.8rem;color:rgba(255,255,255,0.7)">Card 3</div></div></div>' },
    { type: 'gallery',    label: 'Image Gallery',   icon: '[Image]', preview: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:1rem"><div style="background:rgba(139,92,246,0.2);border-radius:8px;height:80px"></div><div style="background:rgba(236,72,153,0.2);border-radius:8px;height:80px"></div><div style="background:rgba(6,182,212,0.2);border-radius:8px;height:80px"></div><div style="background:rgba(245,158,11,0.2);border-radius:8px;height:80px"></div></div>' },
    { type: 'pricing',    label: 'Pricing Table',   icon: '[Price]', preview: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:1rem"><div style="border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:1rem"><div style="font-size:0.8rem;font-weight:700;margin-bottom:0.5rem">Basic</div><div style="font-size:1.5rem;font-weight:700;margin-bottom:0.5rem">$99</div></div><div style="border:1px solid rgba(139,92,246,0.5);border-radius:12px;padding:1rem;background:rgba(139,92,246,0.1)"><div style="font-size:0.8rem;font-weight:700;margin-bottom:0.5rem">Pro</div><div style="font-size:1.5rem;font-weight:700;color:#8B5CF6;margin-bottom:0.5rem">$299</div></div></div>' },
    { type: 'faq',        label: 'FAQ Accordion',   icon: '[FAQ]', preview: '<div style="padding:1rem"><div style="border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:0.75rem 1rem;margin-bottom:6px;display:flex;justify-content:space-between"><span style="font-size:0.875rem">What is included?</span><span>+</span></div><div style="border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:0.75rem 1rem;margin-bottom:6px;display:flex;justify-content:space-between"><span style="font-size:0.875rem">How does it work?</span><span>+</span></div></div>' },
    { type: 'testimonials', label: 'Testimonials', icon: '[Stars]', preview: '<div style="padding:1rem"><div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:1rem"><div style="font-size:0.8rem;color:rgba(255,255,255,0.6);font-style:italic;margin-bottom:0.75rem">"Amazing service!"</p><div style="font-size:0.8rem;font-weight:600">John Doe</div></div></div>' },
    { type: 'stats',      label: 'Statistics',      icon: '[Stats]', preview: '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:1rem;text-align:center"><div><div style="font-family:Calistoga,serif;font-size:1.5rem;color:#8B5CF6">1.2K+</div><div style="font-size:0.75rem;color:rgba(255,255,255,0.5)">Clients</div></div><div><div style="font-family:Calistoga,serif;font-size:1.5rem;color:#EC4899">54</div><div style="font-size:0.75rem;color:rgba(255,255,255,0.5)">Countries</div></div><div><div style="font-family:Calistoga,serif;font-size:1.5rem;color:#06B6D4">12+</div><div style="font-size:0.75rem;color:rgba(255,255,255,0.5)">Years</div></div></div>' },
    { type: 'cta',        label: 'Call To Action',  icon: '[CTA]', preview: '<div style="background:linear-gradient(135deg,rgba(139,92,246,0.2),rgba(236,72,153,0.1));border:1px solid rgba(139,92,246,0.3);border-radius:12px;padding:2rem;text-align:center"><h3 style="font-family:Calistoga,serif;margin-bottom:0.75rem">Ready to Start?</h3><a style="display:inline-block;padding:10px 24px;background:#8B5CF6;color:white;border-radius:999px;font-size:14px;font-weight:600">Get Started</a></div>' },
    { type: 'contact',    label: 'Contact Form',    icon: '[Form]', preview: '<div style="padding:1rem"><div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:0.75rem;margin-bottom:8px;font-size:0.8rem;color:rgba(255,255,255,0.4)">Your name…</div><div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:0.75rem;margin-bottom:8px;font-size:0.8rem;color:rgba(255,255,255,0.4)">Email…</div><div style="background:#8B5CF6;border-radius:8px;padding:0.75rem;text-align:center;font-size:0.8rem;font-weight:600">Send</div></div>' },
    { type: 'divider',    label: 'Divider',         icon: '[Divider]',  preview: '<div style="padding:1.5rem 1rem"><hr style="border:none;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)"></div>' },
    { type: 'spacer',     label: 'Spacer',          icon: '[Spacer]',  preview: '<div style="height:40px;background:repeating-linear-gradient(45deg,rgba(255,255,255,0.02) 0px,rgba(255,255,255,0.02) 1px,transparent 1px,transparent 8px);border-radius:4px;margin:0.5rem 1rem"></div>' },
    { type: 'html',       label: 'Custom HTML',     icon: '[HTML]', preview: '<div style="padding:1rem;font-family:monospace;font-size:0.75rem;color:rgba(139,92,246,0.8);background:rgba(139,92,246,0.05);border:1px solid rgba(139,92,246,0.2);border-radius:8px;margin:0.5rem"><span style="color:#EC4899">&lt;div&gt;</span> Custom HTML <span style="color:#EC4899">&lt;/div&gt;</span></div>' },
    { type: 'embed',      label: 'Embed',           icon: '[Embed]', preview: '<div style="background:rgba(0,0,0,0.4);border-radius:8px;padding:2rem;margin:0.5rem 1rem;text-align:center;color:rgba(255,255,255,0.3);font-size:0.8rem">▶ Embed Video or Map</div>' },
    { type: 'team',       label: 'Team Members',    icon: '[Team]', preview: '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:1rem;text-align:center"><div><div style="width:40px;height:40px;background:linear-gradient(135deg,#8B5CF6,#EC4899);border-radius:50%;margin:0 auto 6px"></div><div style="font-size:0.75rem;font-weight:600">Jane Doe</div><div style="font-size:0.7rem;color:rgba(255,255,255,0.5)">CEO</div></div></div>' },
    { type: 'countdown',  label: 'Countdown Timer', icon: '[Timer]', preview: '<div style="display:flex;gap:12px;justify-content:center;padding:1rem"><div style="text-align:center;background:rgba(139,92,246,0.2);border:1px solid rgba(139,92,246,0.3);border-radius:8px;padding:8px 12px"><div style="font-family:Calistoga,serif;font-size:1.5rem">24</div><div style="font-size:0.7rem;color:rgba(255,255,255,0.5)">HOURS</div></div><div style="text-align:center;background:rgba(139,92,246,0.2);border:1px solid rgba(139,92,246,0.3);border-radius:8px;padding:8px 12px"><div style="font-family:Calistoga,serif;font-size:1.5rem">00</div><div style="font-size:0.7rem;color:rgba(255,255,255,0.5)">MINS</div></div></div>' },
  ];

  let viewMode = 'desktop'; // desktop | tablet | mobile

  function uid() { return 'pb_' + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

  function init() {
    const root = document.getElementById('page-builder-root');
    if (!root) return;

    root.innerHTML = `
      <!-- PB Toolbar -->
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--radius-lg);margin-bottom:1rem;gap:1rem;flex-wrap:wrap">
        <div style="display:flex;gap:8px">
          <button onclick="PageBuilder.undo()" class="btn btn-ghost btn-sm" title="Undo (Ctrl+Z)">↩ Undo</button>
          <button onclick="PageBuilder.redo()" class="btn btn-ghost btn-sm" title="Redo (Ctrl+Y)">↪ Redo</button>
        </div>
        <div style="display:flex;gap:4px;background:var(--bg-base);border:1px solid var(--border);border-radius:var(--radius-full);padding:4px">
          <button onclick="PageBuilder.setView('desktop')" id="view-desktop" class="btn btn-sm btn-primary" style="border-radius:999px">🖥 Desktop</button>
          <button onclick="PageBuilder.setView('tablet')" id="view-tablet" class="btn btn-sm btn-ghost" style="border-radius:999px">📱 Tablet</button>
          <button onclick="PageBuilder.setView('mobile')" id="view-mobile" class="btn btn-sm btn-ghost" style="border-radius:999px">📲 Mobile</button>
        </div>
        <div style="display:flex;gap:8px">
          <button onclick="PageBuilder.clearCanvas()" class="btn btn-ghost btn-sm">Clear</button>
          <button onclick="PageBuilder.savePage()" class="btn btn-primary btn-sm">💾 Save Page</button>
        </div>
      </div>

      <!-- PB Layout -->
      <div class="pb-layout" style="border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden">
        <!-- Component Panel -->
        <div class="pb-sidebar">
          <div style="padding:12px 16px;border-bottom:1px solid var(--border);font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--fg-muted)">
            Components
          </div>
          <div style="padding:12px">
            ${COMPONENTS.map(c => `
              <div class="pb-component-btn"
                   draggable="true"
                   ondragstart="PageBuilder.dragStart(event,'${c.type}')"
                   onclick="PageBuilder.addBlock('${c.type}')"
                   title="${c.label}">
                <span style="font-size:1.25rem;line-height:1">${c.icon}</span>
                <span>${c.label}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Canvas -->
        <div class="pb-canvas-wrap">
          <div id="pb-canvas"
               class="pb-canvas"
               ondragover="event.preventDefault();this.classList.add('drag-over')"
               ondragleave="this.classList.remove('drag-over')"
               ondrop="PageBuilder.drop(event)">
            <div id="pb-blocks"></div>
            <div id="pb-empty-hint" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--fg-muted);pointer-events:none">
              <div style="font-size:3rem;margin-bottom:1rem">🧱</div>
              <div style="font-size:1rem;font-weight:600;color:var(--fg-secondary);margin-bottom:0.5rem">Drop components here</div>
              <div style="font-size:0.875rem">Drag from the left panel or click to add</div>
            </div>
          </div>
        </div>

        <!-- Properties Panel -->
        <div class="pb-props">
          <div style="padding:12px 16px;border-bottom:1px solid var(--border);font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--fg-muted)">
            Properties
          </div>
          <div id="pb-props-content" style="padding:16px">
            <div style="text-align:center;padding:2rem;color:var(--fg-muted)">
              <div style="font-size:2rem;margin-bottom:0.5rem">👆</div>
              <div style="font-size:0.875rem">Select a block to edit its properties</div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
      if (e.key === 'Delete' && selectedId) removeBlock(selectedId);
    });

    saveHistory();
  }

  let dragType = null;

  function dragStart(event, type) {
    dragType = type;
    event.dataTransfer.effectAllowed = 'copy';
  }

  function drop(event) {
    event.preventDefault();
    document.getElementById('pb-canvas')?.classList.remove('drag-over');
    if (dragType) { addBlock(dragType); dragType = null; }
  }

  function addBlock(type) {
    const comp = COMPONENTS.find(c => c.type === type);
    if (!comp) return;
    const block = {
      id: uid(), type,
      label: comp.label,
      props: getDefaultProps(type),
      visible: true,
      preview: comp.preview,
    };
    blocks.push(block);
    saveHistory();
    renderBlocks();
    selectBlock(block.id);
  }

  function getDefaultProps(type) {
    const defaults = {
      hero:    { title: 'Your Hero Title', subtitle: 'Hero subtitle text', cta: 'Get Started', ctaUrl: '#', bg: 'linear-gradient(135deg,rgba(139,92,246,0.3),rgba(236,72,153,0.2))' },
      text:    { heading: 'Section Heading', body: 'Add your content here. This block supports rich text.', align: 'left' },
      cards:   { cols: '3', items: [{ icon: '⚡', title: 'Card 1', desc: 'Description' }, { icon: '🚀', title: 'Card 2', desc: 'Description' }, { icon: '🌟', title: 'Card 3', desc: 'Description' }] },
      pricing: { title: 'Choose Your Plan' },
      faq:     { title: 'Frequently Asked Questions', items: [{ q: 'What is included?', a: 'Everything you need.' }] },
      stats:   { items: [{ value: '1.2K+', label: 'Clients' }, { value: '54', label: 'Countries' }, { value: '12+', label: 'Years' }] },
      cta:     { title: 'Ready to Start?', subtitle: 'Join us today.', cta: 'Get Started', ctaUrl: '#' },
      contact: { title: 'Contact Us' },
      divider: { style: 'gradient', margin: '2rem 0' },
      spacer:  { height: '3rem' },
      html:    { code: '<p>Custom HTML goes here</p>' },
      embed:   { url: '', type: 'video' },
      team:    { title: 'Our Team', items: [] },
      countdown: { date: '', label: 'Event starts in' },
      gallery: { images: [], cols: '3' },
      testimonials: { title: 'What Clients Say', limit: 3 },
    };
    return defaults[type] || {};
  }

  function renderBlocks() {
    const container = document.getElementById('pb-blocks');
    const hint = document.getElementById('pb-empty-hint');
    if (!container) return;

    if (hint) hint.style.display = blocks.length ? 'none' : 'flex';

    container.innerHTML = blocks.map(block => `
      <div class="pb-block ${selectedId === block.id ? 'selected' : ''}"
           id="${block.id}"
           onclick="PageBuilder.selectBlock('${block.id}')">
        <div class="pb-block-toolbar">
          <button class="pb-toolbar-btn" onclick="PageBuilder.moveBlock('${block.id}',-1)" title="Move Up">↑</button>
          <button class="pb-toolbar-btn" onclick="PageBuilder.moveBlock('${block.id}',1)" title="Move Down">↓</button>
          <button class="pb-toolbar-btn" onclick="PageBuilder.duplicateBlock('${block.id}')" title="Duplicate">⎘</button>
          <button class="pb-toolbar-btn danger" onclick="PageBuilder.removeBlock('${block.id}')" title="Delete">🗑</button>
        </div>
        <div style="position:absolute;top:-10px;left:12px;font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent-300);background:var(--bg-elevated);padding:2px 8px;border-radius:999px;border:1px solid rgba(139,92,246,0.2)">
          ${block.label}
        </div>
        ${block.preview}
      </div>
    `).join('');
  }

  function selectBlock(id) {
    selectedId = id;
    renderBlocks();
    renderProps(id);
  }

  function renderProps(id) {
    const block = blocks.find(b => b.id === id);
    const container = document.getElementById('pb-props-content');
    if (!container || !block) return;

    const p = block.props;

    container.innerHTML = `
      <div>
        <div style="font-size:0.875rem;font-weight:700;color:var(--fg-primary);margin-bottom:1rem;display:flex;align-items:center;gap:8px">
          ${COMPONENTS.find(c=>c.type===block.type)?.icon||'🧱'} ${block.label}
        </div>

        ${block.type === 'hero' ? `
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Title</label>
            <input class="input" value="${p.title||''}" oninput="PageBuilder.updateProp('${id}','title',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
          </div>
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Subtitle</label>
            <input class="input" value="${p.subtitle||''}" oninput="PageBuilder.updateProp('${id}','subtitle',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
          </div>
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">CTA Button Text</label>
            <input class="input" value="${p.cta||''}" oninput="PageBuilder.updateProp('${id}','cta',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
          </div>
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">CTA Link</label>
            <input class="input" value="${p.ctaUrl||'#'}" oninput="PageBuilder.updateProp('${id}','ctaUrl',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
          </div>
        ` : ''}

        ${block.type === 'text' ? `
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Heading</label>
            <input class="input" value="${p.heading||''}" oninput="PageBuilder.updateProp('${id}','heading',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
          </div>
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Body Text</label>
            <textarea class="input" rows="4" oninput="PageBuilder.updateProp('${id}','body',this.value)" style="font-size:13px;padding:8px 12px;resize:vertical">${p.body||''}</textarea>
          </div>
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Text Align</label>
            <select class="input" onchange="PageBuilder.updateProp('${id}','align',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
              <option ${p.align==='left'?'selected':''}>left</option>
              <option ${p.align==='center'?'selected':''}>center</option>
              <option ${p.align==='right'?'selected':''}>right</option>
            </select>
          </div>
        ` : ''}

        ${block.type === 'spacer' ? `
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Height (CSS value)</label>
            <input class="input" value="${p.height||'3rem'}" oninput="PageBuilder.updateProp('${id}','height',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
          </div>
        ` : ''}

        ${block.type === 'html' ? `
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Custom HTML</label>
            <textarea class="input" rows="6" oninput="PageBuilder.updateProp('${id}','code',this.value)" style="font-size:12px;padding:8px 12px;resize:vertical;font-family:var(--font-mono)">${p.code||''}</textarea>
          </div>
        ` : ''}

        ${block.type === 'embed' ? `
          <div class="input-group" style="margin-bottom:0.75rem">
            <label class="input-label" style="font-size:11px">Embed URL (YouTube, Maps, etc.)</label>
            <input class="input" value="${p.url||''}" placeholder="https://www.youtube.com/embed/…" oninput="PageBuilder.updateProp('${id}','url',this.value)" style="font-size:13px;padding:8px 12px;min-height:36px">
          </div>
        ` : ''}

        <!-- Common spacing controls -->
        <hr class="divider" style="margin:1rem 0">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--fg-muted);margin-bottom:0.75rem">Block Settings</div>
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;margin-bottom:0.75rem">
          <input type="checkbox" ${block.visible?'checked':''} onchange="PageBuilder.updateProp('${id}','_visible',this.checked)">
          <span>Visible</span>
        </label>

        <div style="display:flex;gap:8px;margin-top:1rem">
          <button class="btn btn-sm btn-outline" onclick="PageBuilder.duplicateBlock('${id}')" style="flex:1">⎘ Duplicate</button>
          <button class="btn btn-sm" style="background:var(--error-bg);color:var(--error);border:1px solid rgba(239,68,68,0.2);flex:1" onclick="PageBuilder.removeBlock('${id}')">🗑 Delete</button>
        </div>
      </div>
    `;
  }

  function updateProp(id, key, value) {
    const block = blocks.find(b => b.id === id);
    if (!block) return;
    if (key === '_visible') block.visible = value;
    else block.props[key] = value;
    renderBlocks();
    selectBlock(id);
    // Don't save history on every keystroke — debounce
    clearTimeout(updateProp._t);
    updateProp._t = setTimeout(() => saveHistory(), 800);
  }

  function removeBlock(id) {
    blocks = blocks.filter(b => b.id !== id);
    if (selectedId === id) { selectedId = null; document.getElementById('pb-props-content').innerHTML = '<div style="text-align:center;padding:2rem;color:var(--fg-muted)"><div style="font-size:2rem;margin-bottom:0.5rem">👆</div><div style="font-size:0.875rem">Select a block to edit properties</div></div>'; }
    saveHistory();
    renderBlocks();
  }

  function duplicateBlock(id) {
    const block = blocks.find(b => b.id === id);
    if (!block) return;
    const clone = JSON.parse(JSON.stringify(block));
    clone.id = uid();
    const idx = blocks.findIndex(b => b.id === id);
    blocks.splice(idx + 1, 0, clone);
    saveHistory();
    renderBlocks();
    selectBlock(clone.id);
  }

  function moveBlock(id, direction) {
    const idx = blocks.findIndex(b => b.id === id);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= blocks.length) return;
    [blocks[idx], blocks[newIdx]] = [blocks[newIdx], blocks[idx]];
    saveHistory();
    renderBlocks();
  }

  function clearCanvas() {
    if (!confirm('Clear all blocks?')) return;
    blocks = [];
    selectedId = null;
    saveHistory();
    renderBlocks();
  }

  function setView(mode) {
    viewMode = mode;
    const canvas = document.getElementById('pb-canvas');
    if (!canvas) return;
    const widths = { desktop: '100%', tablet: '768px', mobile: '375px' };
    canvas.style.maxWidth = widths[mode];
    canvas.style.margin = '0 auto';
    ['desktop','tablet','mobile'].forEach(m => {
      const btn = document.getElementById('view-' + m);
      if (btn) btn.className = `btn btn-sm ${m === mode ? 'btn-primary' : 'btn-ghost'}`;
    });
  }

  function savePage() {
    const pageId = 'page_' + Date.now();
    const pages = Store.get('pages') || {};
    pages[pageId] = { id: pageId, blocks, createdAt: new Date().toISOString() };
    Store.set('pages', pages);
    if (window.Admin?.showToast) window.Admin.showToast('Page saved!', 'success');
    else alert('Page saved!');
  }

  /* Undo/Redo */
  function saveHistory() {
    history = history.slice(0, historyIndex + 1);
    history.push(JSON.stringify(blocks));
    historyIndex = history.length - 1;
  }

  function undo() {
    if (historyIndex <= 0) return;
    historyIndex--;
    blocks = JSON.parse(history[historyIndex]);
    renderBlocks();
  }

  function redo() {
    if (historyIndex >= history.length - 1) return;
    historyIndex++;
    blocks = JSON.parse(history[historyIndex]);
    renderBlocks();
  }

  return { init, addBlock, selectBlock, updateProp, removeBlock, duplicateBlock, moveBlock, clearCanvas, setView, savePage, undo, redo, dragStart, drop };
})();

window.PageBuilder = PageBuilder;

// Auto-init if we're on the page builder module
if (document.getElementById('page-builder-root')) PageBuilder.init();
