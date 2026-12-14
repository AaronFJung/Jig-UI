import type { ComponentPropsWithRef, ReactNode } from 'react'
import './status.css'

export type LoadingTextProps = ComponentPropsWithRef<'span'>

export function LoadingText({ className, ...rest }: LoadingTextProps) {
	return <span {...rest} className={['jig-loading', className].filter(Boolean).join(' ')} />
}

export type StatusScreenProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
	open?: boolean
	cover?: 'page' | 'parent' | 'none'
	headline?: ReactNode
	text?: ReactNode
	icon?: ReactNode
	hint?: ReactNode
	action?: ReactNode
	loading?: boolean
}

export function StatusScreen({ open = true, cover = 'page', headline, text, icon, hint, action, loading = false, className, ...rest }: StatusScreenProps) {
	const classes = ['jig-status', `jig-status-${cover}`, !open && 'jig-status-gone', className].filter(Boolean).join(' ')

	return (
		<div {...rest} className={classes} role="status" aria-live="polite" aria-hidden={!open}>
			{headline !== undefined && <div className="jig-status-headline">{headline}</div>}
			{text !== undefined && (
				<div className={loading ? 'jig-status-text jig-loading' : 'jig-status-text'}>
					{text}
					{icon}
				</div>
			)}
			{hint !== undefined && <div className="jig-status-hint">{hint}</div>}
			{action !== undefined && <div className="jig-status-action">{action}</div>}
		</div>
	)
}
