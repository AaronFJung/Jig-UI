import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { AxisBar, ButtonLight, LogList, Pill, Readout, Sparkline, StickPad, type LogEntry } from '../../src'
import {
	BoolKnob,
	ChoiceKnob,
	Example,
	NumberKnob,
	Note,
	TextKnob,
	expr,
	jsx,
	useAnimationFrame,
	useInterval,
	useLive,
	type Demo,
} from '../kit'

// ---------------------------------------------------------------- shared helpers

const MODES = ['Live', 'Manual'] as const
type Mode = (typeof MODES)[number]

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
const round2 = (n: number) => Math.round(n * 100) / 100

/** Seconds since the page mounted, as state. Stops while `enabled` is false. */
function useClock(enabled = true, fps = 30): number {
	return useLive(0, (s) => s, enabled, fps)
}

type PadState = {
	connected: boolean
	/** Axis values, rounded to 2 decimals. */
	axes: number[]
	/** `buttons[i].pressed` */
	pressed: boolean[]
	/** `buttons[i].value`, 0 to 1. Triggers report their travel here. */
	analog: number[]
}

const NO_PAD: PadState = { connected: false, axes: [], pressed: [], analog: [] }

function sameList<T>(a: T[], b: T[]): boolean {
	return a.length === b.length && a.every((v, i) => v === b[i])
}

function readPad(): PadState {
	if (typeof navigator.getGamepads !== 'function') return NO_PAD
	for (const pad of navigator.getGamepads()) {
		if (pad && pad.connected) {
			return {
				connected: true,
				axes: pad.axes.map(round2),
				pressed: pad.buttons.map((b) => b.pressed),
				analog: pad.buttons.map((b) => round2(b.value)),
			}
		}
	}
	return NO_PAD
}

/**
 * The first connected gamepad, read every animation frame while `enabled`.
 * Only re-renders when something changed. Returns `NO_PAD` while disabled.
 */
function useGamepad(enabled: boolean): PadState {
	const [pad, setPad] = useState(NO_PAD)
	useAnimationFrame(() => {
		const next = readPad()
		setPad((prev) =>
			prev.connected === next.connected && sameList(prev.axes, next.axes) && sameList(prev.pressed, next.pressed) && sameList(prev.analog, next.analog) ? prev : next,
		)
	}, enabled)
	return enabled ? pad : NO_PAD
}

function PadNotice({ enabled, pad }: { enabled: boolean; pad: PadState }) {
	if (!enabled || pad.connected) return null
	return (
		<div style={{ flexBasis: '100%', textAlign: 'center' }}>
			<Note>No gamepad connected. Press a button on the controller to wake it.</Note>
		</div>
	)
}

/** A simulated stick: wanders in a circle, and spends part of each cycle near the center. */
function simStick(t: number, phase = 0): { x: number; y: number } {
	const reach = clamp(1.3 * (0.5 + 0.5 * Math.sin(t * 0.4 + phase)) - 0.15, 0, 1)
	const angle = t * 1.1 + phase
	return { x: round2(Math.cos(angle) * reach), y: round2(Math.sin(angle * 1.3) * reach) }
}

const captionStyle: CSSProperties = { color: 'var(--jig-muted)', fontSize: 'var(--jig-text-sm)' }

function Column({ caption, children, style }: { caption?: ReactNode; children: ReactNode; style?: CSSProperties }) {
	return (
		<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, ...style }}>
			{children}
			{caption !== undefined && <span style={captionStyle}>{caption}</span>}
		</div>
	)
}

/** A rolling window of samples, newest last. Holds at most `cap` values. */
function useRolling(sample: (t: number) => number, ms: number, paused: boolean, cap = 240): number[] {
	const [values, setValues] = useState<number[]>(() => Array.from({ length: cap }, (_, i) => sample(i * 0.05)))
	const index = useRef(cap)
	useInterval(
		() => {
			const next = sample(index.current * 0.05)
			index.current += 1
			setValues((prev) => [...prev.slice(-(cap - 1)), next])
		},
		paused ? null : ms,
	)
	return values
}

// ---------------------------------------------------------------- Readout

type Tone = 'ink' | 'warn' | 'danger'
const TONES = ['ink', 'warn', 'danger'] as const

function ReadoutPlayground() {
	const [label, setLabel] = useState('Hoist load')
	const [unit, setUnit] = useState('kg')
	const [hint, setHint] = useState('limit 500')
	const [tone, setTone] = useState<Tone>('ink')
	const [mode, setMode] = useState<Mode>('Live')
	const [manual, setManual] = useState(240)
	const [paused, setPaused] = useState(false)
	const reading = useLive(240, (t) => 250 + 180 * Math.sin(t * 0.7) + 40 * Math.sin(t * 2.3), mode === 'Live' && !paused, 12)
	const value = mode === 'Live' ? reading.toFixed(0) : String(manual)

	const code = jsx('Readout', {
		label: label || undefined,
		value: mode === 'Live' ? expr('load.toFixed(0)') : manual,
		unit: unit || undefined,
		hint: hint || undefined,
		tone: tone === 'ink' ? undefined : tone,
	})

	return (
		<Example
			title="Playground"
			code={code}
			controls={
				<>
					<TextKnob label="label" value={label} onChange={setLabel} />
					<TextKnob label="unit" value={unit} onChange={setUnit} />
					<TextKnob label="hint" value={hint} onChange={setHint} />
					<ChoiceKnob label="tone" options={TONES} value={tone} onChange={setTone} />
					<ChoiceKnob label="value" options={MODES} value={mode} onChange={setMode} />
					{mode === 'Manual' ? <NumberKnob label="Value" value={manual} onChange={setManual} min={0} max={500} /> : <BoolKnob label="Paused" value={paused} onChange={setPaused} />}
				</>
			}
		>
			<Readout label={label || undefined} value={value} unit={unit || undefined} hint={hint || undefined} tone={tone} />
		</Example>
	)
}

function ReadoutTones() {
	return (
		<Example
			title="Tones"
			description="ink is the default. warn and danger recolor the value. The label, unit and hint stay muted."
			code={[
				jsx('Readout', { label: 'Battery', value: 87, unit: '%' }),
				jsx('Readout', { label: 'Battery', value: 24, unit: '%', tone: 'warn' }),
				jsx('Readout', { label: 'Battery', value: 6, unit: '%', tone: 'danger' }),
			].join('\n')}
		>
			<Readout label="Battery" value={87} unit="%" />
			<Readout label="Battery" value={24} unit="%" tone="warn" />
			<Readout label="Battery" value={6} unit="%" tone="danger" />
		</Example>
	)
}

function ReadoutTicking() {
	const [voltage, setVoltage] = useState(24.1)
	const [updates, setUpdates] = useState(0)
	useInterval(() => {
		setVoltage((v) => clamp(v + (Math.random() - 0.5) * 0.3, 22, 26))
		setUpdates((n) => n + 1)
	}, 250)

	return (
		<Example
			title="A ticking value"
			description="The number uses tabular figures, so it does not jitter sideways as the digits change. Unit and hint sit around it."
			code={jsx('Readout', { label: 'Supply', value: expr('voltage.toFixed(2)'), unit: 'V', hint: expr('`${updates} updates`') })}
		>
			<Readout label="Supply" value={voltage.toFixed(2)} unit="V" hint={`${updates} updates`} />
		</Example>
	)
}

function ReadoutThreshold() {
	const [live, setLive] = useState(true)
	const [manual, setManual] = useState(60)
	const sampled = useLive(60, (t) => 62 + 30 * Math.sin(t * 0.45), live, 10)
	const temp = live ? sampled : manual
	const tone: Tone = temp >= 85 ? 'danger' : temp >= 70 ? 'warn' : 'ink'

	return (
		<Example
			title="Tone from a threshold"
			description="The tone is a plain prop, so a value decides it with a normal expression. Here warn starts at 70 and danger at 85."
			code={[
				"const tone = temp >= 85 ? 'danger' : temp >= 70 ? 'warn' : 'ink'",
				'',
				jsx('Readout', { label: 'Motor temp', value: expr('temp.toFixed(0)'), unit: '°C', tone: expr('tone') }),
			].join('\n')}
			controls={
				<>
					<BoolKnob label="Live" value={live} onChange={setLive} />
					{!live && <NumberKnob label="Temperature" value={manual} onChange={setManual} min={30} max={100} />}
				</>
			}
		>
			<Readout label="Motor temp" value={temp.toFixed(0)} unit="°C" tone={tone} hint={tone === 'ink' ? 'normal' : tone === 'warn' ? 'running hot' : 'shut down soon'} />
		</Example>
	)
}

function ReadoutPage() {
	return (
		<>
			<ReadoutPlayground />
			<ReadoutTones />
			<ReadoutTicking />
			<ReadoutThreshold />
		</>
	)
}

// ---------------------------------------------------------------- Sparkline

const signal = (t: number) => 0.55 * Math.sin(t * 0.9) + 0.25 * Math.sin(t * 2.6 + 1) + (Math.random() - 0.5) * 0.12
const RANGES = ['Auto', 'Fixed'] as const
type RangeMode = (typeof RANGES)[number]
const SPEEDS = [50, 100, 250, 500] as const

function SparklinePlayground() {
	const [count, setCount] = useState(80)
	const [ms, setMs] = useState<(typeof SPEEDS)[number]>(100)
	const [range, setRange] = useState<RangeMode>('Fixed')
	const [lo, setLo] = useState(-1)
	const [hi, setHi] = useState(1)
	const [useThreshold, setUseThreshold] = useState(true)
	const [threshold, setThreshold] = useState(0.5)
	const [height, setHeight] = useState(64)
	const [paused, setPaused] = useState(false)
	const values = useRolling(signal, ms, paused)
	const fixed = range === 'Fixed'

	const code = [
		`// values: the latest ${count} samples, newest last`,
		jsx('Sparkline', {
			values: expr('values'),
			min: fixed ? lo : undefined,
			max: fixed ? hi : undefined,
			threshold: useThreshold ? threshold : undefined,
			height: height === 40 ? undefined : height,
			label: 'Signal',
		}),
	].join('\n')

	return (
		<Example
			title="Playground"
			code={code}
			stage="block"
			controls={
				<>
					<NumberKnob label="Samples shown" value={count} onChange={setCount} min={10} max={240} step={5} />
					<ChoiceKnob label="Push every (ms)" options={SPEEDS} value={ms} onChange={setMs} />
					<ChoiceKnob label="range" options={RANGES} value={range} onChange={setRange} />
					{fixed && <NumberKnob label="min" value={lo} onChange={setLo} min={-2} max={0} step={0.1} />}
					{fixed && <NumberKnob label="max" value={hi} onChange={setHi} min={0} max={2} step={0.1} />}
					<BoolKnob label="threshold" value={useThreshold} onChange={setUseThreshold} />
					{useThreshold && <NumberKnob label="Threshold value" value={threshold} onChange={setThreshold} min={-1} max={1} step={0.05} />}
					<NumberKnob label="height" value={height} onChange={setHeight} min={20} max={160} step={4} />
					<BoolKnob label="Paused" value={paused} onChange={setPaused} />
				</>
			}
		>
			<Sparkline values={values.slice(-count)} min={fixed ? lo : undefined} max={fixed ? hi : undefined} threshold={useThreshold ? threshold : undefined} height={height} label="Signal" />
		</Example>
	)
}

const quiet = (t: number) => 0.12 + 0.05 * Math.sin(t * 0.8) + (Math.random() - 0.5) * 0.03

function SparklineRange() {
	const values = useRolling(quiet, 100, false, 120)
	return (
		<Example
			title="Auto range and fixed range"
			description="With no min or max, the line stretches to fit the data, so small noise looks large. Fix the range when the scale means something. The same samples feed both."
			code={[
				jsx('Sparkline', { values: expr('values'), label: 'Auto' }),
				jsx('Sparkline', { values: expr('values'), min: 0, max: 1, label: 'Fixed' }),
			].join('\n')}
			stage="block"
		>
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
				<Column caption="Auto (default)" style={{ alignItems: 'stretch' }}>
					<Sparkline values={values} label="Auto range" />
				</Column>
				<Column caption="min={0} max={1}" style={{ alignItems: 'stretch' }}>
					<Sparkline values={values} min={0} max={1} label="Fixed range" />
				</Column>
			</div>
		</Example>
	)
}

const loadSignal = (t: number) => 55 + 32 * Math.sin(t * 0.5) + 8 * Math.sin(t * 2.1) + (Math.random() - 0.5) * 4

function SparklineThreshold() {
	const values = useRolling(loadSignal, 100, false, 120)
	const latest = values[values.length - 1] ?? 0
	return (
		<Example
			title="Threshold line"
			description="A dashed line at a fixed value. It does not change the line color, so pair it with a Readout when crossing it matters. The line stays on the edge if the value is outside the range."
			code={[
				jsx('Sparkline', { values: expr('values'), min: 0, max: 100, threshold: 80, height: 56, label: 'Load' }),
				jsx('Readout', { label: 'Load', value: expr('latest.toFixed(0)'), unit: '%', tone: expr("latest > 80 ? 'danger' : 'ink'") }),
			].join('\n')}
			stage="block"
		>
			<div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
				<div style={{ flex: 1, minWidth: 0 }}>
					<Sparkline values={values} min={0} max={100} threshold={80} height={56} label="Load" />
				</div>
				<Readout label="Load" value={latest.toFixed(0)} unit="%" tone={latest > 80 ? 'danger' : 'ink'} />
			</div>
		</Example>
	)
}

function SparklineHeights() {
	const values = useRolling(signal, 100, false, 120)
	return (
		<Example
			title="Height"
			description="The width always fills the parent. height is in pixels, 40 by default."
			code={[
				jsx('Sparkline', { values: expr('values'), height: 24 }),
				jsx('Sparkline', { values: expr('values') }),
				jsx('Sparkline', { values: expr('values'), height: 80 }),
			].join('\n')}
			stage="block"
		>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
				<Sparkline values={values} min={-1} max={1} height={24} label="Small" />
				<Sparkline values={values} min={-1} max={1} label="Default" />
				<Sparkline values={values} min={-1} max={1} height={80} label="Large" />
			</div>
		</Example>
	)
}

function SparklinePage() {
	return (
		<>
			<SparklinePlayground />
			<SparklineRange />
			<SparklineThreshold />
			<SparklineHeights />
		</>
	)
}

// ---------------------------------------------------------------- AxisBar

const RANGE_KINDS = ['0..1', '-1..1'] as const
const ORIENTATIONS = ['horizontal', 'vertical'] as const
const THRESHOLDS = ['none', 'one', 'two'] as const
const FORMATS = ['default', 'percent', 'signed'] as const

const percent = (v: number) => `${Math.round(v * 100)}%`
const signed = (v: number) => (v > 0 ? '+' : '') + v.toFixed(2)

function AxisBarPlayground() {
	const [useGamepadKnob, setUseGamepad] = useState(false)
	const [mode, setMode] = useState<Mode>('Live')
	const [manual, setManual] = useState(0.4)
	const [paused, setPaused] = useState(false)
	const [rangeKind, setRangeKind] = useState<(typeof RANGE_KINDS)[number]>('-1..1')
	const [orientation, setOrientation] = useState<(typeof ORIENTATIONS)[number]>('horizontal')
	const [thresholds, setThresholds] = useState<(typeof THRESHOLDS)[number]>('two')
	const [format, setFormat] = useState<(typeof FORMATS)[number]>('default')
	const [label, setLabel] = useState('Boom')

	const bipolar = rangeKind === '-1..1'
	const t = useClock(mode === 'Live' && !paused)
	const pad = useGamepad(useGamepadKnob)
	const simulated = mode === 'Live' ? (bipolar ? Math.sin(t * 0.8) * 1.1 : 0.5 + 0.55 * Math.sin(t * 0.8)) : manual
	const value = pad.connected ? (bipolar ? (pad.axes[0] ?? 0) : (pad.analog[7] ?? 0)) : simulated

	const min = bipolar ? -1 : 0
	const threshold = thresholds === 'none' ? undefined : thresholds === 'one' ? 0.8 : bipolar ? [-0.8, 0.8] : [0.2, 0.8]
	const vertical = orientation === 'vertical'
	const size: CSSProperties = vertical ? { height: 200 } : { width: 320 }
	const fn = format === 'percent' ? percent : format === 'signed' ? signed : undefined
	const fnCode = format === 'percent' ? expr('(v) => Math.round(v * 100) + \'%\'') : format === 'signed' ? expr("(v) => (v > 0 ? '+' : '') + v.toFixed(2)") : undefined

	const code = jsx('AxisBar', {
		value: mode === 'Manual' && !useGamepadKnob ? manual : expr('value'),
		min: bipolar ? -1 : undefined,
		threshold: threshold === undefined ? undefined : Array.isArray(threshold) ? expr(`[${threshold.join(', ')}]`) : threshold,
		label: label || undefined,
		format: fnCode,
		orientation: vertical ? 'vertical' : undefined,
		style: expr(vertical ? '{ height: 200 }' : '{ width: 320 }'),
	})

	return (
		<Example
			title="Playground"
			code={code}
			height={vertical ? 280 : undefined}
			controls={
				<>
					<BoolKnob label="Use gamepad" value={useGamepadKnob} onChange={setUseGamepad} />
					<ChoiceKnob label="value" options={MODES} value={mode} onChange={setMode} />
					{mode === 'Manual' ? <NumberKnob label="Value" value={manual} onChange={setManual} min={min} max={1} step={0.01} /> : <BoolKnob label="Paused" value={paused} onChange={setPaused} />}
					<ChoiceKnob label="min / max" options={RANGE_KINDS} value={rangeKind} onChange={setRangeKind} />
					<ChoiceKnob label="orientation" options={ORIENTATIONS} value={orientation} onChange={setOrientation} />
					<ChoiceKnob label="threshold" options={THRESHOLDS} value={thresholds} onChange={setThresholds} />
					<ChoiceKnob label="format" options={FORMATS} value={format} onChange={setFormat} />
					<TextKnob label="label" value={label} onChange={setLabel} />
				</>
			}
		>
			<AxisBar value={value} min={bipolar ? -1 : undefined} threshold={threshold} label={label || undefined} format={fn} orientation={orientation} style={size} />
			<PadNotice enabled={useGamepadKnob} pad={pad} />
			{useGamepadKnob && pad.connected && <Note>{bipolar ? 'Left stick, horizontal.' : 'Right trigger.'}</Note>}
		</Example>
	)
}

function AxisBarRanges() {
	const t = useClock()
	const s = Math.sin(t * 0.9)
	return (
		<Example
			title="Unipolar and bipolar"
			description="The default range is 0 to 1 and the bar fills from the left. When min is below 0 and max is above it, the bar fills from the middle, and a thin mark shows zero."
			code={[
				jsx('AxisBar', { value: expr('trigger'), label: 'Trigger' }),
				jsx('AxisBar', { value: expr('stick'), min: -1, label: 'Stick X' }),
			].join('\n')}
			stage="column"
		>
			<AxisBar value={0.5 + 0.5 * s} label="Trigger" style={{ width: 'min(100%, 360px)' }} />
			<AxisBar value={s} min={-1} label="Stick X" style={{ width: 'min(100%, 360px)' }} />
		</Example>
	)
}

const CHANNELS = [
	{ label: 'Boom', bipolar: true, speed: 0.7, phase: 0 },
	{ label: 'Swing', bipolar: true, speed: 0.5, phase: 1.3 },
	{ label: 'Hoist', bipolar: true, speed: 0.9, phase: 2.6 },
	{ label: 'Aux', bipolar: true, speed: 0.4, phase: 4 },
	{ label: 'LT', bipolar: false, speed: 1.1, phase: 0.6 },
	{ label: 'RT', bipolar: false, speed: 0.8, phase: 3.2 },
]

function AxisBarMixer() {
	const [paused, setPaused] = useState(false)
	const t = useClock(!paused)
	return (
		<Example
			title="Vertical bars"
			description="Vertical bars fill from the bottom, or from the middle when the range is bipolar. The bar fills the height of its parent, so give it a height. A row of them reads like a mixer."
			code={[
				jsx('AxisBar', { value: expr('boom'), min: -1, label: 'Boom', orientation: 'vertical', style: expr('{ height: 200 }') }),
				jsx('AxisBar', { value: expr('trigger'), label: 'RT', orientation: 'vertical', style: expr('{ height: 200 }') }),
			].join('\n')}
			controls={<BoolKnob label="Paused" value={paused} onChange={setPaused} />}
		>
			<div style={{ display: 'flex', gap: 20, alignItems: 'stretch' }}>
				{CHANNELS.map((c) => {
					const s = Math.sin(t * c.speed + c.phase)
					return (
						<AxisBar
							key={c.label}
							value={c.bipolar ? s : 0.5 + 0.5 * s}
							min={c.bipolar ? -1 : undefined}
							label={c.label}
							orientation="vertical"
							style={{ height: 200, width: 52 }}
						/>
					)
				})}
			</div>
		</Example>
	)
}

function AxisBarThresholds() {
	const t = useClock()
	const s = Math.sin(t * 0.6) * 1.05
	return (
		<Example
			title="Thresholds"
			description="threshold takes one number or an array. Each one draws a red mark. They do not change the fill, so they work as limits, like a stick's travel stops or a rated load."
			code={[
				jsx('AxisBar', { value: expr('value'), min: -1, threshold: expr('[-0.8, 0.8]'), label: 'Swing' }),
				jsx('AxisBar', { value: expr('load'), threshold: 0.9, label: 'Load' }),
			].join('\n')}
			stage="column"
		>
			<AxisBar value={s} min={-1} threshold={[-0.8, 0.8]} label="Swing" style={{ width: 'min(100%, 360px)' }} />
			<AxisBar value={clamp(0.5 + 0.5 * s, 0, 1)} threshold={0.9} label="Load" style={{ width: 'min(100%, 360px)' }} />
		</Example>
	)
}

function AxisBarFormat() {
	const t = useClock()
	const s = Math.sin(t * 0.7)
	return (
		<Example
			title="Custom format"
			description="format turns the value into the text shown above the bar. It only changes the label, not the range. Use min and max in real units and format to match."
			code={[
				jsx('AxisBar', { value: expr('throttle'), label: 'Throttle', format: expr("(v) => Math.round(v * 100) + '%'") }),
				jsx('AxisBar', { value: expr('pressure'), max: 300, label: 'Pressure', format: expr('(v) => `${v.toFixed(0)} psi`') }),
				jsx('AxisBar', { value: expr('angle'), min: -90, max: 90, label: 'Boom angle', format: expr('(v) => `${v.toFixed(0)}°`') }),
			].join('\n')}
			stage="column"
		>
			<AxisBar value={0.5 + 0.5 * s} label="Throttle" format={percent} style={{ width: 'min(100%, 360px)' }} />
			<AxisBar value={150 + 140 * s} max={300} label="Pressure" format={(v) => `${v.toFixed(0)} psi`} style={{ width: 'min(100%, 360px)' }} />
			<AxisBar value={80 * s} min={-90} max={90} label="Boom angle" format={(v) => `${v.toFixed(0)}°`} style={{ width: 'min(100%, 360px)' }} />
		</Example>
	)
}

function AxisBarPage() {
	return (
		<>
			<AxisBarPlayground />
			<AxisBarRanges />
			<AxisBarMixer />
			<AxisBarThresholds />
			<AxisBarFormat />
		</>
	)
}

// ---------------------------------------------------------------- StickPad

function StickPadPlayground() {
	const [useGamepadKnob, setUseGamepad] = useState(false)
	const [mode, setMode] = useState<Mode>('Live')
	const [paused, setPaused] = useState(false)
	const [x, setX] = useState(0.4)
	const [y, setY] = useState(-0.3)
	const [deadzone, setDeadzone] = useState(0.2)
	const [size, setSize] = useState(160)
	const [invertY, setInvertY] = useState(false)
	const [showValues, setShowValues] = useState(true)
	const [label, setLabel] = useState('Left stick')

	const t = useClock(mode === 'Live' && !paused)
	const pad = useGamepad(useGamepadKnob)
	const sim = mode === 'Live' ? simStick(t) : { x, y }
	const pos = pad.connected ? { x: pad.axes[0] ?? 0, y: pad.axes[1] ?? 0 } : sim
	const live = mode === 'Live' || (useGamepadKnob && pad.connected)

	const code = jsx('StickPad', {
		x: live ? expr('stick.x') : x,
		y: live ? expr('stick.y') : y,
		deadzone: deadzone > 0 ? deadzone : undefined,
		size: size === 160 ? undefined : size,
		label: label || undefined,
		invertY,
		showValues: showValues ? undefined : expr('false'),
	})

	return (
		<Example
			title="Playground"
			code={code}
			controls={
				<>
					<BoolKnob label="Use gamepad" value={useGamepadKnob} onChange={setUseGamepad} />
					<ChoiceKnob label="x / y" options={MODES} value={mode} onChange={setMode} />
					{mode === 'Manual' ? (
						<>
							<NumberKnob label="x" value={x} onChange={setX} min={-1} max={1} step={0.01} />
							<NumberKnob label="y" value={y} onChange={setY} min={-1} max={1} step={0.01} />
						</>
					) : (
						<BoolKnob label="Paused" value={paused} onChange={setPaused} />
					)}
					<NumberKnob label="deadzone" value={deadzone} onChange={setDeadzone} min={0} max={1} step={0.01} />
					<NumberKnob label="size" value={size} onChange={setSize} min={80} max={280} step={4} />
					<BoolKnob label="invertY" value={invertY} onChange={setInvertY} />
					<BoolKnob label="showValues" value={showValues} onChange={setShowValues} />
					<TextKnob label="label" value={label} onChange={setLabel} />
				</>
			}
		>
			<StickPad x={pos.x} y={pos.y} deadzone={deadzone} size={size} label={label || undefined} invertY={invertY} showValues={showValues} />
			<PadNotice enabled={useGamepadKnob} pad={pad} />
		</Example>
	)
}

function StickPadController() {
	const [useGamepadKnob, setUseGamepad] = useState(false)
	const [deadzone, setDeadzone] = useState(0.15)
	const t = useClock()
	const pad = useGamepad(useGamepadKnob)
	const left = pad.connected ? { x: pad.axes[0] ?? 0, y: pad.axes[1] ?? 0 } : simStick(t)
	const right = pad.connected ? { x: pad.axes[2] ?? 0, y: pad.axes[3] ?? 0 } : simStick(t, 2.4)

	return (
		<Example
			title="Two sticks"
			description="Left stick is axes 0 and 1, right stick is axes 2 and 3. The dot turns grey while the stick is inside the deadzone, so a stick that rests off center is easy to spot."
			code={[
				jsx('StickPad', { label: 'Left', x: expr('left.x'), y: expr('left.y'), deadzone }),
				jsx('StickPad', { label: 'Right', x: expr('right.x'), y: expr('right.y'), deadzone }),
			].join('\n')}
			controls={
				<>
					<BoolKnob label="Use gamepad" value={useGamepadKnob} onChange={setUseGamepad} />
					<NumberKnob label="deadzone" value={deadzone} onChange={setDeadzone} min={0} max={0.5} step={0.01} />
				</>
			}
		>
			<div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
				<StickPad label="Left" x={left.x} y={left.y} deadzone={deadzone} />
				<StickPad label="Right" x={right.x} y={right.y} deadzone={deadzone} />
			</div>
			<PadNotice enabled={useGamepadKnob} pad={pad} />
		</Example>
	)
}

function StickPadDeadzone() {
	const t = useClock()
	const s = simStick(t, 1)
	return (
		<Example
			title="Deadzone"
			description="deadzone is a radius from 0 to 1. It draws a dashed ring, and the dot goes grey while the stick is inside it. The same input is fed to all three."
			code={[jsx('StickPad', { x: expr('x'), y: expr('y') }), jsx('StickPad', { x: expr('x'), y: expr('y'), deadzone: 0.2 }), jsx('StickPad', { x: expr('x'), y: expr('y'), deadzone: 0.5 })].join('\n')}
		>
			{[0, 0.2, 0.5].map((d) => (
				<Column key={d} caption={d === 0 ? 'none (default)' : `deadzone={${d}}`}>
					<StickPad x={s.x} y={s.y} deadzone={d} size={120} showValues={false} />
				</Column>
			))}
		</Example>
	)
}

function StickPadInvert() {
	const [x, setX] = useState(0.5)
	const [y, setY] = useState(0.7)
	return (
		<Example
			title="invertY"
			description="Positive y points down by default, which matches the Gamepad API where pushing a stick forward gives -1. Set invertY for a source where positive means up. The readout always shows the raw numbers."
			code={[jsx('StickPad', { x: expr('x'), y: expr('y') }), jsx('StickPad', { x: expr('x'), y: expr('y'), invertY: true })].join('\n')}
			controls={
				<>
					<NumberKnob label="x" value={x} onChange={setX} min={-1} max={1} step={0.01} />
					<NumberKnob label="y" value={y} onChange={setY} min={-1} max={1} step={0.01} />
				</>
			}
		>
			<Column caption="invertY off">
				<StickPad x={x} y={y} size={140} />
			</Column>
			<Column caption="invertY">
				<StickPad x={x} y={y} size={140} invertY />
			</Column>
		</Example>
	)
}

function StickPadSizes() {
	const t = useClock()
	const s = simStick(t, 3)
	return (
		<Example
			title="Size and values"
			description="size is the width and height in pixels. The numbers above the pad can be hidden with showValues, and the label is optional."
			code={[jsx('StickPad', { x: expr('x'), y: expr('y'), size: 96, showValues: expr('false') }), jsx('StickPad', { x: expr('x'), y: expr('y'), label: 'Aux' }), jsx('StickPad', { x: expr('x'), y: expr('y'), size: 220, label: 'Aux' })].join('\n')}
		>
			<StickPad x={s.x} y={s.y} size={96} showValues={false} />
			<StickPad x={s.x} y={s.y} label="Aux" />
			<StickPad x={s.x} y={s.y} size={220} label="Aux" />
		</Example>
	)
}

function StickPadPage() {
	return (
		<>
			<StickPadPlayground />
			<StickPadController />
			<StickPadDeadzone />
			<StickPadInvert />
			<StickPadSizes />
		</>
	)
}

// ---------------------------------------------------------------- ButtonLight

const BUTTON_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT']

function ButtonLightPlayground() {
	const [useGamepadKnob, setUseGamepad] = useState(false)
	const [index, setIndex] = useState(0)
	const [mode, setMode] = useState<Mode>('Live')
	const [manual, setManual] = useState(true)
	const [paused, setPaused] = useState(false)
	const [label, setLabel] = useState('Horn')

	const t = useClock(mode === 'Live' && !paused, 20)
	const pad = useGamepad(useGamepadKnob)
	const simulated = mode === 'Live' ? Math.sin(t * 2.4) > 0.3 : manual
	const pressed = pad.connected ? (pad.pressed[index] ?? false) : simulated
	const live = mode === 'Live' || (useGamepadKnob && pad.connected)

	return (
		<Example
			title="Playground"
			code={jsx('ButtonLight', { label: label || 'Horn', pressed: live ? expr('pressed') : expr(String(manual)) })}
			controls={
				<>
					<BoolKnob label="Use gamepad" value={useGamepadKnob} onChange={setUseGamepad} />
					{useGamepadKnob && <NumberKnob label="Button index" value={index} onChange={setIndex} min={0} max={15} />}
					<ChoiceKnob label="pressed" options={MODES} value={mode} onChange={setMode} />
					{mode === 'Manual' ? <BoolKnob label="Pressed" value={manual} onChange={setManual} /> : <BoolKnob label="Paused" value={paused} onChange={setPaused} />}
					<TextKnob label="label" value={label} onChange={setLabel} />
				</>
			}
		>
			<ButtonLight label={label || 'Horn'} pressed={pressed} />
			<PadNotice enabled={useGamepadKnob} pad={pad} />
		</Example>
	)
}

function ButtonLightRow() {
	const [useGamepadKnob, setUseGamepad] = useState(false)
	const t = useClock(true, 20)
	const pad = useGamepad(useGamepadKnob)

	return (
		<Example
			title="A row of buttons"
			description="Each light follows one button. The lit state turns on at once and fades out, so a quick tap is still visible. With a gamepad, buttons 0 to 7 map to A, B, X, Y, LB, RB, LT and RT on a standard layout."
			code={['{pad.buttons.map((b, i) => (', '\t' + jsx('ButtonLight', { key: expr('i'), label: expr('NAMES[i]'), pressed: expr('b.pressed') }), '))}'].join('\n')}
			controls={<BoolKnob label="Use gamepad" value={useGamepadKnob} onChange={setUseGamepad} />}
		>
			<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
				{BUTTON_NAMES.map((name, i) => (
					<ButtonLight key={name} label={name} pressed={pad.connected ? (pad.pressed[i] ?? false) : Math.sin(t * (0.8 + i * 0.37) + i * 2.1) > 0.75} />
				))}
			</div>
			<PadNotice enabled={useGamepadKnob} pad={pad} />
		</Example>
	)
}

const HOLD_KEYS = [
	{ code: 'KeyZ', label: 'Z' },
	{ code: 'KeyX', label: 'X' },
	{ code: 'KeyC', label: 'C' },
]

function isTyping(target: EventTarget | null): boolean {
	return target instanceof HTMLElement && (target.isContentEditable || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
}

function ButtonLightHold() {
	const [held, setHeld] = useState(false)
	const [keys, setKeys] = useState<Record<string, boolean>>({})

	useEffect(() => {
		const set = (code: string, down: boolean) => setKeys((k) => (k[code] === down ? k : { ...k, [code]: down }))
		const known = (code: string) => HOLD_KEYS.some((k) => k.code === code)
		const onDown = (e: KeyboardEvent) => {
			if (known(e.code) && !isTyping(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) set(e.code, true)
		}
		const onUp = (e: KeyboardEvent) => {
			if (known(e.code)) set(e.code, false)
		}
		const reset = () => setKeys({})
		window.addEventListener('keydown', onDown)
		window.addEventListener('keyup', onUp)
		window.addEventListener('blur', reset)
		return () => {
			window.removeEventListener('keydown', onDown)
			window.removeEventListener('keyup', onUp)
			window.removeEventListener('blur', reset)
		}
	}, [])

	const padStyle: CSSProperties = {
		padding: '28px 40px',
		border: '1px dashed var(--jig-line)',
		borderRadius: 'var(--jig-radius-md)',
		background: 'var(--jig-fill-soft)',
		color: 'var(--jig-ink)',
		font: 'inherit',
		cursor: 'pointer',
		userSelect: 'none',
		touchAction: 'none',
	}
	const down = (e: PointerEvent<HTMLButtonElement>) => {
		e.currentTarget.setPointerCapture(e.pointerId)
		setHeld(true)
	}

	return (
		<Example
			title="Lit while held"
			description="Hold the pad with the mouse or touch, or hold the Z, X and C keys. The light follows the real state, so it goes off on release, on focus loss and when the page unmounts."
			code={[
				'const [held, setHeld] = useState(false)',
				'',
				'<button',
				'\tonPointerDown={() => setHeld(true)}',
				'\tonPointerUp={() => setHeld(false)}',
				'\tonPointerCancel={() => setHeld(false)}',
				'>',
				'\tHold',
				'</button>',
				jsx('ButtonLight', { label: 'Held', pressed: expr('held') }),
			].join('\n')}
		>
			<div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
				<Column caption="Hold with the pointer">
					<button
						type="button"
						style={padStyle}
						onPointerDown={down}
						onPointerUp={() => setHeld(false)}
						onPointerCancel={() => setHeld(false)}
						onLostPointerCapture={() => setHeld(false)}
						onKeyDown={(e) => {
							if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) setHeld(true)
						}}
						onKeyUp={() => setHeld(false)}
						onBlur={() => setHeld(false)}
					>
						Hold me
					</button>
					<ButtonLight label="Held" pressed={held} />
				</Column>
				<Column caption="Hold Z, X or C">
					<div style={{ display: 'flex', gap: 8 }}>
						{HOLD_KEYS.map((k) => (
							<ButtonLight key={k.code} label={k.label} pressed={keys[k.code] === true} />
						))}
					</div>
				</Column>
			</div>
		</Example>
	)
}

function ButtonLightPage() {
	return (
		<>
			<ButtonLightPlayground />
			<ButtonLightRow />
			<ButtonLightHold />
		</>
	)
}

// ---------------------------------------------------------------- LogList

const CAP = 300

const MESSAGES: { tone: NonNullable<LogEntry['tone']>; text: string }[] = [
	{ tone: 'info', text: 'Heartbeat ok' },
	{ tone: 'info', text: 'Calibration loaded' },
	{ tone: 'info', text: 'Button A pressed' },
	{ tone: 'info', text: 'Button A released' },
	{ tone: 'info', text: 'Left stick centered' },
	{ tone: 'info', text: 'Link RSSI -58 dBm' },
	{ tone: 'warn', text: 'Left stick near deadzone edge' },
	{ tone: 'warn', text: 'Battery below 30%' },
	{ tone: 'error', text: 'Packet checksum mismatch' },
	{ tone: 'error', text: 'Lost link, retrying' },
]

const pad2 = (n: number) => String(n).padStart(2, '0')
function stamp(): string {
	const d = new Date()
	return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}`
}

function pickMessage() {
	const r = Math.random()
	const pool = MESSAGES.filter((m) => m.tone === (r < 0.7 ? 'info' : r < 0.9 ? 'warn' : 'error'))
	return pool[Math.floor(Math.random() * pool.length)] ?? { tone: 'info' as const, text: 'Heartbeat ok' }
}

/** Appends a random entry every `ms` (never while null). Keeps the newest CAP entries. */
function useLogFeed(ms: number | null) {
	const nextId = useRef(1)
	const [entries, setEntries] = useState<LogEntry[]>([])
	const add = () => {
		const m = pickMessage()
		const entry: LogEntry = { id: nextId.current++, time: stamp(), text: m.text, tone: m.tone }
		setEntries((prev) => [...prev, entry].slice(-CAP))
	}
	useInterval(add, ms)
	return { entries, add, clear: () => setEntries([]) }
}

const LOG_SPEEDS = [250, 500, 1000, 2000] as const

function LogListPlayground() {
	const [ms, setMs] = useState<(typeof LOG_SPEEDS)[number]>(500)
	const [paused, setPaused] = useState(false)
	const [follow, setFollow] = useState(true)
	const [showTime, setShowTime] = useState(true)
	const [empty, setEmpty] = useState('Nothing yet')
	const [height, setHeight] = useState(240)
	const feed = useLogFeed(paused ? null : ms)
	const entries = showTime ? feed.entries : feed.entries.map((e) => ({ ...e, time: undefined }))

	const code = [
		jsx('div', { style: expr(`{ height: ${height} }`) }, jsx('LogList', { entries: expr('entries'), follow: follow ? undefined : expr('false'), empty: empty === 'Nothing yet' ? undefined : empty, 'aria-label': 'Controller log' })),
	].join('\n')

	return (
		<Example
			title="Playground"
			code={code}
			stage="block"
			controls={
				<>
					<BoolKnob label="follow" value={follow} onChange={setFollow} />
					<ChoiceKnob label="New entry every (ms)" options={LOG_SPEEDS} value={ms} onChange={setMs} />
					<BoolKnob label="Paused" value={paused} onChange={setPaused} />
					<BoolKnob label="Time stamps" value={showTime} onChange={setShowTime} />
					<TextKnob label="empty" value={empty} onChange={setEmpty} />
					<NumberKnob label="Height (px)" value={height} onChange={setHeight} min={120} max={400} step={20} />
					<div style={{ display: 'flex', gap: 8 }}>
						<Pill variant="secondary" onClick={feed.add}>
							Add entry
						</Pill>
						<Pill variant="secondary" onClick={feed.clear}>
							Clear
						</Pill>
					</div>
				</>
			}
		>
			<div style={{ height }}>
				<LogList entries={entries} follow={follow} empty={empty} aria-label="Controller log" />
			</div>
			<Note>
				{feed.entries.length} of {CAP} entries kept.
			</Note>
		</Example>
	)
}

function LogListFollow() {
	const [paused, setPaused] = useState(false)
	const feed = useLogFeed(paused ? null : 400)
	return (
		<Example
			title="Follow and Jump to latest"
			description="With follow on (the default) the list stays on the newest entry. Scroll up and it stops following, and a Jump to latest pill appears. With follow off, the list never moves by itself and the pill never shows. Scroll the left list up to see it."
			code={[jsx('LogList', { entries: expr('entries') }), jsx('LogList', { entries: expr('entries'), follow: expr('false') })].join('\n')}
			stage="block"
			controls={<BoolKnob label="Paused" value={paused} onChange={setPaused} />}
		>
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
				<Column caption="follow (default)" style={{ alignItems: 'stretch' }}>
					<div style={{ height: 200 }}>
						<LogList entries={feed.entries} aria-label="Following log" />
					</div>
				</Column>
				<Column caption="follow={false}" style={{ alignItems: 'stretch' }}>
					<div style={{ height: 200 }}>
						<LogList entries={feed.entries} follow={false} aria-label="Not following log" />
					</div>
				</Column>
			</div>
		</Example>
	)
}

const SAMPLE: LogEntry[] = [
	{ id: 1, time: '12:00:01.120', text: 'Connected to Crane Controller' },
	{ id: 2, time: '12:00:01.480', text: 'Calibration loaded, 6 axes' },
	{ id: 3, time: '12:00:07.903', text: 'Battery below 30%', tone: 'warn' },
	{ id: 4, time: '12:00:12.350', text: 'Lost link, retrying', tone: 'error' },
	{ id: 5, time: '12:00:14.011', text: 'Link restored' },
]

function LogListTones() {
	return (
		<Example
			title="Tones and time stamps"
			description="tone colors the text: info (default), warn or error. time is optional and can be any node. It is muted and does not wrap. Long text wraps."
			code={jsx('LogList', { entries: expr('[{ id: 1, time: \'12:00:07.903\', text: \'Battery below 30%\', tone: \'warn\' }]') })}
			stage="block"
		>
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
				<Column caption="With time" style={{ alignItems: 'stretch' }}>
					<div style={{ height: 170 }}>
						<LogList entries={SAMPLE} aria-label="Sample log" />
					</div>
				</Column>
				<Column caption="Without time" style={{ alignItems: 'stretch' }}>
					<div style={{ height: 170 }}>
						<LogList entries={SAMPLE.map((e) => ({ ...e, time: undefined }))} aria-label="Sample log without time" />
					</div>
				</Column>
			</div>
		</Example>
	)
}

function LogListEmpty() {
	return (
		<Example
			title="Empty state"
			description="Shown while entries is empty. A string or any node."
			code={[jsx('LogList', { entries: expr('[]') }), jsx('LogList', { entries: expr('[]'), empty: 'Waiting for the controller...' })].join('\n')}
			stage="block"
		>
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
				<Column caption="Default" style={{ alignItems: 'stretch' }}>
					<div style={{ height: 90 }}>
						<LogList entries={[]} aria-label="Empty log" />
					</div>
				</Column>
				<Column caption="Custom" style={{ alignItems: 'stretch' }}>
					<div style={{ height: 90 }}>
						<LogList entries={[]} empty="Waiting for the controller..." aria-label="Waiting log" />
					</div>
				</Column>
			</div>
		</Example>
	)
}

function LogListPage() {
	return (
		<>
			<LogListPlayground />
			<LogListFollow />
			<LogListTones />
			<LogListEmpty />
			<Note>
				LogList renders every entry you pass, so trim the array yourself. These demos keep the newest {CAP}.
			</Note>
		</>
	)
}

// ---------------------------------------------------------------- registry

export const live: Demo[] = [
	{
		id: 'readout',
		name: 'Readout',
		group: 'Live data',
		summary: 'One large number with a label, a unit and a hint.',
		Page: ReadoutPage,
		props: [
			{ name: 'label', type: 'ReactNode', description: 'Small muted text above the value.' },
			{ name: 'value', type: 'ReactNode', description: 'The number or text to show. Required.' },
			{ name: 'unit', type: 'ReactNode', description: 'Smaller muted text after the value.' },
			{ name: 'hint', type: 'ReactNode', description: 'Small muted text below the value.' },
			{ name: 'tone', type: "'ink' | 'warn' | 'danger'", default: "'ink'", description: 'Color of the value.' },
		],
		propsNote: 'Also takes <div> props (except children) and ref.',
	},
	{
		id: 'sparkline',
		name: 'Sparkline',
		group: 'Live data',
		summary: 'A line of recent values that fills its width.',
		Page: SparklinePage,
		props: [
			{ name: 'values', type: 'number[]', description: 'The samples, oldest first. Needs two or more to draw a line. Required.' },
			{ name: 'min', type: 'number', default: 'lowest value', description: 'Bottom of the range. Leave out for auto.' },
			{ name: 'max', type: 'number', default: 'highest value', description: 'Top of the range. Leave out for auto.' },
			{ name: 'threshold', type: 'number', description: 'Draws a dashed horizontal line at this value.' },
			{ name: 'height', type: 'number', default: '40', description: 'Height in pixels.' },
			{ name: 'label', type: 'string', description: 'Accessible name, set as aria-label.' },
		],
		propsNote: 'Also takes <svg> props (except children) and ref. A style prop is merged after height.',
	},
	{
		id: 'axis-bar',
		name: 'AxisBar',
		group: 'Live data',
		summary: 'A bar for one axis. It fills from the middle when the range is bipolar.',
		Page: AxisBarPage,
		props: [
			{ name: 'value', type: 'number', description: 'Current value. Clamped to the range for drawing. Required.' },
			{ name: 'min', type: 'number', default: '0', description: 'Value at the start of the bar. Below 0 with max above 0 makes the bar bipolar.' },
			{ name: 'max', type: 'number', default: '1', description: 'Value at the end of the bar.' },
			{ name: 'threshold', type: 'number | number[]', description: 'One or more marks drawn at these values.' },
			{ name: 'label', type: 'ReactNode', description: 'Muted text beside the value.' },
			{ name: 'format', type: '(value: number) => ReactNode', default: 'v.toFixed(2)', description: 'Text shown for the value.' },
			{ name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Vertical bars fill the height of their parent, so give it one.' },
		],
		propsNote: 'Also takes <div> props (except children) and ref. The bar itself has role="meter".',
	},
	{
		id: 'stick-pad',
		name: 'StickPad',
		group: 'Live data',
		summary: 'The position of a stick, with its deadzone ring.',
		Page: StickPadPage,
		props: [
			{ name: 'x', type: 'number', description: 'Horizontal position, -1 to 1. Required.' },
			{ name: 'y', type: 'number', description: 'Vertical position, -1 to 1. Positive is down, as in the Gamepad API. Required.' },
			{ name: 'deadzone', type: 'number', default: '0', description: 'Radius of the deadzone ring, 0 to 1. The dot turns grey inside it. No ring when 0.' },
			{ name: 'size', type: 'number', default: '160', description: 'Width and height of the pad in pixels.' },
			{ name: 'label', type: 'ReactNode', description: 'Muted text above the pad.' },
			{ name: 'invertY', type: 'boolean', default: 'false', description: 'Draw positive y as up.' },
			{ name: 'showValues', type: 'boolean', default: 'true', description: 'Show the x, y numbers above the pad.' },
		],
		propsNote: 'Also takes <div> props (except children) and ref.',
	},
	{
		id: 'button-light',
		name: 'ButtonLight',
		group: 'Live data',
		summary: 'A small label that lights up while a button is held.',
		Page: ButtonLightPage,
		props: [
			{ name: 'label', type: 'ReactNode', description: 'Text on the light. Required.' },
			{ name: 'pressed', type: 'boolean', description: 'Lit when true. Also set as data-pressed. Required.' },
		],
		propsNote: 'Also takes <span> props (except children) and ref.',
	},
	{
		id: 'log-list',
		name: 'LogList',
		group: 'Live data',
		summary: 'A scrolling log that follows the newest entry.',
		imports: "import { LogList, type LogEntry } from 'jig-ui'",
		Page: LogListPage,
		props: [
			{ name: 'entries', type: 'LogEntry[]', description: 'Rows to show, oldest first. Each is { id, time?, text, tone? }, with id unique and tone one of info, warn or error. Required.' },
			{ name: 'follow', type: 'boolean', default: 'true', description: 'Stay on the newest entry until the user scrolls up, then offer Jump to latest.' },
			{ name: 'empty', type: 'ReactNode', default: "'Nothing yet'", description: 'Shown while entries is empty.' },
		],
		propsNote: 'Also takes className, set on the outer wrapper, and aria-label, set on the scrolling area. Nothing else passes through, and there is no ref. Give the list a height, for example by wrapping it in a div with one.',
	},
]
