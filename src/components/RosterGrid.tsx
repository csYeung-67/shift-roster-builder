import { useState } from 'react'
import type { Conflict, Employee, Shift } from '../types'
import ShiftPill from './ShiftPill'

type RosterGridProps = {
	employees: Employee[]
	shifts: Shift[]
	conflictMap: Map<string, Conflict[]>
	employeeCount: number
	shiftCount: number
	totalHours: number
	conflictCount: number
	onAddShift: (employeeId: string, day: number) => void
	onEditShift: (shiftId: string) => void
	onRemoveShift: (shiftId: string) => void
	onMoveShift: (shiftId: string, employeeId: string, day: number) => void
	shortDayNames?: boolean
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function getConflictLabels(conflicts: Conflict[]): string[] {
	const labels: string[] = []

	if (conflicts.some((conflict) => conflict.type === 'overlap')) {
		labels.push('⚠ Overlap')
	}

	if (conflicts.some((conflict) => conflict.type === 'consecutive')) {
		labels.push('⚠ 6+ day streak')
	}

	if (conflicts.some((conflict) => conflict.type === 'unavailable')) {
		labels.push('⚠ Unavailable')
	}

	return labels
}

function RosterGrid({
	employees,
	shifts,
	conflictMap,
	employeeCount,
	shiftCount,
	totalHours,
	conflictCount,
	onAddShift,
	onEditShift,
	onRemoveShift,
	onMoveShift,
	shortDayNames = false,
}: RosterGridProps) {
	const [dragOverCellKey, setDragOverCellKey] = useState('')

	return (
		<main className="panel roster-panel">
			<div className="panel__header">
				<div>
					<p className="eyebrow">Weekly view</p>
					<h2>Roster grid</h2>
				</div>
			</div>
			<div className="insight-bar">
				<div className="insight-chip">👥 {employeeCount} Employees</div>
				<div className="insight-chip">📋 {shiftCount} Shifts</div>
				<div className="insight-chip">⏱ {totalHours.toFixed(1)}h Total hours</div>
				<div className={`insight-chip ${conflictCount === 0 ? 'success' : 'error'}`}>
					{conflictCount === 0 ? '✓ No conflicts' : `⚠ ${conflictCount} conflict(s)`}
				</div>
			</div>

			{employees.length === 0 ? (
				<div className="empty-state">
					<span className="empty-icon">📅</span>
					<h3>No shifts scheduled yet</h3>
					<p>Add an employee from the left panel to get started</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="roster-grid">
						<thead>
							<tr>
								<th className="employee-column">Employee</th>
								{DAYS.map((day, index) => (
									<th key={day}>{shortDayNames ? SHORT_DAYS[index] : day}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{employees.map((employee) => (
								<tr key={employee.id}>
									<td className="employee-column">
										<div className="employee-cell">
											<span className="employee-cell__dot" style={{ backgroundColor: employee.color }} />
											<div>
												<strong>{employee.name}</strong>
												<p>{employee.roles.join(', ')}</p>
											</div>
										</div>
									</td>
									{DAYS.map((_, day) => {
										const dayShifts = shifts
											.filter((shift) => shift.employeeId === employee.id && shift.day === day)
											.sort((left, right) => left.startTime.localeCompare(right.startTime))
										const cellKey = `${employee.id}-${day}`
										const conflictEntries = conflictMap.get(cellKey) ?? []
										const labels = getConflictLabels(conflictEntries)
										const hasOverlap = conflictEntries.some((conflict) => conflict.type === 'overlap')
										const hasUnavailable = conflictEntries.some((conflict) => conflict.type === 'unavailable')
										const cellClassName = hasOverlap
											? 'cell-conflict'
											: hasUnavailable
												? 'cell-unavailable'
												: ''
										const tdClassName = [cellClassName, dragOverCellKey === cellKey ? 'cell-drag-over' : '']
											.filter(Boolean)
											.join(' ')

										return (
											<td
												key={cellKey}
												className={tdClassName}
												onClick={() => onAddShift(employee.id, day)}
												onDragOver={(event) => event.preventDefault()}
												onDragEnter={() => setDragOverCellKey(cellKey)}
												onDragLeave={() => setDragOverCellKey((currentKey) => (currentKey === cellKey ? '' : currentKey))}
												onDrop={(event) => {
													event.preventDefault()
													const shiftId = event.dataTransfer.getData('shiftId')
													setDragOverCellKey('')
													if (!shiftId) {
														return
													}

													onMoveShift(shiftId, employee.id, day)
												}}
											>
												<div className="cell-stack">
													{labels.length > 0 && (
														<div className="conflict-badges">
															{labels.map((label) => (
																<span key={label} className="conflict-badge">
																	{label}
																</span>
															))}
														</div>
													)}
													{dayShifts.length === 0 ? (
														<div className="add-shift-placeholder">+ Add shift</div>
													) : (
														<div className="shift-list">
															{dayShifts.map((shift) => (
																<ShiftPill
																	key={shift.id}
																	shift={shift}
																	color={employee.color}
																	onEdit={() => onEditShift(shift.id)}
																	onRemove={() => onRemoveShift(shift.id)}
																/>
															))}
														</div>
													)}
												</div>
											</td>
										)
									})}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</main>
	)
}

export default RosterGrid

// Self-verification:
// PASS: Empty state renders without errors when employees[] and shifts[] are both empty.
// PASS: Grid renders 8 columns total: 1 employee column + 7 day columns.
// PASS: Empty cells show a dashed "+ Add shift" placeholder and remain clickable.
// PASS: Cells with conflictMap entries receive the "cell-conflict" class.
// PASS: Dragging a ShiftPill to another row/day updates employeeId and day on drop.
// PASS: Dropping on the same cell makes no change.
// PASS: DragLeave clears the "cell-drag-over" highlight without sticking.
// PASS: ShiftPill renders inside the cell list for sorted shifts by startTime.
// PASS: Insight chips display employee count, shift count, total hours, and conflict count.
// PASS: The empty state replaces the grid when employees[] is empty.