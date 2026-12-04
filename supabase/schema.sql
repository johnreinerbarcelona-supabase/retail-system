-- 1. Clean slate (safe re-run)
TRUNCATE TABLE
  sale_items,
  sales,
  inventory,
  products,
  suppliers,
  approval_requests,
  audit_logs,
  users
RESTART IDENTITY CASCADE;

-- 2. Users
INSERT INTO users (id, username, password_hash, full_name, email, phone, role, avatar_url, status, created_at) VALUES
  (1, 'admin', 'admin123', 'John Reiner L. Barcelona', 'admin@retailpro.ph', '0917-555-0101', 'Administrator', 'assets/team/member-1.jpg', 'active', '2026-08-17T08:00:00Z'),
  (2, 'cashier1', 'cash123', 'Maria Clara Santos', 'cashier@retailpro.ph', '0917-555-0102', 'Cashier', '', 'active', '2026-08-18T08:00:00Z'),
  (3, 'staff1', 'staff123', 'Janna P. Pa-Iman', 'staff@retailpro.ph', '0917-555-0103', 'Staff', 'assets/team/member-2.jpg', 'active', '2026-08-19T08:00:00Z');

-- 3. Suppliers
INSERT INTO suppliers (id, supplier_name, contact_person, phone, email, address, lead_time_days, status) VALUES
  (1, 'Metro Manila Wholesale Corp.', 'Roberto Cruz', '02-8555-1234', 'orders@metrowholesale.ph', '123 Rizal Ave., Sampaloc, Manila', 3, 'active'),
  (2, 'Pacific Beverages & Snacks Inc.', 'Elena Mendoza', '0918-444-5678', 'supply@pacificbev.ph', '45 EDSA, Mandaluyong City', 5, 'active'),
  (3, 'Luzon Essential Goods Trading', 'Marco Villanueva', '0922-333-9012', 'sales@luzonessentials.ph', '78 Shaw Blvd., Pasig City', 7, 'active');

-- 4. Products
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
  (10, '4800216110220', 'Argentina Corned Beef 150g', 'Canned Goods', 44.00, 35.00, 10, 1, '', 'active');

-- 5. Inventory
INSERT INTO inventory (id, product_id, quantity_in_stock, safety_stock, reorder_point, last_updated) VALUES
  (1, 1, 120, 20, 95, '2026-08-17T08:00:00Z'),
  (2, 2, 42, 25, 175, '2026-08-17T08:00:00Z'),
  (3, 3, 85, 15, 115, '2026-08-17T08:00:00Z'),
  (4, 4, 64, 10, 66, '2026-08-17T08:00:00Z'),
  (5, 5, 150, 20, 146, '2026-08-17T08:00:00Z'),
  (6, 6, 18, 15, 51, '2026-08-17T08:00:00Z'),
  (7, 7, 210, 30, 205, '2026-08-17T08:00:00Z'),
  (8, 8, 95, 15, 81, '2026-08-17T08:00:00Z'),
  (9, 9, 0, 8, 50, '2026-08-17T08:00:00Z'),
  (10, 10, 55, 12, 42, '2026-08-17T08:00:00Z');

-- 6. Sales
INSERT INTO sales (id, receipt_no, user_id, total_amount, amount_tendered, change_amount, payment_method, sale_date) VALUES
  (1, 'RCP-20260820', 2, 485.00, 500.00, 15.00, 'Cash', NOW() - INTERVAL '6 days'),
  (2, 'RCP-20260821', 2, 620.00, 620.00, 0.00, 'GCash', NOW() - INTERVAL '5 days'),
  (3, 'RCP-20260822', 2, 540.00, 600.00, 60.00, 'Cash', NOW() - INTERVAL '4 days'),
  (4, 'RCP-20260823', 2, 790.00, 790.00, 0.00, 'Card', NOW() - INTERVAL '3 days'),
  (5, 'RCP-20260824', 2, 845.00, 900.00, 55.00, 'Cash', NOW() - INTERVAL '2 days'),
  (6, 'RCP-20260825', 2, 910.00, 910.00, 0.00, 'GCash', NOW() - INTERVAL '1 day'),
  (7, 'RCP-20260826', 2, 365.00, 400.00, 35.00, 'Cash', NOW());

-- 7. Sale Items
INSERT INTO sale_items (id, sale_id, product_id, product_name, quantity, unit_price, subtotal) VALUES
  (1, 1, 1, 'Lucky Me! Pancit Canton Original', 10, 15.00, 150.00),
  (2, 1, 2, 'Coca-Cola Mismo 295ml', 10, 20.00, 200.00),
  (3, 1, 8, 'SkyFlakes Crackers Single Pack', 15, 9.00, 135.00),
  (4, 2, 6, 'Century Tuna Flakes in Oil 155g', 10, 38.00, 380.00),
  (5, 2, 5, 'Surf Powder Detergent 70g', 20, 12.00, 240.00),
  (6, 3, 3, 'Nescafe Classic 25g Sachet', 30, 18.00, 540.00),
  (7, 4, 4, 'Safeguard Pure White Soap 130g', 10, 42.00, 420.00),
  (8, 4, 10, 'Argentina Corned Beef 150g', 5, 44.00, 220.00),
  (9, 4, 7, 'Nature Spring Purified Water 500ml', 10, 15.00, 150.00),
  (10, 5, 2, 'Coca-Cola Mismo 295ml', 25, 20.00, 500.00),
  (11, 5, 1, 'Lucky Me! Pancit Canton Original', 23, 15.00, 345.00),
  (12, 6, 6, 'Century Tuna Flakes in Oil 155g', 15, 38.00, 570.00),
  (13, 6, 10, 'Argentina Corned Beef 150g', 5, 44.00, 220.00),
  (14, 6, 5, 'Surf Powder Detergent 70g', 10, 12.00, 120.00),
  (15, 7, 7, 'Nature Spring Purified Water 500ml', 15, 15.00, 225.00),
  (16, 7, 8, 'SkyFlakes Crackers Single Pack', 10, 9.00, 90.00),
  (17, 7, 2, 'Coca-Cola Mismo 295ml', 2, 20.00, 40.00),
  (18, 7, 5, 'Surf Powder Detergent 70g', 1, 12.00, 10.00);

-- 8. Approval Requests
INSERT INTO approval_requests (
  id, requested_by, requested_by_name, requested_by_role,
  entity_type, action_type, target_id, summary, payload, previous_data,
  status, reviewed_by, reviewed_by_name, review_note, created_at, reviewed_at
) VALUES
  (
    1, 3, 'Janna P. Pa-Iman', 'Staff',
    'inventory', 'stock_in', 9,
    'Stock In +60 units for Colgate Great Regular 75ml (Out of Stock replenishment)',
    '{"inv_id": 9, "product_id": 9, "product_name": "Colgate Great Regular 75ml", "add_qty": 60, "note": "Emergency restock delivery from Luzon Essential Goods"}'::jsonb,
    '{"quantity_in_stock": 0}'::jsonb,
    'pending', NULL, NULL, '', '2026-12-04T08:00:00Z', NULL
  );

-- 9. Audit Logs
INSERT INTO audit_logs (id, actor_id, actor_name, action, entity_type, entity_id, details, created_at) VALUES
  (1, 1, 'John Reiner L. Barcelona', 'SYSTEM_INIT', 'system', NULL, 'Initialized RetailPro catalog and ROP thresholds', '2026-08-17T08:00:00Z');

-- 10. Sync sequences
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('suppliers', 'id'), COALESCE((SELECT MAX(id) FROM suppliers), 1));
SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1));
SELECT setval(pg_get_serial_sequence('inventory', 'id'), COALESCE((SELECT MAX(id) FROM inventory), 1));
SELECT setval(pg_get_serial_sequence('sales', 'id'), COALESCE((SELECT MAX(id) FROM sales), 1));
SELECT setval(pg_get_serial_sequence('sale_items', 'id'), COALESCE((SELECT MAX(id) FROM sale_items), 1));
SELECT setval(pg_get_serial_sequence('approval_requests', 'id'), COALESCE((SELECT MAX(id) FROM approval_requests), 1));
SELECT setval(pg_get_serial_sequence('audit_logs', 'id'), COALESCE((SELECT MAX(id) FROM audit_logs), 1));

-- 11. Verify row counts
SELECT 'users' AS tbl, COUNT(*) AS rows FROM users
UNION ALL SELECT 'suppliers', COUNT(*) FROM suppliers
UNION ALL SELECT 'products', COUNT(*) FROM products
UNION ALL SELECT 'inventory', COUNT(*) FROM inventory
UNION ALL SELECT 'sales', COUNT(*) FROM sales
UNION ALL SELECT 'sale_items', COUNT(*) FROM sale_items
UNION ALL SELECT 'approval_requests', COUNT(*) FROM approval_requests
UNION ALL SELECT 'audit_logs', COUNT(*) FROM audit_logs;
