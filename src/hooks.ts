import { useCallback, useEffect, useRef, useState } from 'react'

export type FadeSwapOptions<T> = {
	same?: (a: T, b: T) => boolean
	ms?: number
}

export function useFadeSwap<T>(value: T, { same = Object.is, ms = 100 }: FadeSwapOptions<T> = {}) {
	const [shown, setShown] = useState(value)
	const [fading, setFading] = useState(false)
	const matches = same(value, shown)

	useEffect(() => {
		if (matches) {
			setFading(false)
			return
		}
		setFading(true)
		const timer = window.setTimeout(() => {
			setShown(value)
			setFading(false)
		}, ms)
		return () => clearTimeout(timer)
	}, [value, matches, ms])

	return {
		shown: matches ? value : shown,
		fading,
		className: fading ? 'jig-fade jig-fade-out' : 'jig-fade',
	}
}

export type HotkeyMap = Record<string, (e: KeyboardEvent) => void>

const typingIn = (target: EventTarget | null) => {
	if (!(target instanceof HTMLElement)) return false
	if (target.isContentEditable) return true
	if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true
	return target instanceof HTMLInputElement && !['checkbox', 'radio', 'range', 'button', 'submit', 'reset'].includes(target.type)
}

export function useHotkeys(keys: HotkeyMap, enabled = true) {
	const latest = useRef(keys)
	useEffect(() => {
		latest.current = keys
	})

	useEffect(() => {
		if (!enabled) return
		const onKey = (e: KeyboardEvent) => {
			if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || typingIn(e.target)) return
			const map = latest.current
			const handler = map[e.key] ?? map[e.key.toLowerCase()]
			if (handler) handler(e)
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [enabled])
}

export function usePressCooldown(ms = 500) {
	const [resting, setResting] = useState(false)
	const busy = useRef(false)
	const timer = useRef<number | undefined>(undefined)

	useEffect(() => () => clearTimeout(timer.current), [])

	const run = useCallback((action: () => void) => {
		if (busy.current) return
		busy.current = true
		setResting(true)
		action()
		timer.current = window.setTimeout(() => {
			busy.current = false
			setResting(false)
		}, ms)
	}, [ms])

	return { resting, run }
}
