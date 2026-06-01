import type { Employee, Shift } from '../types'
import { employeeHours } from '../utils/conflicts'

type SummaryPanelProps = {
	employees: Employee[]
	shifts: Shift[]
}

function SummaryPanel({ employees, shifts }: SummaryPanelProps) {
	const hoursByEmployee = employees.map((employee) => ({
		employee,
		hours: employeeHours(employee.id, shifts),
		shiftCount: shifts.filter((shift) => shift.employeeId === employee.id).length,
	}))
	const maxHours = Math.max(...hoursByEmployee.map((entry) => entry.hours), 0)

	return (
		<aside className="panel summary-panel">
			<div className="panel__header">
				<div>
					<p className="eyebrow">Summary</p>
					<h2>Weekly hours</h2>
				</div>
			</div>

			{employees.length === 0 ? (
				<div className="empty-state">No employees yet. Add a staff member to see totals.</div>
			) : (
				<div className="summary-list">
					{hoursByEmployee.map(({ employee, hours, shiftCount }) => {
						const width = maxHours > 0 ? `${(hours / maxHours) * 100}%` : '0%'

						return (
							<div key={employee.id} className="summary-card">
								<div className="summary-card__top">
									<div className="summary-card__identity">
										<span className="summary-card__dot" style={{ backgroundColor: employee.color }} />
										<div>
											<strong>{employee.name}</strong>
											<p>{employee.roles.join(', ')}</p>
										</div>
									</div>
									<div className="summary-card__hours">{hours}h</div>
								</div>
								<div className="summary-card__meta">{shiftCount} shifts</div>
								<div className="progress-track">
									<div className="progress-fill" style={{ width }} />
								</div>
							</div>
						)
					})}
				</div>
			)}
		</aside>
	)
}

export default SummaryPanel