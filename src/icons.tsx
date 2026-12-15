export function CheckIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M20 6 9 17l-5-5" />
		</svg>
	)
}

// Stroke icons in the same style as CheckIcon. They size and color from the jig-icon class,
// so inside a Pill they follow the text.

export function LogIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M4 6h16M4 12h16M4 18h10" />
		</svg>
	)
}

export function InfoIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 11v6M12 7.5v.01" />
		</svg>
	)
}

export function SettingsIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
			<circle cx="15" cy="7" r="2" />
			<circle cx="9" cy="17" r="2" />
		</svg>
	)
}

export function BluetoothIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="m7 7 10 10-5 4V3l5 4L7 17" />
		</svg>
	)
}

export function CalibrateIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<circle cx="12" cy="12" r="7" />
			<path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
		</svg>
	)
}

export function TrashIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
		</svg>
	)
}

export function LinkIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
		</svg>
	)
}

export function UsbIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M12 21V4M12 4 9.5 7h5zM12 14l-4-3v-2M12 16l4-3v-2" />
			<circle cx="12" cy="21" r="1" />
			<circle cx="8" cy="8" r="1" />
			<rect x="15" y="8" width="2" height="2" />
		</svg>
	)
}

export function PlayIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M7 4v16l13-8z" />
		</svg>
	)
}
