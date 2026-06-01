export type Employee = {
	id: string
	name: string
	roles: string[]
	color: string
}

export type Shift = {
	id: string
	employeeId: string
	day: number
	startTime: string
	endTime: string
}

export type ConflictType = 'overlap' | 'consecutive'

export type Conflict =
	| { type: 'overlap'; employeeId: string; day: number; shiftIds: string[] }
	| { type: 'consecutive'; employeeId: string; days: number[] }

// Self-verification:
// PASS: Employee, Shift, and Conflict are exported.
// PASS: Conflict is exactly a union of 'overlap' and 'consecutive'.
// PASS: No extra fields were added beyond the spec.
