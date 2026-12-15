import type { ComponentPropsWithRef } from 'react'
import './meters.css'

export type SparklineProps = Omit<ComponentPropsWithRef<'svg'>, 'children' | 'values'> & {
	values: number[]
	min?: number
	max?: number
	threshold?: number
	height?: number
	label?: string
}

export function Sparkline({ values, min, max, threshold, height = 40, label, className, style, ...rest }: SparklineProps) {
	let lo = min ?? Infinity
	let hi = max ?? -Infinity
	if (min === undefined || max === undefined) {
		for (const v of values) {
			if (min === undefined && v < lo) lo = v
			if (max === undefined && v > hi) hi = v
		}
	}
	if (!Number.isFinite(lo)) lo = 0
	if (!Number.isFinite(hi)) hi = 1
	const range = hi - lo || 1
	const y = (v: number) => 100 - Math.min(1, Math.max(0, (v - lo) / range)) * 100
	const step = values.length > 1 ? 100 / (values.length - 1) : 0
	const points = values.map((v, i) => `${(i * step).toFixed(2)},${y(v).toFixed(2)}`).join(' ')

	return (
		<svg
			{...rest}
			className={['jig-sparkline', className].filter(Boolean).join(' ')}
			viewBox="0 0 100 100"
			preserveAspectRatio="none"
			role="img"
			aria-label={label}
			style={{ height, ...style }}
		>
			{threshold !== undefined && <line className="jig-sparkline-threshold" x1="0" x2="100" y1={y(threshold)} y2={y(threshold)} vectorEffect="non-scaling-stroke" />}
			{values.length > 1 && <polyline className="jig-sparkline-line" points={points} vectorEffect="non-scaling-stroke" />}
		</svg>
	)
}
