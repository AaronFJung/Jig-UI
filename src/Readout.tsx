import type { ComponentPropsWithRef, ReactNode } from 'react'
import './meters.css'

export type ReadoutProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
	label?: ReactNode
	value: ReactNode
	unit?: ReactNode
	hint?: ReactNode
	tone?: 'ink' | 'warn' | 'danger'
}

export function Readout({ label, value, unit, hint, tone = 'ink', className, ...rest }: ReadoutProps) {
	return (
		<div {...rest} className={['jig-readout', `jig-tone-${tone}`, className].filter(Boolean).join(' ')}>
			{label !== undefined && <div className="jig-meter-label">{label}</div>}
			<div className="jig-readout-value">
				<span>{value}</span>
				{unit !== undefined && <span className="jig-readout-unit">{unit}</span>}
			</div>
			{hint !== undefined && <div className="jig-meter-hint">{hint}</div>}
		</div>
	)
}
