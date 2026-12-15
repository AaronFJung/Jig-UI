import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { BluetoothIcon, CalibrateIcon, Chip, InfoIcon, LinkIcon, LogIcon, PlayIcon, Pill, SegmentedControl, SettingsIcon, Switch, TogglePill, TrashIcon, UsbIcon } from '../../src'
import { Example, Note, useInterval, type Demo } from '../kit'

const IMPORTS = "import 'jig-ui' // loads tokens.css and the Figtree font"

// ---------------------------------------------------------------- shared

/** Reads a token from :root. Looks it up on every render. */
const readToken = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

/** Re-renders once a second, so a token changed in dev tools shows up without a reload. */
function useTokenReader() {
	const [, setTick] = useState(0)
	useInterval(() => setTick((t) => t + 1), 1000)
	return readToken
}

/** A busy background, so a translucent color has something to show through. */
const BACKDROP = 'linear-gradient(90deg, #1b1b1f 0 33.3%, #3b82c4 33.3% 66.6%, #e8a33d 66.6%)'

const mono: CSSProperties = { fontFamily: 'var(--jig-font-mono)', fontSize: 'var(--jig-text-sm)' }
const muted: CSSProperties = { color: 'var(--jig-muted)', fontSize: 'var(--jig-text-sm)' }
const grid = (min: number): CSSProperties => ({
	display: 'grid',
	gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))`,
	gap: 'var(--jig-space-3)',
	width: '100%',
})
const card: CSSProperties = {
	border: '1px solid var(--jig-line)',
	borderRadius: 'var(--jig-radius-md)',
	background: 'var(--jig-paper)',
	overflow: 'hidden',
}

// ---------------------------------------------------------------- colors

type ColorToken = { name: string; usage: string; translucent?: boolean }

const COLORS: ColorToken[] = [
	{ name: '--jig-ink', usage: 'Text, dark pills, fills' },
	{ name: '--jig-paper', usage: 'Background, text on ink' },
	{ name: '--jig-muted', usage: 'Hints, labels' },
	{ name: '--jig-line', usage: 'Borders' },
	{ name: '--jig-fill', usage: 'Secondary pills, tracks' },
	{ name: '--jig-fill-soft', usage: 'Tiles, list options, logs' },
	{ name: '--jig-ink-dim', usage: 'Quieter text on ink', translucent: true },
	{ name: '--jig-paper-glass', usage: 'Chips over pictures', translucent: true },
	{ name: '--jig-scrim', usage: 'Behind a modal', translucent: true },
	{ name: '--jig-warn', usage: 'Warnings' },
	{ name: '--jig-danger', usage: 'Errors, threshold marks' },
]

function Swatch({ token, value }: { token: ColorToken; value: string }) {
	return (
		<div style={card}>
			<div style={{ position: 'relative', height: 72, background: token.translucent ? BACKDROP : 'var(--jig-paper)' }}>
				<div style={{ position: 'absolute', inset: 0, background: `var(${token.name})` }} />
			</div>
			<div style={{ padding: 'var(--jig-space-3)', borderTop: '1px solid var(--jig-line)' }}>
				<div style={{ ...mono, color: 'var(--jig-ink)', fontWeight: 'var(--jig-weight-strong)' }}>{token.name}</div>
				<div style={{ ...mono, color: 'var(--jig-muted)' }}>{value}</div>
				<div style={{ ...muted, marginTop: 'var(--jig-space-1)' }}>{token.usage}</div>
			</div>
		</div>
	)
}

const PAIRS: { bg: string; fg: string; note: string }[] = [
	{ bg: '--jig-paper', fg: '--jig-ink', note: 'Body text' },
	{ bg: '--jig-ink', fg: '--jig-paper', note: 'Primary pill' },
	{ bg: '--jig-ink', fg: '--jig-ink-dim', note: 'Quiet text on ink' },
	{ bg: '--jig-paper', fg: '--jig-muted', note: 'Hint' },
	{ bg: '--jig-fill', fg: '--jig-ink', note: 'Secondary pill' },
	{ bg: '--jig-fill-soft', fg: '--jig-ink', note: 'Tile' },
	{ bg: '--jig-fill-soft', fg: '--jig-muted', note: 'Tile hint' },
	{ bg: '--jig-paper', fg: '--jig-warn', note: 'Warning' },
	{ bg: '--jig-paper', fg: '--jig-danger', note: 'Error' },
]

function Pairing({ bg, fg, note }: { bg: string; fg: string; note: string }) {
	return (
		<div style={{ ...card, background: `var(${bg})`, padding: 'var(--jig-space-3)' }}>
			<div style={{ color: `var(${fg})`, fontSize: 'var(--jig-text-lg)', fontWeight: 'var(--jig-weight-strong)' }}>{note}</div>
			<div style={{ ...mono, color: `var(${fg})`, opacity: 0.85 }}>
				{fg.replace('--jig-', '')} on {bg.replace('--jig-', '')}
			</div>
		</div>
	)
}

const ACCENTS = {
	Default: undefined,
	Navy: '#0b3d91',
	Forest: '#1f6f43',
} as const
type Accent = keyof typeof ACCENTS

function OverrideDemo() {
	const [accent, setAccent] = useState<Accent>('Navy')
	const [on, setOn] = useState(true)
	const [pick, setPick] = useState('a')
	const style = (ACCENTS[accent] ? { '--jig-ink': ACCENTS[accent] } : undefined) as CSSProperties | undefined
	return (
		<Example
			title="Override a token"
			description="Set a token on :root to retheme everything, or on any element to retheme just that subtree. Here --jig-ink is set on the box below."
			stage="start"
			controls={
				<SegmentedControl
					aria-label="--jig-ink"
					options={(Object.keys(ACCENTS) as Accent[]).map((value) => ({ value, label: value }))}
					value={accent}
					onChange={setAccent}
				/>
			}
			code={[
				':root {',
				'\t--jig-ink: #0b3d91;',
				'}',
				'',
				'/* or for one subtree */',
				'.panel-dark {',
				'\t--jig-ink: #0b3d91;',
				'}',
			].join('\n')}
		>
			<div style={{ ...style, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--jig-space-3)', color: 'var(--jig-ink)' }}>
				<Pill>Primary</Pill>
				<Pill variant="secondary">Secondary</Pill>
				<Switch on={on} onChange={setOn} label="Example switch" />
				<SegmentedControl
					aria-label="Example"
					options={[
						{ value: 'a', label: 'One' },
						{ value: 'b', label: 'Two' },
					]}
					value={pick}
					onChange={setPick}
				/>
			</div>
		</Example>
	)
}

function ColorsPage() {
	const read = useTokenReader()
	return (
		<>
			<Example
				title="Palette"
				description="Values are read from :root as the page renders, so an override shows here. The three striped swatches are translucent: the stripes behind them are what they sit over."
				stage="block"
				code={['color: var(--jig-muted);', 'background: var(--jig-fill-soft);', 'border: 1px solid var(--jig-line);'].join('\n')}
			>
				<div style={grid(210)}>
					{COLORS.map((token) => (
						<Swatch key={token.name} token={token} value={read(token.name)} />
					))}
				</div>
			</Example>

			<Example
				title="Pairings"
				description="Ink on paper is the default. Ink and paper swap for filled controls. Use ink-dim only on ink, and muted only for secondary text."
				stage="block"
			>
				<div style={grid(180)}>
					{PAIRS.map((pair) => (
						<Pairing key={pair.fg + pair.bg} {...pair} />
					))}
				</div>
			</Example>

			<Example
				title="Translucent colors"
				description="Over a plain background these look like flat tints. Over a picture, a video tile or a page, they let it through."
				stage="block"
				code={[
					'.caption { background: var(--jig-ink); color: var(--jig-ink-dim); }',
					'.chip { background: var(--jig-paper-glass); }',
					'.backdrop { background: var(--jig-scrim); position: fixed; inset: 0; }',
				].join('\n')}
			>
				<div style={grid(240)}>
					<Over label="--jig-ink-dim">
						<div style={{ background: 'var(--jig-ink)', padding: 'var(--jig-space-3)', color: 'var(--jig-ink-dim)', borderRadius: 'var(--jig-radius-xs)' }}>Quieter text on ink</div>
						<div style={{ padding: 'var(--jig-space-3)', color: 'var(--jig-ink-dim)', fontWeight: 'var(--jig-weight-strong)' }}>Over stripes it fades</div>
					</Over>
					<Over label="--jig-paper-glass">
						<div style={{ padding: 'var(--jig-space-3)' }}>
							<Chip tone="paper">12.5 mm/s</Chip>
						</div>
						<div style={{ padding: 'var(--jig-space-3)' }}>
							<span style={{ display: 'inline-block', background: 'var(--jig-paper-glass)', padding: '6px 10px', borderRadius: 'var(--jig-radius-xs)', fontSize: 'var(--jig-text-sm)' }}>Camera 2</span>
						</div>
					</Over>
					<Over label="--jig-scrim">
						<div style={{ position: 'relative', height: 72 }}>
							<div style={{ position: 'absolute', inset: 0, background: 'var(--jig-scrim)' }} />
							<div style={{ position: 'absolute', inset: '14px 24px', display: 'grid', placeItems: 'center', background: 'var(--jig-paper)', borderRadius: 'var(--jig-radius-sm)', fontSize: 'var(--jig-text-sm)' }}>Modal</div>
						</div>
					</Over>
				</div>
			</Example>

			<OverrideDemo />
			<Note>
				The translucent tokens are separate values, not derived from ink and paper. If you change <code>--jig-ink</code> or <code>--jig-paper</code> for a dark theme, change <code>--jig-ink-dim</code>, <code>--jig-paper-glass</code> and <code>--jig-scrim</code> with them.
			</Note>
		</>
	)
}

function Over({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div style={card}>
			<div style={{ background: BACKDROP }}>{children}</div>
			<div style={{ ...mono, padding: 'var(--jig-space-3)', borderTop: '1px solid var(--jig-line)' }}>{label}</div>
		</div>
	)
}

// ---------------------------------------------------------------- typography

const SCALE: { name: string; usage: string }[] = [
	{ name: '--jig-text-sm', usage: 'Labels, hints, chips' },
	{ name: '--jig-text', usage: 'Body text' },
	{ name: '--jig-text-control', usage: 'Pills, inputs, segmented controls' },
	{ name: '--jig-text-lg', usage: 'Modal titles, toasts' },
	{ name: '--jig-text-xl', usage: 'Panel and page titles' },
	{ name: '--jig-text-2xl', usage: 'Large headings' },
	{ name: '--jig-text-3xl', usage: 'Readout numbers' },
]

/** The computed font size of an element, kept current across window resizes and a change of class on <body>. */
function useFontSize() {
	const ref = useRef<HTMLDivElement>(null)
	const [size, setSize] = useState('')
	useEffect(() => {
		const read = () => {
			if (ref.current) setSize(getComputedStyle(ref.current).fontSize)
		}
		read()
		window.addEventListener('resize', read)
		const observer = new MutationObserver(read)
		observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })
		return () => {
			window.removeEventListener('resize', read)
			observer.disconnect()
		}
	}, [])
	return { ref, size }
}

function ScaleRow({ name, usage }: { name: string; usage: string }) {
	const { ref, size } = useFontSize()
	return (
		<div style={{ padding: 'var(--jig-space-3) 0', borderTop: '1px solid var(--jig-line)', minWidth: 0 }}>
			<div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--jig-space-2)', ...mono, color: 'var(--jig-muted)' }}>
				<span>{name}</span>
				<span>{size}</span>
			</div>
			<div ref={ref} style={{ fontSize: `var(${name})`, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip' }}>
				Aa 0123
			</div>
			<div style={muted}>{usage}</div>
		</div>
	)
}

function ScaleColumn({ title, display }: { title: string; display?: boolean }) {
	return (
		<div className={display ? 'jig-display' : undefined} style={{ minWidth: 0 }}>
			<div style={{ fontSize: 'var(--jig-text-lg)', fontWeight: 'var(--jig-weight-strong)', paddingBottom: 'var(--jig-space-2)' }}>{title}</div>
			{SCALE.map((row) => (
				<ScaleRow key={row.name} {...row} />
			))}
		</div>
	)
}

function TypographyPage() {
	const read = useTokenReader()
	return (
		<>
			<Example
				title="Type scale"
				description="Every size is a token. Compact is the default. Add jig-display to an element and the tokens under it switch to larger sizes that scale with the window."
				stage="block"
				code={[
					'<div className="jig-display">',
					'\t<h2 style={{ fontSize: \'var(--jig-text-2xl)\' }}>Hoist 2</h2>',
					'</div>',
				].join('\n')}
			>
				<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--jig-space-5)', width: '100%' }}>
					<ScaleColumn title="Compact" />
					<ScaleColumn title="jig-display" display />
				</div>
			</Example>
			<Note>
				The sidebar's Display scale toggle puts <code>jig-display</code> on <code>&lt;body&gt;</code>, not on the page. Modals and toasts render into <code>&lt;body&gt;</code>, so the class has to be there for them to scale. With the toggle on, both columns above are display-sized. The display sizes use <code>vw</code>, so they change as you resize the window.
			</Note>

			<Example
				title="Fonts"
				description="Figtree for everything, with a system fallback. The mono stack is for values, codes and logs."
				stage="column"
				code={['font-family: var(--jig-font);', 'font-family: var(--jig-font-mono);'].join('\n')}
			>
				<div style={{ fontSize: 'var(--jig-text-xl)' }}>
					Hoist, trolley, bridge
					<div style={{ ...mono, color: 'var(--jig-muted)' }}>--jig-font: {read('--jig-font')}</div>
				</div>
				<div style={{ fontFamily: 'var(--jig-font-mono)', fontSize: 'var(--jig-text-xl)' }}>
					0x1F 12.50 -0.84
					<div style={{ ...mono, color: 'var(--jig-muted)' }}>--jig-font-mono: {read('--jig-font-mono')}</div>
				</div>
			</Example>

			<Example
				title="Weights"
				description="Two weights, and the font package loads only these two."
				stage="column"
				code={['font-weight: var(--jig-weight);', 'font-weight: var(--jig-weight-strong);'].join('\n')}
			>
				<div style={{ fontSize: 'var(--jig-text-xl)', fontWeight: 'var(--jig-weight)' }}>
					Regular, for body and controls
					<div style={{ ...mono, color: 'var(--jig-muted)', fontWeight: 400 }}>--jig-weight: {read('--jig-weight')}</div>
				</div>
				<div style={{ fontSize: 'var(--jig-text-xl)', fontWeight: 'var(--jig-weight-strong)' }}>
					Strong, for titles and values
					<div style={{ ...mono, color: 'var(--jig-muted)', fontWeight: 400 }}>--jig-weight-strong: {read('--jig-weight-strong')}</div>
				</div>
			</Example>
		</>
	)
}

// ---------------------------------------------------------------- shape & space

const RADII = ['pill', 'lg', 'md', 'sm', 'xs']
const SPACES = [1, 2, 3, 4, 5]

function ShapeSpacePage() {
	const read = useTokenReader()
	return (
		<>
			<Example
				title="Radius"
				description="Pills and round controls use pill. Panels and tiles use lg or md. Chips and small inputs use xs."
				stage="start"
				code={['border-radius: var(--jig-radius-md);', 'border-radius: var(--jig-radius-pill);'].join('\n')}
			>
				{RADII.map((r) => (
					<div key={r} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--jig-space-2)', alignItems: 'flex-start' }}>
						<div
							style={{
								width: r === 'pill' ? 120 : 72,
								height: r === 'pill' ? 40 : 72,
								marginTop: r === 'pill' ? 16 : 0,
								marginBottom: r === 'pill' ? 16 : 0,
								background: 'var(--jig-fill)',
								border: '1px solid var(--jig-line)',
								borderRadius: `var(--jig-radius-${r})`,
							}}
						/>
						<div style={{ ...mono, color: 'var(--jig-ink)' }}>--jig-radius-{r}</div>
						<div style={{ ...mono, color: 'var(--jig-muted)' }}>{read(`--jig-radius-${r}`)}</div>
					</div>
				))}
			</Example>

			<Example
				title="Space"
				description="A short scale for gaps and padding. Each bar is as wide as its token."
				stage="column"
				code={['gap: var(--jig-space-3);', 'padding: var(--jig-space-4) var(--jig-space-5);'].join('\n')}
			>
				{SPACES.map((n) => (
					<div key={n} style={{ display: 'grid', gridTemplateColumns: '150px 56px auto', alignItems: 'center', gap: 'var(--jig-space-3)' }}>
						<span style={{ ...mono, color: 'var(--jig-ink)' }}>--jig-space-{n}</span>
						<span style={{ ...mono, color: 'var(--jig-muted)' }}>{read(`--jig-space-${n}`)}</span>
						<span style={{ display: 'block', width: `var(--jig-space-${n})`, height: 16, background: 'var(--jig-ink)', borderRadius: 2 }} />
					</div>
				))}
			</Example>
		</>
	)
}

// ---------------------------------------------------------------- motion & layers

const DURATIONS = [
	{ name: '--jig-fast', usage: 'Fades, press feedback, button lights' },
	{ name: '--jig-base', usage: 'Color changes, switches, modal fade' },
	{ name: '--jig-slide', usage: 'Moves: segmented thumb, modal, toast, option slide' },
	{ name: '--jig-slow', usage: 'Not used by the components. For your own slow moves' },
]

const DOT = 16

function MotionDemo() {
	const read = useTokenReader()
	const [end, setEnd] = useState(false)
	return (
		<Example
			title="Durations and easing"
			description="Play moves each dot across its track using that duration and --jig-ease. Press it again to go back."
			stage="block"
			code={['transition: transform var(--jig-slide) var(--jig-ease);', 'transition: opacity var(--jig-base) ease;'].join('\n')}
		>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--jig-space-4)', width: '100%' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 'var(--jig-space-4)', flexWrap: 'wrap' }}>
					<Pill onClick={() => setEnd((v) => !v)}>Play</Pill>
					<EaseCurve />
					<div style={{ ...mono, color: 'var(--jig-muted)' }}>
						--jig-ease
						<br />
						{read('--jig-ease')}
					</div>
				</div>
				{DURATIONS.map((d) => (
					<div key={d.name} style={{ display: 'grid', gridTemplateColumns: 'minmax(110px, 140px) 1fr', gap: 'var(--jig-space-3)', alignItems: 'center' }}>
						<div>
							<div style={{ ...mono, color: 'var(--jig-ink)' }}>{d.name}</div>
							<div style={{ ...mono, color: 'var(--jig-muted)' }}>{read(d.name)}</div>
						</div>
						<div>
							<div style={{ position: 'relative', height: DOT, background: 'var(--jig-fill)', borderRadius: 'var(--jig-radius-pill)' }}>
								<div
									style={{
										position: 'absolute',
										top: 0,
										left: end ? `calc(100% - ${DOT}px)` : 0,
										width: DOT,
										height: DOT,
										borderRadius: '50%',
										background: 'var(--jig-ink)',
										transition: `left var(${d.name}) var(--jig-ease)`,
									}}
								/>
							</div>
							<div style={{ ...muted, marginTop: 'var(--jig-space-1)' }}>{d.usage}</div>
						</div>
					</div>
				))}
			</div>
		</Example>
	)
}

function EaseCurve() {
	return (
		<svg width="56" height="56" viewBox="-4 -4 108 108" aria-label="--jig-ease curve" role="img" style={{ flex: 'none' }}>
			<rect x="0" y="0" width="100" height="100" fill="var(--jig-fill-soft)" stroke="var(--jig-line)" />
			<path d="M0 100 C20 20 20 0 100 0" fill="none" stroke="var(--jig-ink)" strokeWidth="4" strokeLinecap="round" />
		</svg>
	)
}

const LAYERS = [
	{ name: '--jig-z-modal', usage: 'Modal and its backdrop' },
	{ name: '--jig-z-status', usage: 'StatusScreen, when it covers the page' },
	{ name: '--jig-z-toast', usage: 'Toasts, above everything' },
]

function LayersDemo() {
	const read = useTokenReader()
	return (
		<Example
			title="Layers"
			description="Three z-index tokens. A toast sits above a status screen, which sits above a modal. Anything of your own that must stay below them needs a z-index under 6."
			stage="block"
			code="z-index: var(--jig-z-toast);"
		>
			<div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--jig-space-5)', alignItems: 'center' }}>
				<div style={{ position: 'relative', width: 160, height: 110, flex: 'none' }}>
					{LAYERS.map((l, i) => (
						<div
							key={l.name}
							style={{
								position: 'absolute',
								left: i * 28,
								top: i * 22,
								width: 92,
								height: 64,
								boxSizing: 'border-box',
								padding: 'var(--jig-space-2)',
								zIndex: `var(${l.name})`,
								background: i === 0 ? 'var(--jig-fill)' : i === 1 ? 'var(--jig-fill-soft)' : 'var(--jig-ink)',
								color: i === 2 ? 'var(--jig-paper)' : 'var(--jig-ink)',
								border: '1px solid var(--jig-line)',
								borderRadius: 'var(--jig-radius-xs)',
								fontSize: 'var(--jig-text-sm)',
							}}
						>
							{l.name.replace('--jig-z-', '')}
						</div>
					))}
				</div>
				<div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--jig-space-2)' }}>
					{LAYERS.map((l) => (
						<div key={l.name}>
							<span style={{ ...mono, color: 'var(--jig-ink)' }}>{l.name}</span> <span style={{ ...mono, color: 'var(--jig-muted)' }}>{read(l.name)}</span>
							<div style={muted}>{l.usage}</div>
						</div>
					))}
				</div>
			</div>
		</Example>
	)
}

function ChevronIcon({ tight }: { tight?: boolean }) {
	return (
		<svg className={tight ? 'jig-icon jig-chevron' : 'jig-icon'} viewBox="0 0 24 24" aria-hidden>
			<path d="m6 9 6 6 6-6" />
		</svg>
	)
}

function FadeClassDemo() {
	const [out, setOut] = useState(false)
	return (
		<Example
			title="jig-fade and jig-fade-out"
			description="jig-fade adds an opacity transition at --jig-fast. Add jig-fade-out to fade to nothing and remove it to fade back. useFadeSwap hands these out for you."
			stage="start"
			code={['<div className={out ? \'jig-fade jig-fade-out\' : \'jig-fade\'}>Hoist 2</div>'].join('\n')}
		>
			<TogglePill label="jig-fade-out" on={out} onChange={setOut} />
			<span className={out ? 'jig-fade jig-fade-out' : 'jig-fade'} style={{ fontSize: 'var(--jig-text-lg)' }}>
				Hoist 2
			</span>
		</Example>
	)
}

function IconsDemo() {
	const icons = [
		['LogIcon', LogIcon],
		['InfoIcon', InfoIcon],
		['SettingsIcon', SettingsIcon],
		['BluetoothIcon', BluetoothIcon],
		['CalibrateIcon', CalibrateIcon],
		['TrashIcon', TrashIcon],
		['LinkIcon', LinkIcon],
		['UsbIcon', UsbIcon],
		['PlayIcon', PlayIcon],
	] as const
	return (
		<Example
			title="Icons"
			description="Stroke icons that take the size and color of the text around them. Pass one to a Pill's icon prop. Icon-only pills need an aria-label."
			stage="start"
			code={['import { SettingsIcon } from \'jig-ui\'', '<Pill variant="secondary" aria-label="Settings" icon={<SettingsIcon />} />'].join('\n')}
		>
			<div style={grid(150)}>
				{icons.map(([name, Icon]) => (
					<span key={name} style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--jig-space-2)', ...mono }}>
						<Icon />
						{name}
					</span>
				))}
			</div>
			<Pill variant="secondary" aria-label="Settings" title="Settings" icon={<SettingsIcon />} />
		</Example>
	)
}

function MotionPage() {
	const [wide, setWide] = useState(false)
	return (
		<>
			<MotionDemo />
			<Note>
				When the system asks for reduced motion (<code>prefers-reduced-motion: reduce</code>), every duration token becomes <code>0ms</code> and the loading pulse stops. Anything that transitions with these tokens then jumps straight to its end state. Use the tokens, not fixed millisecond values, so your own motion follows.
			</Note>
			<LayersDemo />

			<h2 style={{ margin: 'var(--jig-space-5) 0 0', fontSize: 'var(--jig-text-xl)' }}>Utility classes</h2>
			<Note>The four classes the library ships. Use them on your own elements.</Note>

			<Example
				title="jig-root"
				description="Sets the font, text color and background. Put it on your app's outer element so everything inside inherits Figtree, ink on paper. The playground's own shell uses it."
				stage="start"
				code={'<div className="jig-root">…</div>'}
			>
				<div className="jig-root" style={{ ...card, padding: 'var(--jig-space-3) var(--jig-space-4)' }}>
					Text in a jig-root element, with its own border added
				</div>
			</Example>

			<Example
				title="jig-display"
				description={
					<>
						Larger text that scales with the window, on any element. See the side-by-side on <a href="#/typography">Typography</a>. To reach modals and toasts, put it on <code>&lt;body&gt;</code>.
					</>
				}
				stage="start"
				code={['<body className="jig-display">', 'document.body.classList.add(\'jig-display\')'].join('\n')}
			>
				<div className={wide ? 'jig-display' : undefined} style={{ ...card, padding: 'var(--jig-space-3) var(--jig-space-4)', fontSize: 'var(--jig-text-xl)' }}>
					{wide ? 'Display scale' : 'Compact'}
				</div>
				<TogglePill label="jig-display" on={wide} onChange={setWide} />
			</Example>

			<Example
				title="jig-chevron"
				description="On a chevron icon inside a Pill, evens out the space next to the label, so the pill looks balanced."
				stage="start"
				code={['<Pill icon={<svg className="jig-icon jig-chevron" …>…</svg>}>Camera</Pill>'].join('\n')}
			>
				<Pill variant="secondary" icon={<ChevronIcon />}>
					Camera
				</Pill>
				<Pill variant="secondary" icon={<ChevronIcon tight />}>
					Camera
				</Pill>
				<span style={muted}>Without, then with jig-chevron</span>
			</Example>

			<FadeClassDemo />
			<IconsDemo />
		</>
	)
}

// ---------------------------------------------------------------- demos

export const foundations: Demo[] = [
	{
		id: 'colors',
		name: 'Colors',
		group: 'Foundations',
		summary: 'Eleven color tokens: ink and paper, four neutrals, three translucent layers and two signal colors.',
		imports: IMPORTS,
		Page: ColorsPage,
	},
	{
		id: 'typography',
		name: 'Typography',
		group: 'Foundations',
		summary: 'One type scale in two sizes, compact by default and larger with jig-display, set in Figtree.',
		imports: IMPORTS,
		Page: TypographyPage,
	},
	{
		id: 'shape-space',
		name: 'Shape & space',
		group: 'Foundations',
		summary: 'Corner radii from pill to xs and a five step spacing scale.',
		imports: IMPORTS,
		Page: ShapeSpacePage,
	},
	{
		id: 'motion',
		name: 'Motion & layers',
		group: 'Foundations',
		summary: 'Easing, duration and z-index tokens, plus the utility classes jig-root, jig-display, jig-chevron and jig-fade.',
		imports: IMPORTS,
		Page: MotionPage,
	},
]
