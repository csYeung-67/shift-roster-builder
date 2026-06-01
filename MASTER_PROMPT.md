# Shift Roster Builder — Vibe Coding Master Prompt

## Your Role
You are an expert React developer. Build a Shift Roster Builder web application using React + Vite.
Follow the architecture and data model below EXACTLY. Do not deviate from the state structure or conflict detection logic.
All business logic must be written from scratch — no third-party scheduling or roster libraries.

---

## Task Summary
A weekly staff scheduling app for a manager to:
- Add, edit, and remove employees (each with a name and one or more roles)
- Assign employees to shifts (day + time range)
- View all assignments in a weekly grid (days as columns, employees as rows)
- Detect and visually flag conflicts
- Show a summary panel of total weekly hours per employee

---

## Stack
- React + Vite
- Plain CSS (no Tailwind, no UI component library)
- All data in-memory (no backend, no database)
- Lucide React for icons (npm install lucide-react)
- Google Fonts: Inter

---

## Data Model (strict — do not change)

```typescript
type Employee = {
  id: string         // uid, e.g. "emp-a3f9x"
  name: string
  roles: string[]    // e.g. ["Cashier", "Supervisor"]
  color: string      // hex color for visual identity in grid
}

type Shift = {
  id: string         // uid, e.g. "shift-b7k2m"
  employeeId: string // FK → Employee.id
  day: number        // 0 = Monday, 6 = Sunday
  startTime: string  // "HH:MM" 24-hour format
  endTime: string    // "HH:MM" 24-hour format
}

type ConflictType = "overlap" | "consecutive"

type Conflict =
  | { type: "overlap";     employeeId: string; day: number; shiftIds: string[] }
  | { type: "consecutive"; employeeId: string; days: number[] }
```

---

## State Architecture (strict — do not change)

```typescript
// App.tsx — global state lives here only
const [employees, setEmployees] = useState<Employee[]>([])
const [shifts, setShifts]       = useState<Shift[]>([])

// All conflict data is COMPUTED, never stored in state
// Compute on every render via pure functions (see below)
```

---

## Business Logic (implement these exact pure functions)

### 1. Time utility
```typescript
function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function durationHours(startTime: string, endTime: string): number {
  return Math.max(0, (toMinutes(endTime) - toMinutes(startTime)) / 60)
}
```

### 2. Conflict Detection
```typescript
// Returns flat list of all conflicts across all employees
function getConflicts(shifts: Shift[]): Conflict[] {
  const conflicts: Conflict[] = []

  // Rule 1: Overlap — same employee, same day, pairwise check
  // Two shifts overlap if: aEnd > bStart AND aStart < bEnd
  // Group shifts by employeeId + day, then check all pairs

  // Rule 2: Consecutive days — same employee, more than 5 consecutive days
  // Algorithm: sort unique days for employee → find longest run → if run > 5, conflict

  return conflicts
}

// Converts conflict[] into a Map for O(1) cell lookup during render
function buildConflictMap(conflicts: Conflict[]): Map<string, Conflict[]> {
  // key format: "${employeeId}-${day}"
  // For overlap conflicts: key uses conflict.day
  // For consecutive conflicts: create one key per day in conflict.days
  const map = new Map<string, Conflict[]>()
  // ... build map
  return map
}
```

### 3. Summary
```typescript
function employeeHours(employeeId: string, shifts: Shift[]): number {
  return shifts
    .filter(s => s.employeeId === employeeId)
    .reduce((sum, s) => sum + durationHours(s.startTime, s.endTime), 0)
}
```

---

## Component Tree (strict structure)

```
App.tsx
├── Sidebar.tsx
│   └── EmployeeCard.tsx
├── RosterGrid.tsx
│   └── ShiftPill.tsx
├── SummaryPanel.tsx
├── EmployeeModal.tsx   ← local form state only
└── ShiftModal.tsx      ← local form state only
```

### Props contract

```typescript
// Sidebar
type SidebarProps = {
  employees: Employee[]
  onAddEmployee: () => void
  onEditEmployee: (id: string) => void
  onRemoveEmployee: (id: string) => void
}

// RosterGrid
type RosterGridProps = {
  employees: Employee[]
  shifts: Shift[]
  conflictMap: Map<string, Conflict[]>
  onAddShift: (employeeId: string, day: number) => void
  onEditShift: (shiftId: string) => void
  onRemoveShift: (shiftId: string) => void
}

// SummaryPanel
type SummaryPanelProps = {
  employees: Employee[]
  shifts: Shift[]
}

// EmployeeModal
type EmployeeModalProps = {
  employee: Employee | null  // null = add mode, Employee = edit mode
  onSave: (data: { name: string; roles: string[] }) => void
  onClose: () => void
}

// ShiftModal
type ShiftModalProps = {
  shift: Shift | null              // null = add mode, Shift = edit mode
  defaultEmployeeId?: string
  defaultDay?: number
  employees: Employee[]
  onSave: (data: { employeeId: string; day: number; startTime: string; endTime: string }) => void
  onClose: () => void
}
```

---

## App.tsx Logic Contract

```typescript
// Modal state — which modal is open and with what context
const [employeeModal, setEmployeeModal] = useState<{ open: boolean; employeeId: string | null }>
const [shiftModal, setShiftModal]       = useState<{ open: boolean; shiftId: string | null; defaultEmployeeId?: string; defaultDay?: number }>

// CRUD handlers — these are passed as props to child components
function handleSaveEmployee(data) { /* add or update employees[] */ }
function handleRemoveEmployee(id) { /* filter employees[] and shifts[] */ }
function handleSaveShift(data)    { /* add or update shifts[] */ }
function handleRemoveShift(id)    { /* filter shifts[] */ }

// Derived data — computed on every render, never stored
const conflicts   = getConflicts(shifts)
const conflictMap = buildConflictMap(conflicts)
```

---

## RosterGrid Behaviour

- Table: `<table>` with `thead` (day headers) and `tbody` (one row per employee)
- First column: employee name + roles (sticky left)
- Day columns: 7 columns, Monday–Sunday
- Each cell: shows all shifts for that employee on that day, sorted by startTime
- Empty cell: shows a dashed "+ Add shift" placeholder, clickable to open ShiftModal
- Conflict cell: red background + conflict banner showing conflict type
- ShiftPill: shows startTime–endTime, duration in hours, edit and delete buttons

---

## Conflict Visual Rules

| Conflict Type | Cell background | Badge text |
|---|---|---|
| overlap | light red (#fef2f2 / dark: #4c1d1d) | "⚠ Overlap" |
| consecutive | light amber (#fffbeb / dark: #451a03) | "⚠ 6+ day streak" |
| both | light red (overlap takes priority) | show both badges |

---

## Validation Rules (in modal, before onSave is called)

- Employee: name must not be empty, at least one role required
- Shift: endTime must be strictly later than startTime
- Shift: both startTime and endTime must be present
- On validation failure: show inline error message inside modal, do NOT call onSave

Note: Conflict detection does NOT block saving. Conflicts are shown in the grid after save.

---

## UI / UX Requirements

- Font: Inter (Google Fonts)
- Layout: 3-column (sidebar 280px | main fluid | summary 280px)
- Dark mode toggle (data-theme="light"/"dark" on <html>)
- Demo seed button: loads 4 employees with shifts that demonstrate BOTH conflict types
  - overlap: one employee with two overlapping shifts on the same day
  - consecutive: one employee with shifts on all 7 days
- Reset button: clears all employees and shifts
- Insight bar below grid: shows total employees, shifts, hours, and conflict count
- Responsive: stack to single column on mobile (<768px)

---

## Color Palette

```css
:root {
  --color-primary: #01696f;
  --color-error: #dc2626;
  --color-warning: #d97706;
  --color-success: #16a34a;
  --color-bg: #f7f6f2;
  --color-surface: #ffffff;
  --color-border: #e5e7eb;
  --color-text: #111827;
  --color-text-muted: #6b7280;
}
[data-theme="dark"] {
  --color-bg: #111827;
  --color-surface: #1f2937;
  --color-border: #374151;
  --color-text: #f9fafb;
  --color-text-muted: #9ca3af;
}
```

---

## Employee Color Palette (assign in order, cycle if > 8)
```typescript
const EMPLOYEE_COLORS = [
  '#0B7A75', '#6A4C93', '#C05621', '#2B6CB0',
  '#9F1239', '#166534', '#7C3AED', '#B45309'
]
```

---

## File Structure to Generate

```
shift-roster/
├── index.html
├── package.json
├── vite.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── App.css
│   ├── types.ts              ← Employee, Shift, Conflict types
│   ├── utils/
│   │   ├── time.ts           ← toMinutes, durationHours
│   │   └── conflicts.ts      ← getConflicts, buildConflictMap, employeeHours
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── EmployeeCard.tsx
│   │   ├── RosterGrid.tsx
│   │   ├── ShiftPill.tsx
│   │   ├── SummaryPanel.tsx
│   │   ├── EmployeeModal.tsx
│   │   └── ShiftModal.tsx
│   └── data/
│       └── seed.ts           ← demo seed data
```

---

## Commit Plan (follow this order)

1. `init: scaffold React + Vite project`
2. `feat: define types (Employee, Shift, Conflict)`
3. `feat: implement time utils and conflict detection logic`
4. `feat: build App state and CRUD handlers`
5. `feat: implement Sidebar and EmployeeCard`
6. `feat: implement RosterGrid and ShiftPill`
7. `feat: implement SummaryPanel`
8. `feat: implement EmployeeModal and ShiftModal`
9. `feat: add conflict visual flagging to grid cells`
10. `feat: add dark mode, demo seed, insight bar`
11. `fix: edge cases — empty state, validation, mobile layout`
12. `docs: add README with design decisions and screenshot`
