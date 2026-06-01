export function toMinutes(time: string): number {
	const [hours, minutes] = time.split(':').map(Number)

	return hours * 60 + minutes
}

export function durationHours(startTime: string, endTime: string): number {
	return Math.max(0, (toMinutes(endTime) - toMinutes(startTime)) / 60)
}

// Self-verification:
// PASS: toMinutes("09:00") = 540.
// PASS: toMinutes("00:00") = 0.
// PASS: durationHours("09:00", "17:00") = 8.
// PASS: durationHours("14:00", "09:00") = 0.
