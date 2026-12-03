-- RetailPro Sample Seed Data for Supabase
-- Run this AFTER supabase/schema.sql in the Supabase SQL Editor

INSERT INTO users (id, username, password_hash, full_name, email, phone, role, status) VALUES
  (1, 'admin', 'admin123', 'John Reiner L. Barcelona', 'admin@retailpro.ph', '0917-555-0101', 'Administrator', 'active'),
  (2, 'cashier1', 'cash123', 'Maria Clara Santos', 'cashier@retailpro.ph', '0917-555-0102', 'Cashier', 'active'),
  (3, 'staff1', 'staff123', 'Janna P. Pa-Iman', 'staff@retailpro.ph', '0917-555-0103', 'Staff', 'active')
ON CONFLICT (username) DO NOTHING;

INSERT INTO suppliers (id, supplier_name, contact_person, phone, email, address, lead_time_days, status) VALUES
  (1, 'Metro Manila Wholesale Corp.', 'Roberto Cruz', '02-8555-1234', 'orders@metrowholesale.ph', '123 Rizal Ave., Sampaloc, Manila', 3, 'active'),
  (2, 'Pacific Beverages & Snacks Inc.', 'Elena Mendoza', '0918-444-5678', 'supply@pacificbev.ph', '45 EDSA, Mandaluyong City', 5, 'active'),
  (3, 'Luzon Essential Goods Trading', 'Marco Villanueva', '0922-333-9012', 'sales@luzonessentials.ph', '78 Shaw Blvd., Pasig City', 7, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, barcode, product_name, category, unit_price, cost_price, avg_daily_demand, supplier_id, status) VALUES
  (1, '4800016644115', 'Lucky Me! Pancit Canton Original', 'Food & Noodles', 15.00, 11.50, 25, 1, 'active'),
  (2, '4800016644221', 'Coca-Cola Mismo 295ml', 'Beverages', 20.00, 15.00, 30, 2, 'active'),
  (3, '4800361390812', 'Nescafe Classic 25g Sachet', 'Beverages', 18.00, 13.50, 20, 2, 'active'),
  (4, '4800092110443', 'Safeguard Pure White Soap 130g', 'Personal Care', 42.00, 33.00, 8, 3, 'active'),
  (5, '4806502350019', 'Surf Powder Detergent 70g', 'Household', 12.00, 8.50, 18, 3, 'active'),
  (6, '4800194121316', 'Century Tuna Flakes in Oil 155g', 'Canned Goods', 38.00, 30.00, 12, 1, 'active'),
  (7, '4800049711129', 'Nature Spring Purified Water 500ml', 'Beverages', 15.00, 9.00, 35, 2, 'active'),
  (8, '4800611520105', 'SkyFlakes Crackers Single Pack', 'Snacks', 9.00, 6.50, 22, 1, 'active'),
  (9, '4800088120111', 'Colgate Great Regular 75ml', 'Personal Care', 58.00, 44.00, 6, 3, 'active'),
  (10, '4800216110220', 'Argentina Corned Beef 150g', 'Canned Goods', 44.00, 35.00, 10, 1, 'active')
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

-- Sync identity sequences after manual ID inserts
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('suppliers', 'id'), COALESCE((SELECT MAX(id) FROM suppliers), 1));
SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1));
SELECT setval(pg_get_serial_sequence('inventory', 'id'), COALESCE((SELECT MAX(id) FROM inventory), 1));
