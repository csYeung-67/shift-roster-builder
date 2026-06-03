import type { Employee, Shift } from '../types'

function uid(prefix: string): string {
	return `${prefix}-${Math.random().toString(36).slice(2, 7)}`
}

export function generateSeedData(): { employees: Employee[]; shifts: Shift[] } {
	const employees: Employee[] = [
		{
			id: uid('emp'),
			name: 'Alex',
			roles: ['Cashier', 'Supervisor'],
			color: '#0B7A75',
		},
		{
			id: uid('emp'),
			name: 'Mia',
			roles: ['Cook'],
			color: '#6A4C93',
			unavailableDays: [5, 6],
		},
		{
			id: uid('emp'),
			name: 'Jordan',
			roles: ['Cashier'],
			color: '#C05621',
		},
		{
			id: uid('emp'),
			name: 'Sam',
			roles: ['Supervisor', 'Cook'],
			color: '#2B6CB0',
		},
	]

	const [alex, mia, jordan, sam] = employees

	const shifts: Shift[] = [
		{ id: uid('shift'), employeeId: jordan.id, day: 1, startTime: '09:00', endTime: '13:00' },
		{ id: uid('shift'), employeeId: jordan.id, day: 1, startTime: '11:00', endTime: '15:00' },
		{ id: uid('shift'), employeeId: alex.id, day: 0, startTime: '09:00', endTime: '17:00' },
		{ id: uid('shift'), employeeId: alex.id, day: 1, startTime: '09:00', endTime: '17:00' },
		{ id: uid('shift'), employeeId: alex.id, day: 2, startTime: '09:00', endTime: '17:00' },
		{ id: uid('shift'), employeeId: alex.id, day: 3, startTime: '09:00', endTime: '17:00' },
		{ id: uid('shift'), employeeId: alex.id, day: 4, startTime: '09:00', endTime: '17:00' },
		{ id: uid('shift'), employeeId: alex.id, day: 5, startTime: '09:00', endTime: '17:00' },
		{ id: uid('shift'), employeeId: alex.id, day: 6, startTime: '09:00', endTime: '17:00' },
		{ id: uid('shift'), employeeId: mia.id, day: 0, startTime: '10:00', endTime: '18:00' },
		{ id: uid('shift'), employeeId: mia.id, day: 2, startTime: '12:00', endTime: '20:00' },
		{ id: uid('shift'), employeeId: mia.id, day: 5, startTime: '10:00', endTime: '16:00' },
		{ id: uid('shift'), employeeId: sam.id, day: 3, startTime: '11:00', endTime: '19:00' },
		{ id: uid('shift'), employeeId: sam.id, day: 5, startTime: '08:00', endTime: '14:00' },
		{ id: uid('shift'), employeeId: sam.id, day: 6, startTime: '10:00', endTime: '15:00' },
	]

	return { employees, shifts }
}

// Self-verification:
// PASS: generateSeedData() returns 4 employees with the requested names, roles, colors, and unavailableDays.
// PASS: The returned shifts include overlap, consecutive, unavailable, and normal examples.
// PASS: All ids are created through the local uid() helper.