/**
 * RetailPro DataService Layer
 * Two-way sync between UI <-> Supabase PostgreSQL + Realtime + LocalStorage cache.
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

// Only send columns that exist in each Supabase table
const TABLE_COLUMNS = {
  users: ['id', 'username', 'password_hash', 'full_name', 'email', 'phone', 'role', 'avatar_url', 'status', 'created_at'],
  suppliers: ['id', 'supplier_name', 'contact_person', 'phone', 'email', 'address', 'lead_time_days', 'status'],
  products: ['id', 'barcode', 'product_name', 'category', 'unit_price', 'cost_price', 'avg_daily_demand', 'supplier_id', 'image_url', 'status'],
  inventory: ['id', 'product_id', 'quantity_in_stock', 'safety_stock', 'reorder_point', 'last_updated'],
  sales: ['id', 'receipt_no', 'user_id', 'total_amount', 'amount_tendered', 'change_amount', 'payment_method', 'sale_date'],
  sale_items: ['id', 'sale_id', 'product_id', 'product_name', 'quantity', 'unit_price', 'subtotal'],
  approval_requests: [
    'id', 'requested_by', 'requested_by_name', 'requested_by_role',
    'entity_type', 'action_type', 'target_id', 'summary', 'payload',
    'previous_data', 'status', 'reviewed_by', 'reviewed_by_name',
    'review_note', 'created_at', 'reviewed_at'
  ],
  audit_logs: ['id', 'actor_id', 'actor_name', 'action', 'entity_type', 'entity_id', 'details', 'created_at']
};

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

function sanitizeRow(table, row) {
  const cols = TABLE_COLUMNS[table];
  if (!cols || !row || typeof row !== 'object') return row;
  const clean = {};
  cols.forEach(col => {
    if (col in row) clean[col] = row[col];
  });
  return clean;
}

const DB = {
  _sbClient: null,
  _channel: null,
  _suppressRemoteApply: false,
  lastSyncError: null,

  initLocalIfEmpty() {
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

  async set(table, rows) {
    const prevRows = this.get(table);
    this.setLocal(table, rows);
    if (SUPABASE_CONFIG.useSupabase) {
      return await this.pushToSupabase(table, rows, prevRows);
    }
    return { ok: true };
  },

  getClient() {
    if (!SUPABASE_CONFIG.useSupabase || !SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      this.lastSyncError = 'Supabase JS SDK not loaded.';
      return null;
    }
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
    const { data, error } = await client.from('users').select('id').limit(1);
    if (error) {
      throw new Error(`Supabase users check failed: ${error.message}`);
    }
    if (!data || data.length === 0) {
      for (const tbl of ALL_TABLES) {
        const cleanRows = (SEED_DATA[tbl] || []).map(r => sanitizeRow(tbl, r));
        if (cleanRows.length) {
          const { error: upErr } = await client.from(tbl).upsert(cleanRows, { onConflict: 'id' });
          if (upErr) {
            throw new Error(`Seeding ${tbl} failed: ${upErr.message}`);
          }
        }
      }
    }
  },

  async syncFromSupabase() {
    this.initLocalIfEmpty();
    const client = this.getClient();
    if (!client) return false;

    try {
      await this.seedSupabaseIfEmpty();
      for (const tbl of ALL_TABLES) {
        const { data, error } = await client.from(tbl).select('*').order('id', { ascending: true });
        if (error) {
          throw new Error(`Fetch ${tbl} failed: ${error.message}`);
        }
        if (Array.isArray(data)) {
          this.setLocal(tbl, data);
        }
      }
      this.lastSyncError = null;
      return true;
    } catch (err) {
      this.lastSyncError = err.message || String(err);
      console.error('Supabase sync error:', this.lastSyncError);
      if (typeof toast === 'function') {
        toast(`DB Sync issue: ${this.lastSyncError}`, 'error', 5000);
      }
      return false;
    }
  },

  async pushToSupabase(table, rows, prevRows = []) {
    const client = this.getClient();
    if (!client) return { ok: false, error: 'Supabase client unavailable' };

    this._suppressRemoteApply = true;
    try {
      const nextIds = new Set(rows.map(r => Number(r.id)));
      const deletedIds = prevRows
        .filter(r => !nextIds.has(Number(r.id)))
        .map(r => r.id);

      if (deletedIds.length) {
        const { error: delErr } = await client.from(table).delete().in('id', deletedIds);
        if (delErr) {
          throw new Error(`Delete in ${table} failed: ${delErr.message}`);
        }
      }

      if (rows.length) {
        const cleanRows = rows.map(r => sanitizeRow(table, r));
        const { error: upErr } = await client.from(table).upsert(cleanRows, { onConflict: 'id' });
        if (upErr) {
          throw new Error(`Save to ${table} failed: ${upErr.message}`);
        }
      }

      this.lastSyncError = null;
      return { ok: true };
    } catch (err) {
      const msg = err.message || String(err);
      this.lastSyncError = msg;
      console.error('Supabase push error:', msg);
      if (typeof toast === 'function') {
        toast(msg, 'error', 5000);
      }
      return { ok: false, error: msg };
    } finally {
      setTimeout(() => {
        this._suppressRemoteApply = false;
      }, 300);
    }
  },

  subscribeRealtime(onRemoteChange) {
    const client = this.getClient();
    if (!client) return null;

    if (this._channel) {
      client.removeChannel(this._channel);
      this._channel = null;
    }

    const channel = client.channel('retailpro-db-realtime');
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
            this.setLocal(table, current.filter(r => Number(r.id) !== oldId));
          }

          if (typeof onRemoteChange === 'function') {
            onRemoteChange(table, payload);
          }
        }
      );
    });

    channel.subscribe(status => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.warn('Supabase Realtime channel status:', status);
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
      await this.set(table, SEED_DATA[table] || []);
    }
  }
};

const DataService = {
  mode() {
    return SUPABASE_CONFIG.useSupabase ? 'supabase-realtime' : 'localstorage';
  },
  async list(table) {
    return DB.get(table);
  },
  async insert(table, record) {
    const rows = DB.get(table);
    const id = record.id || DB.nextId(table);
    const row = { ...record, id };
    rows.push(row);
    await DB.set(table, rows);
    return row;
  },
  async update(table, id, patch) {
    const rows = DB.get(table);
    const idx = rows.findIndex(r => Number(r.id) === Number(id));
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch };
    await DB.set(table, rows);
    return rows[idx];
  },
  async remove(table, id) {
    const rows = DB.get(table).filter(r => Number(r.id) !== Number(id));
    await DB.set(table, rows);
    return true;
  }
};
