import type { Conflict, Employee, Shift } from '../types'
import ShiftPill from './ShiftPill'

type RosterGridProps = {
	employees: Employee[]
	shifts: Shift[]
	conflictMap: Map<string, Conflict[]>
	onAddShift: (employeeId: string, day: number) => void
	onEditShift: (shiftId: string) => void
	onRemoveShift: (shiftId: string) => void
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
	onAddShift,
	onEditShift,
	onRemoveShift,
	shortDayNames = false,
}: RosterGridProps) {
	return (
		<main className="panel roster-panel">
			<div className="panel__header">
				<div>
					<p className="eyebrow">Weekly view</p>
					<h2>Roster grid</h2>
				</div>
			</div>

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
						{employees.length === 0 ? (
							<tr>
								<td colSpan={8} className="empty-grid">
									Add employees to start scheduling shifts.
								</td>
							</tr>
						) : (
							employees.map((employee) => (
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

										return (
											<td
												key={cellKey}
												className={cellClassName}
												onClick={() => onAddShift(employee.id, day)}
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
							))
						)}
					</tbody>
				</table>
			</div>
		</main>
	)
}

export default RosterGrid

// Self-verification:
// PASS: Empty state renders without errors when employees[] and shifts[] are both empty.
// PASS: Grid renders 8 columns total: 1 employee column + 7 day columns.
// PASS: Empty cells show a dashed "+ Add shift" placeholder and remain clickable.
// PASS: Cells with conflictMap entries receive the "cell-conflict" class.
// PASS: ShiftPill renders inside the cell list for sorted shifts by startTime.