import type { ComponentPropsWithRef, ReactNode } from 'react'
import './pill.css'

export type PillProps = Omit<ComponentPropsWithRef<'button'>, 'type'> & {
	variant?: 'primary' | 'secondary'
	icon?: ReactNode
	iconSide?: 'start' | 'end'
	keepFocus?: boolean
	type?: 'button' | 'submit' | 'reset'
}

export function Pill({ variant = 'primary', icon, iconSide = 'end', keepFocus = false, type = 'button', className, onClick, children, ...rest }: PillProps) {
	const classes = ['jig-pill', variant === 'secondary' && 'jig-pill-secondary', className].filter(Boolean).join(' ')

	return (
		<button
			{...rest}
			type={type}
			className={classes}
			onClick={(e) => {
				if (!keepFocus) e.currentTarget.blur()
				onClick?.(e)
			}}
		>
			{icon && iconSide === 'start' && icon}
			{children !== undefined && <span>{children}</span>}
			{icon && iconSide === 'end' && icon}
		</button>
	)
}
