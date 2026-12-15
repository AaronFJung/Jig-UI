import { useState } from 'react'
import { Pill, SegmentedControl, SelectPill, Slider, Switch, Tabs, TogglePill, type Choice } from '../../src'
import { BoolKnob, ChoiceKnob, Example, Note, NumberKnob, TextKnob, expr, jsx, type Demo } from '../kit'

// ---------------------------------------------------------------- icons

function ArrowIcon() {
	return (
		<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
			<path d="M5 12h14M13 6l6 6-6 6" />
		</svg>
	)
}

function ChevronIcon() {
	return (
		<svg className="jig-icon jig-chevron" viewBox="0 0 24 24" aria-hidden>
			<path d="M9 6l6 6-6 6" />
		</svg>
	)
}

const ICON_SNIPPET = `const ArrowIcon = () => (
	<svg className="jig-icon" viewBox="0 0 24 24" aria-hidden>
		<path d="M5 12h14M13 6l6 6-6 6" />
	</svg>
)

const ChevronIcon = () => (
	<svg className="jig-icon jig-chevron" viewBox="0 0 24 24" aria-hidden>
		<path d="M9 6l6 6-6 6" />
	</svg>
)`

// ---------------------------------------------------------------- Pill

type IconChoice = 'none' | 'start' | 'end'

function PillPlayground() {
	const [label, setLabel] = useState('Connect')
	const [variant, setVariant] = useState<'primary' | 'secondary'>('primary')
	const [icon, setIcon] = useState<IconChoice>('none')
	const [type, setType] = useState<'button' | 'submit' | 'reset'>('button')
	const [keepFocus, setKeepFocus] = useState(false)
	const [disabled, setDisabled] = useState(false)
	const [clicks, setClicks] = useState(0)

	const code = jsx(
		'Pill',
		{
			variant: variant === 'primary' ? undefined : variant,
			icon: icon === 'none' ? undefined : expr('<ArrowIcon />'),
			iconSide: icon === 'start' ? 'start' : undefined,
			type: type === 'button' ? undefined : type,
			keepFocus,
			disabled,
			onClick: expr('handleClick'),
		},
		label,
	)

	return (
		<Example
			title="Playground"
			description="Change the knobs. The snippet shows only the props that differ from their defaults."
			code={code}
			controls={
				<>
					<TextKnob label="children" value={label} onChange={setLabel} />
					<ChoiceKnob label="variant" options={['primary', 'secondary'] as const} value={variant} onChange={setVariant} />
					<ChoiceKnob label="icon" options={['none', 'start', 'end'] as const} value={icon} onChange={setIcon} />
					<ChoiceKnob label="type" options={['button', 'submit', 'reset'] as const} value={type} onChange={setType} />
					<BoolKnob label="keepFocus" value={keepFocus} onChange={setKeepFocus} />
					<BoolKnob label="disabled" value={disabled} onChange={setDisabled} />
				</>
			}
		>
			<Pill
				variant={variant}
				icon={icon === 'none' ? undefined : <ArrowIcon />}
				iconSide={icon === 'start' ? 'start' : 'end'}
				type={type}
				keepFocus={keepFocus}
				disabled={disabled}
				onClick={() => setClicks((n) => n + 1)}
			>
				{label}
			</Pill>
			<span className="pg-dim">{clicks === 1 ? '1 click' : `${clicks} clicks`}</span>
		</Example>
	)
}

function PillVariants() {
	return (
		<Example
			title="Variants and icons"
			description="Primary is the default action. Secondary is for everything next to it. The icon is any node, usually a small SVG with the jig-icon class. On a chevron, add jig-chevron to even out the space beside the label."
			stage="start"
			code={`${ICON_SNIPPET}

<Pill>Save</Pill>
<Pill variant="secondary">Cancel</Pill>
<Pill icon={<ArrowIcon />}>Next</Pill>
<Pill icon={<ArrowIcon />} iconSide="start">Back</Pill>
<Pill variant="secondary" icon={<ChevronIcon />}>More</Pill>
<Pill disabled>Disabled</Pill>`}
		>
			<Pill>Save</Pill>
			<Pill variant="secondary">Cancel</Pill>
			<Pill icon={<ArrowIcon />}>Next</Pill>
			<Pill icon={<ArrowIcon />} iconSide="start">Back</Pill>
			<Pill variant="secondary" icon={<ChevronIcon />}>More</Pill>
			<Pill disabled>Disabled</Pill>
		</Example>
	)
}

function PillFocus() {
	const [focused, setFocused] = useState('nothing')

	return (
		<Example
			title="keepFocus"
			description="By default a Pill blurs itself right after a click, so a keyboard shortcut or the next key press goes to the page and not to a button that still has focus. Pass keepFocus when focus should stay, for example in a toolbar the user steps through with Tab and Enter."
			stage="column"
			code={`<Pill>Blurs after click</Pill>
<Pill keepFocus>Keeps focus</Pill>`}
		>
			<div
				style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}
				onFocus={(e) => setFocused(e.target.textContent ?? 'a button')}
				onBlur={() => setFocused('nothing')}
			>
				<Pill>Blurs after click</Pill>
				<Pill keepFocus>Keeps focus</Pill>
			</div>
			<span className="pg-dim">Focused: {focused}</span>
		</Example>
	)
}

function PillForm() {
	const [name, setName] = useState('Crane 1')
	const [saved, setSaved] = useState<string | null>(null)

	return (
		<Example
			title="In a form"
			description='A Pill is type="button" unless you say otherwise, so it never submits a form by accident. Set type="submit" on the one that should.'
			stage="column"
			code={`<form onSubmit={(e) => { e.preventDefault(); save() }}>
	<input value={name} onChange={(e) => setName(e.currentTarget.value)} />
	<Pill type="submit">Save</Pill>
	<Pill type="reset" variant="secondary">Reset</Pill>
</form>`}
		>
			<form
				style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
				onSubmit={(e) => {
					e.preventDefault()
					setSaved(name)
				}}
				onReset={() => setName('Crane 1')}
			>
				<input className="pg-input" aria-label="Name" value={name} onChange={(e) => setName(e.currentTarget.value)} />
				<Pill type="submit">Save</Pill>
				<Pill type="reset" variant="secondary">Reset</Pill>
			</form>
			<span className="pg-dim">{saved === null ? 'Not saved yet' : `Saved "${saved}"`}</span>
		</Example>
	)
}

function PillPage() {
	return (
		<>
			<PillPlayground />
			<PillVariants />
			<PillFocus />
			<PillForm />
		</>
	)
}

// ---------------------------------------------------------------- Switch

function SwitchPlayground() {
	const [on, setOn] = useState(true)
	const [label, setLabel] = useState('Notifications')
	const [disabled, setDisabled] = useState(false)

	const code = jsx('Switch', { on: expr('on'), onChange: expr('setOn'), label, disabled })

	return (
		<Example
			title="Playground"
			code={`const [on, setOn] = useState(${on})\n\n${code}`}
			controls={
				<>
					<TextKnob label="label" value={label} onChange={setLabel} />
					<BoolKnob label="disabled" value={disabled} onChange={setDisabled} />
				</>
			}
		>
			<Switch on={on} onChange={setOn} label={label} disabled={disabled} />
			<span className="pg-dim">{on ? 'On' : 'Off'}</span>
		</Example>
	)
}

function SwitchRows() {
	const [wifi, setWifi] = useState(true)
	const [sound, setSound] = useState(false)

	return (
		<Example
			title="Next to a label"
			description="Switch draws only the track. The label prop is for screen readers, so put the visible text beside it yourself. For a switch that carries its own label, use TogglePill."
			stage="column"
			code={`<label style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
	<Switch on={wifi} onChange={setWifi} label="Wi-Fi" />
	Wi-Fi
</label>`}
		>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
				<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
					<Switch on={wifi} onChange={setWifi} label="Wi-Fi" />
					<span>Wi-Fi</span>
				</div>
				<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
					<Switch on={sound} onChange={setSound} label="Sound" />
					<span>Sound</span>
				</div>
				<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
					<Switch on label="Locked" disabled onChange={() => undefined} />
					<span className="pg-dim">Locked (disabled)</span>
				</div>
			</div>
		</Example>
	)
}

function SwitchPage() {
	return (
		<>
			<SwitchPlayground />
			<SwitchRows />
			<Note>The switch is controlled: it never flips by itself, it only calls onChange with the next value. Call e.preventDefault() in onClick to veto a toggle.</Note>
		</>
	)
}

// ---------------------------------------------------------------- TogglePill

function TogglePillPlayground() {
	const [on, setOn] = useState(false)
	const [label, setLabel] = useState('Auto reconnect')
	const [keepFocus, setKeepFocus] = useState(false)
	const [disabled, setDisabled] = useState(false)

	const code = jsx('TogglePill', { label, on: expr('on'), onChange: expr('setOn'), keepFocus, disabled })

	return (
		<Example
			title="Playground"
			code={`const [on, setOn] = useState(${on})\n\n${code}`}
			controls={
				<>
					<TextKnob label="label" value={label} onChange={setLabel} />
					<BoolKnob label="keepFocus" value={keepFocus} onChange={setKeepFocus} />
					<BoolKnob label="disabled" value={disabled} onChange={setDisabled} />
				</>
			}
		>
			<TogglePill label={label} on={on} onChange={setOn} keepFocus={keepFocus} disabled={disabled} />
			<span className="pg-dim">{on ? 'On' : 'Off'}</span>
		</Example>
	)
}

function TogglePillGroup() {
	const [grid, setGrid] = useState(true)
	const [snap, setSnap] = useState(false)
	const [labels, setLabels] = useState(true)

	return (
		<Example
			title="Several in a row"
			description="Each pill has its own state. Good for view options, where a checkbox list would be too heavy."
			stage="start"
			code={`<TogglePill label="Grid" on={grid} onChange={setGrid} />
<TogglePill label="Snap" on={snap} onChange={setSnap} />
<TogglePill label="Labels" on={labels} onChange={setLabels} />`}
		>
			<TogglePill label="Grid" on={grid} onChange={setGrid} />
			<TogglePill label="Snap" on={snap} onChange={setSnap} />
			<TogglePill label="Labels" on={labels} onChange={setLabels} />
		</Example>
	)
}

function TogglePillPage() {
	return (
		<>
			<TogglePillPlayground />
			<TogglePillGroup />
			<Note>TogglePill is a Pill with a Switch as its icon, with role="switch". It blurs after a click like a Pill does; pass keepFocus to prevent that.</Note>
		</>
	)
}

// ---------------------------------------------------------------- SelectPill

const SPEEDS = ['Slow', 'Normal', 'Fast']
const MODES = ['Manual', 'Assisted', 'Automatic', 'Test', 'Service']

function SelectPillPlayground() {
	const [mode, setMode] = useState<'cycle' | 'list'>('cycle')
	const [label, setLabel] = useState('Speed')
	const [value, setValue] = useState(1)
	const [variant, setVariant] = useState<'primary' | 'secondary'>('primary')
	const [empty, setEmpty] = useState(false)
	const [disabled, setDisabled] = useState(false)

	const code = jsx('SelectPill', {
		label,
		options: expr(empty ? '[]' : 'options'),
		value: expr('index'),
		onChange: expr('setIndex'),
		mode: mode === 'cycle' ? undefined : mode,
		variant: variant === 'primary' ? undefined : variant,
		disabled,
	})

	return (
		<Example
			title="Playground"
			description="Value is an index into options."
			code={`const options = ['Slow', 'Normal', 'Fast']\nconst [index, setIndex] = useState(${value})\n\n${code}`}
			controls={
				<>
					<TextKnob label="label" value={label} onChange={setLabel} />
					<ChoiceKnob label="mode" options={['cycle', 'list'] as const} value={mode} onChange={setMode} />
					<ChoiceKnob label="variant" options={['primary', 'secondary'] as const} value={variant} onChange={setVariant} />
					<BoolKnob label="empty options" value={empty} onChange={setEmpty} />
					<BoolKnob label="disabled" value={disabled} onChange={setDisabled} />
				</>
			}
		>
			<SelectPill label={label} options={empty ? [] : SPEEDS} value={value} onChange={setValue} mode={mode} variant={variant} disabled={disabled} />
			<span className="pg-dim">{empty ? 'No options' : `index ${value}`}</span>
		</Example>
	)
}

function SelectPillModes() {
	const [cycle, setCycle] = useState(0)
	const [list, setList] = useState(2)

	return (
		<Example
			title="cycle and list"
			description="cycle steps to the next option on every tap and wraps around, with the value sliding in. It suits two to four short options. list opens a Modal with a ListPicker, which suits a longer list. Picking an option closes the modal."
			stage="start"
			code={`<SelectPill label="Speed" options={speeds} value={a} onChange={setA} />
<SelectPill label="Mode" mode="list" options={modes} value={b} onChange={setB} />`}
		>
			<SelectPill label="Speed" options={SPEEDS} value={cycle} onChange={setCycle} />
			<SelectPill label="Mode" mode="list" options={MODES} value={list} onChange={setList} />
		</Example>
	)
}

function SelectPillEmpty() {
	return (
		<Example
			title="Empty options"
			description="With no options the pill disables itself, so you can pass a list that is still loading. A value outside the range is clamped to the first or last option."
			stage="start"
			code={`<SelectPill label="Device" options={[]} value={0} onChange={setDevice} />`}
		>
			<SelectPill label="Device" options={[]} value={0} onChange={() => undefined} />
		</Example>
	)
}

function SelectPillPage() {
	return (
		<>
			<SelectPillPlayground />
			<SelectPillModes />
			<SelectPillEmpty />
			<Note>Options are React nodes, so they can hold icons or styled text. The pill is as wide as its longest option, so it does not resize when the value changes.</Note>
		</>
	)
}

// ---------------------------------------------------------------- SegmentedControl

type View = 'list' | 'grid' | 'map'

function SegmentedPlayground() {
	const [value, setValue] = useState<View>('list')
	const [disabled, setDisabled] = useState(false)
	const [lockMap, setLockMap] = useState(false)

	const options: Choice<View>[] = [
		{ value: 'list', label: 'List' },
		{ value: 'grid', label: 'Grid' },
		{ value: 'map', label: 'Map', disabled: lockMap },
	]
	const optionsCode = lockMap
		? `[
	{ value: 'list', label: 'List' },
	{ value: 'grid', label: 'Grid' },
	{ value: 'map', label: 'Map', disabled: true },
]`
		: `[
	{ value: 'list', label: 'List' },
	{ value: 'grid', label: 'Grid' },
	{ value: 'map', label: 'Map' },
]`
	const code = jsx('SegmentedControl', { options: expr('options'), value: expr('value'), onChange: expr('setValue'), disabled, 'aria-label': 'View' })

	return (
		<Example
			title="Playground"
			code={`const options: Choice<View>[] = ${optionsCode}\nconst [value, setValue] = useState<View>('${value}')\n\n${code}`}
			controls={
				<>
					<BoolKnob label="disabled" value={disabled} onChange={setDisabled} />
					<BoolKnob label="disable Map option" value={lockMap} onChange={setLockMap} />
				</>
			}
		>
			<SegmentedControl options={options} value={value} onChange={setValue} disabled={disabled} aria-label="View" />
			<span className="pg-dim">{value}</span>
		</Example>
	)
}

function SegmentedNumeric() {
	const [rate, setRate] = useState(10)

	return (
		<Example
			title="Numeric values"
			description="Values can be numbers as well as strings. The value type is inferred, so onChange receives a number here. Labels are any node."
			stage="start"
			code={`const [rate, setRate] = useState(10)

<SegmentedControl
	aria-label="Update rate"
	options={[
		{ value: 5, label: '5 Hz' },
		{ value: 10, label: '10 Hz' },
		{ value: 20, label: '20 Hz' },
	]}
	value={rate}
	onChange={setRate}
/>`}
		>
			<SegmentedControl
				aria-label="Update rate"
				options={[
					{ value: 5, label: '5 Hz' },
					{ value: 10, label: '10 Hz' },
					{ value: 20, label: '20 Hz' },
				]}
				value={rate}
				onChange={setRate}
			/>
			<span className="pg-dim">{rate} Hz</span>
		</Example>
	)
}

function SegmentedTyped() {
	const [value, setValue] = useState<'a' | 'b' | 'c'>('b')
	const options: Choice<'a' | 'b' | 'c'>[] = [
		{ value: 'a', label: 'One' },
		{ value: 'b', label: 'Two' },
		{ value: 'c', label: 'Three', disabled: true },
	]

	return (
		<Example
			title="Disabled option and the Choice type"
			description="Choice<T> is exported so you can type an options array on its own, or share it between a SegmentedControl and Tabs. A disabled option stays visible but cannot be picked. Disabling the whole control is a separate prop."
			stage="column"
			code={`import { SegmentedControl, type Choice } from 'jig-ui'

const options: Choice<'a' | 'b' | 'c'>[] = [
	{ value: 'a', label: 'One' },
	{ value: 'b', label: 'Two' },
	{ value: 'c', label: 'Three', disabled: true },
]

<SegmentedControl options={options} value={value} onChange={setValue} />
<SegmentedControl options={options} value={value} onChange={setValue} disabled />`}
		>
			<SegmentedControl aria-label="Option" options={options} value={value} onChange={setValue} />
			<SegmentedControl aria-label="Option, whole control disabled" options={options} value={value} onChange={setValue} disabled />
		</Example>
	)
}

function SegmentedControlPage() {
	return (
		<>
			<SegmentedPlayground />
			<SegmentedNumeric />
			<SegmentedTyped />
			<Note>Clicking the option that is already picked does not call onChange.</Note>
		</>
	)
}

// ---------------------------------------------------------------- Tabs

type TabId = 'status' | 'log' | 'settings' | 'debug'

const TAB_TEXT: Record<TabId, string> = {
	status: 'Battery 87%, link good, no faults.',
	log: 'Nothing logged yet.',
	settings: 'Deadband, expo and reverse live here.',
	debug: 'Raw frames. Not available on this firmware.',
}

function TabsPlayground() {
	const [value, setValue] = useState<TabId>('status')
	const [lockDebug, setLockDebug] = useState(true)

	const tabs: Choice<TabId>[] = [
		{ value: 'status', label: 'Status' },
		{ value: 'log', label: 'Log' },
		{ value: 'settings', label: 'Settings' },
		{ value: 'debug', label: 'Debug', disabled: lockDebug },
	]
	const code = jsx('Tabs', { tabs: expr('tabs'), value: expr('tab'), onChange: expr('setTab'), 'aria-label': 'Sections' })

	return (
		<Example
			title="Playground"
			description="Tabs is only the row. Render the content for the selected value yourself, as below."
			stage="column"
			code={`const tabs: Choice<TabId>[] = [
	{ value: 'status', label: 'Status' },
	{ value: 'log', label: 'Log' },
	{ value: 'settings', label: 'Settings' },
	{ value: 'debug', label: 'Debug'${lockDebug ? ', disabled: true' : ''} },
]
const [tab, setTab] = useState<TabId>('${value}')

${code}
<p>{text[tab]}</p>`}
			controls={<BoolKnob label="disable Debug tab" value={lockDebug} onChange={setLockDebug} />}
		>
			<Tabs tabs={tabs} value={value} onChange={setValue} aria-label="Sections" />
			<p style={{ margin: 0 }}>{TAB_TEXT[value]}</p>
		</Example>
	)
}

function TabsPage() {
	return (
		<>
			<TabsPlayground />
			<Note>Left and right arrow keys move to the previous and next tab, wrap around at the ends and skip disabled tabs. Only the picked tab is in the Tab order, so Tab moves past the row, not through it. A disabled tab cannot be clicked or reached by arrow keys.</Note>
		</>
	)
}

// ---------------------------------------------------------------- Slider

type FormatChoice = 'none' | '%' | 'ms'

function SliderPlayground() {
	const [value, setValue] = useState(40)
	const [label, setLabel] = useState('Deadband')
	const [min, setMin] = useState(0)
	const [max, setMax] = useState(100)
	const [step, setStep] = useState<1 | 5 | 10 | 0.5>(1)
	const [format, setFormat] = useState<FormatChoice>('%')
	const [disabled, setDisabled] = useState(false)

	const formatCode = format === 'none' ? undefined : expr(format === '%' ? '(v) => `${v}%`' : '(v) => `${v} ms`')
	const code = jsx('Slider', {
		label,
		value: expr('value'),
		onChange: expr('setValue'),
		min: min === 0 ? undefined : min,
		max: max === 100 ? undefined : max,
		step: step === 1 ? undefined : step,
		format: formatCode,
		disabled,
	})

	return (
		<Example
			title="Playground"
			code={`const [value, setValue] = useState(${value})\n\n${code}`}
			controls={
				<>
					<TextKnob label="label" value={label} onChange={setLabel} />
					<NumberKnob label="min" value={min} onChange={setMin} min={-50} max={50} step={5} />
					<NumberKnob label="max" value={max} onChange={setMax} min={60} max={500} step={10} />
					<ChoiceKnob label="step" options={[0.5, 1, 5, 10] as const} value={step} onChange={setStep} />
					<ChoiceKnob label="format" options={['none', '%', 'ms'] as const} value={format} onChange={setFormat} />
					<BoolKnob label="disabled" value={disabled} onChange={setDisabled} />
				</>
			}
		>
			<div style={{ width: '100%', maxWidth: 360 }}>
				<Slider
					label={label}
					value={value}
					onChange={setValue}
					min={min}
					max={max}
					step={step}
					format={format === 'none' ? undefined : (v) => (format === '%' ? `${v}%` : `${v} ms`)}
					disabled={disabled}
				/>
			</div>
		</Example>
	)
}

function SliderFormats() {
	const [gain, setGain] = useState(0.6)
	const [delay, setDelay] = useState(250)
	const [gear, setGear] = useState(3)

	return (
		<Example
			title="Format and step"
			description="format turns the raw number into whatever is shown beside the label, and may return a node. step sets the increments and the keyboard step, and the value you get back is always a number."
			stage="column"
			code={`<Slider label="Gain" value={gain} onChange={setGain} min={0} max={1} step={0.05} format={(v) => v.toFixed(2)} />
<Slider label="Delay" value={delay} onChange={setDelay} min={0} max={1000} step={50} format={(v) => \`\${v} ms\`} />
<Slider label="Gear" value={gear} onChange={setGear} min={1} max={5} format={(v) => <strong>{v} of 5</strong>} />`}
		>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%', maxWidth: 360 }}>
				<Slider label="Gain" value={gain} onChange={setGain} min={0} max={1} step={0.05} format={(v) => v.toFixed(2)} />
				<Slider label="Delay" value={delay} onChange={setDelay} min={0} max={1000} step={50} format={(v) => `${v} ms`} />
				<Slider label="Gear" value={gear} onChange={setGear} min={1} max={5} format={(v) => <strong>{v} of 5</strong>} />
			</div>
		</Example>
	)
}

function SliderDisabled() {
	return (
		<Example
			title="Disabled"
			description="A disabled slider still shows its value."
			code={`<Slider label="Locked" value={70} onChange={() => {}} disabled />`}
		>
			<div style={{ width: '100%', maxWidth: 360 }}>
				<Slider label="Locked" value={70} onChange={() => undefined} disabled />
			</div>
		</Example>
	)
}

function SliderPage() {
	return (
		<>
			<SliderPlayground />
			<SliderFormats />
			<SliderDisabled />
		</>
	)
}

// ---------------------------------------------------------------- registry

export const controls: Demo[] = [
	{
		id: 'pill',
		name: 'Pill',
		group: 'Controls',
		summary: 'The button. Primary or secondary, with an optional icon.',
		Page: PillPage,
		props: [
			{ name: 'variant', type: "'primary' | 'secondary'", default: "'primary'", description: 'Primary is ink on white, secondary is a quiet fill.' },
			{ name: 'icon', type: 'ReactNode', description: 'An icon, usually an SVG with the jig-icon class.' },
			{ name: 'iconSide', type: "'start' | 'end'", default: "'end'", description: 'Which side of the label the icon goes on.' },
			{ name: 'keepFocus', type: 'boolean', default: 'false', description: 'By default the button blurs itself after a click so keyboard shortcuts keep working. Set it to keep focus.' },
			{ name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'The button type. Use submit for the primary action of a form.' },
			{ name: 'children', type: 'ReactNode', description: 'The label. Leave it out for an icon-only pill.' },
		],
		propsNote: <>Also takes every <code>&lt;button&gt;</code> prop and a <code>ref</code>. <code>className</code> is added to the pill's own classes.</>,
	},
	{
		id: 'switch',
		name: 'Switch',
		group: 'Controls',
		summary: 'An on and off switch with no label of its own.',
		imports: "import { Switch } from 'jig-ui'",
		Page: SwitchPage,
		props: [
			{ name: 'on', type: 'boolean', description: 'Whether the switch is on.' },
			{ name: 'onChange', type: '(on: boolean) => void', description: 'Called with the next value when the switch is clicked.' },
			{ name: 'label', type: 'string', description: 'Accessible name, for screen readers. Show the visible text beside the switch yourself.' },
		],
		propsNote: <>Renders a <code>&lt;button role="switch"&gt;</code>. Also takes <code>&lt;button&gt;</code> props such as <code>disabled</code> and <code>className</code>, and a <code>ref</code>, except <code>type</code>, <code>role</code>, <code>aria-checked</code> and the native <code>onChange</code>.</>,
	},
	{
		id: 'toggle-pill',
		name: 'TogglePill',
		group: 'Controls',
		summary: 'A pill with a switch in it, for an option that is on or off.',
		imports: "import { TogglePill } from 'jig-ui'",
		Page: TogglePillPage,
		props: [
			{ name: 'label', type: 'ReactNode', description: 'The text on the pill.' },
			{ name: 'on', type: 'boolean', description: 'Whether the option is on.' },
			{ name: 'onChange', type: '(on: boolean) => void', description: 'Called with the next value when the pill is clicked.' },
			{ name: 'keepFocus', type: 'boolean', default: 'false', description: 'Keep focus after a click instead of blurring, as on Pill.' },
		],
		propsNote: <>Also takes <code>&lt;button&gt;</code> props such as <code>disabled</code> and <code>className</code>, and a <code>ref</code>, except <code>type</code>, <code>role</code>, <code>aria-checked</code>, <code>children</code> and the native <code>onChange</code>.</>,
	},
	{
		id: 'select-pill',
		name: 'SelectPill',
		group: 'Controls',
		summary: 'A pill that shows the current choice. Tap to cycle, or open a list.',
		imports: "import { SelectPill } from 'jig-ui'",
		Page: SelectPillPage,
		props: [
			{ name: 'label', type: 'ReactNode', description: 'The text before the value. In list mode it is also the modal title.' },
			{ name: 'options', type: 'ReactNode[]', description: 'The choices. An empty array disables the pill.' },
			{ name: 'value', type: 'number', description: 'Index of the current option. Clamped to the range of options.' },
			{ name: 'onChange', type: '(index: number) => void', description: 'Called with the index of the new option.' },
			{ name: 'mode', type: "'cycle' | 'list'", default: "'cycle'", description: 'cycle steps to the next option and wraps. list opens a Modal with a ListPicker.' },
		],
		propsNote: <>Also takes the rest of the <code>Pill</code> props (<code>variant</code>, <code>keepFocus</code>, <code>type</code>, <code>disabled</code>, <code>className</code> and other <code>&lt;button&gt;</code> props) and a <code>ref</code>. <code>children</code>, <code>icon</code> and <code>iconSide</code> are not available, since the pill sets them. A <code>preventDefault()</code> in <code>onClick</code> stops the pill from changing or opening.</>,
	},
	{
		id: 'segmented-control',
		name: 'SegmentedControl',
		group: 'Controls',
		summary: 'One choice out of a few, side by side.',
		imports: "import { SegmentedControl, type Choice } from 'jig-ui'",
		Page: SegmentedControlPage,
		props: [
			{ name: 'options', type: 'Choice<T>[]', description: <>Each option is <code>{'{ value, label, disabled? }'}</code>. Values must be unique.</> },
			{ name: 'value', type: 'T', description: 'The picked value. T is a string or a number.' },
			{ name: 'onChange', type: '(value: T) => void', description: 'Called with the new value. Not called when the picked option is clicked again.' },
			{ name: 'disabled', type: 'boolean', default: 'false', description: 'Disables every option.' },
			{ name: 'className', type: 'string', description: 'Added to the control.' },
			{ name: 'aria-label', type: 'string', description: 'Accessible name for the group.' },
		],
		propsNote: <>Only the props above are accepted. <code>Choice&lt;T&gt;</code> is <code>{'{ value: T; label: ReactNode; disabled?: boolean }'}</code> and is exported.</>,
	},
	{
		id: 'tabs',
		name: 'Tabs',
		group: 'Controls',
		summary: 'A row of tabs. You render the content.',
		imports: "import { Tabs } from 'jig-ui'",
		Page: TabsPage,
		props: [
			{ name: 'tabs', type: 'Choice<T>[]', description: <>Each tab is <code>{'{ value, label, disabled? }'}</code>. Values must be unique.</> },
			{ name: 'value', type: 'T', description: 'The selected tab. T is a string or a number.' },
			{ name: 'onChange', type: '(value: T) => void', description: 'Called with the new value, on click or on an arrow key.' },
			{ name: 'className', type: 'string', description: 'Added to the tab row.' },
			{ name: 'aria-label', type: 'string', description: 'Accessible name for the tab list.' },
		],
		propsNote: <>Only the props above are accepted. The component is the tab row alone: it renders no panels, so show the content for the selected value yourself.</>,
	},
	{
		id: 'slider',
		name: 'Slider',
		group: 'Controls',
		summary: 'A range slider with a label and a live value.',
		imports: "import { Slider } from 'jig-ui'",
		Page: SliderPage,
		props: [
			{ name: 'value', type: 'number', description: 'The current value.' },
			{ name: 'onChange', type: '(value: number) => void', description: 'Called with the new value as a number.' },
			{ name: 'min', type: 'number', default: '0', description: 'Lowest value.' },
			{ name: 'max', type: 'number', default: '100', description: 'Highest value.' },
			{ name: 'step', type: 'number', default: '1', description: 'Increment, for dragging and the arrow keys.' },
			{ name: 'label', type: 'ReactNode', description: 'Text above the track. It is a real <label>, so clicking it focuses the slider.' },
			{ name: 'format', type: '(value: number) => ReactNode', default: '(v) => v', description: 'Turns the value into the text shown beside the label.' },
			{ name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the slider.' },
			{ name: 'className', type: 'string', description: 'Added to the outer element.' },
		],
		propsNote: <>Only the props above are accepted.</>,
	},
]
