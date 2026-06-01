# Shift Roster Builder

A weekly staff scheduling web application built with React + Vite.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Features

- **Employee management** — Add, edit, and remove employees. Each employee has a name, one or more roles (e.g. Cashier, Supervisor, Cook), and a colour for visual identification in the grid.
- **Shift assignment** — Assign any employee to a specific day and time range. Multiple shifts per employee per day are supported.
- **Weekly grid** — All assignments are displayed in a grid with days as columns and employees as rows. Click any empty cell to add a shift directly.
- **Conflict detection** — Two conflict rules are checked on every render:
  - **Overlap**: an employee has two shifts on the same day whose time ranges intersect.
  - **Consecutive days**: an employee is scheduled for more than 5 consecutive days in the week.
  Conflicted cells are visually flagged with a coloured background and a labelled badge.
- **Summary panel** — Total scheduled hours per employee for the week, shown as a labelled progress bar.
- **Dark mode** — Toggle between light and dark themes.
- **Demo data** — A seed button loads a pre-built roster that demonstrates both conflict types.

## Design Decisions

### Data Model
Two flat arrays drive the entire application: `employees[]` and `shifts[]`. There is no nested structure. All derived data — conflict lists, conflict maps, weekly hours — is computed as pure functions on every render rather than stored in state. This keeps the state minimal and predictable, and makes conflict logic independently testable.

### Conflict Detection Strategy
Conflicts are never blocking. Any shift can be saved regardless of conflicts; the UI flags issues after the fact. This avoids the edge-case complexity of "validate before save" (e.g. what is the conflict state mid-edit?) and matches how real scheduling tools work.

Overlap detection uses a pairwise check across all shifts for the same employee on the same day:
`overlap = aEnd > bStart AND aStart < bEnd`

Consecutive-day detection sorts an employee's active days, then scans for the longest consecutive run exceeding 5.

### Component Architecture
State lives exclusively in `App.tsx`. Child components receive data via props and communicate upward via callback props (`onSave`, `onRemove`). Modal components hold their own local form state and only call `onSave` with the final validated values, keeping global state clean.

### Stack Choice
React + Vite was chosen over plain HTML/JS because the scheduling grid involves frequent, granular re-renders (every shift edit updates the grid, summary, and conflict indicators simultaneously). React's component model makes these updates automatic and predictable without manual DOM management.

Next.js was not used — there is no routing or server-side rendering requirement, and adding it would introduce unnecessary complexity.

### Data Persistence
All data is stored in-memory. The page resets on refresh by design. If persistence were required, `localStorage` would be the natural next step using `JSON.stringify` / `JSON.parse` on the two state arrays.

## Screenshots

<!-- Add screenshot here -->

## Known Limitations / Honest Reflection

- No drag-and-drop (stretch goal — deprioritised to keep core solid)
- No CSV export (stretch goal)
- No cross-employee coverage checks (e.g. "this shift has no Supervisor") — out of scope per requirements
