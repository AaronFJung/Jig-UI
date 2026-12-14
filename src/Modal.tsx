import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './modal.css'

export type ModalProps = {
	open: boolean
	onClose: () => void
	title?: ReactNode
	className?: string
	children?: ReactNode
}

export function Modal({ open, onClose, title, className, children }: ModalProps) {
	const titleId = useId()
	const panelRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!open) return
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [open, onClose])

	useEffect(() => {
		if (!open) return
		const previous = document.activeElement as HTMLElement | null
		const target = panelRef.current?.querySelector<HTMLElement>('[aria-selected="true"], button, [href], input, select, textarea') ?? panelRef.current
		target?.focus()
		return () => previous?.focus?.()
	}, [open])

	if (!open) return null

	return createPortal(
		<div className="jig-modal jig-surface" onClick={onClose}>
			<div
				ref={panelRef}
				className={['jig-modal-panel', className].filter(Boolean).join(' ')}
				role="dialog"
				aria-modal="true"
				aria-labelledby={title !== undefined ? titleId : undefined}
				tabIndex={-1}
				onClick={(e) => e.stopPropagation()}
			>
				{title !== undefined && <h2 id={titleId} className="jig-modal-title">{title}</h2>}
				{children}
			</div>
		</div>,
		document.body,
	)
}
