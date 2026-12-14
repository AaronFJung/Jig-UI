import type { ComponentPropsWithRef, ReactNode } from 'react'
import './meters.css'

export type StickPadProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
	x: number
	y: number
	deadzone?: number
	size?: number
	label?: ReactNode
	invertY?: boolean
	showValues?: boolean
}

const clamp = (n: number) => Math.min(1.05, Math.max(-1.05, n))

export function StickPad({ x, y, deadzone = 0, size = 160, label, invertY = false, showValues = true, className, ...rest }: StickPadProps) {
	const dx = clamp(x)
	const dy = clamp(invertY ? -y : y)
	const inside = Math.hypot(x, y) <= deadzone

	return (
		<div {...rest} className={['jig-stick', className].filter(Boolean).join(' ')}>
			{(label !== undefined || showValues) && (
				<div className="jig-axis-head">
					{label !== undefined && <span className="jig-meter-label">{label}</span>}
					{showValues && <span className="jig-axis-value">{x.toFixed(2)}, {y.toFixed(2)}</span>}
				</div>
			)}
			<svg className="jig-stick-pad" viewBox="-1.15 -1.15 2.3 2.3" width={size} height={size} role="img" aria-label={`x ${x.toFixed(2)}, y ${y.toFixed(2)}`}>
				<circle className="jig-stick-bounds" r="1" />
				<line className="jig-stick-cross" x1="-1" x2="1" y1="0" y2="0" />
				<line className="jig-stick-cross" x1="0" x2="0" y1="-1" y2="1" />
				{deadzone > 0 && <circle className="jig-stick-deadzone" r={Math.min(1, deadzone)} />}
				<line className="jig-stick-arm" x1="0" y1="0" x2={dx} y2={dy} />
				<circle className={inside ? 'jig-stick-dot jig-stick-dot-dead' : 'jig-stick-dot'} cx={dx} cy={dy} r="0.1" />
			</svg>
		</div>
	)
}
