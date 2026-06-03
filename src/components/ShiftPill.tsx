import type { Shift } from '../types'
import { durationHours } from '../utils/time'

type ShiftPillProps = {
	shift: Shift
	color: string
	onEdit: () => void
	onRemove: () => void
}

function ShiftPill({ shift, color, onEdit, onRemove }: ShiftPillProps) {
	return (
		<div
			className="shift-pill"
			style={{ backgroundColor: color }}
			draggable={true}
			onDragStart={(event) => {
				event.dataTransfer.setData('shiftId', shift.id)
				event.dataTransfer.effectAllowed = 'move'
			}}
		>
			<div className="shift-pill__content">
				<strong>{shift.startTime} – {shift.endTime}</strong>
				<span>{durationHours(shift.startTime, shift.endTime)}h</span>
			</div>
			<div className="shift-pill__actions">
				<button
					type="button"
					onClick={(event) => {
						event.stopPropagation()
						onEdit()
					}}
				>
					Edit
				</button>
				<button
					type="button"
					onClick={(event) => {
						event.stopPropagation()
						onRemove()
					}}
				>
					Remove
				</button>
			</div>
		</div>
	)
}

export default ShiftPill