# Client Assistant Guidelines (CLAUDE.md)

## MANDATORY SKILLS: Taste Skill + Ponytail Mode

**Always use both 'Taste skill' (`design-taste-frontend` / `taste-skill`) and 'ponytail' skills.**

- **Default Design Rule**: Always use **Taste skill** for all frontend design, page layouts, UI components, styling, typography, and polish.
- **Explicit Override**: If the user explicitly asks to use another frontend design skill, switch to that specific skill for the requested task.
- **Engineering Rule**: Always use **Ponytail skill** to keep code clean, reusable, concise, and free of unnecessary complexity.

---

## 1. Ponytail Principles for Frontend

> **Stop writing unnecessary code. Keep components clean, reusable, and minimal.**

- **Reuse Existing Components**:
  - Always check `src/components/` before creating new UI elements:
    - `ui.jsx` — Reusable buttons, inputs, badge, container, modal, drawer, etc.
    - `ProductCard.jsx` — Standardized product display card.
    - `icons.jsx` — Reusable SVG icons.
    - `Header.jsx`, `Footer.jsx`, `Floating.jsx` — Core layout and persistent floating actions.
  - Check `src/lib/` before writing data-fetching or state logic:
    - `api.js` — `api(path, options)` fetch helper and `useApi(path)` hook.
    - `cart.jsx` — `useCart()` context for cart operations.
    - `site.js` — Single source of truth for contact info, WhatsApp links, crafts, and brand stories.
- **No Over-Engineering**:
  - Do not install heavy state libraries (Redux, MobX, Zustand) or complex utility packages when React state, hooks, or context already solve it cleanly.
  - Avoid creating deeply nested wrapper components or prop-drilling factories. Keep props simple and predictable.
  - Remove dead styles, unused imports, and redundant markup.

---

## 2. Taste Skill — Anti-Slop Heritage Aesthetic

Rangvanat is a luxury handcrafted Khadi fashion brand ("Khadi Art by Rangvesh"). Apply the **Taste skill** to deliver a website matching the caliber of top design-led companies (such as figma.com and x.ai):

1. **Anti-Slop Standard**:
   - Never produce generic, templated, or "AI-made" looking pages.
   - Plain, clear editorial copy: say directly what is offered with elegance and restraint.
   - Real product photography and craft textures over decorative shapes or placeholder art.
2. **Layout & Grid**:
   - **One section per screen**: The hero stands alone on the first screen at desktop (1440x900). Every major section feels intentional, spacious, and uncrowded.
   - **Equal margins**: Strict alignment with equal left and right content margins across the site.
3. **Brand Palette & Typography**:
   - **Maroon**: `#8C2901` (primary brand color, logo "RANG", CTA buttons, primary accents).
   - **Gold**: `#CCA756` (logo "VANAT", borders, dividers, subtle hover accents).
   - **Cream / Linen Paper**: `#FAF7F2` background with subtle texture, dark maroon-brown body text.
   - **Fonts**: Editorial serif for headings (Cormorant Garamond / Newsreader) + clean sans for body/labels (Jost / DM Sans).
4. **Quiet Micro-Interactions**:
   - Calm, purposeful motion using GSAP or lightweight CSS transitions.
   - Linked cards lift 2px with smooth shadows; product imagery subtly scales (1.02–1.03) within its frame on hover.
   - Buttons step smoothly on hover and press on click.
   - Avoid aggressive spinners, dizzying 3D tilts, or automatic carousels. Respect `prefers-reduced-motion`.

---

## 3. Client Architecture & Conventions

- **Tech Stack**: React 19, Vite 8, Tailwind CSS v4, GSAP 3, React Router v8.
- **Directory Structure**:
  - `src/components/` — Shared, reusable UI components.
  - `src/lib/` — Shared libraries, API helpers, contexts, brand constants.
  - `src/pages/` — Route-level views (e.g., `Home.jsx`, `Shop.jsx`, `Product.jsx`, `Cart.jsx`).
  - `public/` — Static brand SVGs, webp textures, and fallback imagery.
- **Data Fetching Pattern**:
  - Use `api(path)` for mutations/actions.
  - Use `useApi(path)` for simple GET requests (`{ data, loading, error }`).
- **Styling**:
  - Use Tailwind CSS v4 utility classes.
  - Avoid inline style tags except for dynamic values (such as image URLs or GSAP animated transforms).

---

## 4. Commands

- `npm run dev` — Run Vite dev server with host access (proxies `/api` and `/uploads` to backend).
- `npm run build` — Build production bundle.
- `npm run lint` — Run ESLint rules.
