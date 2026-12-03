# RetailPro — Sales & Inventory Management System with ROP Forecasting

A centralized web-based Sales, Point of Sale (POS), and Inventory Management System with Reorder Point (`ROP = (d × L) + SS`) forecasting, role-based UIs, and an Admin Approval workflow.

## Project Structure

- `index.html` — Single-page application shell (Login, Role-based Workspaces, Modals)
- `css/style.css` — Responsive design system, role accents, and `@media print` receipt styles
- `js/data-service.js` — Database-ready async repository layer (`localStorage` mock mode + Supabase adapter config)
- `js/app.js` — Application state, role permissions, POS, ROP engine, Admin Approval queue, SVG charts, and CRUD
- `supabase/schema.sql` — PostgreSQL schema & RLS setup for Supabase
- `vercel.json` — Static deployment configuration for Vercel

## Roles & Access

| Role | Demo Credentials | Workspace & Permissions |
|------|------------------|-------------------------|
| **Administrator** | `admin` / `admin123` | Full Owner Dashboard, Profile Dashboard (with embedded Staff/Products/Suppliers tabs), Pending Approvals review, Reports, POS, Inventory |
| **Cashier** | `cashier1` / `cash123` | POS-first Terminal UI, personal shift sales summary, receipt printing |
| **Staff** (Inventory) | `staff1` / `staff123` | Stock & ROP Operations workspace; catalog/supplier/stock changes route to **Pending Approvals** for Admin review |

## Connecting to Supabase & Deploying to Vercel

1. **GitHub**: Push this folder to your GitHub repository.
2. **Supabase**:
   - Create a new Supabase project and run `supabase/schema.sql` in the SQL Editor.
   - Update `SUPABASE_CONFIG` in `js/data-service.js` with your Project URL and Anon Key, and set `useSupabase: true`.
3. **Vercel**:
   - Import the GitHub repository in Vercel (Framework Preset: **Other** / Static, Root Directory: `RetailSystem` if nested).
   - Deploy — `vercel.json` handles headers and clean URLs automatically.

## Project Team (BSIS 3-D — ISPMGT 313)

- **John Reiner L. Barcelona** — Project Manager
- **Janna P. Pa-Iman** — Systems Analyst
- **Charies Tagnia** — Programmer
- **Instructor**: Prof. Charwin M. Padilla
