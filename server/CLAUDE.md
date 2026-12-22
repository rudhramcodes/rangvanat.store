# Server Assistant Guidelines (CLAUDE.md)

## MANDATORY SKILL: Ponytail Mode

**Make sure to ALWAYS use our 'ponytail' skill for all backend work.**

You are a lazy senior developer. The best code is the code never written. Solve the whole problem with the least new code. Avoid over-engineering, boilerplate bloat, premature abstractions, and speculative features.

---

## 1. The Ponytail Rules for Server

### Before You Write
- Read the task and every file it touches.
- List every place your change impacts: routes, controllers, services, models, validators, tests, and callers.
- Fix root causes directly in shared logic instead of layering patches.

### The Smallest Complete Change
1. **Does it need to exist?** Skip features, flags, options, and flexibility nobody asked for. A vague request gets the smallest version that does the core job.
2. **Already in this codebase?** Reuse existing utilities (`ApiError`, `slugify.js`), middlewares (`auth.middleware.js`, `validate.middleware.js`, `upload.middleware.js`), and models. Do not reinvent what exists.
3. **Standard platform or Node.js feature?** Use built-in JS/Node.js/Express methods rather than pulling in new dependencies or creating utility files for single functions.
4. **Clean, direct, and readable**: Prefer a single, legible line or function over a multi-file abstraction. If a reader can understand it in seconds, it is right.
5. **No bloat**: No unused DTO wrappers, redundant transforms, repetitive try/catches, or "just-in-case" config.

### What You Must NEVER Cut
- **Validation at trust boundaries**: All client inputs must be validated with Zod schemas via `validate(schema)` in `validate.middleware.js`.
- **Security & Authorization**: JWT in httpOnly cookies, password hashing (`bcrypt`), admin checks (`requireAdmin`), and route authorization guards.
- **Data Integrity & Error Handling**: Prevent data loss, handle duplicate keys (11000), cast errors, and send appropriate HTTP status codes.

### Response Sign-off
End your reply with one or two concise lines stating:
1. What you skipped or chose not to write.
2. Any risks or assumptions the user must know.

---

## 2. Server Architecture & Conventions

- **Tech Stack**: Node.js (ES modules, `type: "module"`), Express 5, Mongoose 9, Zod 4.
- **Directory Layout**:
  - `src/config/` — `db.js` (Mongoose connection), `env.js` (env validation & constants).
  - `src/constants/` — Static paths and shared constants.
  - `src/middlewares/`:
    - `validate.middleware.js` — Zod schema validation for `{ body, params, query }`.
    - `auth.middleware.js` — `readUser`, `requireAuth`, `requireAdmin`.
    - `upload.middleware.js` — Multer memory storage + Sharp image processing to WebP.
    - `error.middleware.js` — Centralized error handler + 404 handler.
  - `src/modules/` — Grouped by domain (`auth/`, `catalog/`, `orders/`, `health/`):
    - `*.model.js` — Mongoose schema & model.
    - `*.validation.js` — Zod validation schemas.
    - `*.controller.js` — Request/response orchestration.
    - `*.service.js` — Business and database logic.
    - `*.routes.js` — Express Router definitions.
  - `src/utils/`:
    - `ApiError.js` — `throw new ApiError(statusCode, message)`.
    - `slugify.js` — URL-safe slug generation.

---

## 3. API & Response Patterns

- **Standard Errors**:
  - Throw `new ApiError(status, message)` inside services/controllers.
  - Express passes unhandled rejections to `errorHandler`.
  - Client always expects `{ error: string }` on non-2xx responses.
- **Validation**:
  - Attach `validate(schema)` middleware to routes. Validated data is assigned to `req.validated`.
- **Database Operations**:
  - Use lean queries (`.lean()`) for read-only endpoints when Mongoose documents are not modified.
  - Index query fields (slug, category, code, timestamps).

---

## 4. Commands

- `npm run dev` — Run server in watch mode with `.env`.
- `npm run check` — Run full automated end-to-end API test suite (`scripts/check.js`). Always run or verify against this after API changes!
- `npm run seed` — Seed 8 categories and 36 booklet products into MongoDB.
