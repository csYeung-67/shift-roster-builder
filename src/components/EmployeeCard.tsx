import type { Employee } from '../types'

type EmployeeCardProps = {
	employee: Employee
	shiftCount: number
	onEdit: () => void
	onRemove: () => void
}

function EmployeeCard({ employee, shiftCount, onEdit, onRemove }: EmployeeCardProps) {
	return (
		<div className="employee-card">
			<div className="employee-card__top">
				<div className="employee-card__identity">
					<span className="employee-card__dot" style={{ backgroundColor: employee.color }} />
					<div>
						<h3>{employee.name}</h3>
						<p>{employee.roles.join(', ')}</p>
					</div>
				</div>
				<div className="employee-card__meta">{shiftCount} shifts</div>
			</div>
			<div className="employee-card__actions">
				<button type="button" onClick={onEdit}>
					Edit
				</button>
				<button type="button" className="danger" onClick={onRemove}>
					Remove
				</button>
			</div>
		</div>
	)
}

export default EmployeeCard