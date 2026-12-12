import { build } from 'esbuild'
import { mkdirSync, readdirSync, rmSync } from 'node:fs'

// The viewer and the editor share one copy of the engine, shipped with the editor.
const wasm = readdirSync('studio/assets').find((name) => /^rhwp_bg-.*\.wasm$/.test(name))
if (!wasm) throw new Error('Run "npm run build:studio" first')

rmSync('js', { recursive: true, force: true })
mkdirSync('js')
await build({
	entryPoints: { 'hwpviewer-main': 'src/main.js', 'hwpviewer-edit': 'src/edit.js' },
	outdir: 'js',
	bundle: true,
	minify: true,
	format: 'iife',
	target: 'es2022',
	legalComments: 'eof',
	define: { __ENGINE_FILE__: JSON.stringify(`assets/${wasm}`) },
	// The wasm URL is always passed explicitly, so import.meta.url is unused.
	logOverride: { 'empty-import-meta': 'silent' },
})
