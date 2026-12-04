/**
 * RetailPro DataService Layer
 * Two-way synchronization with Supabase (PostgreSQL) + Realtime + LocalStorage cache.
 * Ready for static deployment on Vercel.
 */

const SUPABASE_CONFIG = {
  url: 'https://ejcjnsgszltdedazrlan.supabase.co',
  anonKey: 'sb_publishable_rL9iNeNaY-EUo3TK7E6RjQ_kInSikwx',
  useSupabase: true
};

const DB_PREFIX = 'retailpro_v2_';
const ALL_TABLES = [
  'users',
  'suppliers',
  'products',
  'inventory',
  'sales',
  'sale_items',
  'approval_requests',
  'audit_logs'
];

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
      avatar_url: '',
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
    { id: 1, barcode: '4800016644115', product_name: 'Lucky Me! Pancit Canton Original', category: 'Food & Noodles', unit_price: 15.00, cost_price: 11.50, avg_daily_demand: 25, supplier_id: 1, image_url: '', status: 'active' },
    { id: 2, barcode: '4800016644221', product_name: 'Coca-Cola Mismo 295ml', category: 'Beverages', unit_price: 20.00, cost_price: 15.00, avg_daily_demand: 30, supplier_id: 2, image_url: '', status: 'active' },
    { id: 3, barcode: '4800361390812', product_name: 'Nescafe Classic 25g Sachet', category: 'Beverages', unit_price: 18.00, cost_price: 13.50, avg_daily_demand: 20, supplier_id: 2, image_url: '', status: 'active' },
    { id: 4, barcode: '4800092110443', product_name: 'Safeguard Pure White Soap 130g', category: 'Personal Care', unit_price: 42.00, cost_price: 33.00, avg_daily_demand: 8, supplier_id: 3, image_url: '', status: 'active' },
    { id: 5, barcode: '4806502350019', product_name: 'Surf Powder Detergent 70g', category: 'Household', unit_price: 12.00, cost_price: 8.50, avg_daily_demand: 18, supplier_id: 3, image_url: '', status: 'active' },
    { id: 6, barcode: '4800194121316', product_name: 'Century Tuna Flakes in Oil 155g', category: 'Canned Goods', unit_price: 38.00, cost_price: 30.00, avg_daily_demand: 12, supplier_id: 1, image_url: '', status: 'active' },
    { id: 7, barcode: '4800049711129', product_name: 'Nature Spring Purified Water 500ml', category: 'Beverages', unit_price: 15.00, cost_price: 9.00, avg_daily_demand: 35, supplier_id: 2, image_url: '', status: 'active' },
    { id: 8, barcode: '4800611520105', product_name: 'SkyFlakes Crackers Single Pack', category: 'Snacks', unit_price: 9.00, cost_price: 6.50, avg_daily_demand: 22, supplier_id: 1, image_url: '', status: 'active' },
    { id: 9, barcode: '4800088120111', product_name: 'Colgate Great Regular 75ml', category: 'Personal Care', unit_price: 58.00, cost_price: 44.00, avg_daily_demand: 6, supplier_id: 3, image_url: '', status: 'active' },
    { id: 10, barcode: '4800216110220', product_name: 'Argentina Corned Beef 150g', category: 'Canned Goods', unit_price: 44.00, cost_price: 35.00, avg_daily_demand: 10, supplier_id: 1, image_url: '', status: 'active' }
  ],
  inventory: [
    { id: 1, product_id: 1, quantity_in_stock: 120, safety_stock: 20, reorder_point: 95, last_updated: '2026-08-17T08:00:00Z' },
    { id: 2, product_id: 2, quantity_in_stock: 42, safety_stock: 25, reorder_point: 175, last_updated: '2026-08-17T08:00:00Z' },
    { id: 3, product_id: 3, quantity_in_stock: 85, safety_stock: 15, reorder_point: 115, last_updated: '2026-08-17T08:00:00Z' },
    { id: 4, product_id: 4, quantity_in_stock: 64, safety_stock: 10, reorder_point: 66, last_updated: '2026-08-17T08:00:00Z' },
    { id: 5, product_id: 5, quantity_in_stock: 150, safety_stock: 20, reorder_point: 146, last_updated: '2026-08-17T08:00:00Z' },
    { id: 6, product_id: 6, quantity_in_stock: 18, safety_stock: 15, reorder_point: 51, last_updated: '2026-08-17T08:00:00Z' },
    { id: 7, product_id: 7, quantity_in_stock: 210, safety_stock: 30, reorder_point: 205, last_updated: '2026-08-17T08:00:00Z' },
    { id: 8, product_id: 8, quantity_in_stock: 95, safety_stock: 15, reorder_point: 81, last_updated: '2026-08-17T08:00:00Z' },
    { id: 9, product_id: 9, quantity_in_stock: 0, safety_stock: 8, reorder_point: 50, last_updated: '2026-08-17T08:00:00Z' },
    { id: 10, product_id: 10, quantity_in_stock: 55, safety_stock: 12, reorder_point: 42, last_updated: '2026-08-17T08:00:00Z' }
  ],
  sales: [
    { id: 1, receipt_no: 'RCP-20260820', user_id: 2, total_amount: 485, amount_tendered: 500, change_amount: 15, payment_method: 'Cash', sale_date: '2026-11-28T10:15:00Z' },
    { id: 2, receipt_no: 'RCP-20260821', user_id: 2, total_amount: 620, amount_tendered: 620, change_amount: 0, payment_method: 'GCash', sale_date: '2026-11-29T11:15:00Z' },
    { id: 3, receipt_no: 'RCP-20260822', user_id: 2, total_amount: 540, amount_tendered: 600, change_amount: 60, payment_method: 'Cash', sale_date: '2026-11-30T12:15:00Z' },
    { id: 4, receipt_no: 'RCP-20260823', user_id: 2, total_amount: 790, amount_tendered: 790, change_amount: 0, payment_method: 'Card', sale_date: '2026-12-01T13:15:00Z' },
    { id: 5, receipt_no: 'RCP-20260824', user_id: 2, total_amount: 845, amount_tendered: 900, change_amount: 55, payment_method: 'Cash', sale_date: '2026-12-02T14:15:00Z' },
    { id: 6, receipt_no: 'RCP-20260825', user_id: 2, total_amount: 910, amount_tendered: 910, change_amount: 0, payment_method: 'GCash', sale_date: '2026-12-03T15:15:00Z' },
    { id: 7, receipt_no: 'RCP-20260826', user_id: 2, total_amount: 365, amount_tendered: 400, change_amount: 35, payment_method: 'Cash', sale_date: '2026-12-04T09:15:00Z' }
  ],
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
      created_at: '2026-12-04T08:00:00Z',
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
  _sbClient: null,
  _channel: null,
  _suppressRemoteApply: false,

  initLocalCacheIfEmpty() {
    ALL_TABLES.forEach(table => {
      if (!localStorage.getItem(DB_PREFIX + table)) {
        localStorage.setItem(DB_PREFIX + table, JSON.stringify(SEED_DATA[table] || []));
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

  setLocal(table, rows) {
    localStorage.setItem(DB_PREFIX + table, JSON.stringify(rows));
  },

  set(table, rows, { sync = true } = {}) {
    const prevRows = this.get(table);
    this.setLocal(table, rows);
    if (sync && SUPABASE_CONFIG.useSupabase) {
      return this.pushToSupabase(table, rows, prevRows);
    }
    return Promise.resolve();
  },

  getClient() {
    if (!SUPABASE_CONFIG.useSupabase || !SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    if (!this._sbClient) {
      this._sbClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
        realtime: { params: { eventsPerSecond: 20 } }
      });
    }
    return this._sbClient;
  },

  async seedSupabaseIfEmpty() {
    const client = this.getClient();
    if (!client) return;
    try {
      const { count, error } = await client.from('users').select('id', { count: 'exact', head: true });
      if (!error && (count === 0 || count === null)) {
        for (const tbl of ALL_TABLES) {
          const rows = SEED_DATA[tbl] || [];
          if (rows.length) {
            await client.from(tbl).upsert(rows, { onConflict: 'id' });
          }
        }
      }
    } catch (err) {
      console.warn('Supabase seed check skipped:', err);
    }
  },

  async syncFromSupabase() {
    const client = this.getClient();
    if (!client) {
      this.initLocalCacheIfEmpty();
      return false;
    }
    try {
      await this.seedSupabaseIfEmpty();
      let anySynced = false;
      for (const tbl of ALL_TABLES) {
        const { data, error } = await client.from(tbl).select('*').order('id', { ascending: true });
        if (!error && Array.isArray(data)) {
          this.setLocal(tbl, data);
          anySynced = true;
        } else if (error) {
          console.warn(`Supabase fetch error (${tbl}):`, error.message);
          if (!localStorage.getItem(DB_PREFIX + tbl)) {
            this.setLocal(tbl, SEED_DATA[tbl] || []);
          }
        }
      }
      return anySynced;
    } catch (err) {
      console.warn('Supabase initial sync failed, using local cache:', err);
      this.initLocalCacheIfEmpty();
      return false;
    }
  },

  async pushToSupabase(table, rows, prevRows = []) {
    const client = this.getClient();
    if (!client) return;
    this._suppressRemoteApply = true;
    try {
      const nextIds = new Set(rows.map(r => Number(r.id)));
      const deletedIds = prevRows
        .filter(r => !nextIds.has(Number(r.id)))
        .map(r => r.id);

      if (deletedIds.length) {
        const { error: delErr } = await client.from(table).delete().in('id', deletedIds);
        if (delErr) console.warn(`Supabase delete error (${table}):`, delErr.message);
      }

      if (rows.length) {
        const { error: upErr } = await client.from(table).upsert(rows, { onConflict: 'id' });
        if (upErr) console.warn(`Supabase upsert error (${table}):`, upErr.message);
      }
    } catch (err) {
      console.warn(`Supabase push error (${table}):`, err);
    } finally {
      setTimeout(() => {
        this._suppressRemoteApply = false;
      }, 250);
    }
  },

  subscribeRealtime(onRemoteChange) {
    const client = this.getClient();
    if (!client) return null;

    if (this._channel) {
      client.removeChannel(this._channel);
      this._channel = null;
    }

    const channel = client.channel('retailpro-db-sync');
    ALL_TABLES.forEach(table => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        payload => {
          if (this._suppressRemoteApply) return;
          const current = this.get(table);
          const ev = payload.eventType;

          if (ev === 'INSERT' || ev === 'UPDATE') {
            const row = payload.new;
            const idx = current.findIndex(r => Number(r.id) === Number(row.id));
            if (idx === -1) current.push(row);
            else current[idx] = row;
            current.sort((a, b) => Number(a.id) - Number(b.id));
            this.setLocal(table, current);
          } else if (ev === 'DELETE') {
            const oldId = Number(payload.old?.id);
            const filtered = current.filter(r => Number(r.id) !== oldId);
            this.setLocal(table, filtered);
          }

          if (typeof onRemoteChange === 'function') {
            onRemoteChange(table, payload);
          }
        }
      );
    });

    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') {
        console.info('RetailPro Realtime sync connected to Supabase.');
      }
    });

    this._channel = channel;
    return channel;
  },

  nextId(table) {
    const rows = this.get(table);
    return rows.length ? Math.max(...rows.map(r => Number(r.id) || 0)) + 1 : 1;
  },

  async resetAll() {
    for (const table of ALL_TABLES) {
      const rows = SEED_DATA[table] || [];
      await this.set(table, rows, { sync: true });
    }
  }
};

const DataService = {
  mode() {
    return SUPABASE_CONFIG.useSupabase ? 'supabase-realtime' : 'localstorage';
  },
  async list(table) {
    const client = DB.getClient();
    if (client) {
      const { data, error } = await client.from(table).select('*').order('id', { ascending: true });
      if (!error && Array.isArray(data)) {
        DB.setLocal(table, data);
        return data;
      }
    }
    return DB.get(table);
  },
  async insert(table, record) {
    const rows = DB.get(table);
    const id = record.id || DB.nextId(table);
    const row = { ...record, id };
    rows.push(row);
    await DB.set(table, rows, { sync: true });
    return row;
  },
  async update(table, id, patch) {
    const rows = DB.get(table);
    const idx = rows.findIndex(r => Number(r.id) === Number(id));
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch };
    await DB.set(table, rows, { sync: true });
    return rows[idx];
  },
  async remove(table, id) {
    const rows = DB.get(table).filter(r => Number(r.id) !== Number(id));
    await DB.set(table, rows, { sync: true });
    return true;
  }
};
```[cite: 2]

---

### 2. `supabase/schema.sql`

```sql
-- RetailPro Supabase PostgreSQL Schema
-- Compatible with js/data-service.js & js/app.js (numeric IDs + Supabase JS v2 + Realtime)

-- 1. USERS (Administrator, Cashier, Staff)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('Administrator', 'Cashier', 'Staff')),
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SUPPLIERS
CREATE TABLE IF NOT EXISTS suppliers (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  supplier_name TEXT NOT NULL,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  lead_time_days INTEGER NOT NULL DEFAULT 5 CHECK (lead_time_days >= 1),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive'))
);

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  barcode TEXT UNIQUE NOT NULL,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
  avg_daily_demand NUMERIC(10, 2) NOT NULL DEFAULT 0,
  supplier_id BIGINT REFERENCES suppliers(id) ON DELETE SET NULL,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive'))
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 4. INVENTORY
CREATE TABLE IF NOT EXISTS inventory (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  product_id BIGINT UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity_in_stock INTEGER NOT NULL DEFAULT 0 CHECK (quantity_in_stock >= 0),
  safety_stock INTEGER NOT NULL DEFAULT 5 CHECK (safety_stock >= 0),
  reorder_point INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. SALES
CREATE TABLE IF NOT EXISTS sales (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  receipt_no TEXT UNIQUE NOT NULL,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  amount_tendered NUMERIC(12, 2) NOT NULL DEFAULT 0,
  change_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('Cash', 'GCash', 'Card')),
  sale_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. SALE_ITEMS
CREATE TABLE IF NOT EXISTS sale_items (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  sale_id BIGINT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0)
);

-- 7. APPROVAL_REQUESTS (Staff -> Admin Approval Queue)
CREATE TABLE IF NOT EXISTS approval_requests (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  requested_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
  requested_by_name TEXT NOT NULL,
  requested_by_role TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('product', 'supplier', 'inventory')),
  action_type TEXT NOT NULL CHECK (action_type IN ('create', 'update', 'deactivate', 'restore', 'delete', 'stock_in', 'stock_adjust')),
  target_id BIGINT,
  summary TEXT NOT NULL,
  payload JSONB NOT NULL,
  previous_data JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by_name TEXT,
  review_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- 8. AUDIT_LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  actor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date DESC);
CREATE INDEX IF NOT EXISTS idx_approvals_status ON approval_requests(status, created_at DESC);

-- Enable RLS & allow frontend anon client access for demo/academic setup
-- (Tighten with Supabase Auth JWT policies for production)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DO $$ DECLARE tbl TEXT; BEGIN FOREACH tbl IN ARRAY ARRAY['users','suppliers','products','inventory','sales','sale_items','approval_requests','audit_logs'] LOOP EXECUTE format('DROP POLICY IF EXISTS "allow_all_\%s" ON \%I;', tbl, tbl); EXECUTE format('CREATE POLICY "allow_all_\%s" ON \%I FOR ALL USING (true) WITH CHECK (true);', tbl, tbl); END LOOP; END $$;

-- Enable Supabase Realtime for two-way DB <-> System sync
DO $$ BEGIN IF NOT EXISTS ( SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'users' ) THEN ALTER PUBLICATION supabase_realtime ADD TABLE users, suppliers, products, inventory, sales, sale_items, approval_requests, audit_logs; END IF; END $$;
```[cite: 3]

---

### 3. `supabase/seed.sql`

```sql
-- RetailPro Sample Seed Data for Supabase
-- Run this AFTER supabase/schema.sql in the Supabase SQL Editor

INSERT INTO users (id, username, password_hash, full_name, email, phone, role, avatar_url, status) VALUES
  (1, 'admin', 'admin123', 'John Reiner L. Barcelona', 'admin@retailpro.ph', '0917-555-0101', 'Administrator', 'assets/team/member-1.jpg', 'active'),
  (2, 'cashier1', 'cash123', 'Maria Clara Santos', 'cashier@retailpro.ph', '0917-555-0102', 'Cashier', '', 'active'),
  (3, 'staff1', 'staff123', 'Janna P. Pa-Iman', 'staff@retailpro.ph', '0917-555-0103', 'Staff', 'assets/team/member-2.jpg', 'active')
ON CONFLICT (username) DO NOTHING;

INSERT INTO suppliers (id, supplier_name, contact_person, phone, email, address, lead_time_days, status) VALUES
  (1, 'Metro Manila Wholesale Corp.', 'Roberto Cruz', '02-8555-1234', 'orders@metrowholesale.ph', '123 Rizal Ave., Sampaloc, Manila', 3, 'active'),
  (2, 'Pacific Beverages & Snacks Inc.', 'Elena Mendoza', '0918-444-5678', 'supply@pacificbev.ph', '45 EDSA, Mandaluyong City', 5, 'active'),
  (3, 'Luzon Essential Goods Trading', 'Marco Villanueva', '0922-333-9012', 'sales@luzonessentials.ph', '78 Shaw Blvd., Pasig City', 7, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, barcode, product_name, category, unit_price, cost_price, avg_daily_demand, supplier_id, image_url, status) VALUES
  (1, '4800016644115', 'Lucky Me! Pancit Canton Original', 'Food & Noodles', 15.00, 11.50, 25, 1, '', 'active'),
  (2, '4800016644221', 'Coca-Cola Mismo 295ml', 'Beverages', 20.00, 15.00, 30, 2, '', 'active'),
  (3, '4800361390812', 'Nescafe Classic 25g Sachet', 'Beverages', 18.00, 13.50, 20, 2, '', 'active'),
  (4, '4800092110443', 'Safeguard Pure White Soap 130g', 'Personal Care', 42.00, 33.00, 8, 3, '', 'active'),
  (5, '4806502350019', 'Surf Powder Detergent 70g', 'Household', 12.00, 8.50, 18, 3, '', 'active'),
  (6, '4800194121316', 'Century Tuna Flakes in Oil 155g', 'Canned Goods', 38.00, 30.00, 12, 1, '', 'active'),
  (7, '4800049711129', 'Nature Spring Purified Water 500ml', 'Beverages', 15.00, 9.00, 35, 2, '', 'active'),
  (8, '4800611520105', 'SkyFlakes Crackers Single Pack', 'Snacks', 9.00, 6.50, 22, 1, '', 'active'),
  (9, '4800088120111', 'Colgate Great Regular 75ml', 'Personal Care', 58.00, 44.00, 6, 3, '', 'active'),
  (10, '4800216110220', 'Argentina Corned Beef 150g', 'Canned Goods', 44.00, 35.00, 10, 1, '', 'active')
ON CONFLICT (barcode) DO NOTHING;

INSERT INTO inventory (id, product_id, quantity_in_stock, safety_stock, reorder_point) VALUES
  (1, 1, 120, 20, 95),
  (2, 2, 42, 25, 175),
  (3, 3, 85, 15, 115),
  (4, 4, 64, 10, 66),
  (5, 5, 150, 20, 146),
  (6, 6, 18, 15, 51),
  (7, 7, 210, 30, 205),
  (8, 8, 95, 15, 81),
  (9, 9, 0, 8, 50),
  (10, 10, 55, 12, 42)
ON CONFLICT (product_id) DO NOTHING;

INSERT INTO sales (id, receipt_no, user_id, total_amount, amount_tendered, change_amount, payment_method, sale_date) VALUES
  (1, 'RCP-20260820', 2, 485, 500, 15, 'Cash', '2026-11-28T10:15:00Z'),
  (2, 'RCP-20260821', 2, 620, 620, 0, 'GCash', '2026-11-29T11:15:00Z'),
  (3, 'RCP-20260822', 2, 540, 600, 60, 'Cash', '2026-11-30T12:15:00Z'),
  (4, 'RCP-20260823', 2, 790, 790, 0, 'Card', '2026-12-01T13:15:00Z'),
  (5, 'RCP-20260824', 2, 845, 900, 55, 'Cash', '2026-12-02T14:15:00Z'),
  (6, 'RCP-20260825', 2, 910, 910, 0, 'GCash', '2026-12-03T15:15:00Z'),
  (7, 'RCP-20260826', 2, 365, 400, 35, 'Cash', '2026-12-04T09:15:00Z')
ON CONFLICT (receipt_no) DO NOTHING;

INSERT INTO sale_items (id, sale_id, product_id, product_name, quantity, unit_price, subtotal) VALUES
  (1, 1, 1, 'Lucky Me! Pancit Canton Original', 10, 15, 150),
  (2, 1, 2, 'Coca-Cola Mismo 295ml', 10, 20, 200),
  (3, 1, 8, 'SkyFlakes Crackers Single Pack', 15, 9, 135),
  (4, 2, 6, 'Century Tuna Flakes in Oil 155g', 10, 38, 380),
  (5, 2, 5, 'Surf Powder Detergent 70g', 20, 12, 240),
  (6, 3, 3, 'Nescafe Classic 25g Sachet', 30, 18, 540),
  (7, 4, 4, 'Safeguard Pure White Soap 130g', 10, 42, 420),
  (8, 4, 10, 'Argentina Corned Beef 150g', 5, 44, 220),
  (9, 4, 7, 'Nature Spring Purified Water 500ml', 10, 15, 150),
  (10, 5, 2, 'Coca-Cola Mismo 295ml', 25, 20, 500),
  (11, 5, 1, 'Lucky Me! Pancit Canton Original', 23, 15, 345),
  (12, 6, 6, 'Century Tuna Flakes in Oil 155g', 15, 38, 570),
  (13, 6, 10, 'Argentina Corned Beef 150g', 5, 44, 220),
  (14, 6, 5, 'Surf Powder Detergent 70g', 10, 12, 120),
  (15, 7, 7, 'Nature Spring Purified Water 500ml', 15, 15, 225),
  (16, 7, 8, 'SkyFlakes Crackers Single Pack', 10, 9, 90),
  (17, 7, 2, 'Coca-Cola Mismo 295ml', 2, 20, 40),
  (18, 7, 5, 'Surf Powder Detergent 70g', 1, 12, 10)
ON CONFLICT (id) DO NOTHING;

INSERT INTO approval_requests (id, requested_by, requested_by_name, requested_by_role, entity_type, action_type, target_id, summary, payload, previous_data, status) VALUES
  (1, 3, 'Janna P. Pa-Iman', 'Staff', 'inventory', 'stock_in', 9, 'Stock In +60 units for Colgate Great Regular 75ml (Out of Stock replenishment)', '{"inv_id":9,"product_id":9,"product_name":"Colgate Great Regular 75ml","add_qty":60,"note":"Emergency restock delivery from Luzon Essential Goods"}'::jsonb, '{"quantity_in_stock":0}'::jsonb, 'pending')
ON CONFLICT (id) DO NOTHING;

INSERT INTO audit_logs (id, actor_id, actor_name, action, entity_type, entity_id, details) VALUES
  (1, 1, 'John Reiner L. Barcelona', 'SYSTEM_INIT', 'system', NULL, 'Initialized RetailPro catalog and ROP thresholds')
ON CONFLICT (id) DO NOTHING;

-- Sync identity sequences after manual ID inserts
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('suppliers', 'id'), COALESCE((SELECT MAX(id) FROM suppliers), 1));
SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1));
SELECT setval(pg_get_serial_sequence('inventory', 'id'), COALESCE((SELECT MAX(id) FROM inventory), 1));
SELECT setval(pg_get_serial_sequence('sales', 'id'), COALESCE((SELECT MAX(id) FROM sales), 1));
SELECT setval(pg_get_serial_sequence('sale_items', 'id'), COALESCE((SELECT MAX(id) FROM sale_items), 1));
SELECT setval(pg_get_serial_sequence('approval_requests', 'id'), COALESCE((SELECT MAX(id) FROM approval_requests), 1));
SELECT setval(pg_get_serial_sequence('audit_logs', 'id'), COALESCE((SELECT MAX(id) FROM audit_logs), 1));
```[cite: 4]

---

### 4. `vercel.json`

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "cleanUrls": true,
  "headers": [
    {
      "source": "/js/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache, must-revalidate" }
      ]
    },
    {
      "source": "/css/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache, must-revalidate" }
      ]
    }
  ]
}
