import { useRef, useState } from 'react'
import { Chip, Panel, Pill, Tile, TileGrid } from '../../src'
import { BoolKnob, ChoiceKnob, Example, Note, NumberKnob, TextKnob, expr, jsx, useAnimationFrame, useInterval, type Demo } from '../kit'

// ---------------------------------------------------------------- shared bits

/** A flat inline SVG "picture", so no demo needs an external image. */
const PICTURE = `data:image/svg+xml;utf8,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#8a93a3"/><circle cx="240" cy="60" r="28" fill="#d9dde5"/><path d="M0 200V140l70-50 60 40 80-70 110 90v50z" fill="#4b5565"/><path d="M0 200v-30l90-30 90 20 140-30v70z" fill="#2c3340"/></svg>',
)}`

/** A canvas that draws a moving wave, to show a Tile filling with it. */
function WaveCanvas() {
	const ref = useRef<HTMLCanvasElement>(null)
	useAnimationFrame((t) => {
		const canvas = ref.current
		const ctx = canvas?.getContext('2d')
		if (!canvas || !ctx) return
		ctx.fillStyle = '#e9e9ee'
		ctx.fillRect(0, 0, canvas.width, canvas.height)
		ctx.strokeStyle = '#1b1b1f'
		ctx.lineWidth = 3
		ctx.beginPath()
		for (let x = 0; x <= canvas.width; x += 4) {
			const y = canvas.height / 2 + Math.sin(x / 28 + t * 2.5) * 40
			if (x === 0) ctx.moveTo(x, y)
			else ctx.lineTo(x, y)
		}
		ctx.stroke()
	})
	return <canvas ref={ref} width={320} height={200} />
}

// ---------------------------------------------------------------- Panel

const PANEL_ACTIONS = '<Pill variant="secondary">Edit</Pill>'

function PanelPage() {
	const [showTitle, setShowTitle] = useState(true)
	const [title, setTitle] = useState('Controller')
	const [showActions, setShowActions] = useState(true)
	const [lines, setLines] = useState(2)

	const body = Array.from({ length: lines }, (_, i) => `Line ${i + 1} of content.`)
	const code = jsx(
		'Panel',
		{ title: showTitle ? title : undefined, actions: showActions ? expr(PANEL_ACTIONS) : undefined },
		body.map((l) => `<p>${l}</p>`).join('\n'),
	)

	return (
		<>
			<Example
				title="Playground"
				stage="block"
				code={code}
				controls={
					<>
						<BoolKnob label="title" value={showTitle} onChange={setShowTitle} />
						{showTitle && <TextKnob label="title text" value={title} onChange={setTitle} />}
						<BoolKnob label="actions" value={showActions} onChange={setShowActions} />
						<NumberKnob label="content lines" value={lines} onChange={setLines} min={0} max={6} />
					</>
				}
			>
				<Panel title={showTitle ? title : undefined} actions={showActions ? <Pill variant="secondary">Edit</Pill> : undefined}>
					{body.map((l) => (
						<p key={l} style={{ margin: 0 }}>
							{l}
						</p>
					))}
				</Panel>
			</Example>

			<Example
				title="Title and actions"
				description="The header sits on one row. Actions stay on the right, whatever their width."
				stage="block"
				code={`<Panel
	title="Connection"
	actions={
		<>
			<Pill variant="secondary">Disconnect</Pill>
			<Pill>Reconnect</Pill>
		</>
	}
>
	<p>Linked to Crane 2.</p>
</Panel>`}
			>
				<Panel
					title="Connection"
					actions={
						<>
							<Pill variant="secondary">Disconnect</Pill>
							<Pill>Reconnect</Pill>
						</>
					}
				>
					<p style={{ margin: 0 }}>Linked to Crane 2.</p>
				</Panel>
			</Example>

			<Example
				title="No header"
				description="With neither title nor actions, no header renders. The panel is just a bordered box."
				stage="block"
				code={`<Panel>
	<p>Only content.</p>
</Panel>`}
			>
				<Panel>
					<p style={{ margin: 0 }}>Only content.</p>
				</Panel>
			</Example>
		</>
	)
}

// ---------------------------------------------------------------- Tile

type TileContent = 'text' | 'image' | 'canvas'

function TilePage() {
	const [showLabel, setShowLabel] = useState(true)
	const [label, setLabel] = useState('Camera 1')
	const [padded, setPadded] = useState(false)
	const [content, setContent] = useState<TileContent>('image')

	const style = { width: 320, height: 200 }
	const inner = content === 'text' ? 'Plain content' : content === 'image' ? '<img src={picture} alt="" />' : '<canvas ref={ref} width={320} height={200} />'
	const code = jsx('Tile', { label: showLabel ? label : undefined, padded, style: expr('{ width: 320, height: 200 }') }, inner)

	return (
		<>
			<Example
				title="Playground"
				code={code}
				controls={
					<>
						<BoolKnob label="label" value={showLabel} onChange={setShowLabel} />
						{showLabel && <TextKnob label="label text" value={label} onChange={setLabel} />}
						<BoolKnob label="padded" value={padded} onChange={setPadded} />
						<ChoiceKnob label="content" options={['text', 'image', 'canvas'] as const} value={content} onChange={setContent} />
					</>
				}
			>
				<Tile label={showLabel ? label : undefined} padded={padded} style={style}>
					{content === 'text' && 'Plain content'}
					{content === 'image' && <img src={PICTURE} alt="" />}
					{content === 'canvas' && <WaveCanvas />}
				</Tile>
			</Example>
			<Note>
				A Tile has no size of its own. Give it a height (or put it in a TileGrid cell). A direct child <code>video</code>, <code>img</code> or <code>canvas</code> fills it and keeps its aspect ratio.
			</Note>

			<Example
				title="Picture with a label"
				description="The label is a Chip in the top corner, on top of whatever the Tile holds."
				code={`<Tile label="Camera 1" style={{ width: 320, height: 200 }}>
	<img src={picture} alt="" />
</Tile>`}
			>
				<Tile label="Camera 1" style={{ width: 320, height: 200 }}>
					<img src={PICTURE} alt="" />
				</Tile>
			</Example>

			<Example
				title="Padded text"
				description="padded adds inner space, for text or controls rather than a picture."
				code={`<Tile padded style={{ width: 320 }}>
	No signal from the controller.
</Tile>`}
			>
				<Tile padded style={{ width: 320 }}>
					No signal from the controller.
				</Tile>
			</Example>
		</>
	)
}

// ---------------------------------------------------------------- TileGrid

function TileGridPage() {
	const [perRow, setPerRow] = useState(3)
	const [count, setCount] = useState(5)

	const tiles = Array.from({ length: count }, (_, i) => i + 1)
	const code = jsx(
		'TileGrid',
		{ perRow: perRow === 2 ? undefined : perRow, style: expr('{ height: 320 }') },
		tiles.map((n) => `<Tile label="Tile ${n}" />`).join('\n'),
	)

	return (
		<>
			<Example
				title="Playground"
				stage="block"
				code={code}
				controls={
					<>
						<NumberKnob label="perRow" value={perRow} onChange={setPerRow} min={1} max={5} />
						<NumberKnob label="tiles" value={count} onChange={setCount} min={1} max={10} />
					</>
				}
			>
				<TileGrid perRow={perRow} style={{ height: 320 }}>
					{tiles.map((n) => (
						<Tile key={n} label={`Tile ${n}`} />
					))}
				</TileGrid>
			</Example>
			<Note>
				Cells share the height equally, so the grid needs one: set <code>height</code> or place it in a sized flex or grid parent. When the last row has fewer tiles than the others, they are centered under the rest and keep the same width.
			</Note>

			<Example
				title="Pictures"
				description="Tiles fill their cell, and a picture inside is scaled to fit."
				stage="block"
				code={`<TileGrid perRow={2} style={{ height: 300 }}>
	<Tile label="Front"><img src={picture} alt="" /></Tile>
	<Tile label="Rear"><img src={picture} alt="" /></Tile>
	<Tile label="Hook"><img src={picture} alt="" /></Tile>
</TileGrid>`}
			>
				<TileGrid style={{ height: 300 }}>
					<Tile label="Front">
						<img src={PICTURE} alt="" />
					</Tile>
					<Tile label="Rear">
						<img src={PICTURE} alt="" />
					</Tile>
					<Tile label="Hook">
						<img src={PICTURE} alt="" />
					</Tile>
				</TileGrid>
			</Example>
		</>
	)
}

// ---------------------------------------------------------------- Chip

function Ticker({ tone }: { tone: 'paper' | 'fill' | 'outline' }) {
	const [n, setN] = useState(0)
	useInterval(() => setN((v) => v + 1), 100)
	// A pseudo-random walk that changes digit widths a lot.
	const ms = (((n * 7919) % 9000) / 10 + 1).toFixed(1)
	return (
		<Chip tone={tone}>
			Latency {ms} ms
		</Chip>
	)
}

function ChipPage() {
	const [tone, setTone] = useState<'paper' | 'fill' | 'outline'>('paper')
	const [text, setText] = useState('1.2 ms')
	const [onTile, setOnTile] = useState(true)

	const code = jsx('Chip', { tone: tone === 'paper' ? undefined : tone }, text)

	const chip = <Chip tone={tone}>{text}</Chip>

	return (
		<>
			<Example
				title="Playground"
				code={code}
				controls={
					<>
						<ChoiceKnob label="tone" options={['paper', 'fill', 'outline'] as const} value={tone} onChange={setTone} />
						<TextKnob label="children" value={text} onChange={setText} />
						<BoolKnob label="show on a tile" value={onTile} onChange={setOnTile} />
					</>
				}
			>
				{onTile ? (
					<Tile padded style={{ width: 240, height: 120 }}>
						{chip}
					</Tile>
				) : (
					chip
				)}
			</Example>

			<Example
				title="Tones"
				description="paper is a translucent white that reads over pictures. fill is the gray used by tiles and tracks, for a chip on a white background. outline has no fill, only a thin border, for a quiet label on a plain surface."
				code={`<Chip tone="paper">paper</Chip>
<Chip tone="fill">fill</Chip>
<Chip tone="outline">outline</Chip>`}
			>
				<Chip tone="paper">paper</Chip>
				<Chip tone="fill">fill</Chip>
				<Chip tone="outline">outline</Chip>
				<Tile style={{ width: 200, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
					<Chip tone="paper">paper</Chip>
					<Chip tone="fill">fill</Chip>
				</Tile>
			</Example>

			<Example
				title="Over a picture"
				description="The default paper tone stays legible on top of an image. This is what Tile label uses."
				code={`<Tile style={{ width: 320, height: 200 }}>
	<img src={picture} alt="" />
	<Chip style={{ position: 'absolute', top: 10, left: 10 }}>12.4 fps</Chip>
</Tile>`}
			>
				<Tile style={{ width: 320, height: 200 }}>
					<img src={PICTURE} alt="" />
					<Chip style={{ position: 'absolute', top: 10, left: 10 }}>12.4 fps</Chip>
				</Tile>
			</Example>

			<Example
				title="Even digit widths"
				description="Numbers use tabular figures, so a changing value does not make the chip jitter. This one ticks ten times a second."
				code={`<Chip>Latency {ms} ms</Chip>`}
			>
				<Ticker tone="paper" />
				<Ticker tone="fill" />
			</Example>
		</>
	)
}

// ---------------------------------------------------------------- registry

export const containers: Demo[] = [
	{
		id: 'panel',
		name: 'Panel',
		group: 'Containers',
		summary: 'A bordered section with an optional title and actions.',
		Page: PanelPage,
		props: [
			{ name: 'title', type: 'ReactNode', description: 'Heading in the header. Leave it out for no heading.' },
			{ name: 'actions', type: 'ReactNode', description: 'Shown on the right of the header, e.g. Pills. Several are laid out in a row.' },
			{ name: 'children', type: 'ReactNode', description: 'The body, stacked in a column with even gaps.' },
			{ name: 'className', type: 'string', description: 'Added to the section.' },
		],
		propsNote: (
			<>
				The header renders only when <code>title</code> or <code>actions</code> is given. Also takes <code>&lt;section&gt;</code> props and <code>ref</code>.
			</>
		),
	},
	{
		id: 'tile',
		name: 'Tile',
		group: 'Containers',
		summary: 'A light gray cell for a picture, video, canvas or short content.',
		Page: TilePage,
		props: [
			{ name: 'label', type: 'ReactNode', description: 'Puts a Chip in the top-left corner, over the content.' },
			{ name: 'padded', type: 'boolean', default: 'false', description: 'Adds inner padding. Leave it off for pictures that should reach the edges.' },
			{ name: 'children', type: 'ReactNode', description: 'A direct child video, img or canvas fills the tile (object-fit: contain).' },
			{ name: 'className', type: 'string', description: 'Added to the div.' },
		],
		propsNote: (
			<>
				Also takes <code>&lt;div&gt;</code> props and <code>ref</code>. The tile clips its content and rounds its corners.
			</>
		),
	},
	{
		id: 'tile-grid',
		name: 'TileGrid',
		group: 'Containers',
		summary: 'Equal cells in rows, with an uneven last row centered.',
		Page: TileGridPage,
		props: [
			{ name: 'perRow', type: 'number', default: '2', description: 'Tiles per row. Rounded down, and limited to between 1 and the number of children.' },
			{ name: 'children', type: 'ReactNode', description: 'One cell per child. Each child fills its cell, so Tile works well.' },
			{ name: 'className', type: 'string', description: 'Added to the div.' },
			{ name: 'style', type: 'CSSProperties', description: 'Merged over the grid template styles. Set a height here.' },
		],
		propsNote: (
			<>
				Also takes <code>&lt;div&gt;</code> props and <code>ref</code>. Rows split the height equally, so the grid needs a height from its own style or its parent.
			</>
		),
	},
	{
		id: 'chip',
		name: 'Chip',
		group: 'Containers',
		summary: 'A small readout label that keeps numbers an even width.',
		Page: ChipPage,
		props: [
			{ name: 'tone', type: "'paper' | 'fill' | 'outline'", default: "'paper'", description: 'paper is translucent white for use over pictures. fill is a soft gray for use on white.' },
			{ name: 'children', type: 'ReactNode', description: 'The text or number to show. It does not wrap.' },
			{ name: 'className', type: 'string', description: 'Added to the span.' },
		],
		propsNote: (
			<>
				Also takes <code>&lt;span&gt;</code> props and <code>ref</code>.
			</>
		),
	},
]
