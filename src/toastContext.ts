import { createContext, type ReactNode } from 'react'

export type ToastOptions = {
	icon?: ReactNode
	duration?: number
}

export type ShowToast = (content: ReactNode, options?: ToastOptions) => void

export const ToastContext = createContext<ShowToast | null>(null)
