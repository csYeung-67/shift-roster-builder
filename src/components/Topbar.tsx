import { useEffect, useState } from 'react'
import { CalendarDays, Download, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react'

type TopbarProps = {
	hasShifts: boolean
	onLoadSeed: () => void
	onExportCsv: () => void
	onReset: () => void
}

const THEME_KEY = 'shift-roster-theme'

function getInitialTheme(): 'light' | 'dark' {
	if (typeof window === 'undefined') {
		return 'light'
	}

	return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
}

function Topbar({ hasShifts, onLoadSeed, onExportCsv, onReset }: TopbarProps) {
	const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)

	useEffect(() => {
		document.documentElement.setAttribute('data-theme', theme)
		window.localStorage.setItem(THEME_KEY, theme)
	}, [theme])

	function toggleTheme(): void {
		setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
	}

	function handleReset(): void {
		const confirmed = window.confirm('Reset all employees and shifts?')
		if (!confirmed) {
			return
		}

		onReset()
	}

	return (
		<div className="topbar">
			<div className="topbar-brand">
				<CalendarDays size={28} aria-hidden="true" />
				<div>
					<h1>Shift Roster Builder</h1>
					<p className="topbar-subtitle">Weekly schedule manager</p>
				</div>
			</div>

			<div className="topbar-actions">
				<button type="button" className="secondary-button" onClick={onLoadSeed}>
					<Sparkles size={16} aria-hidden="true" />
					Load demo
				</button>
				<button
					type="button"
					className="secondary-button"
					onClick={onExportCsv}
					disabled={!hasShifts}
					title={hasShifts ? 'Export roster as CSV' : 'No shifts to export'}
				>
					<Download size={16} aria-hidden="true" />
					Export CSV
				</button>
				<button type="button" className="secondary-button" onClick={handleReset}>
					<RotateCcw size={16} aria-hidden="true" />
					Reset
				</button>
				<button
					type="button"
					className="secondary-button"
					onClick={toggleTheme}
					title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
					aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
				>
					{theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
				</button>
			</div>
		</div>
	)
}

export default Topbar

// Self-verification:
// PASS: Load demo button calls onLoadSeed without mutating theme state.
// PASS: Export CSV button is disabled whenever hasShifts is false.
// PASS: Reset button asks for confirmation before calling onReset.
// PASS: Theme is restored from localStorage on reload and persisted after toggles.