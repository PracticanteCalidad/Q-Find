# PREBEL — NextJS Enterprise Template

> Base template for internal enterprise web applications at PREBEL S.A.S. BIC.  
> **Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · Redux Toolkit · TanStack Query · React Hook Form · Zod · Keycloak · Motion**

Built with **Atomic Design** (atoms → molecules → organisms → templates), full **light / dark** theming, **mobile / tablet / desktop** responsiveness, and **WCAG AA** accessibility.

---

## Quick start

```bash
cp .env.local.example .env.local   # fill in your environment values
npm install
npm run dev
# → http://localhost:3000  (redirects to /inicio)
```

Production build:

```bash
npm run build && npm run start
```

---

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 15 — App Router, Server + Client Components |
| UI runtime | React 19 |
| Language | TypeScript 5.7 (strict) |
| Styling | Tailwind CSS v4 + semantic CSS-variable design tokens |
| Global state | Redux Toolkit (UI slice wired; add feature slices as needed) |
| Server state | TanStack Query v5 |
| Forms | React Hook Form + Zod resolver |
| Auth | Keycloak JS (PKCE, token refresh, RBAC permissions) |
| Icons | Lucide React |
| Motion | Motion (Framer Motion v11) |
| HTTP client | Axios — pre-configured with Keycloak Bearer token |

---

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_KEYCLOAK_URL` | Keycloak server URL (e.g. `https://auth.example.com`) |
| `NEXT_PUBLIC_KEYCLOAK_REALM` | Keycloak realm name |
| `NEXT_PUBLIC_KEYCLOAK_CLIENT_ID` | Keycloak client ID |
| `NEXT_PUBLIC_API_URL` | Base URL of your backend API |

---

## Route structure

```
/                             → redirect to /inicio
/inicio                       Landing — welcome + quick-access route cards
──────────────────────────────
/showcase/componentes         Design system: colours, controls, labels, toggles, alerts, tables
/showcase/formularios         Validated form example (RHF + Zod, all input types)
──────────────────────────────
/modulos/panel                Placeholder — replace with your module
/modulos/gestion              Placeholder — replace with your module
/operaciones/actividad        Placeholder — replace with your module
/operaciones/usuarios         Placeholder — replace with your module
──────────────────────────────
/configuracion                Section index
/configuracion/accesos        Users table with search + role filter (DataTable pattern)
```

---

## Component library

```
src/components/
├── atoms/
│   ├── Button           (primary · secondary · ghost · danger · nav; sm/md/lg; loading)
│   ├── Input            (with invalid state)
│   ├── Textarea         (with invalid state)
│   ├── Select           (with invalid state)
│   ├── Checkbox         (with indeterminate)
│   ├── Switch           (sm / md, controlled + uncontrolled)
│   ├── RadioGroup       (vertical / horizontal, with descriptions)
│   ├── Alert            (info · success · warning · error, dismissible)
│   ├── Badge            (blue · green · coral · slate)
│   ├── StatusBadge      (active · warning · maintenance · inactive)
│   ├── FilterChip       (toggleable with count)
│   ├── Avatar           (initials fallback)
│   ├── IconButton       (accessible icon-only button)
│   ├── Spinner          (configurable size)
│   ├── Divider          (horizontal / vertical)
│   ├── Surface          (glass card base, optional interactive hover)
│   └── charts/          AreaChart · BarChart · DonutChart (dependency-free SVG)
│
├── molecules/
│   ├── Field            (label + control + error + hint)
│   ├── Tabs + TabsPanel (animated, badge support)
│   ├── Modal            (animated, ESC-to-close, scroll-lock)
│   ├── DataTable        (responsive, hideOnMobile columns, row click)
│   ├── KpiCard          (metric + trend + icon)
│   ├── PageHeader       (title + description + actions slot)
│   ├── RouteCard        (navigation card for landing pages)
│   ├── Dropdown         (menu dropdown)
│   ├── EmptyState       (icon + title + description + action)
│   ├── ConfirmDialog    (confirm / cancel modal)
│   └── ThemeToggle      (light / dark switch)
│
├── organisms/
│   ├── Sidebar          (collapse + mobile drawer + animated nav glow)
│   ├── Header           (breadcrumb · notifications · user menu · theme toggle)
│   ├── Footer           (version + brand bar)
│   ├── NotificationsMenu
│   └── UserMenu
│
└── templates/
    ├── PageContainer    (consistent max-width + gutters)
    ├── SectionIndex     (auto-generates subsection landing from navigation config)
    ├── ShowcaseView     (tabbed component catalogue)
    ├── FormShowcaseView (full validated form example)
    ├── AccesosView      (users table — RBAC-ready pattern)
    └── ComingSoonView   (placeholder for in-progress modules)
```

---

## Adding a new module

1. **Create the route** under `src/app/(app)/<module>/page.tsx`
2. **Register it** in `src/config/navigation.ts` — the sidebar, breadcrumbs and Inicio cards all drive from this single config
3. **Add a Redux slice** (optional) at `src/store/slices/<module>Slice.ts` and register it in `src/store/index.ts`
4. **Add TanStack Query hooks** for server data under `src/hooks/use<Module>.ts`
5. Use `ComingSoonView` for the page while in development, then swap for the real view

---

## State management

### Redux — global UI state
`src/store/slices/uiSlice.ts` ships with the template and manages `globalLoading` and `banner`. Add feature slices alongside it.

```ts
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { showBanner } from "@/store/slices/uiSlice";

const dispatch = useAppDispatch();
dispatch(showBanner({ message: "Guardado correctamente", variant: "success" }));
```

### TanStack Query — server state
Wire a query hook in `src/hooks/use<Feature>.ts` using the pre-configured `apiClient` (Axios + Keycloak auth). TanStack Query handles caching, background refetching, and optimistic updates.

---

## Auth (Keycloak)

Authentication is handled by `KeycloakProvider` (PKCE flow, `login-required`). The provider:

- Redirects unauthenticated users to Keycloak automatically
- Refreshes the access token before it expires
- Exposes the current user via `useCurrentUser()` (name, email, roles, permissions)

`apiClient` attaches the Bearer token on every request via an Axios interceptor.

Permissions are modelled in `src/types/auth.ts` — extend `Permisos` with your application-specific flags and read them from `useCurrentUser().permisos`.

---

## Theming

All colours are CSS custom properties in `src/app/globals.css`, scoped to `[data-theme="light"]` and `[data-theme="dark"]`. `ThemeProvider` toggles `data-theme` on `<html>` and persists the choice to `localStorage`; it falls back to the OS preference on first visit.

**Brand palette:**

| Token | Hex | Use |
|---|---|---|
| `--color-brand-navy` | `#143259` | Primary action, sidebar mark |
| `--color-brand-blue` | `#6595BF` | Accent, links, focus ring |
| `--color-brand-green` | `#72A689` | Success, positive trend |
| `--color-brand-coral` | `#F27D72` | Danger, alert, negative trend |

---

## Form validation pattern

Forms use **React Hook Form** with a **Zod resolver**. Schemas live in `src/schemas/` and are shared between client and server. See `showcase.schema.ts` for the canonical pattern and `FormShowcaseView` for the complete implementation.

```ts
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mySchema, type MyFormData } from "@/schemas/my.schema";

const { register, handleSubmit, formState: { errors } } = useForm<MyFormData>({
  resolver: zodResolver(mySchema),
});
```

---

## Accessibility

- Semantic HTML landmarks (`<nav>`, `<main>`, `<header>`, `<footer>`)
- `aria-current="page"` on active nav items
- `aria-expanded` on collapsible menus
- `role="dialog"` + `aria-modal` + Escape-to-close on modals
- `role="alert"` on inline form errors
- Labelled icon buttons, visible focus rings
- `prefers-reduced-motion` — all transitions and animations are suppressed

---

## Scripts

```bash
npm run dev        # start development server
npm run build      # production build
npm run start      # serve production build
npm run lint       # ESLint
```

---

© 2026 PREBEL S.A.S. BIC
