import { useEffect, useMemo, useState } from 'react'
import { TogglePill } from '../src'
import { containers } from './demos/containers'
import { controls } from './demos/controls'
import { foundations } from './demos/foundations'
import { hooks } from './demos/hooks'
import { live } from './demos/live'
import { overlays } from './demos/overlays'
import { CodeBlock, GROUPS, PropsTable, type Demo } from './kit'

const DEMOS: Demo[] = [...foundations, ...controls, ...containers, ...overlays, ...live, ...hooks]
const ORDERED: Demo[] = GROUPS.flatMap((g) => DEMOS.filter((d) => d.group === g))

function useRoute() {
	const read = () => decodeURIComponent(window.location.hash.replace(/^#\/?/, ''))
	const [route, setRoute] = useState(read)
	useEffect(() => {
		const onHash = () => {
			setRoute(read())
			window.scrollTo(0, 0)
		}
		window.addEventListener('hashchange', onHash)
		return () => window.removeEventListener('hashchange', onHash)
	}, [])
	return route
}

export function App() {
	const route = useRoute()
	const [query, setQuery] = useState('')
	const [display, setDisplay] = useState(false)
	const demo = ORDERED.find((d) => d.id === route)

	useEffect(() => {
		// On <body>, so modals and toasts (portaled there) scale too.
		document.body.classList.toggle('jig-display', display)
	}, [display])

	useEffect(() => {
		document.title = demo ? `${demo.name} · Jig UI` : 'Jig UI Playground'
	}, [demo])

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase()
		return q ? ORDERED.filter((d) => d.name.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q)) : ORDERED
	}, [query])

	return (
		<div className="jig-root pg-app">
			<aside className="pg-sidebar">
				<a className="pg-brand" href="#/">
					Jig UI <span className="pg-version">0.1.0</span>
				</a>
				<input className="pg-input pg-search" type="search" placeholder="Search" aria-label="Search components" value={query} onChange={(e) => setQuery(e.currentTarget.value)} />
				<nav className="pg-nav" aria-label="Components">
					{GROUPS.map((group) => {
						const items = filtered.filter((d) => d.group === group)
						if (items.length === 0) return null
						return (
							<div key={group} className="pg-nav-group">
								<div className="pg-nav-heading">{group}</div>
								{items.map((d) => (
									<a key={d.id} href={`#/${d.id}`} className={d.id === route ? 'pg-nav-link pg-nav-current' : 'pg-nav-link'} aria-current={d.id === route ? 'page' : undefined}>
										{d.name}
									</a>
								))}
							</div>
						)
					})}
					{filtered.length === 0 && <div className="pg-dim pg-nav-empty">No matches</div>}
				</nav>
				<div className="pg-sidebar-foot">
					<TogglePill label="Display scale" on={display} onChange={setDisplay} title="Adds jig-display to <body>" />
				</div>
			</aside>
			<main className="pg-main">{demo ? <DemoPage key={demo.id} demo={demo} /> : <Overview />}</main>
		</div>
	)
}

function DemoPage({ demo }: { demo: Demo }) {
	const at = ORDERED.indexOf(demo)
	const prev = ORDERED[at - 1]
	const next = ORDERED[at + 1]
	const { Page } = demo

	return (
		<article className="pg-page">
			<div className="pg-eyebrow">{demo.group}</div>
			<h1 className="pg-title">{demo.name}</h1>
			<p className="pg-lead">{demo.summary}</p>
			<CodeBlock code={demo.imports ?? `import { ${demo.name} } from 'jig-ui'`} />
			<Page />
			{demo.props && <PropsTable rows={demo.props} note={demo.propsNote} />}
			<nav className="pg-pager" aria-label="Pages">
				{prev ? (
					<a href={`#/${prev.id}`}>
						<span className="pg-dim">Previous</span>
						{prev.name}
					</a>
				) : (
					<span />
				)}
				{next && (
					<a href={`#/${next.id}`} className="pg-pager-next">
						<span className="pg-dim">Next</span>
						{next.name}
					</a>
				)}
			</nav>
		</article>
	)
}

function Overview() {
	return (
		<article className="pg-page">
			<h1 className="pg-title">Jig UI</h1>
			<p className="pg-lead">
				A small React component library: ink on white, pill buttons, soft motion, Figtree. Every page here is live: change the knobs and copy the code.
			</p>
			{GROUPS.map((group) => {
				const items = ORDERED.filter((d) => d.group === group)
				if (items.length === 0) return null
				return (
					<section key={group} className="pg-overview-group">
						<h2 className="pg-overview-heading">{group}</h2>
						<div className="pg-cards">
							{items.map((d) => (
								<a key={d.id} href={`#/${d.id}`} className="pg-card">
									<span className="pg-card-name">{d.name}</span>
									<span className="pg-card-text">{d.summary}</span>
								</a>
							))}
						</div>
					</section>
				)
			})}
		</article>
	)
}
