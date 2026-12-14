import type { ReactNode } from 'react'
import { CheckIcon } from './icons'
import './list-picker.css'

export type ListPickerProps = {
	options: ReactNode[]
	value: number
	onChange: (index: number) => void
	className?: string
	'aria-label'?: string
}

export function ListPicker({ options, value, onChange, className, ...rest }: ListPickerProps) {
	return (
		<div {...rest} role="listbox" className={['jig-list', className].filter(Boolean).join(' ')}>
			{options.map((option, i) => (
				<button
					key={i}
					type="button"
					role="option"
					aria-selected={i === value}
					className={i === value ? 'jig-list-option jig-list-picked' : 'jig-list-option'}
					onClick={() => onChange(i)}
				>
					<span>{option}</span>
					{i === value && <CheckIcon />}
				</button>
			))}
		</div>
	)
}
