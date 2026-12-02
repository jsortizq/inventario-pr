# InventarioPR — Sistema de Inventario y Caja

[![CI](https://github.com/jsortizq/inventario-pr/actions/workflows/ci.yml/badge.svg)](https://github.com/jsortizq/inventario-pr/actions)
[![Angular](https://img.shields.io/badge/Angular-21-dd0031)](https://angular.dev/)
[![Laravel](https://img.shields.io/badge/Laravel-11-ff2d20)](https://laravel.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)

A full-stack **inventory and cash register system** for small retail businesses. Angular 21 standalone-components frontend with Laravel 11 REST API backend. Features product tracking, daily sales, expense logging, and cash reconciliation with a fully functional **offline demo mode**.

## ✨ Features

### Frontend
- **Dashboard** — Real-time charts (ng2-charts/Chart.js) with 30-second auto-refresh, daily sales/expenses summary
- **Inventory management** — Full CRUD with category filtering, low-stock alerts, critical stock dashboard
- **Sales register** — Add sales by unit or box (with `unidades_por_caja` multiplier), auto-compute totals, validate stock
- **Daily cash reconciliation** — Revenue, costs, expenses, profit calculation with adjustable cash base
- **Sale deletion audit** — Soft-delete sales with stock rollback and audit trail
- **User management** — Admin and user roles with `cédula`-based identification
- **Dark mode** — Full dark theme toggle via signal-based `ThemeService`
- **Demo mode** — In-memory mock API interceptor with seeded data, no backend needed

### Backend (Laravel)
- **Sanctum token auth** with role-based middleware (`role:admin`)
- **Transactional sales** — Atomic multi-item sale processing with `lockForUpdate` for race-condition safety
- **Soft deletes** on products for audit integrity
- **RESTful API** with proper validation and error responses

## 🧪 Tests & requirements

- **16 feature tests (PHPUnit, 68 assertions)** cover authentication, role permissions, box vs unit sales, all-or-nothing transactions on insufficient stock, sale voiding with stock rollback and audit trail, and the daily cash reconciliation formula. CI fails the build if any test fails.
- **[Requirements specification (ES)](docs/requerimientos.md)**: actors and permissions, functional requirements, business rules, user stories with Gherkin acceptance criteria, non-functional requirements, a requirement → test traceability matrix, and a prioritized backlog of findings.

```bash
cd back && composer install && cp .env.example .env && php artisan key:generate && php artisan test
```

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 21 (standalone components, signals, `@if`/`@for` syntax) |
| Styling | Tailwind CSS 4 (`@custom-variant dark`) |
| Charts | ng2-charts + Chart.js |
| Backend | Laravel 11 + PHP 8.3 |
| Auth | Laravel Sanctum (token-based) |
| Database | MySQL/SQLite with Eloquent ORM |
| Testing | Vitest (frontend), PHPUnit (backend) |

## 🚀 Getting Started

### Frontend only (demo mode)
```bash
cd front
npm install
npm run build:demo    # Builds with in-memory mock API
npx http-server dist/INVENTARIO-PR  # Serve the demo
```

### Full stack
```bash
# Backend
cd back
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve

# Frontend
cd front
npm install
ng serve
```

## 🔧 Bug Fixes Applied

This codebase includes several critical fixes from the original:

### Security
- **Mass assignment vulnerability** (`UsuarioController::update`) — Changed `$request->all()` to validated-only fields, preventing injection of arbitrary columns

### Data Integrity
- **Double password hashing** (`UsuarioController::store`) — Removed explicit `bcrypt()` call since the `User` model already has a `'hashed'` cast on `contrasena`
- **Non-atomic sales** (`VentaController::store`) — Wrapped multi-item sale loop in `DB::transaction` with `lockForUpdate()` to prevent partial writes and race conditions
- **Invalid seeder data** (`VentaSeeder`) — Fixed `tipo` values from `'por_menor'`/`'por_mayor'` to valid `'unidad'`/`'caja'`

### Calculation Accuracy
- **Cost calculation bug** (`CajaController` + `DashboardController`) — Box-type (`caja`) sales now correctly multiply by `unidades_por_caja` when computing cost of goods sold

### Frontend
- **Hard redirect on 401** (`auth.interceptor.ts`) — Replaced `window.location.href = '/login'` with Angular `Router.navigate()`, preserving app state and supporting hash routing

## ⚡ Performance Optimization

- **Lazy-loaded routes** — All 8 view components use `loadComponent` instead of eager imports, reducing initial bundle from **652KB → 534KB** (18% reduction)
- Route-level code splitting with named chunks for easy debugging

## 🎨 Demo Mode Architecture

The demo mode is a standalone build configuration that replaces the HTTP layer:

1. **`environment.demo.ts`** — Sets `demo: true` flag
2. **`demo.interceptor.ts`** — Functional HTTP interceptor that:
   - Intercepts all `/api/*` requests
   - Maintains full in-memory state (products, sales, expenses, users, cash)
   - Seeds realistic initial data (10 products, 2 users, sample sales)
   - Persists to `localStorage` across page reloads
   - Simulates 300ms network delay for realism
3. **Hash routing** — `withHashLocation()` enabled in demo for static hosting
4. **Angular `fileReplacements`** — Swaps environment files at build time

### Demo Credentials
| Role | User | Password |
|------|------|----------|
| Admin | `admin` | `admin123` |
| Vendedor | `vendedor` | `vend123` |

## 📁 Project Structure

```
front/
├── src/app/
│   ├── components/
│   │   ├── login/          # Auth screen with demo hints
│   │   ├── sidebar/        # Navigation with SVG logo
│   │   ├── dashboard/      # Charts + summary cards
│   │   ├── inventario/     # Product CRUD
│   │   ├── registro-ventas/
│   │   ├── caja-diaria/
│   │   ├── alertas-stock/
│   │   ├── eliminar-ventas/
│   │   └── usuarios/
│   ├── services/
│   │   ├── auth.service.ts        # Signal-based auth
│   │   ├── auth.interceptor.ts    # Token + 401 handler
│   │   ├── demo.interceptor.ts    # Mock API layer
│   │   ├── inventario.service.ts  # Product CRUD service
│   │   ├── theme.service.ts       # Dark mode toggle
│   │   └── usuarios.service.ts
│   ├── guards/
│   │   ├── auth.guard.ts
│   │   └── role.guard.ts
│   └── environments/
│       ├── environment.ts
│       └── environment.demo.ts
back/
├── app/
│   ├── Http/Controllers/Api/
│   │   ├── AuthController.php
│   │   ├── DashboardController.php
│   │   ├── ProductoController.php
│   │   ├── VentaController.php
│   │   ├── CajaController.php
│   │   ├── GastoController.php
│   │   └── UsuarioController.php
│   └── Models/
├── database/
│   ├── migrations/
│   └── seeders/
└── routes/api.php
```

## 📄 License

MIT
