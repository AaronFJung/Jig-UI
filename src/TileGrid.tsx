import { Children, isValidElement, type ComponentPropsWithRef } from 'react'
import './tile.css'

export type TileGridProps = ComponentPropsWithRef<'div'> & {
	perRow?: number
}

export function TileGrid({ perRow = 2, className, style, children, ...rest }: TileGridProps) {
	const items = Children.toArray(children)
	const count = items.length
	const per = Math.max(1, Math.min(Math.floor(perRow), count || 1))
	const rows = Math.max(1, Math.ceil(count / per))
	const remainder = count % per
	const lastRowStart = count - remainder

	return (
		<div
			{...rest}
			className={['jig-tile-grid', className].filter(Boolean).join(' ')}
			style={{ gridTemplateColumns: `repeat(${per * 2}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, ...style }}
		>
			{items.map((child, i) => (
				<div
					key={isValidElement(child) && child.key !== null ? child.key : i}
					className="jig-tile-grid-cell"
					style={{ gridColumn: remainder > 0 && i === lastRowStart ? `${per - remainder + 1} / span 2` : 'span 2' }}
				>
					{child}
				</div>
			))}
		</div>
	)
}
