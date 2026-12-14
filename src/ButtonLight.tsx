import type { ComponentPropsWithRef, ReactNode } from 'react'
import './meters.css'

export type ButtonLightProps = Omit<ComponentPropsWithRef<'span'>, 'children'> & {
	label: ReactNode
	pressed: boolean
}

export function ButtonLight({ label, pressed, className, ...rest }: ButtonLightProps) {
	return (
		<span {...rest} data-pressed={pressed} className={['jig-light', pressed && 'jig-light-on', className].filter(Boolean).join(' ')}>
			{label}
		</span>
	)
}
