# AI Copilot Instructions for Bajaj Mukand Crane Data System

## Architecture Overview

This is a **Laravel 12 + React 19 + Inertia.js** full-stack application for monitoring live crane data (Bajaj Mukand). The architecture separates concerns into:

- **Backend**: Laravel REST controllers serving data via Inertia props
- **Frontend**: React TypeScript components with SSR support
- **Data Model**: JSON-based storage in `crane1` table with typed prefix groups (MH_, CT_, LT_, AH_)

## Key Data Flow & Patterns

### Crane Data Model (`app/Models/Crane1.php`)
- Single model storing JSON arrays via `protected $casts = ['data' => 'array']`
- Data keys use prefixes: `MH_*` (Motor Hoist), `CT_*`, `LT_*`, `AH_*` for grouped display
- Example: `MH_voltage`, `CT_current`, `LT_load_time`, `AH_altitude`

### Controller Pattern (`app/Http/Controllers/Crane1DataController.php`)
- `index()`: Returns paginated data with optional date filtering via query string
  - Accepts `?date=YYYY-MM-DD` for filtering `created_at`
  - Passes `selectedDate` back to React for UI state sync
- `show($id)`: Groups JSON data by prefix, formats timestamps as `d_M_Y : H_i_A`
- `exportById($id)`: Streams CSV with Key/Value pairs from stored JSON

### Frontend Route Structure
- Protected routes under `middleware(['auth', 'verified'])`
- `/crane1-data-viewer` → `Crane1DataViewer.tsx` (list with pagination)
- `/crane1-data-viewer/{id}` → `Crane1Show.tsx` (detail view)
- `/crane1-data-viewer/export/{id}` → CSV download
- `/crane1live` → Real-time monitoring component

## Development Workflow

### Local Development Commands
```bash
# Start multi-process dev environment (server + queue + vite + SSR)
npm run dev          # or composer dev

# With logging visible (queue, logs, SSR)
npm run dev:ssr

# Run tests
composer test        # Runs Pest via artisan test

# Code quality
npm run lint         # ESLint auto-fix
npm run format       # Prettier on resources/
```

### Key Build Tools
- **Vite** for asset bundling (entry: `resources/js/app.tsx`, SSR: `resources/js/ssr.tsx`)
- **Tailwind 4** + **Radix UI** for components (`resources/js/components/ui/`)
- **TypeScript** strict mode enabled
- **Pest** for testing with Laravel plugin

## Code Conventions & Patterns

### React Components (TypeScript)
- Entry point: `resources/js/app.tsx` - Inertia app initialization
- Page layout: `resources/js/layouts/app-layout.tsx` wraps authenticated pages
- Breadcrumb navigation passed as props: `BreadcrumbItem[]` type from `@/types`
- Date formatting: Use `dayjs` library (avoid native Date)
- Link navigation: Use `<Link>` from `@inertiajs/react`, not `<a>` tags
- State filtering: Maintain query string with `router.get(..., { preserveState: true })`

### PHP Controllers
- Return data via `Inertia::render('PageName', $props)`
- Use `optional()` helper for nullable fields (e.g., timestamps)
- Query filtering: Chain methods on `Crane1::query()` before `paginate(10)->withQueryString()`

### Database & Migrations
- Migrations stored in `database/migrations/`
- JSON column use: `$table->json('data')` for flexible key-value storage
- Always include `$table->timestamps()` for `created_at`/`updated_at`
- Tests use SQLite in-memory DB (see `phpunit.xml`)

## Inertia.js Integration Points

- Props passed from controller are automatically available in React components
- Type safety: No explicit type conversion needed for scalar props, use `as const` for literal types
- SSR enabled in `config/inertia.php` (daemon runs on `127.0.0.1:13714`)
- Test location lookups: `resource_path('js/pages')` with extensions `.jsx`, `.tsx`

## Testing Setup
- Framework: **Pest** (`tests/` directory with `Feature/` and `Unit/` subdirs)
- Database: SQLite in-memory (`:memory:`) during tests
- Run: `composer test` or `@php artisan test`
- Note: `QUEUE_CONNECTION=sync` in test env, `MAIL_MAILER=array`

## Path Aliases & Imports
- `@/*` maps to `resources/js/` (e.g., `import AppLayout from '@/layouts/app-layout'`)
- Components use React 19 JSX transform (automatic `jsx` import)
- No need for explicit React imports in `.tsx` files

## Common Pitfalls to Avoid
1. **Date filtering**: Always use Laravel's `whereDate('created_at', $searchDate)` for date-only comparison
2. **JSON querying**: Laravel casts handle array access—no manual JSON decoding needed
3. **Pagination URLs**: Use `withQueryString()` to preserve filter params across pages
4. **SSR scope**: Avoid browser APIs (localStorage, DOM) in page component body outside effects
5. **TypeScript strict mode**: All types must be explicit; use `any` only when absolutely necessary

## External Dependencies Worth Knowing
- **Ziggy**: Route helper for type-safe Laravel routes in JS (aliased in tsconfig)
- **Radix UI**: Headless component library for accessibility
- **Lucide React**: Icon library (used throughout UI)
- **Class Variance Authority**: Type-safe component variants (shadcn/ui pattern)
