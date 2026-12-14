import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ToastContext, type ToastOptions } from './toastContext'
import './toast.css'

type Toast = { id: number; content: ReactNode; icon?: ReactNode; leaving: boolean }

const LEAVE_MS = 200

export function ToastProvider({ children, duration = 2500 }: { children?: ReactNode; duration?: number }) {
	const [toasts, setToasts] = useState<Toast[]>([])
	const nextId = useRef(0)
	const timers = useRef(new Set<number>())

	const later = useCallback((fn: () => void, ms: number) => {
		const timer = window.setTimeout(() => {
			timers.current.delete(timer)
			fn()
		}, ms)
		timers.current.add(timer)
	}, [])

	useEffect(() => {
		const pending = timers.current
		return () => {
			pending.forEach((t) => clearTimeout(t))
			pending.clear()
		}
	}, [])

	const show = useCallback((content: ReactNode, options: ToastOptions = {}) => {
		const id = nextId.current++
		setToasts((list) => [...list, { id, content, icon: options.icon, leaving: false }])
		later(() => {
			setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
			later(() => setToasts((list) => list.filter((t) => t.id !== id)), LEAVE_MS)
		}, options.duration ?? duration)
	}, [duration, later])

	return (
		<ToastContext.Provider value={show}>
			{children}
			{createPortal(
				<div className="jig-toasts jig-surface" role="status" aria-live="polite">
					{toasts.map((toast) => (
						<div key={toast.id} className={toast.leaving ? 'jig-toast jig-toast-leaving' : 'jig-toast'}>
							<span>{toast.content}</span>
							{toast.icon}
						</div>
					))}
				</div>,
				document.body,
			)}
		</ToastContext.Provider>
	)
}
