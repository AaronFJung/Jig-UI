import type { ComponentPropsWithRef, ReactNode } from 'react'
import './meters.css'

export type AxisBarProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
	value: number
	min?: number
	max?: number
	threshold?: number | number[]
	label?: ReactNode
	format?: (value: number) => ReactNode
	orientation?: 'horizontal' | 'vertical'
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

export function AxisBar({ value, min = 0, max = 1, threshold, label, format = (v) => v.toFixed(2), orientation = 'horizontal', className, ...rest }: AxisBarProps) {
	const span = max - min || 1
	const at = (v: number) => clamp01((v - min) / span) * 100
	const centered = min < 0 && max > 0
	const zero = centered ? at(0) : 0
	const pos = at(value)
	const start = Math.min(zero, pos)
	const size = Math.abs(pos - zero)
	const horizontal = orientation === 'horizontal'
	const marks = threshold === undefined ? [] : Array.isArray(threshold) ? threshold : [threshold]

	return (
		<div {...rest} className={['jig-axis', `jig-axis-${orientation}`, className].filter(Boolean).join(' ')}>
			<div className="jig-axis-head">
				{label !== undefined && <span className="jig-meter-label">{label}</span>}
				<span className="jig-axis-value">{format(value)}</span>
			</div>
			<div className="jig-axis-track" role="meter" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}>
				{centered && <div className="jig-axis-zero" style={horizontal ? { left: `${zero}%` } : { bottom: `${zero}%` }} />}
				<div className="jig-axis-fill" data-origin={centered ? (pos >= zero ? 'start' : 'end') : undefined} style={horizontal ? { left: `${start}%`, width: `${size}%` } : { bottom: `${start}%`, height: `${size}%` }} />
				{marks.map((m, i) => (
					<div key={i} className="jig-axis-mark" style={horizontal ? { left: `${at(m)}%` } : { bottom: `${at(m)}%` }} />
				))}
			</div>
		</div>
	)
}
