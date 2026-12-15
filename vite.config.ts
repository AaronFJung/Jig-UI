import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The playground: `npm run dev` serves it, `npm run build:playground` builds it into dist-playground.
export default defineConfig({
	root: 'playground',
	base: './',
	plugins: [react()],
	build: { outDir: '../dist-playground', emptyOutDir: true },
})
