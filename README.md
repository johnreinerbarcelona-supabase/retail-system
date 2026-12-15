# RetailPro

Open index.html directly for a local sample store, or select **Try the local demo** on the hosted site. Demo changes stay in one browser. Use sample information only. Sign out before switching roles.

| Portal | Local demo username | Local demo password |
|---|---|---|
| Admin | admin | admin123 |
| Staff | staff1 | staff123 |
| Staff (cashier) | cashier1 | cash123 |
| Supplier | supplier1 | supply123 |
| Customer | customer1 | cust123 |

Customers can browse active items, add products to their cart, and place direct **Online Orders** (Pickup or Delivery) as a guest or by signing in to track their order status. Administrators and Cashiers manage incoming orders under **Online Orders**. Administrators create supplier accounts through Staff → Add Staff Member → Supplier and choose an active company. Supplier accounts see linked products and stock levels.

## Inventory

Web / POS units are available to sell. Manage boxes receives unopened boxes, transfers full boxes to sellable stock, or packs sellable units into boxes. A product keeps its pack size until the last box is opened. Staff movements require approval. Low-stock alerts use sellable units. Supplier restock suggestions consider both balances.

## Live setup

1. Review the target database and back it up. Run supabase/schema.sql as the project owner. This script expects the RetailPro tables or an empty dedicated database with pgcrypto in extensions. It revokes direct client table access and uses a single retail RPC. It hashes legacy plaintext passwords. Rotate publicly known demo credentials before enabling real use.
2. On an empty project, provision the first active Administrator in public.users through the SQL editor with a unique username, full_name, email and a bcrypt password_hash generated with extensions.crypt and extensions.gen_salt('bf',10). Do not commit credentials. Create suppliers, accounts and products from the dashboard.
3. Set the project URL and publishable key in js/data-service.js. Never embed a service-role key. Deploy the repository root as a static site on Vercel. Verify the customer catalog and all roles against the live project.
4. Sessions last up to eight hours and are held in memory by the browser. Reloading requires a new login. Internal views poll every 20 seconds when idle. Concurrent changes can require a fresh sign-in before retrying. Check receipts after network interruptions.

This is a small-store prototype. Add login rate limiting and review access policies, account recovery and regional data requirements before handling real customer or financial data.
