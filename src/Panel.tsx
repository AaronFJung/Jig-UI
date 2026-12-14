import type { ComponentPropsWithRef, ReactNode } from 'react'
import './panel.css'

export type PanelProps = Omit<ComponentPropsWithRef<'section'>, 'title'> & {
	title?: ReactNode
	actions?: ReactNode
}

export function Panel({ title, actions, className, children, ...rest }: PanelProps) {
	return (
		<section {...rest} className={['jig-panel', className].filter(Boolean).join(' ')}>
			{(title !== undefined || actions !== undefined) && (
				<header className="jig-panel-header">
					{title !== undefined && <h2 className="jig-panel-title">{title}</h2>}
					{actions !== undefined && <div className="jig-panel-actions">{actions}</div>}
				</header>
			)}
			{children}
		</section>
	)
}
