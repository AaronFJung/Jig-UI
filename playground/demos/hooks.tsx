import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ButtonLight, Chip, LoadingText, Pill, useFadeSwap, useHotkeys, usePressCooldown, type FadeSwapOptions, type HotkeyMap } from '../../src'
import { BoolKnob, Example, NumberKnob, Note, type Demo } from '../kit'

const mono: CSSProperties = { fontFamily: 'var(--jig-font-mono)', fontSize: 'var(--jig-text-sm)' }
const muted: CSSProperties = { color: 'var(--jig-muted)', fontSize: 'var(--jig-text-sm)' }

// ---------------------------------------------------------------- useFadeSwap

const WORDS = ['Hoist', 'Trolley', 'Bridge', 'Aux hoist']

function WordSwap() {
	const [ms, setMs] = useState(100)
	const [index, setIndex] = useState(0)
	const { shown, className } = useFadeSwap(WORDS[index], { ms })
	return (
		<Example
			title="Swap a value"
			description="Change the value and the old one fades out, the new one takes its place and fades in. The hook returns the value to show and a class to put on its element."
			stage="start"
			controls={<NumberKnob label="ms" value={ms} onChange={setMs} min={0} max={800} step={20} />}
			code={[
				`const { shown, className } = useFadeSwap(word, { ms: ${ms} })`,
				'',
				'return <span className={className}>{shown}</span>',
			].join('\n')}
		>
			<Pill onClick={() => setIndex((i) => (i + 1) % WORDS.length)}>Next</Pill>
			<span className={className} style={{ minWidth: 140, fontSize: 'var(--jig-text-2xl)', fontWeight: 'var(--jig-weight-strong)' }}>
				{shown}
			</span>
			<span style={muted}>value: {WORDS[index]}</span>
		</Example>
	)
}

type Crane = { id: number; name: string; rev: number }
const NAMES = ['Crane A', 'Crane B', 'Crane C']

function Swapper({ item, same, title }: { item: Crane; same?: FadeSwapOptions<Crane>['same']; title: string }) {
	const { shown, className } = useFadeSwap(item, { same, ms: 160 })
	return (
		<div style={{ flex: '1 1 200px', minWidth: 0 }}>
			<div style={muted}>{title}</div>
			<div className={className} style={{ fontSize: 'var(--jig-text-xl)', fontWeight: 'var(--jig-weight-strong)' }}>
				{shown.name}
			</div>
			<div className={className} style={{ ...mono, color: 'var(--jig-muted)' }}>
				id {shown.id}, rev {shown.rev}
			</div>
		</div>
	)
}

function SameCompare() {
	const [id, setId] = useState(0)
	const [rev, setRev] = useState(1)
	// A new object on every change, like data from a store.
	const item: Crane = { id, name: NAMES[id % NAMES.length], rev }
	return (
		<Example
			title="Compare objects with same"
			description="By default two values are compared with Object.is, so a new object always counts as a change. Pass same to say when two objects are the same thing. Here the right side compares ids: a new revision of the same crane updates in place, a different crane fades."
			stage="start"
			code={[
				'const { shown, className } = useFadeSwap(crane, {',
				'\tsame: (a, b) => a.id === b.id,',
				'})',
			].join('\n')}
		>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--jig-space-4)', width: '100%' }}>
				<div style={{ display: 'flex', gap: 'var(--jig-space-3)', flexWrap: 'wrap' }}>
					<Pill variant="secondary" onClick={() => setRev((r) => r + 1)}>
						New revision, same id
					</Pill>
					<Pill onClick={() => setId((n) => n + 1)}>Next crane</Pill>
				</div>
				<div style={{ display: 'flex', gap: 'var(--jig-space-5)', flexWrap: 'wrap' }}>
					<Swapper item={item} title="Default (Object.is)" />
					<Swapper item={item} same={(a, b) => a.id === b.id} title="same: a.id === b.id" />
				</div>
			</div>
		</Example>
	)
}

function FadeSwapPage() {
	return (
		<>
			<WordSwap />
			<Note>
				<code>ms</code> is how long the old value stays hidden before the swap. The fade itself is the <code>jig-fade</code> transition, which takes <code>--jig-fast</code> (100ms). Under reduced motion that is 0ms, so the swap happens with no visible fade.
			</Note>
			<SameCompare />
		</>
	)
}

// ---------------------------------------------------------------- useHotkeys

const KEYS = ['d', 'f', 'j', 'k']

function HotkeyDemo() {
	const [enabled, setEnabled] = useState(true)
	const [counts, setCounts] = useState<Record<string, number>>({ d: 0, f: 0, j: 0, k: 0 })
	const [lit, setLit] = useState<Record<string, boolean>>({})
	const [text, setText] = useState('')
	const timers = useRef<Record<string, number>>({})

	useEffect(() => {
		const pending = timers.current
		return () => Object.values(pending).forEach(clearTimeout)
	}, [])

	const hit = (key: string) => {
		setCounts((c) => ({ ...c, [key]: c[key] + 1 }))
		setLit((l) => ({ ...l, [key]: true }))
		clearTimeout(timers.current[key])
		timers.current[key] = window.setTimeout(() => setLit((l) => ({ ...l, [key]: false })), 180)
	}

	const map: HotkeyMap = Object.fromEntries(KEYS.map((key) => [key, () => hit(key)]))
	useHotkeys(map, enabled)

	return (
		<Example
			title="Bind keys"
			description="Press d, f, j or k anywhere on this page. Then click into the text field and type them: nothing fires. Ctrl, Alt and Cmd combinations such as Ctrl+D are ignored, and holding a key fires once."
			stage="column"
			controls={<BoolKnob label="Enabled" value={enabled} onChange={setEnabled} />}
			code={[
				'useHotkeys(',
				'\t{',
				'\t\td: () => dropLoad(),',
				'\t\tf: () => fire(),',
				'\t},',
				`\t${enabled},`,
				')',
			].join('\n')}
		>
			<div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--jig-space-4)' }}>
				{KEYS.map((key) => (
					<div key={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--jig-space-2)' }}>
						<ButtonLight label={key.toUpperCase()} pressed={lit[key] === true} />
						<Chip tone="fill">{counts[key]}</Chip>
					</div>
				))}
			</div>
			<label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--jig-space-1)', width: '100%', maxWidth: 320 }}>
				<span style={muted}>Type here: hotkeys stay quiet</span>
				<input className="pg-input" value={text} onChange={(e) => setText(e.currentTarget.value)} placeholder="djfk" />
			</label>
		</Example>
	)
}

function HotkeysPage() {
	return (
		<>
			<HotkeyDemo />
			<Note>
				The listener is on <code>window</code> and is removed when the component that calls the hook unmounts, or when <code>enabled</code> is false. Pills drop focus after a click, so a hotkey still works right after you click a button. Avoid keys the page already uses, such as <code>/</code>, <code>Escape</code> and the arrow keys.
			</Note>
		</>
	)
}

// ---------------------------------------------------------------- usePressCooldown

function CooldownDemo() {
	const [ms, setMs] = useState(800)
	const [lock, setLock] = useState(false)
	const [accepted, setAccepted] = useState(0)
	const [ignored, setIgnored] = useState(0)
	const { resting, run } = usePressCooldown(ms)

	return (
		<Example
			title="Ignore presses while resting"
			description="Click Fire quickly. run() calls the action once, then ignores further calls until ms has passed. By default the pill stays enabled and the extra clicks are dropped. Turn on the second knob to also disable it while it rests."
			stage="start"
			controls={
				<>
					<NumberKnob label="ms" value={ms} onChange={setMs} min={100} max={2000} step={50} />
					<BoolKnob label="Disable while resting" value={lock} onChange={setLock} />
				</>
			}
			code={[
				`const { resting, run } = usePressCooldown(${ms})`,
				'',
				'<Pill',
				lock ? '\tdisabled={resting}' : '',
				'\tonClick={() => run(() => fire())}',
				'>',
				'\tFire',
				'</Pill>',
			]
				.filter((line) => line !== '')
				.join('\n')}
		>
			<Pill
				disabled={lock && resting}
				onClick={() => {
					if (resting) setIgnored((n) => n + 1)
					run(() => setAccepted((n) => n + 1))
				}}
			>
				Fire
			</Pill>
			<span style={{ minWidth: 72 }}>{resting ? <LoadingText>Resting</LoadingText> : 'Ready'}</span>
			<Chip tone="fill">Accepted {accepted}</Chip>
			<Chip tone="fill">Ignored {ignored}</Chip>
			<Pill
				variant="secondary"
				onClick={() => {
					setAccepted(0)
					setIgnored(0)
				}}
			>
				Reset counts
			</Pill>
		</Example>
	)
}

function PressCooldownPage() {
	return (
		<>
			<CooldownDemo />
			<Note>
				<code>resting</code> is state, so it re-renders the component when it flips. The guard itself is a ref, so two clicks in the same frame still run the action only once. Pending timers are cleared on unmount.
			</Note>
		</>
	)
}

// ---------------------------------------------------------------- demos

const IMPORT = (name: string) => `import { ${name} } from 'jig-ui'`

export const hooks: Demo[] = [
	{
		id: 'use-fade-swap',
		name: 'useFadeSwap',
		group: 'Hooks',
		summary: 'Fades a changing value out, swaps it, and fades the new one in.',
		imports: `${IMPORT('useFadeSwap, type FadeSwapOptions')}\n\nconst { shown, fading, className } = useFadeSwap(value, { same, ms })`,
		Page: FadeSwapPage,
		props: [
			{ name: 'value', type: 'T', description: 'The value you want on screen. Change it and the hook handles the transition.' },
			{ name: 'options.same', type: '(a: T, b: T) => boolean', default: 'Object.is', description: 'Tells the hook two values are the same, so no fade. The new value shows at once.' },
			{ name: 'options.ms', type: 'number', default: '100', description: 'How long the old value stays faded out before the new one replaces it.' },
			{ name: 'returns.shown', type: 'T', description: 'The value to render. Lags behind value while a fade is under way.' },
			{ name: 'returns.fading', type: 'boolean', description: 'True while the old value is faded out.' },
			{ name: 'returns.className', type: 'string', description: "'jig-fade jig-fade-out' while fading, otherwise 'jig-fade'. Put it on the element that shows shown." },
		],
		propsNote: (
			<>
				Options are passed as the second argument: <code>FadeSwapOptions&lt;T&gt;</code> is <code>{'{ same?, ms? }'}</code>.
			</>
		),
	},
	{
		id: 'use-hotkeys',
		name: 'useHotkeys',
		group: 'Hooks',
		summary: 'Runs a function when a key is pressed anywhere on the page, except while typing.',
		imports: `${IMPORT('useHotkeys, type HotkeyMap')}\n\nuseHotkeys(map, enabled)`,
		Page: HotkeysPage,
		props: [
			{
				name: 'keys',
				type: 'HotkeyMap',
				description: (
					<>
						An object of <code>KeyboardEvent.key</code> to handler, <code>Record&lt;string, (e: KeyboardEvent) =&gt; void&gt;</code>. Letters match either case, so <code>d</code> also fires for Shift+D. The latest map is always used, so it can close over state.
					</>
				),
			},
			{ name: 'enabled', type: 'boolean', default: 'true', description: 'When false the listener is removed.' },
		],
		propsNote: 'Ignores keys while focus is in a text input, textarea, select or editable element, with Ctrl, Alt or Cmd held, and on key repeat. Checkboxes, radios, ranges and buttons do not block it. Returns nothing.',
	},
	{
		id: 'use-press-cooldown',
		name: 'usePressCooldown',
		group: 'Hooks',
		summary: 'Lets an action run once, then ignores repeat presses until a short rest has passed.',
		imports: `${IMPORT('usePressCooldown')}\n\nconst { resting, run } = usePressCooldown(ms)`,
		Page: PressCooldownPage,
		props: [
			{ name: 'ms', type: 'number', default: '500', description: 'How long to ignore calls to run after one is accepted.' },
			{ name: 'returns.run', type: '(action: () => void) => void', description: 'Calls action now, unless a rest is under way, in which case it does nothing.' },
			{ name: 'returns.resting', type: 'boolean', description: 'True from an accepted run until ms has passed. Use it to show or disable a control.' },
		],
	},
]
