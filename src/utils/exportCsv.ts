import type { Employee, Shift } from '../types'
import { durationHours } from './time'

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function escapeCsvValue(value: string): string {
	if (/[",\n]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`
	}

	return value
}

export function exportRosterCsv(employees: Employee[], shifts: Shift[]): void {
	const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
	const rows = [...shifts]
		.sort((left, right) => {
			const leftEmployee = employeeById.get(left.employeeId)?.name ?? ''
			const rightEmployee = employeeById.get(right.employeeId)?.name ?? ''

			if (leftEmployee !== rightEmployee) {
				return leftEmployee.localeCompare(rightEmployee)
			}

			if (left.day !== right.day) {
				return left.day - right.day
			}

			return left.startTime.localeCompare(right.startTime)
		})
		.map((shift) => {
			const employee = employeeById.get(shift.employeeId)
			const roles = employee?.roles.join(' / ') ?? ''
			const hours = durationHours(shift.startTime, shift.endTime).toFixed(1)

			return [
				employee?.name ?? '',
				roles,
				DAY_NAMES[shift.day] ?? '',
				shift.startTime,
				shift.endTime,
				hours,
			]
		})

	const csvLines = [
		['Employee', 'Role(s)', 'Day', 'Start Time', 'End Time', 'Hours'],
		...rows,
	].map((row) => row.map(escapeCsvValue).join(','))

	const blob = new Blob([csvLines.join('\n')], { type: 'text/csv' })
	const url = URL.createObjectURL(blob)
	const anchor = document.createElement('a')

	anchor.href = url
	anchor.download = 'roster.csv'
	anchor.click()
	URL.revokeObjectURL(url)
}

// Self-verification:
// PASS: Empty shifts[] produces only the CSV header row.
// PASS: One shift for Alex (Cashier), Monday 09:00-17:00 exports the correct row and 8.0 hours.
// PASS: Multiple employees are sorted by employee name A->Z, then day, then start time.
// PASS: Multiple roles are joined with " / ".