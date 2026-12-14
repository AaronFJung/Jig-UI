import type { KeyboardEvent } from 'react'
import type { Choice } from './SegmentedControl'
import './choice.css'

export type TabsProps<T extends string | number> = {
	tabs: Choice<T>[]
	value: T
	onChange: (value: T) => void
	className?: string
	'aria-label'?: string
}

export function Tabs<T extends string | number>({ tabs, value, onChange, className, ...rest }: TabsProps<T>) {
	const enabled = tabs.filter((t) => !t.disabled)

	const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
		if (step === 0 || enabled.length === 0) return
		e.preventDefault()
		const at = enabled.findIndex((t) => t.value === value)
		const next = enabled[(at + step + enabled.length) % enabled.length]
		onChange(next.value)
		const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')
		buttons[tabs.indexOf(next)]?.focus()
	}

	return (
		<div {...rest} role="tablist" className={['jig-tabs', className].filter(Boolean).join(' ')} onKeyDown={onKeyDown}>
			{tabs.map((tab) => {
				const picked = tab.value === value
				return (
					<button
						key={tab.value}
						type="button"
						role="tab"
						aria-selected={picked}
						tabIndex={picked ? 0 : -1}
						disabled={tab.disabled}
						className={picked ? 'jig-tab jig-tab-picked' : 'jig-tab'}
						onClick={() => onChange(tab.value)}
					>
						{tab.label}
					</button>
				)
			})}
		</div>
	)
}
