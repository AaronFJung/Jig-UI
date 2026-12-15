# Jig UI

A small React component library: ink on white, pill buttons, soft motion, Figtree.

> Private and early. Names and props may change between versions.

For Vite and React 19 apps. It ships TypeScript and CSS source, and your app's Vite compiles it, so there is no build step.

## Install

From GitHub, pinned to a tag:

```json
"dependencies": {
	"jig-ui": "github:<user>/Jig-UI#v0.1.0"
}
```

While working on Jig UI and an app at the same time, point at the local folder instead:

```json
"jig-ui": "file:../Jig-UI"
```

## Use

```tsx
import { Chip, Panel, Pill, ToastProvider } from 'jig-ui'

export function App() {
	return (
		<ToastProvider>
			<div className="jig-root">
				<Panel title="Controller" actions={<Pill>Connect</Pill>}>
					<Chip>1.2 ms</Chip>
				</Panel>
			</div>
		</ToastProvider>
	)
}
```

Importing anything from `jig-ui` loads the tokens and the Figtree font.

### Classes

| Class | What it does |
|---|---|
| `jig-root` | Font, text color and background. Put it on your app's outer element. |
| `jig-display` | Larger text that scales with the window. Put it on any element. Modals and toasts render into `<body>`, so put it on `<body>` to reach them too. |
| `jig-chevron` | On a chevron icon inside a `Pill`, evens out the space next to the label. |
| `jig-fade`, `jig-fade-out` | A quick opacity fade. `useFadeSwap` hands these out. |

## Tokens

Every token is a CSS variable. Use them in your own styles, or override them on `:root` or any element.

### Color

| Token | Value | Used for |
|---|---|---|
| `--jig-ink` | `#1b1b1f` | Text, dark pills, fills |
| `--jig-paper` | `#fff` | Background, text on ink |
| `--jig-muted` | `#6b6b73` | Hints, labels |
| `--jig-line` | `#e4e4e8` | Borders |
| `--jig-fill` | `#e9e9ee` | Secondary pills, tracks |
| `--jig-fill-soft` | `#f1f1f3` | Tiles, list options, logs |
| `--jig-ink-dim` | `rgba(255, 255, 255, 0.65)` | Quieter text on ink |
| `--jig-paper-glass` | `rgba(255, 255, 255, 0.85)` | Chips over pictures |
| `--jig-scrim` | `rgba(27, 27, 31, 0.35)` | Behind a modal |
| `--jig-warn` | `#a35f00` | Warnings |
| `--jig-danger` | `#c4372d` | Errors, threshold marks |

### Shape

| Token | Value |
|---|---|
| `--jig-radius-pill` | `999px` |
| `--jig-radius-lg` | `18px` |
| `--jig-radius-md` | `14px` |
| `--jig-radius-sm` | `12px` |
| `--jig-radius-xs` | `8px` |

### Type

| Token | Compact (default) | `jig-display` |
|---|---|---|
| `--jig-text-sm` | `13px` | `clamp(14px, 1vw, 18px)` |
| `--jig-text` | `15px` | `16px` |
| `--jig-text-control` | `15px` | `clamp(16px, 1.6vw, 26px)` |
| `--jig-text-lg` | `18px` | `clamp(18px, 1.8vw, 30px)` |
| `--jig-text-xl` | `22px` | `clamp(20px, 2.4vw, 44px)` |
| `--jig-text-2xl` | `28px` | `clamp(28px, 3.2vw, 56px)` |
| `--jig-text-3xl` | `48px` | `clamp(56px, 7vw, 136px)` |

| Token | Value |
|---|---|
| `--jig-font` | `'Figtree', system-ui, sans-serif` |
| `--jig-font-mono` | `ui-monospace, 'Cascadia Mono', Consolas, monospace` |
| `--jig-weight` | `500` |
| `--jig-weight-strong` | `600` |

### Space

`--jig-space-1` to `--jig-space-5`: `4px`, `8px`, `12px`, `16px`, `24px`.

### Motion

| Token | Value |
|---|---|
| `--jig-ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |
| `--jig-fast` | `100ms` |
| `--jig-base` | `200ms` |
| `--jig-slide` | `250ms` |
| `--jig-slow` | `300ms` |

When the system asks for reduced motion, every duration becomes `0ms` and the loading pulse stops.

### Layers

| Token | Value |
|---|---|
| `--jig-z-modal` | `6` |
| `--jig-z-status` | `8` |
| `--jig-z-toast` | `9` |

## Components

Every component passes `className` through. Most also pass through the props of the element they render, including `ref`.

### Controls

| Component | Props | Notes |
|---|---|---|
| `Pill` | `variant` (`primary`, `secondary`), `icon`, `iconSide` (`start`, `end`), `keepFocus`, button props | Drops focus after a click so keyboard shortcuts keep working, unless `keepFocus`. |
| `Switch` | `on`, `onChange`, `label` | A switch on its own. `label` is for screen readers. |
| `TogglePill` | `label`, `on`, `onChange`, `keepFocus`, button props | A pill with a switch. |
| `SelectPill` | `label`, `options`, `value` (index), `onChange`, `mode` (`cycle`, `list`), pill props | `cycle` steps to the next option on each tap. `list` opens a `Modal` with a `ListPicker`. |
| `SegmentedControl` | `options` (`{ value, label, disabled? }`), `value`, `onChange`, `disabled` | One of a few, side by side. |
| `Tabs` | `tabs` (`{ value, label, disabled? }`), `value`, `onChange` | Only the tab row. Render the content yourself. Arrow keys move between tabs. |
| `Slider` | `value`, `onChange`, `min`, `max`, `step`, `label`, `format`, `disabled` | |

### Containers

| Component | Props | Notes |
|---|---|---|
| `Panel` | `title`, `actions` | A bordered section with an optional header. |
| `Tile` | `label`, `padded` | A light gray cell. `label` puts a `Chip` in the top-left corner. A `video`, `img` or `canvas` inside fills it. |
| `TileGrid` | `perRow` (default 2) | Equal cells in rows. An uneven last row is centered. Give it a height. |
| `Chip` | `tone` (`paper`, `fill`) | A small readout. Numbers keep an even width. |

### Overlays

| Component | Props | Notes |
|---|---|---|
| `Modal` | `open`, `onClose`, `title` | Closes on Escape or a click outside. |
| `ListPicker` | `options`, `value` (index), `onChange` | A list with a check on the picked option. |
| `StatusScreen` | `open`, `cover` (`page`, `parent`, `none`), `headline`, `text`, `icon`, `hint`, `action`, `loading` | Covers the page or its parent while something is going on, and fades away when `open` is false. `headline` is for a big code or number. |
| `LoadingText` | span props | Text that pulses. |
| `ToastProvider` | `duration` (default 2500 ms) | Wrap your app in it once. |
| `useToast()` | | Returns `show(content, { icon?, duration? })`. |

### Live data

| Component | Props | Notes |
|---|---|---|
| `Readout` | `label`, `value`, `unit`, `hint`, `tone` (`ink`, `warn`, `danger`) | One large number. |
| `Sparkline` | `values`, `min`, `max`, `threshold`, `height`, `label` | A line of recent values. Fills its width. |
| `AxisBar` | `value`, `min`, `max`, `threshold` (one or many), `label`, `format`, `orientation` | A fill bar. With `min` below 0 and `max` above, it fills from the middle. |
| `StickPad` | `x`, `y` (-1 to 1), `deadzone`, `size`, `label`, `invertY`, `showValues` | A stick's position, with its deadzone ring. Positive `y` is down, as in the Gamepad API. |
| `ButtonLight` | `label`, `pressed` | Lights up while a button is held. |
| `LogList` | `entries` (`{ id, time?, text, tone? }`), `follow`, `empty` | Keeps to the newest entry until you scroll up, then offers "Jump to latest". Give it a height. |

### Hooks

| Hook | Returns | Notes |
|---|---|---|
| `useFadeSwap(value, { same?, ms? })` | `{ shown, fading, className }` | Fades the old content out, swaps it, fades the new in. |
| `useHotkeys(map, enabled?)` | | `{ d: () => …, f: () => … }`. Ignores keys while typing and with Ctrl, Alt or Cmd held. |
| `usePressCooldown(ms?)` | `{ resting, run }` | `run(action)` does nothing again until `ms` (default 500) has passed. |

## Develop

```sh
npm install
npm run typecheck
npm run lint
```

### Playground

A live page for every component, token and hook, with knobs, states, code you can copy and a props table.

```sh
npm run dev                # open the URL it prints
npm run build:playground   # static build in dist-playground/
```

It lives in `playground/` and imports straight from `src/`, so edits show up as you save. Each group of pages is one file in `playground/demos/`. The shared pieces (`Example`, the knobs, `jsx()` for snippets) are in `playground/kit.tsx`. To add a component, add a `Demo` to the right file. The sidebar picks it up. The playground isn't part of the package: `files` ships only `src`.
