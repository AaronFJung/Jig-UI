import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Pill } from './Pill'
import './switch.css'

export type SwitchProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'onChange' | 'role' | 'aria-checked'> & {
	on: boolean
	onChange: (on: boolean) => void
	label?: string
}

export function Switch({ on, onChange, label, className, onClick, ...rest }: SwitchProps) {
	return (
		<button
			{...rest}
			type="button"
			role="switch"
			aria-checked={on}
			aria-label={label}
			className={['jig-switch-button', className].filter(Boolean).join(' ')}
			onClick={(e) => {
				onClick?.(e)
				if (!e.defaultPrevented) onChange(!on)
			}}
		>
			<SwitchTrack on={on} tone="light" />
		</button>
	)
}

function SwitchTrack({ on, tone }: { on: boolean; tone: 'light' | 'dark' }) {
	const classes = ['jig-switch', `jig-switch-${tone}`, on && 'jig-switch-on'].filter(Boolean).join(' ')
	return (
		<span className={classes} aria-hidden>
			<span className="jig-switch-thumb" />
		</span>
	)
}

export type TogglePillProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'onChange' | 'role' | 'aria-checked' | 'children'> & {
	label: ReactNode
	on: boolean
	onChange: (on: boolean) => void
	keepFocus?: boolean
}

export function TogglePill({ label, on, onChange, onClick, ...rest }: TogglePillProps) {
	return (
		<Pill
			{...rest}
			role="switch"
			aria-checked={on}
			icon={<SwitchTrack on={on} tone="dark" />}
			onClick={(e) => {
				onClick?.(e)
				if (!e.defaultPrevented) onChange(!on)
			}}
		>
			{label}
		</Pill>
	)
}
