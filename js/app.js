/**
 * RetailPro Application Logic
 * Role-based UIs (Administrator, Cashier, Staff), ROP Forecasting,
 * Admin Approval Queue, Full CRUD (with Soft-Delete/Restore/Delete), & SVG Charts.
 */

const State = {
  currentUserId: null,
  currentPage: 'dashboard',
  cart: [],
  paymentMethod: 'Cash',
  profileTab: 'staff',
  tempProductImage: '',
  tempStaffAvatar: '',
  tempProfileAvatar: '',
  getUser() {
    const users = DB.get('users');
    return users.find(u => u.id === this.currentUserId) || null;
  }
};

const ROLE_PERMISSIONS = {
  Administrator: ['dashboard', 'pos', 'online-orders', 'inventory', 'products', 'suppliers', 'staff', 'pending', 'reports', 'about', 'profile'],
  Cashier: ['pos', 'online-orders', 'reports', 'about', 'profile'],
  Staff: ['inventory', 'products', 'suppliers', 'pending', 'about', 'profile']
};

const ROLE_HOME = {
  Administrator: 'dashboard',
  Cashier: 'pos',
  Staff: 'inventory'
};

const NAV_ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>',
  pos: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
  'online-orders': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  inventory: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
  products: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  suppliers: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  staff: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  pending: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  reports: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  about: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  profile: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
};

const Auth = {
  logout() { home(); },
  can(pageId) {
    const user = State.getUser();
    if (!user) return false;
    const allowed = ROLE_PERMISSIONS[user.role] || [];
    return allowed.includes(pageId);
  }
};

function isAdmin() {
  return State.getUser()?.role === 'Administrator';
}

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function money(val) {
  return 'PHP ' + Number(val || 0).toFixed(2);
}

function toast(msg, type = 'success', duration = 3200) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), duration);
}

function openModal(id) { document.getElementById(id)?.classList.remove('d-none'); }
function closeModal(id) { document.getElementById(id)?.classList.add('d-none'); }
function toggleSidebar() { document.getElementById('sidebar')?.classList.toggle('open'); }

function renderUserAvatarContent(user) {
  if (user?.avatar_url) {
    return `<img src="${esc(user.avatar_url)}" alt="${esc(user.full_name)}" />`;
  }
  return esc((user?.full_name || 'U').charAt(0).toUpperCase());
}

function handleImageUpload(event, target) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 240;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setUploadedImagePreview(target, dataUrl);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function setUploadedImagePreview(target, dataUrl) {
  const map = {
    product: { stateKey: 'tempProductImage', previewId: 'prod-image-preview', inputId: 'prod-image-file' },
    staff: { stateKey: 'tempStaffAvatar', previewId: 'staff-avatar-preview', inputId: 'staff-avatar-file' },
    profile: { stateKey: 'tempProfileAvatar', previewId: 'edit-profile-avatar-preview', inputId: 'edit-profile-avatar-file' }
  };
  const cfg = map[target];
  if (!cfg) return;
  State[cfg.stateKey] = dataUrl || '';
  const prev = document.getElementById(cfg.previewId);
  if (prev) {
    if (dataUrl) {
      prev.src = dataUrl;
      prev.classList.remove('d-none');
    } else {
      prev.removeAttribute('src');
      prev.classList.add('d-none');
    }
  }
  if (!dataUrl) {
    const inp = document.getElementById(cfg.inputId);
    if (inp) inp.value = '';
  }
}

function clearUploadedImage(target) {
  setUploadedImagePreview(target, '');
}

function logAudit(action, entityType, entityId, details) {
  const user = State.getUser();
  const logs = DB.get('audit_logs');
  logs.unshift({
    id: DB.nextId('audit_logs'),
    actor_id: user?.id || null,
    actor_name: user?.full_name || 'System',
    action,
    entity_type: entityType,
    entity_id: entityId ? String(entityId) : null,
    details,
    created_at: new Date().toISOString()
  });
  DB.set('audit_logs', logs.slice(0, 200));
}

// ========= ROP ENGINE =========
const ROP = {
  calculate(avgDailyDemand, leadTimeDays, safetyStock) {
    return (Number(avgDailyDemand || 0) * Number(leadTimeDays || 0)) + Number(safetyStock || 0);
  },
  getAlerts() {
    const inventory = DB.get('inventory');
    const products = DB.get('products');
    const suppliers = DB.get('suppliers');
    const alerts = [];
    let changed = false;

    inventory.forEach(inv => {
      const product = products.find(p => p.id === inv.product_id);
      if (!product || product.status !== 'active') return;
      const supplier = suppliers.find(s => s.id === product.supplier_id);
      const leadTime = supplier ? Number(supplier.lead_time_days) : 5;
      const rop = this.calculate(product.avg_daily_demand, leadTime, inv.safety_stock);
      if (inv.reorder_point !== rop) {
        inv.reorder_point = rop;
        changed = true;
      }
      if (inv.quantity_in_stock <= rop) {
        alerts.push({
          product,
          inventory: inv,
          rop,
          supplier,
          leadTime,
          severity: inv.quantity_in_stock === 0 ? 'critical' : (inv.quantity_in_stock <= inv.safety_stock ? 'high' : 'medium')
        });
      }
    });
    if (changed) DB.rows.inventory = inventory;
    return alerts;
  }
};

// ========= LOGIN & ROLE SHELL =========
function fillDemo(u, p) {
  document.getElementById('login-username').value = u;
  document.getElementById('login-password').value = p;
}

function showLogin() {
  document.getElementById('login-screen').classList.remove('d-none');
  document.getElementById('app-screen').classList.add('d-none');
}

function applyRoleTheme(role) {
  document.body.classList.remove('role-admin', 'role-cashier', 'role-staff');
  if (role === 'Administrator') {
    document.body.classList.add('role-admin');
    document.getElementById('sidebar-workspace-label').textContent = 'Owner / Admin Console';
  } else if (role === 'Cashier') {
    document.body.classList.add('role-cashier');
    document.getElementById('sidebar-workspace-label').textContent = 'POS Terminal UI';
  } else {
    document.body.classList.add('role-staff');
    document.getElementById('sidebar-workspace-label').textContent = 'Inventory Staff UI';
  }
  document.getElementById('topbar-role-badge').textContent = role;
}

function showApp() {
  const user = State.getUser();
  if (!user) return showLogin();
  document.getElementById('login-screen').classList.add('d-none');
  document.getElementById('app-screen').classList.remove('d-none');
  applyRoleTheme(user.role);
  buildSidebar();
  updateBadges();
  const home = ROLE_HOME[user.role] || 'dashboard';
  showPage(home);
}

function buildSidebar() {
  const user = State.getUser();
  if (!user) return;
  const avatarHtml = renderUserAvatarContent(user);
  document.getElementById('sidebar-user-name').textContent = user.full_name;
  document.getElementById('sidebar-user-role').textContent = user.role;
  document.getElementById('sidebar-avatar').innerHTML = avatarHtml;
  document.getElementById('topbar-avatar-text').innerHTML = avatarHtml;
  document.getElementById('topbar-user-name').textContent = user.full_name.split(' ')[0];

  const pendingCount = DB.get('approval_requests').filter(r => r.status === 'pending').length;
  const alertCount = ROP.getAlerts().length;
  const onlineOrderCount = DB.get('online_orders').filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length;

  const sections = [
    {
      title: 'Workspace',
      items: [
        { page: 'dashboard', label: 'Owner Dashboard' },
        { page: 'pos', label: user.role === 'Cashier' ? 'POS Terminal' : 'Point of Sale' },
        { page: 'online-orders', label: 'Online Orders', badge: () => onlineOrderCount || null, badgeClass: 'warn' },
        { page: 'inventory', label: 'Inventory & ROP', badge: () => alertCount || null, badgeClass: '' }
      ]
    },
    {
      title: 'Catalog & Governance',
      items: [
        { page: 'products', label: 'Products' },
        { page: 'suppliers', label: 'Suppliers' },
        { page: 'staff', label: 'Staff Accounts' },
        { page: 'pending', label: isAdmin() ? 'Pending Approvals' : 'My Requests', badge: () => pendingCount || null, badgeClass: 'warn' }
      ]
    },
    {
      title: 'Analytics & Info',
      items: [
        { page: 'reports', label: user.role === 'Cashier' ? 'Shift & Sales History' : 'Reports & Analytics' },
        { page: 'about', label: 'About Us' },
        { page: 'profile', label: isAdmin() ? 'Owner Profile Hub' : 'My Profile' }
      ]
    }
  ];

  const navContainer = document.getElementById('sidebar-nav');
  navContainer.innerHTML = sections.map(sec => {
    const visible = sec.items.filter(i => Auth.can(i.page));
    if (!visible.length) return '';
    return `<div class="nav-section-title">${sec.title}</div>` + visible.map(item => {
      const b = item.badge ? item.badge() : null;
      return `<div class="nav-item" data-page="${item.page}" onclick="showPage('${item.page}')">
        <span class="nav-icon">${NAV_ICONS[item.page] || ''}</span>
        <span>${item.label}</span>
        ${b ? `<span class="nav-badge ${item.badgeClass || ''}">${b}</span>` : ''}
      </div>`;
    }).join('');
  }).join('');
}

function updateBadges() {
  const alerts = ROP.getAlerts().length;
  const pending = DB.get('approval_requests').filter(r => r.status === 'pending').length;

  const alertBtn = document.getElementById('topbar-alert-btn');
  const alertCount = document.getElementById('topbar-alert-count');
  if (Auth.can('inventory')) {
    alertBtn.classList.remove('d-none');
    alertCount.textContent = alerts;
    alertCount.classList.toggle('d-none', alerts === 0);
  } else {
    alertBtn.classList.add('d-none');
  }

  const pendBtn = document.getElementById('topbar-pending-btn');
  const pendCount = document.getElementById('topbar-pending-count');
  if (Auth.can('pending')) {
    pendBtn.classList.remove('d-none');
    pendCount.textContent = pending;
    pendCount.classList.toggle('d-none', pending === 0);
  } else {
    pendBtn.classList.add('d-none');
  }

  buildSidebar();
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.page === State.currentPage);
  });
}

const pageLoaders = {
  dashboard: loadDashboard,
  pos: loadPOS,
  'online-orders': loadOnlineOrders,
  inventory: loadInventory,
  products: loadProducts,
  suppliers: loadSuppliers,
  staff: loadStaff,
  pending: loadPending,
  reports: loadReports,
  about: () => {},
  profile: loadProfile
};

function showPage(pageId) {
  if (!Auth.can(pageId)) {
    toast('Access denied for your role.', 'error');
    return;
  }
  document.querySelectorAll('.page').forEach(p => p.classList.add('page-hidden'));
  const el = document.getElementById('page-' + pageId);
  if (!el) return;
  el.classList.remove('page-hidden');
  State.currentPage = pageId;

  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.page === pageId);
  });

  const titles = {
    dashboard: 'Owner Dashboard',
    pos: 'Point of Sale Terminal',
    'online-orders': 'Direct Online Orders',
    inventory: 'Inventory & ROP Operations',
    products: 'Product Catalog',
    suppliers: 'Supplier Directory',
    staff: 'Staff Accounts',
    pending: isAdmin() ? 'Pending Approvals' : 'My Submitted Requests',
    reports: 'Reports & Analytics',
    about: 'About Us',
    profile: isAdmin() ? 'Owner / Admin Profile Dashboard' : 'My Profile'
  };
  document.getElementById('topbar-title').textContent = titles[pageId] || pageId;
  document.getElementById('sidebar')?.classList.remove('open');
  pageLoaders[pageId]?.();
}

// ========= DASHBOARD (ADMIN) =========
function loadDashboard() {
  const sales = DB.get('sales');
  const products = DB.get('products').filter(p => p.status === 'active');
  const alerts = ROP.getAlerts();
  const pending = DB.get('approval_requests').filter(r => r.status === 'pending');
  const activeOnline = DB.get('online_orders').filter(o => ['pending', 'preparing', 'ready'].includes(o.status));

  const todayStr = new Date().toISOString().slice(0, 10);
  const todaySales = sales.filter(s => s.sale_date.slice(0, 10) === todayStr);
  const todayRev = todaySales.reduce((a, b) => a + Number(b.total_amount), 0);
  const totalRev = sales.reduce((a, b) => a + Number(b.total_amount), 0);

  document.getElementById('dashboard-stats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Today's Revenue</div><div class="stat-value">${money(todayRev)}</div><div class="stat-sub">${todaySales.length} transactions today</div></div>
    <div class="stat-card"><div class="stat-label">Total Revenue</div><div class="stat-value">${money(totalRev)}</div><div class="stat-sub">${sales.length} total sales</div></div>
    <div class="stat-card"><div class="stat-label">Active Products</div><div class="stat-value">${products.length}</div><div class="stat-sub">${alerts.length} at or below ROP</div></div>
    <div class="stat-card"><div class="stat-label">Online Orders</div><div class="stat-value">${activeOnline.length}</div><div class="stat-sub">Active orders · ${pending.length} approvals</div></div>
  `;

  renderDashboardChart(sales);

  const pendBox = document.getElementById('dashboard-pending-list');
  pendBox.innerHTML = pending.length
    ? pending.slice(0, 4).map(r => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);gap:10px">
        <div>
          <div style="font-size:0.85rem;font-weight:700">${esc(r.summary)}</div>
          <div style="font-size:0.76rem;color:var(--gray)">By ${esc(r.requested_by_name)} &bull; ${formatDate(r.created_at)}</div>
        </div>
        <button class="btn btn-sm btn-primary" onclick="openReviewModal(${r.id})">Review</button>
      </div>`).join('')
    : '<p style="color:var(--gray);font-size:0.86rem">All staff requests have been reviewed.</p>';

  const alertBox = document.getElementById('dashboard-rop-alerts');
  alertBox.innerHTML = alerts.length
    ? alerts.slice(0, 5).map(a => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border)">
        <div>
          <div style="font-size:0.85rem;font-weight:700">${esc(a.product.product_name)}</div>
          <div style="font-size:0.76rem;color:var(--gray)">Stock: <strong>${a.inventory.quantity_in_stock}</strong> | ROP: ${a.rop} | Lead: ${a.leadTime}d</div>
        </div>
        <span class="badge ${a.severity === 'critical' ? 'badge-danger' : 'badge-warning'}">${a.severity === 'critical' ? 'Out of Stock' : 'Reorder'}</span>
      </div>`).join('')
    : '<p style="color:var(--gray);font-size:0.86rem">All inventory items are above ROP thresholds.</p>';

  const users = DB.get('users');
  document.getElementById('dashboard-recent-sales').innerHTML = sales.slice().reverse().slice(0, 5).map(s => {
    const u = users.find(x => x.id === s.user_id);
    return `<tr>
      <td><strong>${esc(s.receipt_no)}</strong> ${s.order_source === 'Online' ? '<span class="badge badge-info">Online</span>' : ''}</td>
      <td>${esc(u?.full_name || 'Cashier')}</td>
      <td>${esc(s.payment_method)}</td>
      <td><strong>${money(s.total_amount)}</strong></td>
      <td>${formatDateShort(s.sale_date)}</td>
    </tr>`;
  }).join('');
}

function renderDashboardChart(sales) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-PH', { weekday: 'short' });
    const val = sales.filter(s => s.sale_date.slice(0, 10) === key).reduce((a, b) => a + Number(b.total_amount), 0);
    days.push({ label, val });
  }
  const maxVal = Math.max(...days.map(d => d.val), 100);
  const w = 460;
  const h = 190;
  const barW = 36;
  const gap = (w - 40 - days.length * barW) / (days.length - 1);

  const bars = days.map((d, i) => {
    const x = 20 + i * (barW + gap);
    const barH = Math.max(4, Math.round((d.val / maxVal) * 130));
    const y = 150 - barH;
    return `
      <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="5" fill="#3b82f6"></rect>
      <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="10" fill="#475569" font-weight="600">${d.val ? Math.round(d.val) : 0}</text>
      <text x="${x + barW / 2}" y="172" text-anchor="middle" font-size="11" fill="#64748b">${d.label}</text>
    `;
  }).join('');

  document.getElementById('dashboard-sales-chart').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="7-Day Sales Bar Chart">
      <line x1="16" y1="150" x2="${w - 16}" y2="150" stroke="#e2e8f0" stroke-width="1"/>
      ${bars}
    </svg>
  `;
}

// ========= POS TERMINAL =========
function loadPOS() {
  const user = State.getUser();
  const banner = document.getElementById('cashier-shift-banner');
  if (user.role === 'Cashier') {
    banner.classList.remove('d-none');
    const todayStr = new Date().toISOString().slice(0, 10);
    const myToday = DB.get('sales').filter(s => s.user_id === user.id && s.sale_date.slice(0, 10) === todayStr);
    const myTotal = myToday.reduce((a, b) => a + Number(b.total_amount), 0);
    document.getElementById('cashier-shift-info').textContent = `Logged in as ${user.full_name} — Ready for checkout`;
    document.getElementById('cashier-shift-metrics').innerHTML = `
      <div class="banner-metric"><span>My Shift Sales</span><strong>${myToday.length}</strong></div>
      <div class="banner-metric"><span>My Shift Revenue</span><strong>${money(myTotal)}</strong></div>
    `;
  } else {
    banner.classList.add('d-none');
  }

  const products = DB.get('products').filter(p => p.status === 'active');
  const cats = [...new Set(products.map(p => p.category))];
  const catSel = document.getElementById('pos-category-filter');
  catSel.innerHTML = '<option value="">All Categories</option>' + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  document.getElementById('pos-search').value = '';
  filterPOSProducts();
  renderCart();
}

function filterPOSProducts() {
  const q = (document.getElementById('pos-search')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('pos-category-filter')?.value || '';
  const products = DB.get('products').filter(p => p.status === 'active');
  const inventory = DB.get('inventory');

  const filtered = products.filter(p => {
    const matchQ = !q || p.product_name.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q);
    const matchC = !cat || p.category === cat;
    return matchQ && matchC;
  });

  document.getElementById('pos-product-grid').innerHTML = filtered.length
    ? filtered.map(p => {
      const inv = inventory.find(i => i.product_id === p.id);
      const stock = inv ? inv.quantity_in_stock : 0;
      return `<div class="pos-item-card ${stock <= 0 ? 'out' : ''}" onclick="${stock > 0 ? `addToCart(${p.id})` : ''}">
        ${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.product_name)}" class="pos-prod-img" />` : ''}
        ${isAdmin()?`<button class="pos-photo" onclick="event.stopPropagation();pickPhoto(${p.id})">${p.image_url?'Replace':'Add'} photo</button>`:''}
        <div class="pos-cat-tag">${esc(p.category)}</div>
        <div class="pos-item-name">${esc(p.product_name)}</div>
        <div class="pos-item-foot">
          <span class="pos-price">${money(p.unit_price)}</span>
          <span class="pos-stock">${stock > 0 ? `Stock: ${stock}` : 'Out of Stock'}</span>
        </div>
      </div>`;
    }).join('')
    : '<p style="color:var(--gray)">No matching products found.</p>';
}

function handlePOSBarcodeEnter(e) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const code = e.target.value.trim();
  if (!code) return;
  processBarcodeScan(code);
  e.target.value = '';
  filterPOSProducts();
}

function handleScannerInput(e) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  scanEnteredBarcode();
}

function scanEnteredBarcode() {
  const input = document.getElementById('pos-barcode-input');
  const code = (input?.value || '').trim();
  if (!code) { toast('Enter or scan a barcode first.', 'warning'); return; }
  processBarcodeScan(code);
  input.value = '';
  input.focus();
}

function simulateRandomScan() {
  const inv = DB.get('inventory');
  const available = DB.get('products').filter(p => {
    const row = inv.find(i => i.product_id === p.id);
    return p.status === 'active' && row && row.quantity_in_stock > 0;
  });
  if (!available.length) { toast('No in-stock products to scan.', 'warning'); return; }
  const pick = available[Math.floor(Math.random() * available.length)];
  const input = document.getElementById('pos-barcode-input');
  if (input) input.value = pick.barcode;
  processBarcodeScan(pick.barcode);
}

function processBarcodeScan(code) {
  const prod = DB.get('products').find(p => p.status === 'active' && p.barcode === code);
  const fb = document.getElementById('scanner-last-read');
  if (!prod) {
    if (fb) {
      fb.classList.remove('d-none');
      fb.style.background = '#fef2f2';
      fb.style.borderColor = '#fecaca';
      fb.style.color = '#991b1b';
      fb.textContent = `Scan failed: No active product matches barcode "${code}"`;
    }
    toast('No active product matches barcode: ' + code, 'warning');
    return;
  }
  addToCart(prod.id);
  if (fb) {
    fb.classList.remove('d-none');
    fb.style.background = '#ecfdf5';
    fb.style.borderColor = '#a7f3d0';
    fb.style.color = '#065f46';
    fb.textContent = `Scanned [${prod.barcode}] -> Added ${prod.product_name} (${money(prod.unit_price)})`;
  }
}

// ========= CASHIER CALCULATOR =========
const Calc = { expr: '', display: '0' };

function togglePOSCalculator() {
  const card = document.getElementById('pos-calculator-card');
  if (card) card.classList.toggle('d-none');
}

function updateCalcUI() {
  const exprEl = document.getElementById('calc-expr');
  const dispEl = document.getElementById('calc-display');
  if (exprEl) exprEl.textContent = Calc.expr || '\u00A0';
  if (dispEl) dispEl.textContent = Calc.display;
}

function calcInput(ch) {
  if (Calc.display === 'Error') Calc.display = '0';
  if ('+-*/'.includes(ch)) {
    if (Calc.expr && '+-*/'.includes(Calc.expr.slice(-1))) {
      Calc.expr = Calc.expr.slice(0, -1) + ch;
    } else {
      Calc.expr = (Calc.expr ? Calc.expr : Calc.display) + ch;
    }
    Calc.display = '0';
  } else {
    if (ch === '.' && Calc.display.includes('.')) return;
    Calc.display = (Calc.display === '0' && ch !== '.') ? ch : Calc.display + ch;
  }
  updateCalcUI();
}

function calcClear() {
  Calc.expr = '';
  Calc.display = '0';
  updateCalcUI();
}

function calcBackspace() {
  Calc.display = Calc.display.length > 1 ? Calc.display.slice(0, -1) : '0';
  updateCalcUI();
}

function calcEvaluate() {
  const full = (Calc.expr + Calc.display).replace(/[^0-9+\-*/.]/g, '');
  if (!full) return;
  try {
    const tokens = full.match(/(\d+(?:\.\d+)?|[+\-*/])/g);
    if (!tokens) return;
    const nums = [];
    const ops = [];
    const prec = op => (op === '*' || op === '/') ? 2 : 1;
    const apply = () => {
      const b = nums.pop(), a = nums.pop(), op = ops.pop();
      if (op === '+') nums.push(a + b);
      else if (op === '-') nums.push(a - b);
      else if (op === '*') nums.push(a * b);
      else if (op === '/') nums.push(b === 0 ? NaN : a / b);
    };
    tokens.forEach(t => {
      if ('+-*/'.includes(t)) {
        while (ops.length && prec(ops[ops.length - 1]) >= prec(t)) apply();
        ops.push(t);
      } else {
        nums.push(parseFloat(t));
      }
    });
    while (ops.length) apply();
    const res = nums[0];
    if (!Number.isFinite(res)) {
      Calc.display = 'Error';
    } else {
      Calc.display = String(Math.round(res * 100) / 100);
    }
    Calc.expr = '';
  } catch {
    Calc.display = 'Error';
    Calc.expr = '';
  }
  updateCalcUI();
}

function applyCalcToTendered() {
  const val = parseFloat(Calc.display);
  if (!Number.isFinite(val) || val < 0) { toast('Calculate a valid amount first.', 'warning'); return; }
  selectPaymentMethod('Cash');
  const inp = document.getElementById('pos-tendered');
  if (inp) {
    inp.value = val.toFixed(2);
    calcChange();
    toast(`Applied ${money(val)} to Amount Tendered.`);
  }
}

function addToCart(productId) {
  const prod = DB.get('products').find(p => p.id === productId);
  const inv = DB.get('inventory').find(i => i.product_id === productId);
  const avail = inv ? inv.quantity_in_stock : 0;
  if (!prod || avail <= 0) { toast('Product is out of stock.', 'error'); return; }

  const existing = State.cart.find(c => c.product_id === productId);
  if (existing) {
    if (existing.quantity + 1 > avail) { toast(`Only ${avail} units available.`, 'warning'); return; }
    existing.quantity += 1;
  } else {
    State.cart.push({ product_id: prod.id, product_name: prod.product_name, unit_price: Number(prod.unit_price), quantity: 1 });
  }
  renderCart();
}

function updateCartQty(productId, delta) {
  const item = State.cart.find(c => c.product_id === productId);
  if (!item) return;
  const inv = DB.get('inventory').find(i => i.product_id === productId);
  const avail = inv ? inv.quantity_in_stock : 0;
  const next = item.quantity + delta;
  if (next <= 0) {
    State.cart = State.cart.filter(c => c.product_id !== productId);
  } else if (next > avail) {
    toast(`Only ${avail} units available.`, 'warning');
    return;
  } else {
    item.quantity = next;
  }
  renderCart();
}

async function clearCart() {
  if (!await DB.flush()) return;
  State.cart = [];
  document.getElementById('pos-tendered').value = '';
  renderCart();
}

function renderCart() {
  const box = document.getElementById('pos-cart-items');
  if (!State.cart.length) {
    box.innerHTML = '<p style="color:var(--gray);font-size:0.85rem;text-align:center;padding:24px 0">Cart is empty. Click a product or scan a barcode.</p>';
    document.getElementById('cart-item-count').textContent = '0';
    document.getElementById('cart-total').textContent = money(0);
    calcChange();
    return;
  }
  let count = 0;
  let total = 0;
  box.innerHTML = State.cart.map(c => {
    count += c.quantity;
    const sub = c.quantity * c.unit_price;
    total += sub;
    return `<div class="cart-row">
      <div style="flex:1">
        <div style="font-weight:600">${esc(c.product_name)}</div>
        <div style="font-size:0.75rem;color:var(--gray)">${money(c.unit_price)} each</div>
      </div>
      <div class="cart-qty-ctrl">
        <button class="qty-btn" onclick="updateCartQty(${c.product_id}, -1)">-</button>
        <span><strong>${c.quantity}</strong></span>
        <button class="qty-btn" onclick="updateCartQty(${c.product_id}, 1)">+</button>
      </div>
      <div style="min-width:74px;text-align:right;font-weight:700">${money(sub)}</div>
    </div>`;
  }).join('');
  document.getElementById('cart-item-count').textContent = String(count);
  document.getElementById('cart-total').textContent = money(total);
  calcChange();
}

function selectPaymentMethod(method) {
  State.paymentMethod = method;
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.toggle('active', b.dataset.method === method));
  const grp = document.getElementById('cash-tendered-group');
  grp.classList.toggle('d-none', method !== 'Cash');
  calcChange();
}

function calcChange() {
  const total = State.cart.reduce((a, c) => a + c.quantity * c.unit_price, 0);
  const tendered = Number(document.getElementById('pos-tendered')?.value || 0);
  const change = Math.max(0, tendered - total);
  document.getElementById('pos-change').textContent = money(change);
}

async function completeSale() {
  if (!State.cart.length) { toast('Add items to cart first.', 'warning'); return; }
  const total = State.cart.reduce((a, c) => a + c.quantity * c.unit_price, 0);
  let tendered = total;
  let change = 0;

  if (State.paymentMethod === 'Cash') {
    tendered = Number(document.getElementById('pos-tendered').value || 0);
    if (tendered < total) { toast('Amount tendered is less than total.', 'error'); return; }
    change = tendered - total;
  }

  const inventory = DB.get('inventory');
  for (const item of State.cart) {
    const inv = inventory.find(i => i.product_id === item.product_id);
    if (!inv || inv.quantity_in_stock < item.quantity) {
      toast(`Insufficient stock for ${item.product_name}.`, 'error');
      return;
    }
    inv.quantity_in_stock -= item.quantity;
    inv.last_updated = new Date().toISOString();
  }
  DB.set('inventory', inventory);

  const user = State.getUser();
  const saleId = DB.nextId('sales');
  const receiptNo = 'RCP-' + Date.now().toString().slice(-7);
  const sale = {
    id: saleId,
    receipt_no: receiptNo,
    user_id: user.id,
    total_amount: total,
    amount_tendered: tendered,
    change_amount: change,
    payment_method: State.paymentMethod,
    sale_date: new Date().toISOString()
  };
  const sales = DB.get('sales');
  sales.push(sale);
  DB.set('sales', sales);

  const saleItems = DB.get('sale_items');
  const soldCopy = State.cart.map((c,index) => {
    const row = {
      id: DB.nextId('sale_items') + index,
      sale_id: saleId,
      product_id: c.product_id,
      product_name: c.product_name,
      quantity: c.quantity,
      unit_price: c.unit_price,
      subtotal: c.quantity * c.unit_price
    };
    saleItems.push(row);
    return row;
  });
  DB.set('sale_items', saleItems);

  logAudit('POS_SALE', 'sale', saleId, `Completed ${receiptNo} (${money(total)})`);
  if (!await DB.flush()) return;
  State.cart = [];
  document.getElementById('pos-tendered').value = '';
  loadPOS();
  updateBadges();
  showReceiptModal(sale, soldCopy);
  toast(`Sale ${receiptNo} completed!`);
}

function showReceiptModal(sale, items) {
  const users = DB.get('users');
  const cashier = users.find(u => u.id === sale.user_id)?.full_name || 'Cashier';
  document.getElementById('receipt-content').innerHTML = `
    <div class="receipt-paper">
      <div class="receipt-center">
        <svg viewBox="0 0 56 56" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom:4px">
          <rect width="56" height="56" rx="12" fill="#1e3a8a"/>
          <path d="M28 11L43 19.5V36.5L28 45L13 36.5V19.5L28 11Z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
          <path d="M13 19.5L28 28L43 19.5" stroke="#fff" stroke-width="2"/>
          <path d="M28 28V45" stroke="#fff" stroke-width="2"/>
          <path d="M18 33L23 29.5L28 32L37 24" stroke="#34d399" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="37" cy="24" r="2.5" fill="#f59e0b"/>
        </svg>
        <div style="font-weight:800;font-size:1.05rem">RETAILPRO STORE</div>
        <div>Official Sales Receipt</div>
      </div>
      <div class="receipt-line"></div>
      <div class="receipt-row"><span>Receipt No:</span><strong>${esc(sale.receipt_no)}</strong></div>
      <div class="receipt-row"><span>Date:</span><span>${formatDate(sale.sale_date)}</span></div>
      ${sale.order_source === 'Online' ? `<div class="receipt-row"><span>Channel:</span><span>Online Order</span></div>` : ''}
      ${sale.customer_name ? `<div class="receipt-row"><span>Customer:</span><span>${esc(sale.customer_name)}</span></div>` : ''}
      <div class="receipt-row"><span>Cashier:</span><span>${esc(cashier)}</span></div>
      <div class="receipt-row"><span>Method:</span><span>${esc(sale.payment_method)}</span></div>
      <div class="receipt-line"></div>
      ${items.map(i => `
        <div class="receipt-row">
          <span>${i.quantity}x ${esc(i.product_name)}</span>
          <span>${Number(i.subtotal).toFixed(2)}</span>
        </div>`).join('')}
      <div class="receipt-line"></div>
      <div class="receipt-row" style="font-size:0.98rem"><strong>TOTAL</strong><strong>${money(sale.total_amount)}</strong></div>
      <div class="receipt-row"><span>Tendered</span><span>${money(sale.amount_tendered)}</span></div>
      <div class="receipt-row"><span>Change</span><span>${money(sale.change_amount)}</span></div>
      <div class="receipt-line"></div>
      <div class="receipt-center" style="margin-top:8px">Thank you for shopping with RetailPro!</div>
    </div>
  `;
  openModal('modal-receipt');
}

// ========= APPROVAL WORKFLOW =========
function submitApprovalRequest(entityType, actionType, targetId, summary, payload, previousData = null) {
  const user = State.getUser();
  const reqs = DB.get('approval_requests');
  const req = {
    id: DB.nextId('approval_requests'),
    requested_by: user.id,
    requested_by_name: user.full_name,
    requested_by_role: user.role,
    entity_type: entityType,
    action_type: actionType,
    target_id: targetId,
    summary,
    payload,
    previous_data: previousData,
    status: 'pending',
    reviewed_by: null,
    reviewed_by_name: null,
    review_note: '',
    created_at: new Date().toISOString(),
    reviewed_at: null
  };
  reqs.unshift(req);
  DB.set('approval_requests', reqs);
  logAudit('REQUEST_SUBMITTED', entityType, targetId, summary);
  updateBadges();
  toast('Submitted to Pending Approvals for Admin review.', 'warning');
}

function loadPending() {
  renderPendingTable();
}

function renderPendingTable() {
  const filter = document.getElementById('pending-status-filter')?.value || 'pending';
  const user = State.getUser();
  let reqs = DB.get('approval_requests');
  if (!isAdmin()) {
    reqs = reqs.filter(r => r.requested_by === user.id);
  }

  const pendCount = reqs.filter(r => r.status === 'pending').length;
  const appCount = reqs.filter(r => r.status === 'approved').length;
  const rejCount = reqs.filter(r => r.status === 'rejected').length;

  document.getElementById('pending-stats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Pending Review</div><div class="stat-value">${pendCount}</div></div>
    <div class="stat-card"><div class="stat-label">Approved</div><div class="stat-value">${appCount}</div></div>
    <div class="stat-card"><div class="stat-label">Rejected</div><div class="stat-value">${rejCount}</div></div>
  `;

  const visible = filter === 'all' ? reqs : reqs.filter(r => r.status === filter);
  document.getElementById('pending-table-body').innerHTML = visible.length
    ? visible.map(r => {
      const badgeCls = r.status === 'approved' ? 'badge-success' : (r.status === 'rejected' ? 'badge-danger' : 'badge-warning');
      const actionBtn = isAdmin() && r.status === 'pending'
        ? `<button class="btn btn-sm btn-primary" onclick="openReviewModal(${r.id})">Review</button>`
        : `<span style="font-size:0.78rem;color:var(--gray)">${r.review_note ? esc(r.review_note) : (r.reviewed_by_name ? 'By ' + esc(r.reviewed_by_name) : 'Awaiting Admin')}</span>`;
      return `<tr>
        <td>#${r.id}</td>
        <td><strong>${esc(r.requested_by_name)}</strong><br><span style="font-size:0.75rem;color:var(--gray)">${esc(r.requested_by_role)}</span></td>
        <td><span class="badge badge-info">${esc(r.entity_type)}</span></td>
        <td><code>${esc(r.action_type)}</code></td>
        <td>${esc(r.summary)}</td>
        <td>${formatDateShort(r.created_at)}</td>
        <td><span class="badge ${badgeCls}">${esc(r.status.toUpperCase())}</span></td>
        <td>${actionBtn}</td>
      </tr>`;
    }).join('')
    : '<tr><td colspan="8" style="text-align:center;color:var(--gray);padding:24px">No requests match this filter.</td></tr>';
}

function openReviewModal(reqId) {
  const req = DB.get('approval_requests').find(r => r.id === reqId);
  if (!req) return;
  document.getElementById('review-req-id').value = req.id;
  document.getElementById('review-note').value = '';
  document.getElementById('review-details').innerHTML = `
    <div><strong>Requested By:</strong> ${esc(req.requested_by_name)} (${esc(req.requested_by_role)})</div>
    <div><strong>Module / Action:</strong> ${esc(req.entity_type)} &rarr; <code>${esc(req.action_type)}</code></div>
    <div><strong>Summary:</strong> ${esc(req.summary)}</div>
    <div style="margin-top:8px"><strong>Payload Details:</strong></div>
    <pre style="white-space:pre-wrap;font-size:0.78rem;background:#fff;padding:8px;border-radius:6px;border:1px solid var(--border);margin-top:4px">${esc(JSON.stringify(req.payload, null, 2))}</pre>
  `;
  const receiving=req.requested_by_role==='Supplier';
  document.querySelector('#modal-review .btn-success').textContent=receiving?'Confirm receipt & add stock':'Approve & apply';
  if(receiving){
    const inv=DB.get('inventory').find(i=>i.id===req.target_id);
    byId('review-details').innerHTML=`<h3>${esc(req.summary)}</h3><p>From ${esc(req.requested_by_name)}</p><p>Delivery reference or ETA · ${esc(req.payload.note||'None')}</p><p>Sellable stock · ${inv?.quantity_in_stock??0} → ${(inv?.quantity_in_stock||0)+req.payload.add_qty}</p><strong>Confirm only after counting the delivered units.</strong>`;
  }
  openModal('modal-review');
}

async function processReview(decision) {
  if (!isAdmin()) return;
  const reqId = Number(document.getElementById('review-req-id').value);
  const note = document.getElementById('review-note').value.trim();
  const reqs = DB.get('approval_requests');
  const req = reqs.find(r => r.id === reqId);
  if (!req || req.status !== 'pending') return;

  if (decision === 'approved') {
    if(req.requested_by_role==='Supplier'){
      const p=req.payload,prod=DB.get('products').find(x=>x.id===p.product_id);
      const inv=DB.get('inventory').find(i=>i.id===p.inv_id && i.product_id===p.product_id);
      if(!inv||prod?.status!=='active'||prod.supplier_id!==p.supplier_id||!Number.isSafeInteger(p.add_qty)||p.add_qty<1)
        return toast('Product or supplier changed. Reject this delivery and request a new offer.','error');
    }
    if (req.payload?.movement && req.entity_type === "inventory") { if (!moveBoxes(req.payload)) return; } else applyApprovedRequest(req);
  }

  const admin = State.getUser();
  req.status = decision;
  req.reviewed_by = admin.id;
  req.reviewed_by_name = admin.full_name;
  req.review_note = note;
  req.reviewed_at = new Date().toISOString();
  DB.set('approval_requests', reqs);

  logAudit(`REQUEST_${decision.toUpperCase()}`, req.entity_type, req.target_id, req.summary);
  if(!await DB.flush())return;
  closeModal('modal-review');
  updateBadges();
  if (State.currentPage === 'pending') renderPendingTable();
  if (State.currentPage === 'dashboard') loadDashboard();
  toast(`Request #${req.id} ${decision}.`, decision === 'approved' ? 'success' : 'warning');
}

function applyApprovedRequest(req) {
  const p = req.payload;
  if (req.entity_type === 'product') {
    const products = DB.get('products');
    const inventory = DB.get('inventory');
    if (req.action_type === 'create') {
      const id = DB.nextId('products');
      products.push({
        id,
        barcode: p.barcode,
        product_name: p.product_name,
        category: p.category,
        unit_price: Number(p.unit_price),
        cost_price: Number(p.cost_price),
        avg_daily_demand: Number(p.avg_daily_demand),
        supplier_id: Number(p.supplier_id),
        image_url: p.image_url || '',
        status: 'active'
      });
      const sup = DB.get('suppliers').find(s => s.id === Number(p.supplier_id));
      const rop = ROP.calculate(p.avg_daily_demand, sup?.lead_time_days || 5, p.safety_stock || 10);
      inventory.push({
        id: DB.nextId('inventory'),
        product_id: id,
        quantity_in_stock: Number(p.initial_stock || 0),
        safety_stock: Number(p.safety_stock || 10),
        reorder_point: rop,
        last_updated: new Date().toISOString()
      });
      DB.set('products', products);
      DB.set('inventory', inventory);
    } else if (req.action_type === 'update') {
      const idx = products.findIndex(x => x.id === Number(req.target_id));
      if (idx !== -1) products[idx] = { ...products[idx], ...p };
      DB.set('products', products);
    } else if (req.action_type === 'deactivate' || req.action_type === 'restore') {
      const idx = products.findIndex(x => x.id === Number(req.target_id));
      if (idx !== -1) products[idx].status = req.action_type === 'restore' ? 'active' : 'inactive';
      DB.set('products', products);
    } else if (req.action_type === 'delete') {
      DB.set('products', products.filter(x => x.id !== Number(req.target_id)));
      DB.set('inventory', inventory.filter(i => i.product_id !== Number(req.target_id)));
    }
  } else if (req.entity_type === 'supplier') {
    const suppliers = DB.get('suppliers');
    if (req.action_type === 'create') {
      suppliers.push({ id: DB.nextId('suppliers'), ...p, status: 'active' });
      DB.set('suppliers', suppliers);
    } else if (req.action_type === 'update') {
      const idx = suppliers.findIndex(x => x.id === Number(req.target_id));
      if (idx !== -1) suppliers[idx] = { ...suppliers[idx], ...p };
      DB.set('suppliers', suppliers);
    } else if (req.action_type === 'deactivate' || req.action_type === 'restore') {
      const idx = suppliers.findIndex(x => x.id === Number(req.target_id));
      if (idx !== -1) suppliers[idx].status = req.action_type === 'restore' ? 'active' : 'inactive';
      DB.set('suppliers', suppliers);
    } else if (req.action_type === 'delete') {
      DB.set('suppliers', suppliers.filter(x => x.id !== Number(req.target_id)));
    }
  } else if (req.entity_type === 'inventory') {
    const inventory = DB.get('inventory');
    const inv = inventory.find(i => i.id === Number(p.inv_id));
    if (inv) {
      if (req.action_type === 'stock_in') {
        inv.quantity_in_stock += Number(p.add_qty);
      } else if (req.action_type === 'stock_adjust') {
        inv.quantity_in_stock = Number(p.new_qty);
        inv.safety_stock = Number(p.new_safety);
      }
      inv.last_updated = new Date().toISOString();
      DB.set('inventory', inventory);
    }
  }
  ROP.getAlerts();
}

// ========= INVENTORY =========
function loadInventory() {
  const user = State.getUser();
  document.getElementById('staff-ops-banner').classList.toggle('d-none', user.role !== 'Staff');
  renderInventoryTable();
}

function renderInventoryTable() {
  const search = (document.getElementById('inventory-search')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('inventory-status-filter')?.value || 'all';
  const inventory = DB.get('inventory');
  const products = DB.get('products');
  const suppliers = DB.get('suppliers');
  ROP.getAlerts();

  const activeRows = inventory.map(inv => {
    const prod = products.find(p => p.id === inv.product_id);
    if (!prod || prod.status !== 'active') return null;
    const sup = suppliers.find(s => s.id === prod.supplier_id);
    return { inv, prod, sup };
  }).filter(Boolean);

  const outCount = activeRows.filter(r => r.inv.quantity_in_stock === 0).length;
  const lowCount = activeRows.filter(r => r.inv.quantity_in_stock > 0 && r.inv.quantity_in_stock <= r.inv.reorder_point).length;
  const healthyCount = Math.max(0, activeRows.length - outCount - lowCount);
  const totalUnits = activeRows.reduce((a, r) => a + r.inv.quantity_in_stock, 0);

  const meter = document.getElementById('staff-health-meter');
  if (meter && activeRows.length) {
    const pctOk = Math.round((healthyCount / activeRows.length) * 100);
    const pctLow = Math.round((lowCount / activeRows.length) * 100);
    const pctOut = Math.max(0, 100 - pctOk - pctLow);
    meter.innerHTML = `
      <div class="staff-health-bar">
        <div class="health-seg-ok" style="width:${pctOk}%"></div>
        <div class="health-seg-low" style="width:${pctLow}%"></div>
        <div class="health-seg-out" style="width:${pctOut}%"></div>
      </div>
      <div class="staff-health-legend">
        <span>Healthy: ${healthyCount}</span>
        <span>Reorder: ${lowCount}</span>
        <span>Out of Stock: ${outCount}</span>
      </div>
    `;
  }

  document.getElementById('inventory-stats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Tracked SKUs</div><div class="stat-value">${activeRows.length}</div></div>
    <div class="stat-card"><div class="stat-label">Backup units</div><div class="stat-value">${activeRows.reduce((n,r)=>n+reserve(r.inv),0)}</div></div>
    <div class="stat-card"><div class="stat-label">Web / POS units</div><div class="stat-value">${totalUnits}</div></div>
    <div class="stat-card"><div class="stat-label">Low Stock Alerts</div><div class="stat-value">${lowCount}</div></div>
    <div class="stat-card"><div class="stat-label">Out of Stock</div><div class="stat-value">${outCount}</div></div>
  `;

  const filtered = activeRows.filter(({ inv, prod }) => {
    const matchQ = !search || prod.product_name.toLowerCase().includes(search) || prod.barcode.toLowerCase().includes(search);
    const isAlert = inv.quantity_in_stock <= inv.reorder_point;
    const matchS = statusFilter === 'all' || (statusFilter === 'alert' ? isAlert : !isAlert);
    return matchQ && matchS;
  });

  document.getElementById('inventory-table-body').innerHTML = filtered.map(({ inv, prod, sup }) => {
    const statusBadge = inv.quantity_in_stock === 0
      ? '<span class="badge badge-danger">Out of Stock</span>'
      : (inv.quantity_in_stock <= inv.reorder_point ? '<span class="badge badge-warning">Reorder Now</span>' : '<span class="badge badge-success">Healthy</span>');
    return `<tr>
      <td><strong>${esc(prod.product_name)}</strong><br><span style="font-size:0.75rem;color:var(--gray)">${esc(prod.barcode)}</span></td>
      <td>${esc(sup?.supplier_name || 'N/A')} (${sup?.lead_time_days || 5}d)</td>
      <td><strong>${inv.quantity_in_stock}</strong></td>
      <td>${inv.box_count||0} × ${inv.units_per_box||0} = ${reserve(inv)}<br><button class="btn btn-sm btn-outline" onclick="openBoxes(${inv.id})">Manage boxes</button></td><td>${inv.quantity_in_stock+reserve(inv)}</td><td>${inv.safety_stock}</td>
      <td><strong>${inv.reorder_point}</strong></td>
      <td>${statusBadge}</td>
      <td>
        <button class="btn btn-sm btn-primary" onclick="openStockIn(${inv.id}, ${prod.id})">Stock In</button>
        <button class="btn btn-sm btn-outline" onclick="openAdjust(${inv.id}, ${prod.id})">Adjust</button>
      </td>
    </tr>`;
  }).join('');
}

function openStockIn(invId, productId) {
  const inv = DB.get('inventory').find(i => i.id === invId);
  const prod = DB.get('products').find(p => p.id === productId);
  if (!inv || !prod) return;
  document.getElementById('stockin-inv-id').value = inv.id;
  document.getElementById('stockin-product-id').value = prod.id;
  document.getElementById('stockin-product-name').value = prod.product_name;
  document.getElementById('stockin-current').value = inv.quantity_in_stock;
  document.getElementById('stockin-qty').value = 20;
  document.getElementById('stockin-note').value = '';
  openModal('modal-stock-in');
}

function saveStockIn() {
  const invId = Number(document.getElementById('stockin-inv-id').value);
  const prodId = Number(document.getElementById('stockin-product-id').value);
  const addQty = Number(document.getElementById('stockin-qty').value);
  const note = document.getElementById('stockin-note').value.trim();
  if (addQty <= 0) { toast('Quantity must be greater than 0.', 'error'); return; }

  const prod = DB.get('products').find(p => p.id === prodId);
  const inventory = DB.get('inventory');
  const inv = inventory.find(i => i.id === invId);
  if (!inv || !prod) return;

  if (!isAdmin()) {
    submitApprovalRequest(
      'inventory',
      'stock_in',
      invId,
      `Stock In +${addQty} units for ${prod.product_name}`,
      { inv_id: invId, product_id: prodId, product_name: prod.product_name, add_qty: addQty, note },
      { quantity_in_stock: inv.quantity_in_stock }
    );
    closeModal('modal-stock-in');
    return;
  }

  inv.quantity_in_stock += addQty;
  inv.last_updated = new Date().toISOString();
  DB.set('inventory', inventory);
  logAudit('STOCK_IN', 'inventory', invId, `Added +${addQty} units to ${prod.product_name}`);
  closeModal('modal-stock-in');
  renderInventoryTable();
  updateBadges();
  toast(`Added ${addQty} units to ${prod.product_name}.`);
}

function openAdjust(invId, productId) {
  const inv = DB.get('inventory').find(i => i.id === invId);
  const prod = DB.get('products').find(p => p.id === productId);
  if (!inv || !prod) return;
  document.getElementById('adjust-inv-id').value = inv.id;
  document.getElementById('adjust-product-id').value = prod.id;
  document.getElementById('adjust-product-name').value = prod.product_name;
  document.getElementById('adjust-qty').value = inv.quantity_in_stock;
  document.getElementById('adjust-safety').value = inv.safety_stock;
  document.getElementById('adjust-reason').value = '';
  openModal('modal-adjust');
}

function saveAdjust() {
  const invId = Number(document.getElementById('adjust-inv-id').value);
  const prodId = Number(document.getElementById('adjust-product-id').value);
  const newQty = Number(document.getElementById('adjust-qty').value);
  const newSafety = Number(document.getElementById('adjust-safety').value);
  const reason = document.getElementById('adjust-reason').value.trim();

  const prod = DB.get('products').find(p => p.id === prodId);
  const inventory = DB.get('inventory');
  const inv = inventory.find(i => i.id === invId);
  if (!inv || !prod) return;

  if (!isAdmin()) {
    submitApprovalRequest(
      'inventory',
      'stock_adjust',
      invId,
      `Adjust ${prod.product_name} stock to ${newQty} (SS: ${newSafety})`,
      { inv_id: invId, product_id: prodId, product_name: prod.product_name, new_qty: newQty, new_safety: newSafety, reason },
      { quantity_in_stock: inv.quantity_in_stock, safety_stock: inv.safety_stock }
    );
    closeModal('modal-adjust');
    return;
  }

  inv.quantity_in_stock = newQty;
  inv.safety_stock = newSafety;
  inv.last_updated = new Date().toISOString();
  DB.set('inventory', inventory);
  logAudit('STOCK_ADJUST', 'inventory', invId, `Adjusted ${prod.product_name} to ${newQty} units`);
  closeModal('modal-adjust');
  renderInventoryTable();
  updateBadges();
  toast(`Updated stock levels for ${prod.product_name}.`);
}

// ========= PRODUCTS CRUD =========
function loadProducts() { renderProductsTable(); }

function renderProductsTable() {
  const search = (document.getElementById('product-search')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('product-status-filter')?.value || 'active';
  const products = DB.get('products');
  const suppliers = DB.get('suppliers');

  const filtered = products.filter(p => {
    const matchQ = !search || p.product_name.toLowerCase().includes(search) || p.barcode.toLowerCase().includes(search);
    const matchS = statusFilter === 'all' || p.status === statusFilter;
    return matchQ && matchS;
  });

  document.getElementById('products-table-body').innerHTML = filtered.map(p => {
    const sup = suppliers.find(s => s.id === p.supplier_id);
    const isAct = p.status === 'active';
    return `<tr>
      <td><code>${esc(p.barcode)}</code></td>
      <td>
        <div class="prod-cell">
          ${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.product_name)}" class="table-thumb" />` : ''}
          <strong>${esc(p.product_name)}</strong>
        </div>
      </td>
      <td>${esc(p.category)}</td>
      <td>${money(p.unit_price)}</td>
      <td>${p.avg_daily_demand}/day</td>
      <td>${esc(sup?.supplier_name || 'N/A')}</td>
      <td><span class="badge ${isAct ? 'badge-success' : 'badge-gray'}">${esc(p.status)}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editProduct(${p.id})">Edit</button>
        ${isAct
          ? `<button class="btn btn-sm btn-warning" onclick="toggleProductStatus(${p.id}, 'inactive')">Archive</button>`
          : `<button class="btn btn-sm btn-success" onclick="toggleProductStatus(${p.id}, 'active')">Restore</button>
             <button class="btn btn-sm btn-danger" onclick="permanentDeleteProduct(${p.id})">Delete</button>`}
      </td>
    </tr>`;
  }).join('');
}

function populateSupplierDropdown(selectId, selectedId = null) {
  const sups = DB.get('suppliers').filter(s => s.status === 'active');
  const sel = document.getElementById(selectId);
  sel.innerHTML = sups.map(s => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>${esc(s.supplier_name)}</option>`).join('');
}

function openAddProduct() {
  document.getElementById('modal-product-title').textContent = 'Add Product';
  document.getElementById('prod-id').value = '';
  document.getElementById('prod-barcode').value = '';
  document.getElementById('prod-name').value = '';
  document.getElementById('prod-price').value = '';
  document.getElementById('prod-cost').value = '';
  document.getElementById('prod-demand').value = '10';
  document.getElementById('prod-init-stock').value = '50';
  document.getElementById('prod-safety').value = '10';
  document.getElementById('prod-initial-stock-row').classList.remove('d-none');
  setUploadedImagePreview('product', '');
  populateSupplierDropdown('prod-supplier');
  openModal('modal-product');
}

function editProduct(id) {
  const p = DB.get('products').find(x => x.id === id);
  if (!p) return;
  document.getElementById('modal-product-title').textContent = 'Edit Product';
  document.getElementById('prod-id').value = p.id;
  document.getElementById('prod-barcode').value = p.barcode;
  document.getElementById('prod-category').value = p.category;
  document.getElementById('prod-name').value = p.product_name;
  document.getElementById('prod-price').value = p.unit_price;
  document.getElementById('prod-cost').value = p.cost_price;
  document.getElementById('prod-demand').value = p.avg_daily_demand;
  document.getElementById('prod-initial-stock-row').classList.add('d-none');
  setUploadedImagePreview('product', p.image_url || '');
  populateSupplierDropdown('prod-supplier', p.supplier_id);
  openModal('modal-product');
}

function saveProduct() {
  const id = document.getElementById('prod-id').value;
  const payload = {
    barcode: document.getElementById('prod-barcode').value.trim(),
    category: document.getElementById('prod-category').value,
    product_name: document.getElementById('prod-name').value.trim(),
    unit_price: Number(document.getElementById('prod-price').value),
    cost_price: Number(document.getElementById('prod-cost').value || 0),
    avg_daily_demand: Number(document.getElementById('prod-demand').value || 0),
    supplier_id: Number(document.getElementById('prod-supplier').value),
    image_url: State.tempProductImage || ''
  };
  if (!payload.barcode || !payload.product_name || payload.unit_price <= 0) {
    toast('Barcode, product name, and valid price are required.', 'error');
    return;
  }

  if (!isAdmin()) {
    if (id) {
      const prev = DB.get('products').find(x => x.id === Number(id));
      submitApprovalRequest('product', 'update', Number(id), `Update product: ${payload.product_name}`, payload, prev);
    } else {
      payload.initial_stock = Number(document.getElementById('prod-init-stock').value || 0);
      payload.safety_stock = Number(document.getElementById('prod-safety').value || 10);
      submitApprovalRequest('product', 'create', null, `Add new product: ${payload.product_name} (${money(payload.unit_price)})`, payload);
    }
    closeModal('modal-product');
    return;
  }

  const products = DB.get('products');
  if (id) {
    const idx = products.findIndex(x => x.id === Number(id));
    if (idx !== -1) products[idx] = { ...products[idx], ...payload };
    DB.set('products', products);
    logAudit('PRODUCT_UPDATE', 'product', id, `Updated ${payload.product_name}`);
    toast('Product updated.');
  } else {
    const newId = DB.nextId('products');
    products.push({ id: newId, ...payload, status: 'active' });
    DB.set('products', products);

    const initStock = Number(document.getElementById('prod-init-stock').value || 0);
    const safety = Number(document.getElementById('prod-safety').value || 10);
    const sup = DB.get('suppliers').find(s => s.id === payload.supplier_id);
    const rop = ROP.calculate(payload.avg_daily_demand, sup?.lead_time_days || 5, safety);
    const inventory = DB.get('inventory');
    inventory.push({ id: DB.nextId('inventory'), product_id: newId, quantity_in_stock: initStock, safety_stock: safety, reorder_point: rop, last_updated: new Date().toISOString() });
    DB.set('inventory', inventory);
    logAudit('PRODUCT_CREATE', 'product', newId, `Created ${payload.product_name}`);
    toast('Product added.');
  }
  closeModal('modal-product');
  renderProductsTable();
  if (State.currentPage === 'profile') renderProfileHub();
  updateBadges();
}

function toggleProductStatus(id, nextStatus) {
  const products = DB.get('products');
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  const action = nextStatus === 'active' ? 'restore' : 'deactivate';
  if (!isAdmin()) {
    submitApprovalRequest('product', action, id, `${action === 'restore' ? 'Restore' : 'Archive'} product: ${prod.product_name}`, { status: nextStatus });
    return;
  }
  prod.status = nextStatus;
  DB.set('products', products);
  logAudit(`PRODUCT_${action.toUpperCase()}`, 'product', id, prod.product_name);
  renderProductsTable();
  if (State.currentPage === 'profile') renderProfileHub();
  updateBadges();
  toast(`Product ${action}d.`);
}

function permanentDeleteProduct(id) {
  const prod = DB.get('products').find(p => p.id === id);
  if (!prod) return;
  if (!window.confirm(`Permanently delete "${prod.product_name}"? This cannot be undone.`)) return;
  if (!isAdmin()) {
    submitApprovalRequest('product', 'delete', id, `Permanently delete product: ${prod.product_name}`, { id });
    return;
  }
  DB.set('products', DB.get('products').filter(p => p.id !== id));
  DB.set('inventory', DB.get('inventory').filter(i => i.product_id !== id));
  logAudit('PRODUCT_DELETE', 'product', id, `Deleted ${prod.product_name}`);
  renderProductsTable();
  if (State.currentPage === 'profile') renderProfileHub();
  updateBadges();
  toast('Product permanently deleted.');
}

// ========= SUPPLIERS CRUD =========
function loadSuppliers() { renderSuppliersTable(); }

function renderSuppliersTable() {
  const search = (document.getElementById('supplier-search')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('supplier-status-filter')?.value || 'active';
  const sups = DB.get('suppliers').filter(s => {
    const matchQ = !search || s.supplier_name.toLowerCase().includes(search) || (s.contact_person || '').toLowerCase().includes(search);
    const matchS = statusFilter === 'all' || s.status === statusFilter;
    return matchQ && matchS;
  });

  document.getElementById('suppliers-table-body').innerHTML = sups.map(s => {
    const isAct = s.status === 'active';
    return `<tr>
      <td><strong>${esc(s.supplier_name)}</strong></td>
      <td>${esc(s.contact_person)}</td>
      <td>${esc(s.phone)}</td>
      <td>${esc(s.email)}</td>
      <td>${s.lead_time_days} days</td>
      <td><span class="badge ${isAct ? 'badge-success' : 'badge-gray'}">${esc(s.status)}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editSupplier(${s.id})">Edit</button>
        ${isAct
          ? `<button class="btn btn-sm btn-warning" onclick="toggleSupplierStatus(${s.id}, 'inactive')">Archive</button>`
          : `<button class="btn btn-sm btn-success" onclick="toggleSupplierStatus(${s.id}, 'active')">Restore</button>
             <button class="btn btn-sm btn-danger" onclick="permanentDeleteSupplier(${s.id})">Delete</button>`}
      </td>
    </tr>`;
  }).join('');
}

function openAddSupplier() {
  document.getElementById('modal-supplier-title').textContent = 'Add Supplier';
  ['sup-id', 'sup-name', 'sup-contact', 'sup-phone', 'sup-email', 'sup-address'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('sup-lead').value = '5';
  openModal('modal-supplier');
}

function editSupplier(id) {
  const s = DB.get('suppliers').find(x => x.id === id);
  if (!s) return;
  document.getElementById('modal-supplier-title').textContent = 'Edit Supplier';
  document.getElementById('sup-id').value = s.id;
  document.getElementById('sup-name').value = s.supplier_name;
  document.getElementById('sup-contact').value = s.contact_person || '';
  document.getElementById('sup-lead').value = s.lead_time_days;
  document.getElementById('sup-phone').value = s.phone || '';
  document.getElementById('sup-email').value = s.email || '';
  document.getElementById('sup-address').value = s.address || '';
  openModal('modal-supplier');
}

function saveSupplier() {
  const id = document.getElementById('sup-id').value;
  const payload = {
    supplier_name: document.getElementById('sup-name').value.trim(),
    contact_person: document.getElementById('sup-contact').value.trim(),
    lead_time_days: Number(document.getElementById('sup-lead').value || 5),
    phone: document.getElementById('sup-phone').value.trim(),
    email: document.getElementById('sup-email').value.trim(),
    address: document.getElementById('sup-address').value.trim()
  };
  if (!payload.supplier_name) { toast('Supplier name is required.', 'error'); return; }

  if (!isAdmin()) {
    if (id) {
      const prev = DB.get('suppliers').find(x => x.id === Number(id));
      submitApprovalRequest('supplier', 'update', Number(id), `Update supplier: ${payload.supplier_name}`, payload, prev);
    } else {
      submitApprovalRequest('supplier', 'create', null, `Add new supplier: ${payload.supplier_name}`, payload);
    }
    closeModal('modal-supplier');
    return;
  }

  const sups = DB.get('suppliers');
  if (id) {
    const idx = sups.findIndex(x => x.id === Number(id));
    if (idx !== -1) sups[idx] = { ...sups[idx], ...payload };
    DB.set('suppliers', sups);
    toast('Supplier updated.');
  } else {
    sups.push({ id: DB.nextId('suppliers'), ...payload, status: 'active' });
    DB.set('suppliers', sups);
    toast('Supplier added.');
  }
  ROP.getAlerts();
  closeModal('modal-supplier');
  renderSuppliersTable();
  if (State.currentPage === 'profile') renderProfileHub();
}

function toggleSupplierStatus(id, nextStatus) {
  const sups = DB.get('suppliers');
  const sup = sups.find(s => s.id === id);
  if (!sup) return;
  const action = nextStatus === 'active' ? 'restore' : 'deactivate';
  if (!isAdmin()) {
    submitApprovalRequest('supplier', action, id, `${action === 'restore' ? 'Restore' : 'Archive'} supplier: ${sup.supplier_name}`, { status: nextStatus });
    return;
  }
  sup.status = nextStatus;
  DB.set('suppliers', sups);
  renderSuppliersTable();
  if (State.currentPage === 'profile') renderProfileHub();
  toast(`Supplier ${action}d.`);
}

function permanentDeleteSupplier(id) {
  const sup = DB.get('suppliers').find(s => s.id === id);
  if (!sup) return;
  if (!window.confirm(`Permanently delete supplier "${sup.supplier_name}"?`)) return;
  if (!isAdmin()) {
    submitApprovalRequest('supplier', 'delete', id, `Permanently delete supplier: ${sup.supplier_name}`, { id });
    return;
  }
  DB.set('suppliers', DB.get('suppliers').filter(s => s.id !== id));
  renderSuppliersTable();
  if (State.currentPage === 'profile') renderProfileHub();
  toast('Supplier permanently deleted.');
}

// ========= STAFF CRUD (ADMIN ONLY) =========
function loadStaff() { renderStaffTable(); }

function renderStaffTable() {
  const search = (document.getElementById('staff-search')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('staff-status-filter')?.value || 'active';
  const users = DB.get('users').filter(u => {
    const matchQ = !search || u.full_name.toLowerCase().includes(search) || u.username.toLowerCase().includes(search);
    const matchS = statusFilter === 'all' || u.status === statusFilter;
    return matchQ && matchS;
  });

  document.getElementById('staff-table-body').innerHTML = users.map(u => {
    const isAct = u.status === 'active';
    const isSelf = u.id === State.currentUserId;
    return `<tr>
      <td>
        <div class="prod-cell">
          ${u.avatar_url ? `<img src="${esc(u.avatar_url)}" alt="${esc(u.full_name)}" class="table-avatar" />` : `<span class="table-avatar-init">${esc(u.full_name.charAt(0).toUpperCase())}</span>`}
          <strong>${esc(u.full_name)}</strong>
        </div>
      </td>
      <td><code>${esc(u.username)}</code></td>
      <td><span class="badge badge-info">${esc(u.role)}</span></td>
      <td>${esc(u.email)}</td>
      <td>${esc(u.phone || '—')}</td>
      <td><span class="badge ${isAct ? 'badge-success' : 'badge-gray'}">${esc(u.status)}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editStaff(${u.id})">Edit</button>
        ${!isSelf ? (isAct
          ? `<button class="btn btn-sm btn-warning" onclick="toggleStaffStatus(${u.id}, 'inactive')">Deactivate</button>`
          : `<button class="btn btn-sm btn-success" onclick="toggleStaffStatus(${u.id}, 'active')">Restore</button>
             <button class="btn btn-sm btn-danger" onclick="permanentDeleteStaff(${u.id})">Delete</button>`) : ''}
      </td>
    </tr>`;
  }).join('');
}

function openAddStaff() {
  document.getElementById('modal-staff-title').textContent = 'Add Staff Member';
  ['staff-id', 'staff-fullname', 'staff-username', 'staff-password', 'staff-email', 'staff-phone'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('staff-role').value = 'Cashier';
  setUploadedImagePreview('staff', '');
  company(Number(document.getElementById('staff-id').value)); openModal('modal-staff');
}

function editStaff(id) {
  const u = DB.get('users').find(x => x.id === id);
  if (!u) return;
  document.getElementById('modal-staff-title').textContent = 'Edit Staff Member';
  document.getElementById('staff-id').value = u.id;
  document.getElementById('staff-fullname').value = u.full_name;
  document.getElementById('staff-role').value = u.role;
  document.getElementById('staff-username').value = u.username;
  document.getElementById('staff-password').value = '';
  document.getElementById('staff-email').value = u.email;
  document.getElementById('staff-phone').value = u.phone || '';
  setUploadedImagePreview('staff', u.avatar_url || '');
  company(Number(document.getElementById('staff-id').value)); openModal('modal-staff');
}

function saveStaff() {
  if (!isAdmin()) { toast('Only Administrator can manage staff.', 'error'); return; }
  const id = document.getElementById('staff-id').value;
  const full_name = document.getElementById('staff-fullname').value.trim();
  const role = document.getElementById('staff-role').value;
  const supplier_id = role==='Supplier' ? Number(document.getElementById('companyId').value) : null;
  if(role==='Supplier' && !supplier_id) return toast('Choose an active company','error');
  const username = document.getElementById('staff-username').value.trim();
  const password = document.getElementById('staff-password').value;
  const email = document.getElementById('staff-email').value.trim();
  const phone = document.getElementById('staff-phone').value.trim();
  const avatar_url = State.tempStaffAvatar || '';

  if (!full_name || !username || !email) { toast('Name, username, and email are required.', 'error'); return; }
  const users = DB.get('users');
  if (id) {
    const idx = users.findIndex(u => u.id === Number(id));
    if (idx !== -1) {
      users[idx] = { ...users[idx], full_name, supplier_id, role, username, email, phone, avatar_url };
      if (password) users[idx].password_hash = password;
    }
    toast('Staff updated.');
  } else {
    if (!password) { toast('Password is required for new staff.', 'error'); return; }
    users.push({ id: DB.nextId('users'), username, password_hash: password, full_name, email, phone, supplier_id, role, avatar_url, status: 'active', created_at: new Date().toISOString() });
    toast('Staff added.');
  }
  DB.set('users', users);
  closeModal('modal-staff');
  buildSidebar();
  renderStaffTable();
  if (State.currentPage === 'profile') loadProfile();
}

function toggleStaffStatus(id, nextStatus) {
  if (!isAdmin() || id === State.currentUserId) return;
  const users = DB.get('users');
  const u = users.find(x => x.id === id);
  if (!u) return;
  u.status = nextStatus;
  DB.set('users', users);
  renderStaffTable();
  if (State.currentPage === 'profile') renderProfileHub();
  toast(`Staff account ${nextStatus === 'active' ? 'restored' : 'deactivated'}.`);
}

function permanentDeleteStaff(id) {
  if (!isAdmin() || id === State.currentUserId) return;
  const u = DB.get('users').find(x => x.id === id);
  if (!u || !window.confirm(`Permanently delete staff "${u.full_name}"?`)) return;
  DB.set('users', DB.get('users').filter(x => x.id !== id));
  renderStaffTable();
  if (State.currentPage === 'profile') renderProfileHub();
  toast('Staff account deleted.');
}

// ========= REPORTS & CSV =========
function loadReports() { generateSalesReport(); }

function getFilteredSales(period) {
  const user = State.getUser();
  let sales = DB.get('sales');
  if (user.role === 'Cashier') {
    sales = sales.filter(s => s.user_id === user.id);
  }
  const now = new Date();
  return sales.filter(s => {
    const d = new Date(s.sale_date);
    if (period === 'today') return s.sale_date.slice(0, 10) === now.toISOString().slice(0, 10);
    if (period === '7days') return (now - d) <= 7 * 86400000;
    if (period === '30days') return (now - d) <= 30 * 86400000;
    return true;
  });
}

function generateSalesReport() {
  const period = document.getElementById('report-period')?.value || '7days';
  const sales = getFilteredSales(period);
  const saleIds = new Set(sales.map(s => s.id));
  const items = DB.get('sale_items').filter(i => saleIds.has(i.sale_id));
  const products = DB.get('products');
  const users = DB.get('users');

  const totalRev = sales.reduce((a, b) => a + Number(b.total_amount), 0);
  const totalUnits = items.reduce((a, b) => a + Number(b.quantity), 0);
  const avgTx = sales.length ? totalRev / sales.length : 0;

  document.getElementById('report-stats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Revenue</div><div class="stat-value">${money(totalRev)}</div></div>
    <div class="stat-card"><div class="stat-label">Transactions</div><div class="stat-value">${sales.length}</div></div>
    <div class="stat-card"><div class="stat-label">Units Sold</div><div class="stat-value">${totalUnits}</div></div>
    <div class="stat-card"><div class="stat-label">Avg Ticket</div><div class="stat-value">${money(avgTx)}</div></div>
  `;

  // Category breakdown
  const catMap = {};
  items.forEach(i => {
    const prod = products.find(p => p.id === i.product_id);
    const cat = prod?.category || 'Other';
    catMap[cat] = (catMap[cat] || 0) + Number(i.subtotal);
  });
  const maxCat = Math.max(...Object.values(catMap), 1);
  document.getElementById('report-category-chart').innerHTML = Object.keys(catMap).length
    ? Object.entries(catMap).map(([cat, val]) => `
      <div class="bar-row">
        <span>${esc(cat)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val / maxCat) * 100)}%"></div></div>
        <strong style="text-align:right">${money(val)}</strong>
      </div>`).join('')
    : '<p style="color:var(--gray);font-size:0.85rem">No sales data for this period.</p>';

  // Payment breakdown
  const payMap = {};
  sales.forEach(s => { payMap[s.payment_method] = (payMap[s.payment_method] || 0) + Number(s.total_amount); });
  const maxPay = Math.max(...Object.values(payMap), 1);
  document.getElementById('report-payment-chart').innerHTML = Object.keys(payMap).length
    ? Object.entries(payMap).map(([m, val]) => `
      <div class="bar-row">
        <span>${esc(m)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val / maxPay) * 100)}%;background:#10b981"></div></div>
        <strong style="text-align:right">${money(val)}</strong>
      </div>`).join('')
    : '<p style="color:var(--gray);font-size:0.85rem">No transactions for this period.</p>';

  document.getElementById('report-sales-body').innerHTML = sales.slice().reverse().map(s => {
    const u = users.find(x => x.id === s.user_id);
    const txItems = items.filter(i => i.sale_id === s.id);
    const count = txItems.reduce((a, b) => a + b.quantity, 0);
    return `<tr>
      <td><strong>${esc(s.receipt_no)}</strong> ${s.order_source === 'Online' ? '<span class="badge badge-info">Online</span>' : ''}</td>
      <td>${formatDate(s.sale_date)}</td>
      <td>${esc(u?.full_name || 'Cashier')}</td>
      <td>${esc(s.payment_method)}</td>
      <td>${count}</td>
      <td><strong>${money(s.total_amount)}</strong></td>
      <td><button class="btn btn-sm btn-outline" onclick="reprintReceipt(${s.id})">Receipt</button></td>
    </tr>`;
  }).join('');
}

function reprintReceipt(saleId) {
  const sale = DB.get('sales').find(s => s.id === saleId);
  const items = DB.get('sale_items').filter(i => i.sale_id === saleId);
  if (sale) showReceiptModal(sale, items);
}

function exportSalesCSV() {
  const period = document.getElementById('report-period')?.value || '7days';
  const sales = getFilteredSales(period);
  const users = DB.get('users');
  const rows = [['Receipt No', 'Date', 'Cashier', 'Payment Method', 'Total Amount']];
  sales.forEach(s => {
    const u = users.find(x => x.id === s.user_id)?.full_name || 'Cashier';
    rows.push([s.receipt_no, s.sale_date, u, s.payment_method, Number(s.total_amount).toFixed(2)]);
  });
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `retailpro_sales_${period}.csv`;
  a.click();
  toast('Sales CSV exported.');
}

// ========= PROFILE & OWNER/ADMIN QUICK-MANAGE HUB =========
function loadProfile() {
  const u = State.getUser();
  if (!u) return;
  document.getElementById('profile-avatar-text').innerHTML = renderUserAvatarContent(u);
  document.getElementById('profile-name').textContent = u.full_name;
  document.getElementById('profile-email').textContent = u.email;
  document.getElementById('profile-role').textContent = u.role;
  document.getElementById('profile-username').textContent = u.username;
  document.getElementById('profile-since').textContent = formatDateShort(u.created_at);
  document.getElementById('profile-phone').textContent = u.phone || '—';

  setUploadedImagePreview('profile', u.avatar_url || '');
  document.getElementById('edit-full-name').value = u.full_name;
  document.getElementById('edit-email').value = u.email;
  document.getElementById('edit-phone').value = u.phone || '';
  document.getElementById('edit-new-password').value = '';
  document.getElementById('edit-confirm-password').value = '';

  const hub = document.getElementById('admin-profile-hub');
  if (isAdmin()) {
    hub.classList.remove('d-none');
    renderProfileHub();
  } else {
    hub.classList.add('d-none');
  }
}

function saveProfile() {
  const full_name = document.getElementById('edit-full-name').value.trim();
  const email = document.getElementById('edit-email').value.trim();
  const phone = document.getElementById('edit-phone').value.trim();
  const np = document.getElementById('edit-new-password').value;
  const cp = document.getElementById('edit-confirm-password').value;
  const avatar_url = State.tempProfileAvatar || '';

  if (!full_name || !email) { toast('Full name and email are required.', 'error'); return; }
  if (np && np !== cp) { toast('New passwords do not match.', 'error'); return; }

  const users = DB.get('users');
  const idx = users.findIndex(u => u.id === State.currentUserId);
  if (idx !== -1) {
    users[idx] = { ...users[idx], full_name, email, phone, avatar_url };
    if (np) users[idx].password_hash = np;
    DB.set('users', users);
  }
  buildSidebar();
  loadProfile();
  toast('Profile updated successfully.');
}

function switchProfileTab(tab) {
  State.profileTab = tab;
  document.querySelectorAll('.profile-tabs .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  renderProfileHub();
}

function profileHubAdd() {
  if (State.profileTab === 'staff') openAddStaff();
  else if (State.profileTab === 'products') openAddProduct();
  else if (State.profileTab === 'suppliers') openAddSupplier();
}

function renderProfileHub() {
  if (!isAdmin()) return;
  const q = (document.getElementById('profile-hub-search')?.value || '').trim().toLowerCase();
  const thead = document.getElementById('profile-hub-thead');
  const tbody = document.getElementById('profile-hub-tbody');
  const addBtn = document.getElementById('profile-hub-add-btn');

  if (State.profileTab === 'staff') {
    addBtn.textContent = '+ Add Staff';
    thead.innerHTML = '<tr><th>Full Name</th><th>Username</th><th>Role</th><th>Status</th><th>Actions</th></tr>';
    const rows = DB.get('users').filter(u => !q || u.full_name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q));
    tbody.innerHTML = rows.map(u => `<tr>
      <td>
        <div class="prod-cell">
          ${u.avatar_url ? `<img src="${esc(u.avatar_url)}" alt="${esc(u.full_name)}" class="table-avatar" />` : `<span class="table-avatar-init">${esc(u.full_name.charAt(0).toUpperCase())}</span>`}
          <strong>${esc(u.full_name)}</strong>
        </div>
      </td>
      <td><code>${esc(u.username)}</code></td>
      <td><span class="badge badge-info">${esc(u.role)}</span></td>
      <td><span class="badge ${u.status === 'active' ? 'badge-success' : 'badge-gray'}">${esc(u.status)}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editStaff(${u.id})">Edit</button>
        ${u.id !== State.currentUserId ? (u.status === 'active'
          ? `<button class="btn btn-sm btn-warning" onclick="toggleStaffStatus(${u.id}, 'inactive')">Deactivate</button>`
          : `<button class="btn btn-sm btn-success" onclick="toggleStaffStatus(${u.id}, 'active')">Restore</button>`) +
          ` <button class="btn btn-sm btn-danger" onclick="permanentDeleteStaff(${u.id})">Delete</button>` : ''}
      </td>
    </tr>`).join('');
  } else if (State.profileTab === 'products') {
    addBtn.textContent = '+ Add Product';
    thead.innerHTML = '<tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr>';
    const rows = DB.get('products').filter(p => !q || p.product_name.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q));
    tbody.innerHTML = rows.map(p => `<tr>
      <td>
        <div class="prod-cell">
          ${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.product_name)}" class="table-thumb" />` : ''}
          <strong>${esc(p.product_name)}</strong>
        </div>
      </td>
      <td>${esc(p.category)}</td>
      <td>${money(p.unit_price)}</td>
      <td><span class="badge ${p.status === 'active' ? 'badge-success' : 'badge-gray'}">${esc(p.status)}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editProduct(${p.id})">Edit</button>
        ${p.status === 'active'
          ? `<button class="btn btn-sm btn-warning" onclick="toggleProductStatus(${p.id}, 'inactive')">Archive</button>`
          : `<button class="btn btn-sm btn-success" onclick="toggleProductStatus(${p.id}, 'active')">Restore</button>`}
        <button class="btn btn-sm btn-danger" onclick="permanentDeleteProduct(${p.id})">Delete</button>
      </td>
    </tr>`).join('');
  } else {
    addBtn.textContent = '+ Add Supplier';
    thead.innerHTML = '<tr><th>Supplier</th><th>Contact</th><th>Lead Time</th><th>Status</th><th>Actions</th></tr>';
    const rows = DB.get('suppliers').filter(s => !q || s.supplier_name.toLowerCase().includes(q));
    tbody.innerHTML = rows.map(s => `<tr>
      <td><strong>${esc(s.supplier_name)}</strong></td>
      <td>${esc(s.contact_person)}</td>
      <td>${s.lead_time_days} days</td>
      <td><span class="badge ${s.status === 'active' ? 'badge-success' : 'badge-gray'}">${esc(s.status)}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editSupplier(${s.id})">Edit</button>
        ${s.status === 'active'
          ? `<button class="btn btn-sm btn-warning" onclick="toggleSupplierStatus(${s.id}, 'inactive')">Archive</button>`
          : `<button class="btn btn-sm btn-success" onclick="toggleSupplierStatus(${s.id}, 'active')">Restore</button>`}
        <button class="btn btn-sm btn-danger" onclick="permanentDeleteSupplier(${s.id})">Delete</button>
      </td>
    </tr>`).join('');
  }
}

// ========= ONLINE ORDERS (ADMIN & CASHIER) =========
function loadOnlineOrders() {
  renderOnlineOrdersTable();
}

function getOnlineStatusBadge(status) {
  const map = { pending: 'badge-warning', preparing: 'badge-info', ready: 'badge-info', completed: 'badge-success', cancelled: 'badge-danger' };
  return `<span class="badge ${map[status] || 'badge-gray'}">${esc((status || 'pending').toUpperCase())}</span>`;
}

function renderOnlineOrdersTable() {
  const search = (document.getElementById('online-orders-search')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('online-orders-status-filter')?.value || 'active';
  const orders = DB.get('online_orders').slice().sort((a, b) => b.id - a.id);

  const pend = orders.filter(o => o.status === 'pending').length;
  const prep = orders.filter(o => o.status === 'preparing').length;
  const ready = orders.filter(o => o.status === 'ready').length;
  const compRev = orders.filter(o => o.status === 'completed').reduce((a, b) => a + Number(b.total_amount || 0), 0);

  document.getElementById('online-orders-stats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Pending Orders</div><div class="stat-value">${pend}</div></div>
    <div class="stat-card"><div class="stat-label">Preparing</div><div class="stat-value">${prep}</div></div>
    <div class="stat-card"><div class="stat-label">Ready for Release</div><div class="stat-value">${ready}</div></div>
    <div class="stat-card"><div class="stat-label">Completed Online Sales</div><div class="stat-value">${money(compRev)}</div></div>
  `;

  const filtered = orders.filter(o => {
    const matchQ = !search ||
      (o.order_no || '').toLowerCase().includes(search) ||
      (o.customer_name || '').toLowerCase().includes(search) ||
      (o.customer_phone || '').toLowerCase().includes(search);
    const matchS = statusFilter === 'all'
      || (statusFilter === 'active' ? ['pending', 'preparing', 'ready'].includes(o.status) : o.status === statusFilter);
    return matchQ && matchS;
  });

  document.getElementById('online-orders-table-body').innerHTML = filtered.length
    ? filtered.map(o => {
      const items = Array.isArray(o.items) ? o.items : [];
      const unitCount = items.reduce((a, i) => a + Number(i.quantity || 0), 0);
      const preview = items.slice(0, 2).map(i => `${i.quantity}x ${i.product_name}`).join(', ') + (items.length > 2 ? ` +${items.length - 2} more` : '');
      const actions = [];
      actions.push(`<button class="btn btn-sm btn-outline" onclick="openOnlineOrderModal(${o.id})">Details</button>`);
      if (o.status === 'pending') {
        actions.push(`<button class="btn btn-sm btn-primary" onclick="processOnlineOrder(${o.id}, 'preparing')">Prepare</button>`);
      } else if (o.status === 'preparing') {
        actions.push(`<button class="btn btn-sm btn-primary" onclick="processOnlineOrder(${o.id}, 'ready')">Mark Ready</button>`);
      } else if (o.status === 'ready') {
        actions.push(`<button class="btn btn-sm btn-success" onclick="processOnlineOrder(${o.id}, 'completed')">Complete &amp; Receipt</button>`);
      } else if (o.status === 'completed' && o.sale_id) {
        actions.push(`<button class="btn btn-sm btn-outline" onclick="reprintReceipt(${o.sale_id})">Receipt</button>`);
      }
      return `<tr>
        <td><strong>${esc(o.order_no)}</strong><br><span style="font-size:0.75rem;color:var(--gray)">${formatDateShort(o.created_at)}</span></td>
        <td><strong>${esc(o.customer_name)}</strong><br><span style="font-size:0.75rem;color:var(--gray)">${esc(o.customer_phone)}</span></td>
        <td><span class="badge badge-info">${esc(o.fulfillment_type)}</span>${o.delivery_address ? `<br><span style="font-size:0.75rem;color:var(--gray)">${esc(o.delivery_address)}</span>` : ''}</td>
        <td><strong>${unitCount} units</strong><br><span style="font-size:0.75rem;color:var(--gray)">${esc(preview)}</span></td>
        <td>${esc(o.payment_method)}</td>
        <td><strong>${money(o.total_amount)}</strong></td>
        <td>${getOnlineStatusBadge(o.status)}</td>
        <td><div style="display:flex;gap:6px;flex-wrap:wrap">${actions.join('')}</div></td>
      </tr>`;
    }).join('')
    : '<tr><td colspan="8" style="text-align:center;color:var(--gray);padding:24px">No online orders match this filter.</td></tr>';
}

function openOnlineOrderModal(orderId) {
  const o = DB.get('online_orders').find(x => x.id === orderId);
  if (!o) return;
  document.getElementById('modal-online-order-title').textContent = `Order ${o.order_no}`;
  const items = Array.isArray(o.items) ? o.items : [];
  document.getElementById('online-order-details').innerHTML = `
    <div class="review-details-box" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <strong>${esc(o.customer_name)}</strong>
        ${getOnlineStatusBadge(o.status)}
      </div>
      <div>Phone: <strong>${esc(o.customer_phone)}</strong></div>
      <div>Fulfillment: <strong>${esc(o.fulfillment_type)}</strong>${o.delivery_address ? ` — ${esc(o.delivery_address)}` : ''}</div>
      <div>Payment: <strong>${esc(o.payment_method)}</strong></div>
      <div>Placed: ${formatDate(o.created_at)}</div>
      ${o.notes ? `<div>Notes: <em>${esc(o.notes)}</em></div>` : ''}
    </div>
    <table class="table">
      <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
      <tbody>
        ${items.map(i => `<tr>
          <td>${esc(i.product_name)}</td>
          <td>${i.quantity}</td>
          <td>${money(i.unit_price)}</td>
          <td><strong>${money(i.subtotal)}</strong></td>
        </tr>`).join('')}
      </tbody>
    </table>
    <div style="text-align:right;font-size:1.05rem;font-weight:800;margin-top:10px;color:var(--primary)">
      Total: ${money(o.total_amount)}
    </div>
  `;

  const btns = [`<button class="btn btn-outline" onclick="closeModal('modal-online-order')">Close</button>`];
  if (!['completed', 'cancelled'].includes(o.status)) {
    btns.push(`<button class="btn btn-danger" onclick="processOnlineOrder(${o.id}, 'cancelled')">Cancel &amp; Restock</button>`);
    if (o.status === 'pending') {
      btns.push(`<button class="btn btn-primary" onclick="processOnlineOrder(${o.id}, 'preparing')">Start Preparing</button>`);
    }
    if (o.status !== 'ready') {
      btns.push(`<button class="btn btn-primary" onclick="processOnlineOrder(${o.id}, 'ready')">Mark Ready</button>`);
    }
    btns.push(`<button class="btn btn-success" onclick="processOnlineOrder(${o.id}, 'completed')">Complete &amp; Receipt</button>`);
  } else if (o.status === 'completed' && o.sale_id) {
    btns.push(`<button class="btn btn-primary" onclick="closeModal('modal-online-order');reprintReceipt(${o.sale_id})">Print Receipt</button>`);
  }
  document.getElementById('online-order-actions').innerHTML = btns.join('');
  openModal('modal-online-order');
}

async function processOnlineOrder(orderId, nextStatus) {
  if (!['Administrator', 'Cashier'].includes(State.getUser()?.role)) return;
  if (nextStatus === 'cancelled' && !window.confirm('Cancel this online order and restore items back to inventory?')) return;

  let completedSale = null;
  let completedItems = [];
  try {
    if (demo) {
      const orders = DB.get('online_orders');
      const idx = orders.findIndex(o => o.id === orderId);
      if (idx === -1) return;
      const o = orders[idx];
      if (['completed', 'cancelled'].includes(o.status)) {
        toast('Order is already finalized.', 'warning');
        return;
      }
      const nowIso = new Date().toISOString();
      const actor = State.getUser();
      if (nextStatus === 'cancelled') {
        const inventory = DB.get('inventory');
        (o.items || []).forEach(item => {
          const inv = inventory.find(i => i.product_id === item.product_id);
          if (inv) {
            inv.quantity_in_stock += Number(item.quantity || 0);
            inv.last_updated = nowIso;
          }
        });
        DB.set('inventory', inventory);
      } else if (nextStatus === 'completed') {
        const saleId = DB.nextId('sales');
        completedSale = {
          id: saleId,
          receipt_no: 'RCP-' + o.order_no,
          user_id: actor.id,
          total_amount: Number(o.total_amount),
          amount_tendered: Number(o.total_amount),
          change_amount: 0,
          payment_method: o.payment_method,
          order_source: 'Online',
          customer_name: o.customer_name,
          sale_date: nowIso
        };
        const sales = DB.get('sales');
        sales.push(completedSale);
        DB.set('sales', sales);

        const saleItems = DB.get('sale_items');
        let nextItemId = DB.nextId('sale_items');
        completedItems = (o.items || []).map((item, k) => {
          const row = {
            id: nextItemId + k,
            sale_id: saleId,
            product_id: item.product_id,
            product_name: item.product_name,
            quantity: Number(item.quantity),
            unit_price: Number(item.unit_price),
            subtotal: Number(item.subtotal)
          };
          saleItems.push(row);
          return row;
        });
        DB.set('sale_items', saleItems);
        o.sale_id = saleId;
      }
      o.status = nextStatus;
      o.processed_by = actor.id;
      o.updated_at = nowIso;
      DB.set('online_orders', orders);
      logAudit(`ONLINE_ORDER_${nextStatus.toUpperCase()}`, 'online_order', orderId, `Updated ${o.order_no} to ${nextStatus}`);
      if (!await DB.flush()) return;
    } else {
      DB.install(await rpc({
        token: DB.token,
        version: DB.version,
        process_online_order: { id: orderId, status: nextStatus }
      }));
      if (nextStatus === 'completed') {
        const updatedOrder = DB.get('online_orders').find(o => o.id === orderId);
        if (updatedOrder?.sale_id) {
          completedSale = DB.get('sales').find(s => s.id === updatedOrder.sale_id);
          completedItems = DB.get('sale_items').filter(i => i.sale_id === updatedOrder.sale_id);
        }
      }
    }
    closeModal('modal-online-order');
    updateBadges();
    if (State.currentPage === 'online-orders') renderOnlineOrdersTable();
    if (State.currentPage === 'dashboard') loadDashboard();
    if (completedSale) showReceiptModal(completedSale, completedItems);
    toast(`Online order updated to ${nextStatus}.`, nextStatus === 'cancelled' ? 'warning' : 'success');
  } catch (err) {
    toast(err.message || 'Could not update online order.', 'error');
  }
}

// ========= HELPERS & INIT =========
function formatDate(str) {
  if (!str) return '—';
  return new Date(str).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function formatDateShort(str) {
  if (!str) return '—';
  return new Date(str).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}
