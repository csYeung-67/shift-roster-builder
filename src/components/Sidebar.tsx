import type { Employee } from '../types'
import EmployeeCard from './EmployeeCard'

type SidebarProps = {
	employees: Employee[]
	onAddEmployee: () => void
	onEditEmployee: (id: string) => void
	onRemoveEmployee: (id: string) => void
}

function Sidebar({ employees, onAddEmployee, onEditEmployee, onRemoveEmployee }: SidebarProps) {
	return (
		<aside className="panel sidebar-panel">
			<div className="panel__header">
				<div>
					<p className="eyebrow">Roster</p>
					<h2>Employees</h2>
				</div>
				<button type="button" className="primary-button" onClick={onAddEmployee}>
					Add employee
				</button>
			</div>

			{employees.length === 0 ? (
				<div className="empty-state">No employees yet. Add one to start building shifts.</div>
			) : (
				<div className="employee-list">
					{employees.map((employee) => (
						<EmployeeCard
							key={employee.id}
							employee={employee}
							shiftCount={0}
							onEdit={() => onEditEmployee(employee.id)}
							onRemove={() => onRemoveEmployee(employee.id)}
						/>
					))}
				</div>
			)}
		</aside>
	)
}

export default Sidebar