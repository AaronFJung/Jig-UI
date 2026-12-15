import type { ComponentPropsWithRef } from 'react'
import './chip.css'

export type ChipProps = ComponentPropsWithRef<'span'> & {
	tone?: 'paper' | 'fill' | 'outline'
}

export function Chip({ tone = 'paper', className, ...rest }: ChipProps) {
	return <span {...rest} className={['jig-chip', `jig-chip-${tone}`, className].filter(Boolean).join(' ')} />
}
