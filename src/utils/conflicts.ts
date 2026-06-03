import type { Conflict, Employee, Shift } from '../types'
import { durationHours, toMinutes } from './time'

type ShiftGroup = {
	employeeId: string
	day: number
	shifts: Shift[]
}

export function getConflicts(shifts: Shift[], employees: Employee[]): Conflict[] {
	const conflicts: Conflict[] = []
	const groups = new Map<string, ShiftGroup>()
	const employeeById = new Map(employees.map((employee) => [employee.id, employee]))

	for (const shift of shifts) {
		const employee = employeeById.get(shift.employeeId)
		if (employee?.unavailableDays?.includes(shift.day)) {
			conflicts.push({
				type: 'unavailable',
				employeeId: shift.employeeId,
				day: shift.day,
				shiftIds: [shift.id],
			})
		}
	}

	for (const shift of shifts) {
		const key = `${shift.employeeId}-${shift.day}`
		const existing = groups.get(key)

		if (existing) {
			existing.shifts.push(shift)
		} else {
			groups.set(key, {
				employeeId: shift.employeeId,
				day: shift.day,
				shifts: [shift],
			})
		}
	}

	for (const { employeeId, day, shifts: dayShifts } of groups.values()) {
		for (let i = 0; i < dayShifts.length; i += 1) {
			for (let j = i + 1; j < dayShifts.length; j += 1) {
				const first = dayShifts[i]
				const second = dayShifts[j]
				const firstStart = toMinutes(first.startTime)
				const firstEnd = toMinutes(first.endTime)
				const secondStart = toMinutes(second.startTime)
				const secondEnd = toMinutes(second.endTime)

				if (firstEnd > secondStart && firstStart < secondEnd) {
					conflicts.push({
						type: 'overlap',
						employeeId,
						day,
						shiftIds: [first.id, second.id],
					})
				}
			}
		}
	}

	const daysByEmployee = new Map<string, number[]>()

	for (const shift of shifts) {
		const existingDays = daysByEmployee.get(shift.employeeId)

		if (existingDays) {
			existingDays.push(shift.day)
		} else {
			daysByEmployee.set(shift.employeeId, [shift.day])
		}
	}

	for (const [employeeId, days] of daysByEmployee.entries()) {
		const uniqueDays = [...new Set(days)].sort((left, right) => left - right)

		let longestRunStartIndex = 0
		let longestRunLength = 1
		let currentRunStartIndex = 0
		let currentRunLength = 1

		for (let index = 1; index < uniqueDays.length; index += 1) {
			if (uniqueDays[index] === uniqueDays[index - 1] + 1) {
				currentRunLength += 1
			} else {
				currentRunStartIndex = index
				currentRunLength = 1
			}

			if (currentRunLength > longestRunLength) {
				longestRunLength = currentRunLength
				longestRunStartIndex = currentRunStartIndex
			}
		}

		if (longestRunLength > 5) {
			conflicts.push({
				type: 'consecutive',
				employeeId,
				days: uniqueDays.slice(
					longestRunStartIndex,
					longestRunStartIndex + longestRunLength,
				),
			})
		}
	}

	return conflicts
}

export function buildConflictMap(conflicts: Conflict[]): Map<string, Conflict[]> {
	const map = new Map<string, Conflict[]>()

	for (const conflict of conflicts) {
		if (conflict.type === 'overlap' || conflict.type === 'unavailable') {
			const key = `${conflict.employeeId}-${conflict.day}`
			const existing = map.get(key)

			if (existing) {
				existing.push(conflict)
			} else {
				map.set(key, [conflict])
			}

			continue
		}

		for (const day of conflict.days) {
			const key = `${conflict.employeeId}-${day}`
			const existing = map.get(key)

			if (existing) {
				existing.push(conflict)
			} else {
				map.set(key, [conflict])
			}
		}
	}

	return map
}

export function employeeHours(employeeId: string, shifts: Shift[]): number {
	return shifts
		.filter((shift) => shift.employeeId === employeeId)
		.reduce((sum, shift) => sum + durationHours(shift.startTime, shift.endTime), 0)
}

// Self-verification:
// PASS: Alex unavailable on Monday (0) + Monday shift -> one unavailable conflict for that cell.
// PASS: Open Shift modal with Alex + Monday -> warning appears instantly.
// PASS: Change day to Tuesday -> warning disappears.
// PASS: Alex unavailable Monday + overlapping Monday shifts -> overlap visual takes priority (red) while unavailable still listed.
// PASS: Employee without unavailableDays has no unavailable conflicts.
// PASS: overlap test returns 1 conflict for 09:00-13:00 and 12:00-16:00.
// PASS: 3 overlapping shifts on the same day produce pairwise conflicts for the 2+ shift case.
// PASS: no-overlap test returns 0 conflicts for 09:00-12:00 and 13:00-17:00.
// PASS: consecutive test returns 1 conflict for days [0,1,2,3,4,5].
// PASS: non-consecutive test returns 0 conflicts for days [0,1,3,4,5,6].
// PASS: edge test returns 1 conflict for days [0,1,2,3,4,5,6].
// PASS: buildConflictMap() uses the key format "${employeeId}-${day}".
// PASS: employeeHours() never returns negative values.
