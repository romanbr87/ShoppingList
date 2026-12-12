# AGENTS.md — רשימהלי (ShoppingList)

This file provides architectural context, coding conventions, and deployment guidelines for AI coding agents working on the **רשימהלי (ShoppingList)** Next.js application deployed on Vercel.

---

## 1. Project Overview
- **App Name:** רשימהלי (ShoppingList)
- **Live URL:** `https://shopping-list1.vercel.app/`
- **Purpose:** A client-side, zero-auth, bilingual-ready (primarily Hebrew RTL) shopping list management web application. Users can create, bulk-add, edit, reorder, check off, import, merge, and export shopping lists locally as JSON files.
- **Tech Stack:**
  - **Framework:** Next.js (Pages Router)
  - **UI Library:** React 18+, React-Bootstrap, Bootstrap 5
  - **Icons:** `react-icons/bs` (Bootstrap Icons)
  - **Device Detection:** `react-device-detect`
  - **Language:** JavaScript (ES6+, `.js` / `.jsx`)
  - **Hosting / CI:** Vercel

---

## 2. Directory & File Structure

```text
├── pages/
│   ├── _app.js                 # Global layout (Header, Footer), Bootstrap CSS, SEO/JSON-LD Head tags
│   ├── _document.js            # HTML root configured with lang="he" and dir="rtl"
│   ├── index.jsx               # Landing page with hero section, feature cards, and onboarding steps
│   └── ShoppingListPage.jsx    # Core application state, file I/O (import/merge/export), and toolbar
├── components/
│   ├── Header.jsx              # Sticky RTL Navbar with route links and About modal trigger
│   ├── Footer.jsx              # Global footer (referenced in _app.js)
│   ├── AboutModal.jsx          # Project info, features list, tech badges, and author links
│   ├── ManualEditModal.jsx     # Bulk text parser modal (`Item Name | Description` per line)
│   ├── ShoppingListTable.jsx   # Responsive wrapper switching between Mobile Cards and Desktop Table
│   ├── TableBody.jsx           # Item rendering, inline/bulk editing, drag-and-drop, mobile reorder, double-click check-off
│   └── AddItemForm.jsx         # Inline new-item creation row (desktop) / stacked form (mobile)
├── utils/
│   └── listUtils.js            # Pure helper functions: mergeLists, convertObjectToList, isValidItemArray, isDuplicate
└── styles/
    └── style.css               # Custom global CSS overrides
```

---

## 3. Core Architecture & State Management

### Data Schema
Each shopping list item follows this structure:
```js
{
  id: string,          // Generated via crypto.randomUUID()
  name: string,        // Required, trimmed
  description: string  // Optional, trimmed (quantity/notes)
}
```
*Note: When exported to JSON, `id` is stripped; only `{ name, description }` objects are serialized.*

### State Flow (`pages/ShoppingListPage.jsx`)
- **Single Source of Truth:** `shoppingList` state lives in `ShoppingListPage.jsx` and is passed down to `ShoppingListTable` and `TableBody`.
- **Dirty State Tracking:** `savedSnapshot` stores a serialized JSON string of `{ name, description }` pairs. `hasUnsavedChanges` compares the current list against `savedSnapshot` to warn users via `window.onbeforeunload` and `window.confirm` before clearing or importing over unsaved data.
- **Dual Modes (`isEditing` toggle):**
  - **View Mode (`isEditing === false`):** Users can double-click rows/cards to toggle strikethrough completion (`checkedItems` local state in `TableBody.jsx`), or click Edit/Delete per item.
  - **Edit Mode (`isEditing === true`):** All items render as live inputs (committing on `onBlur` via `bulkDrafts`), desktop rows become draggable (`HTML5 Drag & Drop`), and mobile cards expose Up/Down reorder buttons.

### Deduplication Rules
- Uniqueness is determined by a case-insensitive composite key:
  `${name.trim().toLowerCase()}-${description.trim().toLowerCase()}`
- Enforced across single-item additions, inline edits, bulk modal additions, and JSON file merges.

---

## 4. UI, Styling & RTL Conventions

1. **Strict RTL Support:**
   - `_document.js` sets `<Html lang="he" dir="rtl">`.
   - Maintain `dir="rtl"` on modals, containers, and forms.
   - Use Bootstrap 5 logical spacing utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`) instead of `ml-*` / `mr-*`.
   - **Scrollbars Workaround:** In `ShoppingListTable.jsx`, scrollable containers use an outer `dir="ltr"` wrapper and inner `dir="rtl"` wrapper to keep scrollbars consistently positioned without breaking RTL text flow. Preserve this pattern when modifying scrollable tables/lists.
2. **Responsive Breakpoints:**
   - Mobile views (`< md` / `< 768px`) render `ListGroup` cards (`isMobile={true}`).
   - Desktop views (`>= md`) render a sticky-header, sticky-footer `<Table>`.
3. **Language & Copy:**
   - All user-facing text, alerts, confirmations, and `aria-label` attributes are in **Hebrew**. Keep UI copy natural, concise, and consistent with existing terminology (e.g., `מצב עריכה`, `מצב צפייה`, `הוספה ידנית`, `ייבוא`, `מיזוג`, `ייצוא`).

---

## 5. Next.js & Vercel Guidelines

- **Router Type:** Uses Next.js **Pages Router** (`pages/`). Do **not** introduce `app/` directory routes unless explicitly migrating the entire project.
- **Client-Side APIs:**
  - `crypto.randomUUID()`, `FileReader`, `Blob`, `URL.createObjectURL`, and `window.confirm` / `window.prompt` are used directly in event handlers and `useEffect`.
  - Ensure any new browser-only APIs (like `react-device-detect` in `pages/index.jsx`) run inside `useEffect` or client event handlers to prevent SSR hydration mismatches during Vercel builds.
- **Static & SEO Metadata:**
  - Global meta tags, Open Graph, Twitter Cards, PWA manifest (`/manifest.json`), and JSON-LD schemas are centralized in `pages/_app.js`.
  - Production domain is hardcoded as `https://shopping-list1.vercel.app/` for canonical and OG URLs.
- **Vercel Deployment Checklist:**
  - Run `npm run build` (or `next build`) locally before pushing to verify zero ESLint/SSR build errors.
  - Ensure `public/` contains `/icon.png`, `/image.jpeg`, and `/manifest.json` referenced in `_app.js`.
  - No server-side environment variables or database connections are required; the app deploys cleanly as a static/hybrid frontend on Vercel.

---

## 6. Rules for AI Agents

- **Do Not Break File Formats:** JSON import supports both arrays of `{ name, description }` and key-value object maps (via `convertObjectToList`). Maintain backwards compatibility in `utils/listUtils.js`.
- **Keep Components Modular:** Keep pure list manipulation and validation logic inside `utils/listUtils.js` rather than coupling it to React-Bootstrap components.
- **Consistent Imports:** Use relative paths (`../components/...`, `../utils/...`) or the `@/` alias configured in `jsconfig.json`/`tsconfig.json` (as seen in `@/styles/style.css`).
- **Avoid Unnecessary Dependencies:** Stick to `react-bootstrap`, Bootstrap utility classes, and `react-icons/bs` for UI additions rather than introducing Tailwind CSS or competing UI libraries.