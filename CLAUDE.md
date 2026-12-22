# Rangvanat Store — Assistant Guidelines (CLAUDE.md)

Welcome to the **Rangvanat** repository (Khadi Art by Rangvesh). This is a focused e-commerce monorepo containing a React frontend (`client/`) and an Express/MongoDB backend (`server/`).

---

## 1. Core Engineering Principle: Anti-Complexity & Reusability

> **The best code is the code never written. Solve the whole problem with the least new code.**

- **Stop Unnecessary Code & Over-Engineering**:
  - Never add speculative features, "for later" abstractions, unused wrappers, or unnecessary configuration.
  - Avoid creating helper files or utility layers when standard platform APIs or 1–2 inline lines suffice.
  - Write clean, modular, and reusable code. Before writing new code, check what already exists and reuse it.
  - Deletion and consolidation beat addition. Maintain existing structure and conventions.

---

## 2. Skill Allocation by Workspace Domain

Always follow the required skills based on the part of the codebase being worked on:

### Backend (`server/`)
- **Always use our 'ponytail' skill**.
- Operate as a lazy senior developer: minimal changes, standard library usage, zero unnecessary layers, maximum reusability, and robust trust boundaries (Zod validation, error handling, auth).

### Frontend (`client/`)
- **Always use 'Taste skill' (`design-taste-frontend` / `taste-skill`) AND 'ponytail' skills**.
- **Default for frontend design**: Always use **Taste skill** for UI design, styling, layout, typography, and visual polish.
- **Exception**: If the user explicitly asks to use another frontend design skill, use that specified skill instead.
- Combine Taste skill's anti-slop aesthetic standards with Ponytail's minimal, reusable code philosophy.

---

## 3. Project Structure

```
rangvanat.store/
├── CLAUDE.md               # Root assistant guidelines (this file)
├── PLAN.md                 # Project architecture, brand system & specifications
├── client/                 # Frontend: React 19, Vite, Tailwind CSS v4, GSAP, React Router v8
│   ├── CLAUDE.md           # Client-specific rules (Taste skill + Ponytail)
│   ├── src/components/     # Reusable UI components (ui.jsx, ProductCard, Header, Footer)
│   ├── src/lib/            # Shared utilities (api.js, cart.jsx, site.js)
│   └── src/pages/          # Route pages (Home, Shop, Product, Cart)
└── server/                 # Backend: Node.js, Express, MongoDB / Mongoose, Zod
    ├── CLAUDE.md           # Server-specific rules (Ponytail skill)
    ├── scripts/            # check.js (end-to-end API test), seed.js (database seed)
    └── src/
        ├── config/         # Database and environment config
        ├── middlewares/    # Auth, error, upload, validation middlewares
        ├── modules/        # Modular domains: auth, catalog, orders, health
        └── utils/          # ApiError.js, slugify.js
```

---

## 4. Key Workflows & Commands

### Backend (`server/`)
- `cd server && npm run dev` — Run development server (runs with `--watch` on port 5050).
- `cd server && npm run check` — Run end-to-end API verification suite (requires server running).
- `cd server && npm run seed` — Seed catalog data (36 booklet products + 8 categories).

### Frontend (`client/`)
- `cd client && npm run dev` — Run Vite development server (proxies `/api` and `/uploads` to port 5050).
- `cd client && npm run build` — Production build.
- `cd client && npm run lint` — ESLint checks.

---

## 5. Universal Development Rules

1. **Precision & Smallest Diffs**:
   - Inspect every file and caller touched before editing.
   - Fix issues at their root cause rather than patching over symptoms with extra wrapper code.
2. **Never Cut Vital Guarantees**:
   - Never skip validation at trust boundaries (Zod schemas on API inputs).
   - Never compromise security (JWT cookie auth, bcrypt hashing, admin route guards).
   - Never bypass error handling that prevents data loss or unexpected crashes.
3. **Keep It Clean & Reusable**:
   - When building a component or utility, ensure it is clean, understandable at a glance, and reused across matching call sites.
