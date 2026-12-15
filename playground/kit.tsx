// The shared building blocks of the playground. Demo files import from here and from '../../src'.
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { SegmentedControl, Slider, Switch, useToast } from '../src'

// ---------------------------------------------------------------- registry

export type DemoGroup = 'Foundations' | 'Controls' | 'Containers' | 'Overlays' | 'Live data' | 'Hooks'

export const GROUPS: DemoGroup[] = ['Foundations', 'Controls', 'Containers', 'Overlays', 'Live data', 'Hooks']

export type PropRow = {
	name: string
	type: string
	default?: string
	description?: ReactNode
}

export type Demo = {
	/** URL slug, unique across the playground: `#/pill`. */
	id: string
	/** Sidebar and page title, usually the export name. */
	name: string
	group: DemoGroup
	/** One sentence under the title and on the overview. */
	summary: string
	/** Shown at the top of the page. Defaults to `import { <name> } from 'jig-ui'`. */
	imports?: string
	/** The page body: one or more <Example> blocks. A component, so it can use hooks. */
	Page: ComponentType
	/** Rendered as a table under the examples. */
	props?: PropRow[]
	/** A short note under the props table, e.g. "Also passes through <button> props and ref." */
	propsNote?: ReactNode
}

// ---------------------------------------------------------------- page blocks

export type ExampleProps = {
	title?: ReactNode
	description?: ReactNode
	/** Shown under the stage with a Copy button. Build it with `jsx()` so it follows the knobs. */
	code?: string
	/** Knobs, shown beside the stage. Wrap them in nothing: Example lays them out. */
	controls?: ReactNode
	/**
	 * How the stage lays out its children.
	 * `center`: a centered, wrapping row (default). `start`: a left-aligned, wrapping row.
	 * `column`: a left-aligned column. `block`: plain block flow, full width.
	 */
	stage?: 'center' | 'start' | 'column' | 'block'
	/** Minimum stage height in px. The stage is position: relative, so StatusScreen cover="parent" fits it. */
	height?: number
	children: ReactNode
}

export function Example({ title, description, code, controls, stage = 'center', height, children }: ExampleProps) {
	return (
		<section className="pg-example">
			{title !== undefined && <h3 className="pg-example-title">{title}</h3>}
			{description !== undefined && <p className="pg-example-text">{description}</p>}
			<div className="pg-example-box">
				<div className={controls ? 'pg-example-body pg-has-controls' : 'pg-example-body'}>
					<div className={`pg-stage pg-stage-${stage}`} style={height ? { minHeight: height } : undefined}>
						{children}
					</div>
					{controls && <div className="pg-controls">{controls}</div>}
				</div>
				{code !== undefined && <CodeBlock code={code} />}
			</div>
		</section>
	)
}

export function CodeBlock({ code }: { code: string }) {
	const toast = useToast()
	return (
		<div className="pg-code">
			<pre>
				<code>{code}</code>
			</pre>
			<button
				type="button"
				className="pg-copy"
				onClick={() => {
					void navigator.clipboard?.writeText(code).then(
						() => toast('Copied'),
						() => toast('Could not copy'),
					)
				}}
			>
				Copy
			</button>
		</div>
	)
}

/** Plain prose on a page, between examples. */
export function Note({ children }: { children: ReactNode }) {
	return <p className="pg-note">{children}</p>
}

export function PropsTable({ rows, note }: { rows: PropRow[]; note?: ReactNode }) {
	return (
		<section className="pg-props">
			<h3 className="pg-example-title">Props</h3>
			<div className="pg-table-wrap">
				<table className="pg-table">
					<thead>
						<tr>
							<th>Prop</th>
							<th>Type</th>
							<th>Default</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr key={row.name}>
								<td><code>{row.name}</code></td>
								<td><code className="pg-type">{row.type}</code></td>
								<td>{row.default !== undefined ? <code>{row.default}</code> : <span className="pg-dim">-</span>}</td>
								<td>{row.description}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{note !== undefined && <p className="pg-note">{note}</p>}
		</section>
	)
}

// ---------------------------------------------------------------- knobs

function Knob({ label, children }: { label: ReactNode; children: ReactNode }) {
	return (
		<div className="pg-knob">
			<span className="pg-knob-label">{label}</span>
			<div className="pg-knob-control">{children}</div>
		</div>
	)
}

export function BoolKnob({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
	return (
		<Knob label={label}>
			<Switch on={value} onChange={onChange} label={label} />
		</Knob>
	)
}

export function ChoiceKnob<T extends string | number>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (value: T) => void }) {
	return (
		<Knob label={label}>
			<SegmentedControl className="pg-knob-segmented" aria-label={label} options={options.map((o) => ({ value: o, label: String(o) }))} value={value} onChange={onChange} />
		</Knob>
	)
}

export function NumberKnob({ label, value, onChange, min = 0, max = 100, step = 1 }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number }) {
	const decimals = step < 1 ? Math.min(3, String(step).split('.')[1]?.length ?? 2) : 0
	return (
		<div className="pg-knob pg-knob-wide">
			<Slider label={label} value={value} onChange={onChange} min={min} max={max} step={step} format={(v) => v.toFixed(decimals)} />
		</div>
	)
}

export function TextKnob({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
	return (
		<label className="pg-knob pg-knob-wide">
			<span className="pg-knob-label">{label}</span>
			<input className="pg-input" value={value} onChange={(e) => onChange(e.currentTarget.value)} />
		</label>
	)
}

// ---------------------------------------------------------------- code snippets

const RAW = Symbol('raw')
export type Expr = { [RAW]: string }

/** A JSX expression for `jsx()`, printed as `{code}`: `expr('setOn')`, `expr('[0.2, 0.8]')`. */
export const expr = (code: string): Expr => ({ [RAW]: code })

const isExpr = (v: unknown): v is Expr => typeof v === 'object' && v !== null && RAW in v

/**
 * Prints a JSX element for a code snippet. Leave a prop out (or pass undefined / false) to omit it,
 * so pass only the props that differ from their defaults.
 *   jsx('Pill', { variant: 'secondary', disabled: true }, 'Connect')
 *   -> <Pill variant="secondary" disabled>Connect</Pill>
 * `children` may be a string (printed as is, multi-line is indented) or omitted for a self-closing tag.
 */
export function jsx(name: string, props: Record<string, unknown> = {}, children?: string): string {
	const attrs: string[] = []
	for (const [key, v] of Object.entries(props)) {
		if (v === undefined || v === false || v === null) continue
		if (v === true) attrs.push(key)
		else if (typeof v === 'string') attrs.push(`${key}=${JSON.stringify(v)}`)
		else if (isExpr(v)) attrs.push(`${key}={${v[RAW]}}`)
		else attrs.push(`${key}={${JSON.stringify(v)}}`)
	}
	const oneLine = attrs.length ? ` ${attrs.join(' ')}` : ''
	const open = oneLine.length + name.length > 64 ? `\n${attrs.map((a) => `\t${a}`).join('\n')}\n` : oneLine
	if (children === undefined || children === '') return `<${name}${open}${open.endsWith('\n') ? '' : ' '}/>`
	if (!children.includes('\n') && !open.endsWith('\n') && children.length < 48) return `<${name}${open}>${children}</${name}>`
	return `<${name}${open}>\n${children.split('\n').map((l) => `\t${l}`).join('\n')}\n</${name}>`
}

// ---------------------------------------------------------------- live helpers

/** Calls `fn` every `ms`, or never while `ms` is null. Always calls the latest `fn`. */
export function useInterval(fn: () => void, ms: number | null) {
	const latest = useRef(fn)
	useEffect(() => {
		latest.current = fn
	})
	useEffect(() => {
		if (ms === null) return
		const timer = window.setInterval(() => latest.current(), ms)
		return () => clearInterval(timer)
	}, [ms])
}

/** Calls `fn(seconds since start)` every animation frame while `enabled`. */
export function useAnimationFrame(fn: (seconds: number) => void, enabled = true) {
	const latest = useRef(fn)
	useEffect(() => {
		latest.current = fn
	})
	useEffect(() => {
		if (!enabled) return
		let frame = 0
		const start = performance.now()
		const tick = (now: number) => {
			latest.current((now - start) / 1000)
			frame = requestAnimationFrame(tick)
		}
		frame = requestAnimationFrame(tick)
		return () => cancelAnimationFrame(frame)
	}, [enabled])
}

/** State that follows a value from an animation frame, throttled to `fps` renders a second. */
export function useLive<T>(initial: T, sample: (seconds: number) => T, enabled = true, fps = 30): T {
	const [value, setValue] = useState(initial)
	const last = useRef(-Infinity)
	useAnimationFrame((t) => {
		if (t >= last.current && t - last.current < 1 / fps) return
		last.current = t
		setValue(sample(t))
	}, enabled)
	return value
}
