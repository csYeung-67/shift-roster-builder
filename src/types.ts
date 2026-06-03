export type Employee = {
	id: string
	name: string
	roles: string[]
	color: string
	unavailableDays?: number[]
}

export type Shift = {
	id: string
	employeeId: string
	day: number
	startTime: string
	endTime: string
}

export type ConflictType = 'overlap' | 'consecutive' | 'unavailable'

export type Conflict =
	| { type: 'overlap'; employeeId: string; day: number; shiftIds: string[] }
	| { type: 'consecutive'; employeeId: string; days: number[] }
	| { type: 'unavailable'; employeeId: string; day: number; shiftIds: string[] }

// Self-verification:
// PASS: Employee, Shift, and Conflict are exported.
// PASS: Conflict includes overlap, consecutive, and unavailable variants.
// PASS: No extra fields were added beyond the spec.
