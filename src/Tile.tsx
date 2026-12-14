import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Chip } from './Chip'
import './tile.css'

export type TileProps = ComponentPropsWithRef<'div'> & {
	label?: ReactNode
	padded?: boolean
}

export function Tile({ label, padded = false, className, children, ...rest }: TileProps) {
	return (
		<div {...rest} className={['jig-tile', padded && 'jig-tile-padded', className].filter(Boolean).join(' ')}>
			{children}
			{label !== undefined && <Chip className="jig-tile-label">{label}</Chip>}
		</div>
	)
}
