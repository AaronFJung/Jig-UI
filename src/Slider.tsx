import { useId, type CSSProperties, type ReactNode } from 'react'
import './choice.css'
import './meters.css'

export type SliderProps = {
	value: number
	onChange: (value: number) => void
	min?: number
	max?: number
	step?: number
	label?: ReactNode
	format?: (value: number) => ReactNode
	disabled?: boolean
	className?: string
}

export function Slider({ value, onChange, min = 0, max = 100, step = 1, label, format = (v) => v, disabled = false, className }: SliderProps) {
	const id = useId()
	const fill = ((Math.min(max, Math.max(min, value)) - min) / (max - min || 1)) * 100

	return (
		<div className={['jig-slider', className].filter(Boolean).join(' ')}>
			<div className="jig-axis-head">
				{label !== undefined && <label htmlFor={id} className="jig-meter-label">{label}</label>}
				<span className="jig-axis-value">{format(value)}</span>
			</div>
			<input
				id={id}
				type="range"
				className="jig-slider-input"
				min={min}
				max={max}
				step={step}
				value={value}
				disabled={disabled}
				style={{ '--jig-slider-fill': `${fill}%` } as CSSProperties}
				onChange={(e) => onChange(Number(e.currentTarget.value))}
			/>
		</div>
	)
}
