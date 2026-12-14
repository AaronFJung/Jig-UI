import { useEffect, useState, type ReactNode } from 'react'
import { ListPicker } from './ListPicker'
import { Modal } from './Modal'
import { Pill, type PillProps } from './Pill'
import './select-pill.css'

const SLIDE_MS = 250

type Slide = { index: number; leaving: number | null; dir: 'next' | 'prev'; tick: number }

function SlidingValue({ options, index, wraps }: { options: ReactNode[]; index: number; wraps: boolean }) {
	const [slide, setSlide] = useState<Slide>({ index, leaving: null, dir: 'next', tick: 0 })

	if (slide.index !== index) {
		setSlide({ index, leaving: slide.index, dir: wraps || index > slide.index ? 'next' : 'prev', tick: slide.tick + 1 })
	}

	useEffect(() => {
		if (slide.leaving === null) return
		const timer = window.setTimeout(() => setSlide((s) => ({ ...s, leaving: null })), SLIDE_MS)
		return () => clearTimeout(timer)
	}, [slide.tick, slide.leaving])

	return (
		<span className="jig-value-box">
			{options.map((option, i) => <span key={i} className="jig-value-sizer" aria-hidden>{option}</span>)}
			{slide.leaving !== null && <span key={`out-${slide.tick}`} className={`jig-value jig-value-out jig-value-${slide.dir}`} aria-hidden>{options[slide.leaving]}</span>}
			<span key={`in-${slide.tick}`} className={slide.tick > 0 ? `jig-value jig-value-in jig-value-${slide.dir}` : 'jig-value'}>{options[index]}</span>
		</span>
	)
}

export type SelectPillProps = Omit<PillProps, 'children' | 'onChange' | 'icon' | 'iconSide'> & {
	label: ReactNode
	options: ReactNode[]
	value: number
	onChange: (index: number) => void
	mode?: 'cycle' | 'list'
}

export function SelectPill({ label, options, value, onChange, mode = 'cycle', onClick, disabled, ...rest }: SelectPillProps) {
	const [open, setOpen] = useState(false)
	const index = Math.min(Math.max(0, value), Math.max(0, options.length - 1))
	const empty = options.length === 0

	return (
		<>
			<Pill
				{...rest}
				disabled={disabled || empty}
				aria-haspopup={mode === 'list' ? 'dialog' : undefined}
				icon={<SlidingValue options={options} index={index} wraps={mode === 'cycle'} />}
				onClick={(e) => {
					onClick?.(e)
					if (e.defaultPrevented || empty) return
					if (mode === 'list') setOpen(true)
					else onChange((index + 1) % options.length)
				}}
			>
				{label}
			</Pill>
			{mode === 'list' && (
				<Modal open={open && !disabled} onClose={() => setOpen(false)} title={label}>
					<ListPicker
						options={options}
						value={index}
						onChange={(i) => {
							onChange(i)
							setOpen(false)
						}}
					/>
				</Modal>
			)}
		</>
	)
}
