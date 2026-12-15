import { useEffect, useRef, useState } from 'react'
import { ListPicker, LoadingText, Modal, Pill, StatusScreen, Tile, useToast } from '../../src'
import { BoolKnob, ChoiceKnob, CodeBlock, Example, Note, NumberKnob, TextKnob, expr, jsx, type Demo } from '../kit'

// ---------------------------------------------------------------- shared bits

/** A check mark, drawn with the library's `jig-icon` class. The icon props below take any node. */
function CheckIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M20 6 9 17l-5-5" />
		</svg>
	)
}

const CHECK_CODE = `<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
	<path d="M20 6 9 17l-5-5" />
</svg>`

const MODES = ['Cycle', 'List', 'Off'] as const

// ---------------------------------------------------------------- Modal

function ModalPage() {
	const [open, setOpen] = useState(false)
	const [showTitle, setShowTitle] = useState(true)
	const [title, setTitle] = useState('Disconnect controller?')
	const [lines, setLines] = useState(1)

	const close = () => setOpen(false)
	const body = Array.from({ length: lines }, (_, i) => `Line ${i + 1} of content.`)
	const code = [
		'const [open, setOpen] = useState(false)',
		'',
		jsx('Pill', { onClick: expr('() => setOpen(true)') }, 'Open'),
		jsx(
			'Modal',
			{ open: expr('open'), onClose: expr('() => setOpen(false)'), title: showTitle ? title : undefined },
			[...body.map((l) => `<p>${l}</p>`), jsx('Pill', { onClick: expr('() => setOpen(false)') }, 'Close')].join('\n'),
		),
	].join('\n')

	return (
		<>
			<Example
				title="Playground"
				code={code}
				controls={
					<>
						<BoolKnob label="title" value={showTitle} onChange={setShowTitle} />
						{showTitle && <TextKnob label="title text" value={title} onChange={setTitle} />}
						<NumberKnob label="content lines" value={lines} onChange={setLines} min={0} max={8} />
					</>
				}
			>
				<Pill onClick={() => setOpen(true)}>Open modal</Pill>
				<Modal open={open} onClose={close} title={showTitle ? title : undefined}>
					{body.map((l) => (
						<p key={l} style={{ margin: 0 }}>
							{l}
						</p>
					))}
					<div>
						<Pill onClick={close}>Close</Pill>
					</div>
				</Modal>
			</Example>
			<Note>
				Close it with Escape, by clicking the dimmed area outside the panel, or with your own button. Clicks inside the panel do not close it. The modal renders into <code>&lt;body&gt;</code>, and it is not mounted while <code>open</code> is false.
			</Note>

			<ConfirmExample />
		</>
	)
}

function ConfirmExample() {
	const [open, setOpen] = useState(false)
	const [last, setLast] = useState('Nothing chosen yet.')
	const choose = (what: string) => {
		setLast(what)
		setOpen(false)
	}

	return (
		<Example
			title="Focus"
			description="When the modal opens, focus moves to the first button inside it. When it closes, focus goes back to the element that had it, here the Open button. Tab to the button and press Enter to see it."
			stage="column"
			code={`<Modal open={open} onClose={() => setOpen(false)} title="Reset calibration?">
	<p>The saved center and deadzone will be cleared.</p>
	<div style={{ display: 'flex', gap: 8 }}>
		<Pill variant="secondary" onClick={() => choose('Cancelled')}>Cancel</Pill>
		<Pill onClick={() => choose('Reset')}>Reset</Pill>
	</div>
</Modal>`}
		>
			<Pill keepFocus onClick={() => setOpen(true)}>
				Open confirm dialog
			</Pill>
			<span className="pg-dim">{last}</span>
			<Modal open={open} onClose={() => setOpen(false)} title="Reset calibration?">
				<p style={{ margin: 0 }}>The saved center and deadzone will be cleared.</p>
				<div style={{ display: 'flex', gap: 8 }}>
					<Pill variant="secondary" onClick={() => choose('Cancelled')}>
						Cancel
					</Pill>
					<Pill onClick={() => choose('Reset')}>Reset</Pill>
				</div>
			</Modal>
		</Example>
	)
}

function NoTitleExample() {
	const [open, setOpen] = useState(false)
	return (
		<Example
			title="Without a title"
			description="The title is optional. Without it the panel is only your content, and the dialog has no accessible name, so use a title when you can."
			code={`<Modal open={open} onClose={() => setOpen(false)}>
	<p>Saved.</p>
</Modal>`}
		>
			<Pill variant="secondary" onClick={() => setOpen(true)}>
				Open
			</Pill>
			<Modal open={open} onClose={() => setOpen(false)}>
				<p style={{ margin: 0 }}>Saved.</p>
			</Modal>
		</Example>
	)
}

// ---------------------------------------------------------------- ListPicker

const COLORS = ['Ink', 'Slate', 'Stone', 'Paper']

function ListPickerPage() {
	const [value, setValue] = useState(1)
	const [count, setCount] = useState(4)
	const options = Array.from({ length: count }, (_, i) => COLORS[i] ?? `Option ${i + 1}`)
	const picked = Math.min(value, count - 1)

	const code = [
		'const [value, setValue] = useState(' + picked + ')',
		'',
		jsx('ListPicker', { options: options, value: expr('value'), onChange: expr('setValue'), 'aria-label': 'Color' }),
	].join('\n')

	return (
		<>
			<Example
				title="Playground"
				stage="column"
				code={code}
				controls={<NumberKnob label="options" value={count} onChange={setCount} min={1} max={8} />}
			>
				<div style={{ width: 280 }}>
					<ListPicker options={options} value={picked} onChange={setValue} aria-label="Color" />
				</div>
				<span className="pg-dim">Picked index: {picked}</span>
			</Example>
			<Note>
				Options are any node, so they can hold more than a string. <code>value</code> is the index of the picked option, and <code>onChange</code> receives the index that was clicked.
			</Note>

			<PickerInModal />
		</>
	)
}

function PickerInModal() {
	const [open, setOpen] = useState(false)
	const [mode, setMode] = useState(0)

	return (
		<Example
			title="Inside a Modal"
			description="A picker for a short choice that does not need to stay on screen. Focus lands on the picked option when the modal opens. Choosing one closes the modal."
			code={`<Pill variant="secondary" onClick={() => setOpen(true)}>Mode: {modes[mode]}</Pill>
<Modal open={open} onClose={() => setOpen(false)} title="Mode">
	<ListPicker
		options={modes}
		value={mode}
		onChange={(i) => {
			setMode(i)
			setOpen(false)
		}}
	/>
</Modal>`}
		>
			<Pill variant="secondary" onClick={() => setOpen(true)}>
				Mode: {MODES[mode]}
			</Pill>
			<Modal open={open} onClose={() => setOpen(false)} title="Mode">
				<ListPicker
					options={[...MODES]}
					value={mode}
					onChange={(i) => {
						setMode(i)
						setOpen(false)
					}}
				/>
			</Modal>
		</Example>
	)
}

// ---------------------------------------------------------------- StatusScreen

function StatusScreenPage() {
	const [open, setOpen] = useState(true)
	const [cover, setCover] = useState<'parent' | 'none'>('parent')
	const [showHeadline, setShowHeadline] = useState(false)
	const [headline, setHeadline] = useState('4 2 1 9')
	const [text, setText] = useState('Connecting')
	const [showIcon, setShowIcon] = useState(false)
	const [showHint, setShowHint] = useState(true)
	const [hint, setHint] = useState('Hold the pairing button')
	const [showAction, setShowAction] = useState(false)
	const [loading, setLoading] = useState(true)

	const code = jsx(
		'StatusScreen',
		{
			open: open ? undefined : expr('false'),
			cover,
			headline: showHeadline ? headline : undefined,
			text,
			icon: showIcon ? expr(`<CheckIcon />`) : undefined,
			hint: showHint ? hint : undefined,
			action: showAction ? expr(`<Pill onClick={cancel}>Cancel</Pill>`) : undefined,
			loading,
		},
	)

	return (
		<>
			<Example
				title="Playground"
				height={300}
				code={code}
				controls={
					<>
						<BoolKnob label="open" value={open} onChange={setOpen} />
						<ChoiceKnob label="cover" options={['parent', 'none'] as const} value={cover} onChange={setCover} />
						<BoolKnob label="headline" value={showHeadline} onChange={setShowHeadline} />
						{showHeadline && <TextKnob label="headline text" value={headline} onChange={setHeadline} />}
						<TextKnob label="text" value={text} onChange={setText} />
						<BoolKnob label="icon" value={showIcon} onChange={setShowIcon} />
						<BoolKnob label="hint" value={showHint} onChange={setShowHint} />
						{showHint && <TextKnob label="hint text" value={hint} onChange={setHint} />}
						<BoolKnob label="action" value={showAction} onChange={setShowAction} />
						<BoolKnob label="loading" value={loading} onChange={setLoading} />
					</>
				}
			>
				<Tile padded>Content under the screen</Tile>
				<StatusScreen
					open={open}
					cover={cover}
					headline={showHeadline ? headline : undefined}
					text={text}
					icon={showIcon ? <CheckIcon /> : undefined}
					hint={showHint ? hint : undefined}
					action={showAction ? <Pill onClick={() => setOpen(false)}>Cancel</Pill> : undefined}
					loading={loading}
				/>
			</Example>
			<Note>
				<code>cover</code> defaults to <code>"page"</code>, which fixes the screen over the whole window. Every inline example here uses <code>cover="parent"</code>, which fills the nearest positioned ancestor, or <code>"none"</code>, which takes its place in the layout. The knob omits <code>"page"</code> for that reason. It has its own example below.
			</Note>

			<Example
				title="Waiting for a connection"
				description="loading pulses the text. icon sits after it, so it can show a state once the wait is over."
				height={260}
				code={`<StatusScreen
	cover="parent"
	text="Looking for the controller"
	hint="Make sure it is powered on"
	loading
/>`}
			>
				<StatusScreen cover="parent" text="Looking for the controller" hint="Make sure it is powered on" loading />
			</Example>

			<Example
				title="Headline code"
				description="headline is for something big to read from across a room: a pairing code, a number, an error code."
				height={300}
				code={`<StatusScreen
	cover="parent"
	headline="4 2 1 9"
	text="Enter this code on the controller"
	hint="It expires in two minutes"
/>`}
			>
				<StatusScreen cover="parent" headline="4 2 1 9" text="Enter this code on the controller" hint="It expires in two minutes" />
			</Example>

			<Example
				title="Error with an action"
				description="The screen ignores pointer events so the page underneath stays usable, except for the action."
				height={300}
				code={`<StatusScreen
	cover="parent"
	headline="E12"
	text="Controller not responding"
	hint="Check the cable and try again"
	action={<Pill onClick={retry}>Try again</Pill>}
/>`}
			>
				<RetryScreen />
			</Example>

			<FadeExample />
			<FullPageExample />
		</>
	)
}

function RetryScreen() {
	const [open, setOpen] = useState(true)
	return (
		<>
			{!open && (
				<Pill variant="secondary" onClick={() => setOpen(true)}>
					Show error again
				</Pill>
			)}
			<StatusScreen
				open={open}
				cover="parent"
				headline="E12"
				text="Controller not responding"
				hint="Check the cable and try again"
				action={<Pill onClick={() => setOpen(false)}>Try again</Pill>}
			/>
		</>
	)
}

function FadeExample() {
	const [open, setOpen] = useState(true)
	return (
		<Example
			title="Fading away"
			description="When open becomes false the screen fades out, then stops taking part in layout and hit testing. Set it back to true to bring it back."
			height={240}
			controls={<BoolKnob label="open" value={open} onChange={setOpen} />}
			code={`<StatusScreen open={open} cover="parent" text="Calibrating" loading />`}
		>
			<Tile padded>Ready</Tile>
			<StatusScreen open={open} cover="parent" text="Calibrating" loading />
		</Example>
	)
}

function FullPageExample() {
	const [open, setOpen] = useState(false)

	useEffect(() => {
		if (!open) return
		const timer = window.setTimeout(() => setOpen(false), 5000)
		return () => clearTimeout(timer)
	}, [open])

	return (
		<Example
			title="Covering the page"
			description="cover=&quot;page&quot; fixes the screen over the whole window. Here it is closed again by its action or after five seconds."
			code={`<StatusScreen
	open={open}
	headline="E07"
	text="Connection lost"
	hint="Reconnecting"
	loading
	action={<Pill onClick={() => setOpen(false)}>Dismiss</Pill>}
/>`}
		>
			<Pill onClick={() => setOpen(true)}>Show full page</Pill>
			<StatusScreen
				open={open}
				cover="page"
				headline="E07"
				text="Connection lost"
				hint="Reconnecting"
				loading
				action={<Pill onClick={() => setOpen(false)}>Dismiss</Pill>}
			/>
		</Example>
	)
}

// ---------------------------------------------------------------- LoadingText

function LoadingTextPage() {
	const [text, setText] = useState('Connecting')

	return (
		<>
			<Example title="Playground" code={jsx('LoadingText', {}, text)} controls={<TextKnob label="children" value={text} onChange={setText} />}>
				<LoadingText>{text}</LoadingText>
			</Example>

			<Example
				title="Inline in a sentence"
				description="It is a plain span, so it sits in the flow of text and only the wrapped words pulse."
				stage="start"
				code={`<p>
	Waiting for <LoadingText>the controller to wake up</LoadingText> before sending anything.
</p>`}
			>
				<p style={{ margin: 0 }}>
					Waiting for <LoadingText>the controller to wake up</LoadingText> before sending anything.
				</p>
			</Example>

			<Example
				title="In a tile"
				description="Anything that takes children can hold it, such as a placeholder while a picture loads."
				code={`<Tile padded style={{ width: 240, height: 120 }}>
	<LoadingText>Waiting for video</LoadingText>
</Tile>`}
			>
				<Tile padded style={{ width: 240, height: 120 }}>
					<LoadingText>Waiting for video</LoadingText>
				</Tile>
			</Example>
			<Note>
				The pulse is one two-second cycle between 25% and full opacity. With reduced motion requested, it holds at 60% and does not animate.
			</Note>
		</>
	)
}

// ---------------------------------------------------------------- Toast

function ToastPage() {
	const toast = useToast()
	const [text, setText] = useState('Saved')
	const [withIcon, setWithIcon] = useState(false)
	const [duration, setDuration] = useState(2500)

	const options = [withIcon && 'icon: <CheckIcon />', duration !== 2500 && `duration: ${duration}`].filter(Boolean).join(', ')
	const code = ['const toast = useToast()', '', `toast(${JSON.stringify(text)}${options ? `, { ${options} }` : ''})`].join('\n')

	return (
		<>
			<Example
				title="Playground"
				code={code}
				controls={
					<>
						<TextKnob label="content" value={text} onChange={setText} />
						<BoolKnob label="icon" value={withIcon} onChange={setWithIcon} />
						<NumberKnob label="duration (ms)" value={duration} onChange={setDuration} min={500} max={8000} step={100} />
					</>
				}
			>
				<Pill onClick={() => toast(text, { icon: withIcon ? <CheckIcon /> : undefined, duration })}>Show toast</Pill>
			</Example>
			<Note>
				Toasts appear at the bottom of the window. Each stays for <code>duration</code> milliseconds (2500 unless the provider says otherwise), then fades out.
			</Note>

			<Example
				title="Variants"
				description="The content can be any node. Pass an icon to show it after the text, and a duration to keep a message up longer or shorter."
				code={`toast('Saved')
toast('Copied', { icon: <CheckIcon /> })
toast('Check the cable', { duration: 6000 })`}
			>
				<Pill variant="secondary" onClick={() => toast('Saved')}>
					Plain
				</Pill>
				<Pill variant="secondary" onClick={() => toast('Copied', { icon: <CheckIcon /> })}>
					With icon
				</Pill>
				<Pill variant="secondary" onClick={() => toast('Check the cable', { duration: 6000 })}>
					6 seconds
				</Pill>
			</Example>

			<StackExample />
			<Note>The check icon in these examples is a small SVG, any node works:</Note>
			<CodeBlock code={CHECK_CODE} />
		</>
	)
}

function StackExample() {
	const toast = useToast()
	const timers = useRef<number[]>([])

	useEffect(() => {
		const pending = timers.current
		return () => pending.forEach((t) => clearTimeout(t))
	}, [])

	const burst = () => {
		;['Reading', 'Calibrating', 'Done'].forEach((word, i) => {
			timers.current.push(window.setTimeout(() => toast(word, i === 2 ? { icon: <CheckIcon /> } : undefined), i * 400))
		})
	}

	return (
		<Example
			title="Several in a row"
			description="New toasts stack above the previous ones, each leaving on its own timer."
			code={`['Reading', 'Calibrating', 'Done'].forEach((word, i) => {
	setTimeout(() => toast(word), i * 400)
})`}
		>
			<Pill variant="secondary" onClick={burst}>
				Fire three
			</Pill>
		</Example>
	)
}

// ---------------------------------------------------------------- registry

function ModalFullPage() {
	return (
		<>
			<ModalPage />
			<NoTitleExample />
		</>
	)
}

export const overlays: Demo[] = [
	{
		id: 'modal',
		name: 'Modal',
		group: 'Overlays',
		summary: 'A dialog over a dimmed page that closes on Escape or an outside click.',
		Page: ModalFullPage,
		props: [
			{ name: 'open', type: 'boolean', description: 'Shows the modal. When false nothing is rendered.' },
			{ name: 'onClose', type: '() => void', description: 'Called on Escape or a click on the dimmed area. Set open to false in it.' },
			{ name: 'title', type: 'ReactNode', description: 'Heading at the top of the panel. It labels the dialog for screen readers.' },
			{ name: 'className', type: 'string', description: 'Added to the panel, not to the dimmed backdrop.' },
			{ name: 'children', type: 'ReactNode', description: 'The panel content, stacked in a column.' },
		],
		propsNote: (
			<>
				Takes only the props above. It renders into <code>document.body</code> with <code>role="dialog"</code> and <code>aria-modal</code>. On open it focuses the picked option or first button, link or field in the panel, or the panel itself, and restores the previous focus on close.
			</>
		),
	},
	{
		id: 'list-picker',
		name: 'ListPicker',
		group: 'Overlays',
		summary: 'A list of options with a check on the picked one.',
		Page: ListPickerPage,
		props: [
			{ name: 'options', type: 'ReactNode[]', description: 'One button per option, in order.' },
			{ name: 'value', type: 'number', description: 'Index of the picked option.' },
			{ name: 'onChange', type: '(index: number) => void', description: 'Called with the index of the clicked option, including the one already picked.' },
			{ name: 'className', type: 'string', description: 'Added to the list.' },
			{ name: 'aria-label', type: 'string', description: 'Names the listbox for screen readers.' },
		],
		propsNote: (
			<>
				Takes only the props above. It renders a <code>role="listbox"</code> of <code>role="option"</code> buttons, and scrolls vertically when its parent is shorter than the list.
			</>
		),
	},
	{
		id: 'status-screen',
		name: 'StatusScreen',
		group: 'Overlays',
		summary: 'A message that covers the page or its parent while something is going on, and fades away when done.',
		Page: StatusScreenPage,
		props: [
			{ name: 'open', type: 'boolean', default: 'true', description: 'When false the screen fades out, then is hidden and ignores the pointer.' },
			{ name: 'cover', type: "'page' | 'parent' | 'none'", default: "'page'", description: 'page: fixed over the whole window. parent: fills the nearest positioned ancestor. none: a normal block in the layout.' },
			{ name: 'headline', type: 'ReactNode', description: 'A large code or number above the text.' },
			{ name: 'text', type: 'ReactNode', description: 'The main message.' },
			{ name: 'icon', type: 'ReactNode', description: 'Shown after the text, inside the same line.' },
			{ name: 'hint', type: 'ReactNode', description: 'Smaller, muted line under the text.' },
			{ name: 'action', type: 'ReactNode', description: 'Usually a Pill. It stays clickable although the rest of the screen ignores the pointer.' },
			{ name: 'loading', type: 'boolean', default: 'false', description: 'Pulses the text.' },
			{ name: 'className', type: 'string', description: 'Added to the div.' },
		],
		propsNote: (
			<>
				Also takes <code>&lt;div&gt;</code> props (except <code>children</code>) and <code>ref</code>. It has <code>role="status"</code>, and <code>aria-hidden</code> while closed. Keep it mounted and toggle <code>open</code>, so the fade can play.
			</>
		),
	},
	{
		id: 'loading-text',
		name: 'LoadingText',
		group: 'Overlays',
		summary: 'Text that pulses to show something is still happening.',
		Page: LoadingTextPage,
		props: [
			{ name: 'children', type: 'ReactNode', description: 'The text to pulse.' },
			{ name: 'className', type: 'string', description: 'Added to the span.' },
		],
		propsNote: (
			<>
				Also takes <code>&lt;span&gt;</code> props and <code>ref</code>.
			</>
		),
	},
	{
		id: 'toast',
		name: 'Toast',
		group: 'Overlays',
		summary: 'Brief messages at the bottom of the window, shown with the useToast hook.',
		imports: "import { ToastProvider, useToast } from 'jig-ui'",
		Page: ToastPage,
		props: [
			{ name: 'ToastProvider duration', type: 'number', default: '2500', description: 'How long each toast stays, in milliseconds, unless a toast sets its own.' },
			{ name: 'ToastProvider children', type: 'ReactNode', description: 'Your app. Wrap it once, near the top. The toasts render into document.body.' },
			{ name: 'useToast()', type: 'ShowToast', description: 'Returns show(content, options?). Throws if there is no ToastProvider above.' },
			{ name: 'show content', type: 'ReactNode', description: 'The message.' },
			{ name: 'options.icon', type: 'ReactNode', description: 'ToastOptions. Shown after the message.' },
			{ name: 'options.duration', type: 'number', description: 'ToastOptions. Milliseconds this toast stays. Defaults to the provider duration.' },
		],
		propsNote: (
			<>
				<code>ShowToast</code> is <code>(content: ReactNode, options?: ToastOptions) =&gt; void</code> and <code>ToastOptions</code> is <code>{'{ icon?: ReactNode; duration?: number }'}</code>. Both are exported as types. The provider takes no other props.
			</>
		),
	},
]
