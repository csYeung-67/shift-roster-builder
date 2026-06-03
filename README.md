# Shift Roster Builder

> A weekly staff scheduling web app built with React + Vite.
> Managers can create and manage a team roster, detect scheduling conflicts,
> and export the schedule to CSV.

Before demo load:
![Roster screenshot](docs/demo1.png)

After demo load:
![Roster screenshot](docs/demo2.png)

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Features

### Core
- **Employee management** — Add, edit, and remove employees with names and roles
- **Shift assignment** — Assign any employee to a day and time range via the weekly grid
- **Weekly grid** — Days as columns, employees as rows; click any cell to add a shift
- **Conflict detection** — Two rules checked on every render:
  - *Overlap*: same employee has two shifts on the same day with overlapping times
  - *Consecutive days*: same employee scheduled more than 5 consecutive days
- **Summary panel** — Total weekly hours per employee with a relative progress bar

### Stretch Goals
- **CSV export** — Download the full roster as a formatted CSV file
- **Mobile responsive** — Single-column layout on screens ≤ 768px
- **Availability preferences** — Set days an employee cannot work; violations are flagged
  in both the Shift modal (pre-validation warning) and the grid (amber cell)
- **Drag-and-drop** — Drag a shift pill to reassign it to a different employee or day
  using the native HTML5 Drag and Drop API (no third-party library)

## Design Decisions

### Data Model
Two flat arrays drive the entire application: `employees[]` and `shifts[]`.
All derived data — conflict lists, conflict maps, weekly hours — is computed as
pure functions on every render rather than stored in state.
This keeps state minimal and predictable, and makes conflict logic independently testable.

### Conflict Detection Strategy
Conflicts are never blocking. Any shift can be saved regardless of conflicts;
the UI flags issues after the fact. This avoids the complexity of "validate before save"
(e.g. what is the conflict state mid-edit?) and matches how real scheduling tools behave.

Overlap detection uses a pairwise check:
`overlap = aEnd > bStart AND aStart < bEnd`

Consecutive-day detection sorts an employee's active days and finds the longest
consecutive run. If the run exceeds 5, a conflict is raised.

Availability conflicts follow the same pattern — flagged visually, never blocking —
with an additional pre-validation warning shown inline in the Shift modal.

### Component Architecture
State lives exclusively in `App.tsx`. Child components receive data via props and
communicate upward via callback props (`onSave`, `onRemove`, `onMoveShift`).
Modal components hold their own local form state and only call `onSave` with
final validated values, keeping global state clean.

### Drag-and-Drop
Implemented using the browser-native HTML5 DnD API (`draggable`, `onDragStart`,
`onDrop`). No third-party library was used to satisfy the no-external-scheduling-library
rule and to keep the bundle lean. Only employeeId and day are updated on drop;
shift times are preserved.

### Stack Choice
React + Vite over plain HTML/JS: the scheduling grid involves frequent granular
re-renders (every shift edit updates the grid, summary, and conflict indicators).
React's component model makes these updates automatic without manual DOM management.

Next.js was not used — no routing or SSR requirement, and it would add unnecessary complexity.

### Data Persistence
All data is in-memory. The page resets on refresh by design.
A "Load demo" button seeds realistic data including all three conflict types for evaluation.

## File Structure

```text
src/
├── main.tsx                  # React entry point
├── index.css                 # Global reset and base styles
├── types.ts                  # Employee, Shift, Conflict type definitions
├── App.tsx                   # Global state, CRUD handlers, modal orchestration
├── App.css                   # All styles and CSS variables
├── hooks/
│   └── useIsMobile.ts        # Responsive breakpoint hook
├── utils/
│   ├── time.ts               # toMinutes(), durationHours()
│   ├── conflicts.ts          # getConflicts(), buildConflictMap(), employeeHours()
│   └── exportCsv.ts          # CSV generation and download
├── components/
│   ├── Topbar.tsx            # App header with actions and dark mode
│   ├── Sidebar.tsx           # Employee list panel
│   ├── EmployeeCard.tsx      # Single employee display
│   ├── RosterGrid.tsx        # Weekly schedule table
│   ├── ShiftPill.tsx         # Individual shift display
│   ├── SummaryPanel.tsx      # Weekly hours summary
│   ├── EmployeeModal.tsx     # Add/edit employee form
│   └── ShiftModal.tsx        # Add/edit shift form with pre-validation
└── data/
    └── seed.ts               # Demo data generator
```

## Known Limitations

- No data persistence — all data resets on page refresh.
  If persistence were required, `localStorage` with `JSON.stringify` on the two
  state arrays would be the natural next step.
- Drag-and-drop only reassigns employee and day — time range cannot be changed by dragging.
- No cross-employee coverage checks (e.g. "this shift has no Supervisor on duty") —
  this would require a shift-slot data model rather than an employee-first model,
  which was a conscious design trade-off for simplicity.
