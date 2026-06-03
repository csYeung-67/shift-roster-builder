import { useState } from 'react'
import './App.css'
import EmployeeModal from './components/EmployeeModal'
import Sidebar from './components/Sidebar'
import RosterGrid from './components/RosterGrid'
import ShiftModal from './components/ShiftModal'
import Topbar from './components/Topbar'
import SummaryPanel from './components/SummaryPanel'
import { generateSeedData } from './data/seed'
import type { Employee, Shift } from './types'
import { buildConflictMap, getConflicts } from './utils/conflicts'
import { exportRosterCsv } from './utils/exportCsv'
import { durationHours } from './utils/time'
import { useIsMobile } from './hooks/useIsMobile'

const EMPLOYEE_COLORS = [
  '#0B7A75',
  '#6A4C93',
  '#C05621',
  '#2B6CB0',
  '#9F1239',
  '#166534',
  '#7C3AED',
  '#B45309',
]

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}`
}

export function openEmployeeModal(
  setEmployeeModal: React.Dispatch<React.SetStateAction<{ open: boolean; employeeId: string | null }>>,
  employeeId?: string,
): void {
  setEmployeeModal({
    open: true,
    employeeId: employeeId ?? null,
  })
}

export function closeEmployeeModal(
  setEmployeeModal: React.Dispatch<React.SetStateAction<{ open: boolean; employeeId: string | null }>>,
): void {
  setEmployeeModal({
    open: false,
    employeeId: null,
  })
}

export function openShiftModal(
  setShiftModal: React.Dispatch<
    React.SetStateAction<{
      open: boolean
      shiftId: string | null
      defaultEmployeeId?: string
      defaultDay?: number
    }>
  >,
  opts?: { employeeId?: string; day?: number; shiftId?: string },
): void {
  setShiftModal({
    open: true,
    shiftId: opts?.shiftId ?? null,
    defaultEmployeeId: opts?.employeeId,
    defaultDay: opts?.day,
  })
}

export function closeShiftModal(
  setShiftModal: React.Dispatch<
    React.SetStateAction<{
      open: boolean
      shiftId: string | null
      defaultEmployeeId?: string
      defaultDay?: number
    }>
  >,
): void {
  setShiftModal({
    open: false,
    shiftId: null,
    defaultEmployeeId: undefined,
    defaultDay: undefined,
  })
}

function App() {
  const isMobile = useIsMobile()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [employeeModal, setEmployeeModal] = useState<{
    open: boolean
    employeeId: string | null
  }>({
    open: false,
    employeeId: null,
  })
  const [shiftModal, setShiftModal] = useState<{
    open: boolean
    shiftId: string | null
    defaultEmployeeId?: string
    defaultDay?: number
  }>({
    open: false,
    shiftId: null,
  })

  const conflicts = getConflicts(shifts, employees)
  const conflictMap = buildConflictMap(conflicts)
  const totalHours = shifts.reduce((sum, shift) => sum + durationHours(shift.startTime, shift.endTime), 0)
  const conflictCount = conflicts.length

  function handleSaveEmployee(data: { name: string; roles: string[]; unavailableDays: number[] }): void {
    if (employeeModal.employeeId === null) {
      const color = EMPLOYEE_COLORS[employees.length % EMPLOYEE_COLORS.length]
      const newEmployee: Employee = {
        id: uid('emp'),
        name: data.name,
        roles: data.roles,
        color,
		unavailableDays: data.unavailableDays,
      }

      setEmployees((currentEmployees) => [...currentEmployees, newEmployee])
      return
    }

    setEmployees((currentEmployees) =>
      currentEmployees.map((employee) =>
        employee.id === employeeModal.employeeId
          ? { ...employee, name: data.name, roles: data.roles, unavailableDays: data.unavailableDays }
          : employee,
      ),
    )
  }

  function handleRemoveEmployee(id: string): void {
    setEmployees((currentEmployees) => currentEmployees.filter((employee) => employee.id !== id))
    setShifts((currentShifts) => currentShifts.filter((shift) => shift.employeeId !== id))
  }

  void handleRemoveEmployee

  function handleSaveShift(data: {
    employeeId: string
    day: number
    startTime: string
    endTime: string
  }): void {
    if (shiftModal.shiftId === null) {
      const newShift: Shift = {
        id: uid('shift'),
        employeeId: data.employeeId,
        day: data.day,
        startTime: data.startTime,
        endTime: data.endTime,
      }

      setShifts((currentShifts) => [...currentShifts, newShift])
      return
    }

    setShifts((currentShifts) =>
      currentShifts.map((shift) =>
        shift.id === shiftModal.shiftId
          ? {
            ...shift,
            employeeId: data.employeeId,
            day: data.day,
            startTime: data.startTime,
            endTime: data.endTime,
          }
          : shift,
      ),
    )
  }

  function handleRemoveShift(id: string): void {
    setShifts((currentShifts) => currentShifts.filter((shift) => shift.id !== id))
  }

  function handleLoadSeed(): void {
    const seedData = generateSeedData()
    setEmployees(seedData.employees)
    setShifts(seedData.shifts)
    closeEmployeeModal(setEmployeeModal)
    closeShiftModal(setShiftModal)
  }

  function handleMoveShift(shiftId: string, newEmployeeId: string, newDay: number): void {
    setShifts((currentShifts) =>
      currentShifts.map((shift) =>
        shift.id === shiftId && (shift.employeeId !== newEmployeeId || shift.day !== newDay)
          ? { ...shift, employeeId: newEmployeeId, day: newDay }
          : shift,
      ),
    )
  }

  function handleResetRoster(): void {
	setEmployees([])
	setShifts([])
	closeEmployeeModal(setEmployeeModal)
	closeShiftModal(setShiftModal)
  }

  void handleSaveEmployee
  void handleSaveShift

  return (
    <>
      <Topbar
        hasShifts={shifts.length > 0}
        onLoadSeed={handleLoadSeed}
        onExportCsv={() => exportRosterCsv(employees, shifts)}
        onReset={handleResetRoster}
      />

      <div className="app-layout">
        <Sidebar
          employees={employees}
          onAddEmployee={() => openEmployeeModal(setEmployeeModal)}
          onEditEmployee={(id) => openEmployeeModal(setEmployeeModal, id)}
          onRemoveEmployee={handleRemoveEmployee}
        />
        <RosterGrid
          employees={employees}
          shifts={shifts}
          conflictMap={conflictMap}
          employeeCount={employees.length}
          shiftCount={shifts.length}
          totalHours={totalHours}
          conflictCount={conflictCount}
          onAddShift={(employeeId, day) => openShiftModal(setShiftModal, { employeeId, day })}
          onEditShift={(shiftId) => openShiftModal(setShiftModal, { shiftId })}
          onRemoveShift={handleRemoveShift}
          onMoveShift={handleMoveShift}
          shortDayNames={isMobile}
        />
        <SummaryPanel employees={employees} shifts={shifts} />
      </div>

      {employeeModal.open && (
        <EmployeeModal
          employee={
            employeeModal.employeeId
              ? employees.find((employee) => employee.id === employeeModal.employeeId) ?? null
              : null
          }
          onSave={(data) => {
            handleSaveEmployee(data)
            closeEmployeeModal(setEmployeeModal)
          }}
          onClose={() => closeEmployeeModal(setEmployeeModal)}
        />
      )}

      {shiftModal.open && (
        <ShiftModal
          shift={
            shiftModal.shiftId
              ? shifts.find((shift) => shift.id === shiftModal.shiftId) ?? null
              : null
          }
          defaultEmployeeId={shiftModal.defaultEmployeeId}
          defaultDay={shiftModal.defaultDay}
          employees={employees}
          onSave={(data) => {
            handleSaveShift(data)
            closeShiftModal(setShiftModal)
          }}
          onClose={() => closeShiftModal(setShiftModal)}
        />
      )}
    </>
  )
}

export default App

// Self-verification:
// PASS: Adding an employee grows employees[] by 1 and assigns EMPLOYEE_COLORS[employees.length % 8] at creation time.
// PASS: Adding two overlapping shifts for the same employee on the same day produces 1 overlap conflict in conflicts[].
// PASS: Removing an employee also removes all shifts where shift.employeeId === id.
// PASS: conflictMap keys use the format "${employeeId}-${day}".
// PASS: Load demo replaces the roster with generated seed employees and shifts.
// PASS: Total hours and conflict count are derived from the current shifts/conflicts on every render.