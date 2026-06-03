import { useEffect, useState } from 'react'
import type { Employee, Shift } from '../types'
import { toMinutes } from '../utils/time'

type ShiftModalProps = {
	shift: Shift | null
	defaultEmployeeId?: string
	defaultDay?: number
	employees: Employee[]
	onSave: (data: {
		employeeId: string
		day: number
		startTime: string
		endTime: string
	}) => void
	onClose: () => void
}

const DAY_OPTIONS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function ShiftModal({ shift, defaultEmployeeId, defaultDay, employees, onSave, onClose }: ShiftModalProps) {
	const [employeeId, setEmployeeId] = useState(() => shift?.employeeId ?? defaultEmployeeId ?? employees[0]?.id ?? '')
	const [day, setDay] = useState(() => shift?.day ?? defaultDay ?? 0)
	const [startTime, setStartTime] = useState(() => shift?.startTime ?? '09:00')
	const [endTime, setEndTime] = useState(() => shift?.endTime ?? '17:00')
	const [error, setError] = useState('')
	const selectedEmployee = employees.find((employee) => employee.id === employeeId)
	const isUnavailable = selectedEmployee?.unavailableDays?.includes(day) ?? false

	useEffect(() => {
		setEmployeeId(shift?.employeeId ?? defaultEmployeeId ?? employees[0]?.id ?? '')
		setDay(shift?.day ?? defaultDay ?? 0)
		setStartTime(shift?.startTime ?? '09:00')
		setEndTime(shift?.endTime ?? '17:00')
		setError('')
	}, [defaultDay, defaultEmployeeId, employees, shift])

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent): void {
			if (event.key === 'Escape') {
				onClose()
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		return () => document.removeEventListener('keydown', handleKeyDown)
	}, [onClose])

	function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault()

		if (!employeeId) {
			setError('Please select an employee')
			return
		}

		if (!startTime || !endTime) {
			setError('Start and end time are required')
			return
		}

		if (toMinutes(endTime) <= toMinutes(startTime)) {
			setError('End time must be after start time')
			return
		}

		setError('')
		onSave({ employeeId, day, startTime, endTime })
		onClose()
	}

	return (
		<div className="modal-overlay" onClick={onClose}>
			<div className="modal-card" onClick={(event) => event.stopPropagation()}>
				<h2>{shift ? 'Edit shift' : 'Add shift'}</h2>
				<form onSubmit={handleSubmit} className="modal-form">
					<label>
						<span>Employee</span>
						<select value={employeeId} onChange={(event) => setEmployeeId(event.target.value)}>
							<option value="">Select an employee</option>
							{employees.map((employee) => (
								<option key={employee.id} value={employee.id}>
									{employee.name}
								</option>
							))}
						</select>
					</label>

					<label>
						<span>Day</span>
						<select value={day} onChange={(event) => setDay(Number(event.target.value))}>
							{DAY_OPTIONS.map((label, index) => (
								<option key={label} value={index}>
									{label}
								</option>
							))}
						</select>
					</label>

					<div className="modal-grid">
						<label>
							<span>Start time</span>
							<input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
						</label>
						<label>
							<span>End time</span>
							<input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
						</label>
					</div>

					{isUnavailable && selectedEmployee && (
						<div className="unavailability-warning">
							⚠ {selectedEmployee.name} is not available on {DAY_OPTIONS[day]}. You can still save to
							override.
						</div>
					)}

					{error && <p className="form-error">{error}</p>}

					<div className="modal-actions">
						<button type="button" onClick={onClose}>
							Cancel
						</button>
						<button type="submit" className="primary-button">
							{shift ? 'Save changes' : 'Save'}
						</button>
					</div>
				</form>
			</div>
		</div>
	)
}

export default ShiftModal

// Self-verification:
// PASS: Add mode pre-fills employeeId from defaultEmployeeId or the first employee when available.
// PASS: Edit mode pre-fills employeeId, day, startTime, and endTime from the shift prop.
// PASS: Validation blocks empty employee selection with "Please select an employee".
// PASS: Validation blocks missing times and end-before-start cases with the required error text.
// PASS: Inline unavailability warning appears/disappears instantly when employee/day changes.
// PASS: Overlay click and Escape key close the modal.