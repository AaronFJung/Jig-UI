import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Pill } from './Pill'
import './log-list.css'

export type LogEntry = {
	id: string | number
	time?: ReactNode
	text: ReactNode
	tone?: 'info' | 'warn' | 'error'
}

export type LogListProps = {
	entries: LogEntry[]
	follow?: boolean
	empty?: ReactNode
	className?: string
	'aria-label'?: string
}

const NEAR_BOTTOM_PX = 24

export function LogList({ entries, follow = true, empty = 'Nothing yet', className, ...rest }: LogListProps) {
	const listRef = useRef<HTMLDivElement>(null)
	const atBottom = useRef(true)
	const [away, setAway] = useState(false)

	useLayoutEffect(() => {
		const el = listRef.current
		if (el && follow && atBottom.current) el.scrollTop = el.scrollHeight
	}, [entries, follow])

	const jump = () => {
		const el = listRef.current
		if (!el) return
		el.scrollTop = el.scrollHeight
		atBottom.current = true
		setAway(false)
	}

	return (
		<div className={['jig-log', className].filter(Boolean).join(' ')}>
			<div
				{...rest}
				ref={listRef}
				className="jig-log-scroll"
				role="log"
				aria-live="off"
				tabIndex={0}
				onScroll={(e) => {
					const el = e.currentTarget
					const near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX
					atBottom.current = near
					setAway(!near)
				}}
			>
				{entries.length === 0 && <div className="jig-log-empty">{empty}</div>}
				{entries.map((entry) => (
					<div key={entry.id} className={`jig-log-row jig-log-${entry.tone ?? 'info'}`}>
						{entry.time !== undefined && <span className="jig-log-time">{entry.time}</span>}
						<span className="jig-log-text">{entry.text}</span>
					</div>
				))}
			</div>
			{away && follow && entries.length > 0 && (
				<Pill variant="secondary" className="jig-log-jump" onClick={jump}>
					Jump to latest
				</Pill>
			)}
		</div>
	)
}
