import type { ReactNode } from 'react'
import './choice.css'

export type Choice<T> = { value: T; label: ReactNode; disabled?: boolean }

export type SegmentedControlProps<T extends string | number> = {
	options: Choice<T>[]
	value: T
	onChange: (value: T) => void
	disabled?: boolean
	className?: string
	'aria-label'?: string
}

export function SegmentedControl<T extends string | number>({ options, value, onChange, disabled = false, className, ...rest }: SegmentedControlProps<T>) {
	return (
		<div {...rest} role="radiogroup" className={['jig-segmented', className].filter(Boolean).join(' ')}>
			{options.map((option) => {
				const picked = option.value === value
				return (
					<button
						key={option.value}
						type="button"
						role="radio"
						aria-checked={picked}
						disabled={disabled || option.disabled}
						className={picked ? 'jig-segment jig-segment-picked' : 'jig-segment'}
						onClick={() => {
							if (!picked) onChange(option.value)
						}}
					>
						{option.label}
					</button>
				)
			})}
		</div>
	)
}
