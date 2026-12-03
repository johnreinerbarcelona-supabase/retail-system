/**
 * RetailPro DataService Layer
 * Database-ready abstraction inclined with Supabase (PostgreSQL) & Vercel.
 * Currently runs in Mock LocalStorage mode; set SUPABASE_CONFIG.useSupabase = true
 * and provide your Supabase project URL & anon key to switch to live Supabase.
 */

const SUPABASE_CONFIG = {
  url: 'https://ejcjnsgszltdedazrlan.supabase.co',
  anonKey: 'sb_publishable_rL9iNeNaY-EUo3TK7E6RjQ_kInSikwx',
  useSupabase: true
};

const DB_PREFIX = 'retailpro_v2_';

const SEED_DATA = {
  users: [
    {
      id: 1,
      username: 'admin',
      password_hash: 'admin123',
      full_name: 'John Reiner L. Barcelona',
      email: 'admin@retailpro.ph',
      phone: '0917-555-0101',
      role: 'Administrator',
      avatar_url: 'assets/team/member-1.jpg',
      status: 'active',
      created_at: '2026-08-17T08:00:00Z'
    },
    {
      id: 2,
      username: 'cashier1',
      password_hash: 'cash123',
      full_name: 'Maria Clara Santos',
      email: 'cashier@retailpro.ph',
      phone: '0917-555-0102',
      role: 'Cashier',
      status: 'active',
      created_at: '2026-08-18T08:00:00Z'
    },
    {
      id: 3,
      username: 'staff1',
      password_hash: 'staff123',
      full_name: 'Janna P. Pa-Iman',
      email: 'staff@retailpro.ph',
      phone: '0917-555-0103',
      role: 'Staff',
      avatar_url: 'assets/team/member-2.jpg',
      status: 'active',
      created_at: '2026-08-19T08:00:00Z'
    }
  ],
  suppliers: [
    {
      id: 1,
      supplier_name: 'Metro Manila Wholesale Corp.',
      contact_person: 'Roberto Cruz',
      phone: '02-8555-1234',
      email: 'orders@metrowholesale.ph',
      address: '123 Rizal Ave., Sampaloc, Manila',
      lead_time_days: 3,
      status: 'active'
    },
    {
      id: 2,
      supplier_name: 'Pacific Beverages & Snacks Inc.',
      contact_person: 'Elena Mendoza',
      phone: '0918-444-5678',
      email: 'supply@pacificbev.ph',
      address: '45 EDSA, Mandaluyong City',
      lead_time_days: 5,
      status: 'active'
    },
    {
      id: 3,
      supplier_name: 'Luzon Essential Goods Trading',
      contact_person: 'Marco Villanueva',
      phone: '0922-333-9012',
      email: 'sales@luzonessentials.ph',
      address: '78 Shaw Blvd., Pasig City',
      lead_time_days: 7,
      status: 'active'
    }
  ],
  products: [
    { id: 1, barcode: '4800016644115', product_name: 'Lucky Me! Pancit Canton Original', category: 'Food & Noodles', unit_price: 15.00, cost_price: 11.50, avg_daily_demand: 25, supplier_id: 1, status: 'active' },
    { id: 2, barcode: '4800016644221', product_name: 'Coca-Cola Mismo 295ml', category: 'Beverages', unit_price: 20.00, cost_price: 15.00, avg_daily_demand: 30, supplier_id: 2, status: 'active' },
    { id: 3, barcode: '4800361390812', product_name: 'Nescafe Classic 25g Sachet', category: 'Beverages', unit_price: 18.00, cost_price: 13.50, avg_daily_demand: 20, supplier_id: 2, status: 'active' },
    { id: 4, barcode: '4800092110443', product_name: 'Safeguard Pure White Soap 130g', category: 'Personal Care', unit_price: 42.00, cost_price: 33.00, avg_daily_demand: 8, supplier_id: 3, status: 'active' },
    { id: 5, barcode: '4806502350019', product_name: 'Surf Powder Detergent 70g', category: 'Household', unit_price: 12.00, cost_price: 8.50, avg_daily_demand: 18, supplier_id: 3, status: 'active' },
    { id: 6, barcode: '4800194121316', product_name: 'Century Tuna Flakes in Oil 155g', category: 'Canned Goods', unit_price: 38.00, cost_price: 30.00, avg_daily_demand: 12, supplier_id: 1, status: 'active' },
    { id: 7, barcode: '4800049711129', product_name: 'Nature Spring Purified Water 500ml', category: 'Beverages', unit_price: 15.00, cost_price: 9.00, avg_daily_demand: 35, supplier_id: 2, status: 'active' },
    { id: 8, barcode: '4800611520105', product_name: 'SkyFlakes Crackers Single Pack', category: 'Snacks', unit_price: 9.00, cost_price: 6.50, avg_daily_demand: 22, supplier_id: 1, status: 'active' },
    { id: 9, barcode: '4800088120111', product_name: 'Colgate Great Regular 75ml', category: 'Personal Care', unit_price: 58.00, cost_price: 44.00, avg_daily_demand: 6, supplier_id: 3, status: 'active' },
    { id: 10, barcode: '4800216110220', product_name: 'Argentina Corned Beef 150g', category: 'Canned Goods', unit_price: 44.00, cost_price: 35.00, avg_daily_demand: 10, supplier_id: 1, status: 'active' }
  ],
  inventory: [
    { id: 1, product_id: 1, quantity_in_stock: 120, safety_stock: 20, reorder_point: 95, last_updated: new Date().toISOString() },
    { id: 2, product_id: 2, quantity_in_stock: 42, safety_stock: 25, reorder_point: 175, last_updated: new Date().toISOString() },
    { id: 3, product_id: 3, quantity_in_stock: 85, safety_stock: 15, reorder_point: 115, last_updated: new Date().toISOString() },
    { id: 4, product_id: 4, quantity_in_stock: 64, safety_stock: 10, reorder_point: 66, last_updated: new Date().toISOString() },
    { id: 5, product_id: 5, quantity_in_stock: 150, safety_stock: 20, reorder_point: 146, last_updated: new Date().toISOString() },
    { id: 6, product_id: 6, quantity_in_stock: 18, safety_stock: 15, reorder_point: 51, last_updated: new Date().toISOString() },
    { id: 7, product_id: 7, quantity_in_stock: 210, safety_stock: 30, reorder_point: 205, last_updated: new Date().toISOString() },
    { id: 8, product_id: 8, quantity_in_stock: 95, safety_stock: 15, reorder_point: 81, last_updated: new Date().toISOString() },
    { id: 9, product_id: 9, quantity_in_stock: 0, safety_stock: 8, reorder_point: 50, last_updated: new Date().toISOString() },
    { id: 10, product_id: 10, quantity_in_stock: 55, safety_stock: 12, reorder_point: 42, last_updated: new Date().toISOString() }
  ],
  sales: (() => {
    const list = [];
    const now = new Date();
    const samples = [
      { daysAgo: 6, total: 485, user_id: 2, method: 'Cash' },
      { daysAgo: 5, total: 620, user_id: 2, method: 'GCash' },
      { daysAgo: 4, total: 540, user_id: 2, method: 'Cash' },
      { daysAgo: 3, total: 790, user_id: 2, method: 'Card' },
      { daysAgo: 2, total: 845, user_id: 2, method: 'Cash' },
      { daysAgo: 1, total: 910, user_id: 2, method: 'GCash' },
      { daysAgo: 0, total: 365, user_id: 2, method: 'Cash' }
    ];
    samples.forEach((s, idx) => {
      const d = new Date(now);
      d.setDate(d.getDate() - s.daysAgo);
      d.setHours(10 + idx, 15, 0, 0);
      list.push({
        id: idx + 1,
        receipt_no: `RCP-20260${820 + idx}`,
        user_id: s.user_id,
        total_amount: s.total,
        amount_tendered: s.total,
        change_amount: 0,
        payment_method: s.method,
        sale_date: d.toISOString()
      });
    });
    return list;
  })(),
  sale_items: [
    { id: 1, sale_id: 1, product_id: 1, product_name: 'Lucky Me! Pancit Canton Original', quantity: 10, unit_price: 15, subtotal: 150 },
    { id: 2, sale_id: 1, product_id: 2, product_name: 'Coca-Cola Mismo 295ml', quantity: 10, unit_price: 20, subtotal: 200 },
    { id: 3, sale_id: 1, product_id: 8, product_name: 'SkyFlakes Crackers Single Pack', quantity: 15, unit_price: 9, subtotal: 135 },
    { id: 4, sale_id: 2, product_id: 6, product_name: 'Century Tuna Flakes in Oil 155g', quantity: 10, unit_price: 38, subtotal: 380 },
    { id: 5, sale_id: 2, product_id: 5, product_name: 'Surf Powder Detergent 70g', quantity: 20, unit_price: 12, subtotal: 240 },
    { id: 6, sale_id: 3, product_id: 3, product_name: 'Nescafe Classic 25g Sachet', quantity: 30, unit_price: 18, subtotal: 540 },
    { id: 7, sale_id: 4, product_id: 4, product_name: 'Safeguard Pure White Soap 130g', quantity: 10, unit_price: 42, subtotal: 420 },
    { id: 8, sale_id: 4, product_id: 10, product_name: 'Argentina Corned Beef 150g', quantity: 5, unit_price: 44, subtotal: 220 },
    { id: 9, sale_id: 4, product_id: 7, product_name: 'Nature Spring Purified Water 500ml', quantity: 10, unit_price: 15, subtotal: 150 },
    { id: 10, sale_id: 5, product_id: 2, product_name: 'Coca-Cola Mismo 295ml', quantity: 25, unit_price: 20, subtotal: 500 },
    { id: 11, sale_id: 5, product_id: 1, product_name: 'Lucky Me! Pancit Canton Original', quantity: 23, unit_price: 15, subtotal: 345 },
    { id: 12, sale_id: 6, product_id: 6, product_name: 'Century Tuna Flakes in Oil 155g', quantity: 15, unit_price: 38, subtotal: 570 },
    { id: 13, sale_id: 6, product_id: 10, product_name: 'Argentina Corned Beef 150g', quantity: 5, unit_price: 44, subtotal: 220 },
    { id: 14, sale_id: 6, product_id: 5, product_name: 'Surf Powder Detergent 70g', quantity: 10, unit_price: 12, subtotal: 120 },
    { id: 15, sale_id: 7, product_id: 7, product_name: 'Nature Spring Purified Water 500ml', quantity: 15, unit_price: 15, subtotal: 225 },
    { id: 16, sale_id: 7, product_id: 8, product_name: 'SkyFlakes Crackers Single Pack', quantity: 10, unit_price: 9, subtotal: 90 },
    { id: 17, sale_id: 7, product_id: 2, product_name: 'Coca-Cola Mismo 295ml', quantity: 2, unit_price: 20, subtotal: 40 },
    { id: 18, sale_id: 7, product_id: 5, product_name: 'Surf Powder Detergent 70g', quantity: 1, unit_price: 12, subtotal: 10 }
  ],
  approval_requests: [
    {
      id: 1,
      requested_by: 3,
      requested_by_name: 'Janna P. Pa-Iman',
      requested_by_role: 'Staff',
      entity_type: 'inventory',
      action_type: 'stock_in',
      target_id: 9,
      summary: 'Stock In +60 units for Colgate Great Regular 75ml (Out of Stock replenishment)',
      payload: { inv_id: 9, product_id: 9, product_name: 'Colgate Great Regular 75ml', add_qty: 60, note: 'Emergency restock delivery from Luzon Essential Goods' },
      previous_data: { quantity_in_stock: 0 },
      status: 'pending',
      reviewed_by: null,
      reviewed_by_name: null,
      review_note: '',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      reviewed_at: null
    },
    {
      id: 2,
      requested_by: 3,
      requested_by_name: 'Janna P. Pa-Iman',
      requested_by_role: 'Staff',
      entity_type: 'product',
      action_type: 'create',
      target_id: null,
      summary: 'Add new product: Bear Brand Fortified 33g (Beverages, PHP 14.00)',
      payload: {
        barcode: '4800361399990',
        product_name: 'Bear Brand Fortified 33g',
        category: 'Beverages',
        unit_price: 14.00,
        cost_price: 10.50,
        avg_daily_demand: 24,
        supplier_id: 2,
        initial_stock: 100,
        safety_stock: 20
      },
      previous_data: null,
      status: 'pending',
      reviewed_by: null,
      reviewed_by_name: null,
      review_note: '',
      created_at: new Date(Date.now() - 1800000).toISOString(),
      reviewed_at: null
    }
  ],
  audit_logs: [
    {
      id: 1,
      actor_id: 1,
      actor_name: 'John Reiner L. Barcelona',
      action: 'SYSTEM_INIT',
      entity_type: 'system',
      entity_id: null,
      details: 'Initialized RetailPro catalog and ROP thresholds',
      created_at: '2026-08-17T08:00:00Z'
    }
  ]
};

const DB = {
  init() {
    Object.keys(SEED_DATA).forEach(table => {
      if (!localStorage.getItem(DB_PREFIX + table)) {
        localStorage.setItem(DB_PREFIX + table, JSON.stringify(SEED_DATA[table]));
      }
    });
  },
  get(table) {
    try {
      return JSON.parse(localStorage.getItem(DB_PREFIX + table)) || [];
    } catch {
      return [];
    }
  },
  set(table, rows) {
    const prevRows = this.get(table);
    localStorage.setItem(DB_PREFIX + table, JSON.stringify(rows));
    this.pushToSupabase(table, rows, prevRows);
  },
  getClient() {
    if (!SUPABASE_CONFIG.useSupabase || !SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    if (!this._sbClient) {
      this._sbClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    }
    return this._sbClient;
  },
  async syncFromSupabase() {
    const client = this.getClient();
    if (!client) return false;
    try {
      const tables = Object.keys(SEED_DATA);
      for (const tbl of tables) {
        const { data, error } = await client.from(tbl).select('*').order('id', { ascending: true });
        if (!error && Array.isArray(data)) {
          localStorage.setItem(DB_PREFIX + tbl, JSON.stringify(data));
        }
      }
      return true;
    } catch (err) {
      console.warn('Supabase sync failed, falling back to local cache:', err);
      return false;
    }
  },
  async pushToSupabase(table, rows, prevRows = []) {
    const client = this.getClient();
    if (!client) return;
    try {
      const nextIds = new Set(rows.map(r => r.id));
      const deletedIds = prevRows.filter(r => !nextIds.has(r.id)).map(r => r.id);
      if (deletedIds.length) {
        const { error: delErr } = await client.from(table).delete().in('id', deletedIds);
        if (delErr) console.warn(`Supabase delete warning (${table}):`, delErr);
      }
      if (rows.length) {
        const { error: upErr } = await client.from(table).upsert(rows, { onConflict: 'id' });
        if (upErr) console.warn(`Supabase upsert warning (${table}):`, upErr);
      }
    } catch (err) {
      console.warn(`Supabase sync warning (${table}):`, err);
    }
  },
  nextId(table) {
    const rows = this.get(table);
    return rows.length ? Math.max(...rows.map(r => Number(r.id) || 0)) + 1 : 1;
  },
  resetAll() {
    Object.keys(SEED_DATA).forEach(table => {
      localStorage.setItem(DB_PREFIX + table, JSON.stringify(SEED_DATA[table]));
    });
  }
};

/**
 * Async-ready repository facade for Supabase migration.
 * UI modules can call DataService methods; when SUPABASE_CONFIG.useSupabase
 * is enabled, swap the implementation inside these methods to call Supabase JS SDK.
 */
const DataService = {
  mode() {
    return SUPABASE_CONFIG.useSupabase ? 'supabase' : 'mock-localstorage';
  },
  async list(table) {
    return DB.get(table);
  },
  async insert(table, record) {
    const rows = DB.get(table);
    const id = record.id || DB.nextId(table);
    const row = { ...record, id };
    rows.push(row);
    DB.set(table, rows);
    return row;
  },
  async update(table, id, patch) {
    const rows = DB.get(table);
    const idx = rows.findIndex(r => r.id === id);
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch };
    DB.set(table, rows);
    return rows[idx];
  },
  async remove(table, id) {
    const rows = DB.get(table).filter(r => r.id !== id);
    DB.set(table, rows);
    return true;
  }
};

DB.init();
