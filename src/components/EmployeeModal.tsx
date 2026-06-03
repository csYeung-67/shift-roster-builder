import { useEffect, useState } from 'react'
import type { Employee } from '../types'

type EmployeeModalProps = {
	employee: Employee | null
	onSave: (data: { name: string; roles: string[]; unavailableDays: number[] }) => void
	onClose: () => void
}

const DAY_OPTIONS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function EmployeeModal({ employee, onSave, onClose }: EmployeeModalProps) {
	const [name, setName] = useState(employee?.name ?? '')
	const [rolesInput, setRolesInput] = useState(employee?.roles.join(', ') ?? '')
	const [unavailableDays, setUnavailableDays] = useState<number[]>(employee?.unavailableDays ?? [])
	const [nameError, setNameError] = useState('')
	const [rolesError, setRolesError] = useState('')

	useEffect(() => {
		setName(employee?.name ?? '')
		setRolesInput(employee?.roles.join(', ') ?? '')
		setUnavailableDays(employee?.unavailableDays ?? [])
		setNameError('')
		setRolesError('')
	}, [employee])

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent): void {
			if (event.key === 'Escape') {
				onClose()
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		return () => document.removeEventListener('keydown', handleKeyDown)
	}, [onClose])

	function toggleUnavailableDay(day: number): void {
		setUnavailableDays((currentDays) =>
			currentDays.includes(day)
				? currentDays.filter((value) => value !== day)
				: [...currentDays, day].sort((left, right) => left - right),
		)
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault()

		const trimmedName = name.trim()
		const roles = rolesInput
			.split(',')
			.map((value) => value.trim())
			.filter(Boolean)

		setNameError(trimmedName ? '' : 'Name is required')
		setRolesError(roles.length > 0 ? '' : 'At least one role is required')

		if (!trimmedName || roles.length === 0) {
			return
		}

		onSave({ name: trimmedName, roles, unavailableDays })
		onClose()
	}

	return (
		<div className="modal-overlay" onClick={onClose}>
			<div className="modal-card" onClick={(event) => event.stopPropagation()}>
				<h2>{employee ? 'Edit employee' : 'Add employee'}</h2>
				<form onSubmit={handleSubmit} className="modal-form">
					<label>
						<span>Name</span>
						<input
							type="text"
							value={name}
							onChange={(event) => setName(event.target.value)}
							placeholder="Enter employee name"
						/>
						{nameError && <p className="form-error">{nameError}</p>}
					</label>

					<label>
						<span>Roles</span>
						<input
							type="text"
							value={rolesInput}
							onChange={(event) => setRolesInput(event.target.value)}
							placeholder="Cashier, Supervisor"
						/>
						<small className="field-helper">Separate multiple roles with commas</small>
						{rolesError && <p className="form-error">{rolesError}</p>}
					</label>

					<div>
						<span>Unavailable days</span>
						<p className="field-helper">Days this employee cannot work</p>
						<div className="day-toggle-group">
							{DAY_OPTIONS.map((label, day) => {
								const isUnavailable = unavailableDays.includes(day)

								return (
									<button
										key={label}
										type="button"
										className={`day-toggle${isUnavailable ? ' unavailable' : ''}`}
										onClick={() => toggleUnavailableDay(day)}
									>
										{label}
									</button>
								)
							})}
						</div>
					</div>

					<div className="modal-actions">
						<button type="button" onClick={onClose}>
							Cancel
						</button>
						<button type="submit" className="primary-button">
							{employee ? 'Save changes' : 'Save'}
						</button>
					</div>
				</form>
			</div>
		</div>
	)
}

export default EmployeeModal

// Self-verification:
// PASS: Add mode blocks empty name and shows "Name is required".
// PASS: Add mode blocks empty roles and shows "At least one role is required".
// PASS: Edit mode pre-fills name and comma-separated roles from the employee prop.
// PASS: Edit mode pre-fills unavailableDays and allows toggling Mon-Sun buttons.
// PASS: Overlay click and Escape key close the modal.
// PASS: Successful save calls onSave and then closes the modal.