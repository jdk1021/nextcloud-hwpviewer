// SPDX-License-Identifier: AGPL-3.0-or-later
// Vue 2 component without a template: the Viewer app provides the Vue runtime.
import { getCurrentUser } from '@nextcloud/auth'
import { generateUrl } from '@nextcloud/router'
import { isPublicShare } from '@nextcloud/sharing/public'
import { openDocument } from './engine.js'

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3]
const tr = (text, vars) => window.t('hwpviewer', text, vars)

export default {
	name: 'HwpViewer',

	data() {
		return { state: 'idle', error: '', pages: [], zoom: null }
	},

	watch: {
		active(active) {
			if (active) {
				this.load()
			}
		},
	},

	mounted() {
		// Neighbouring files are preloaded by the Viewer: only parse the visible one.
		if (this.active) {
			this.load()
		}
	},

	beforeDestroy() {
		this.destroyed = true
		this.observer?.disconnect()
		this.pages.forEach((page) => page.url && URL.revokeObjectURL(page.url))
		this.doc?.free()
		this.doc = null
	},

	methods: {
		async load() {
			if (this.state !== 'idle') {
				return
			}
			this.state = 'loading'
			try {
				const response = await fetch(this.source ?? this.davPath, { credentials: 'same-origin' })
				if (!response.ok) {
					throw new Error(`HTTP ${response.status}`)
				}
				const doc = await openDocument(new Uint8Array(await response.arrayBuffer()))
				if (this.destroyed) {
					doc.free()
					return
				}
				this.doc = doc
				this.pages = Array.from({ length: doc.pageCount() }, (_, index) => {
					const { width, height } = JSON.parse(doc.getPageInfo(index))
					return { width, height, url: null }
				})
				this.state = 'ready'
				this.$nextTick(this.observePages)
			} catch (error) {
				console.error('[hwpviewer]', error)
				const message = String(error?.message ?? error)
				this.error = /password|비밀번호|암호/i.test(message)
					? tr('Password protected documents are not supported')
					: tr('This document could not be opened')
				this.state = 'error'
			}
			this.doneLoading()
		},

		observePages() {
			this.observer = new IntersectionObserver((entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						this.renderPage(Number(entry.target.dataset.index))
						this.observer.unobserve(entry.target)
					}
				}
			}, { root: this.$refs.scroller, rootMargin: '100% 0px' })
			this.$refs.scroller?.querySelectorAll('.hwpviewer__page')
				.forEach((element) => this.observer.observe(element))
		},

		renderPage(index) {
			const page = this.pages[index]
			if (!this.doc || !page || page.url) {
				return
			}
			try {
				// Shown through <img>, so nothing inside the SVG can run script
				// or load external resources.
				const svg = this.doc.renderPageSvg(index)
				page.url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
			} catch (error) {
				console.error('[hwpviewer] page', index + 1, error)
			}
		},

		openEditor() {
			window.open(generateUrl('/apps/hwpviewer/edit/{fileid}', { fileid: this.fileid }), '_blank')
		},

		changeZoom(direction) {
			const current = this.zoom ?? 1
			const next = direction > 0
				? ZOOM_STEPS.find((step) => step > current)
				: [...ZOOM_STEPS].reverse().find((step) => step < current)
			this.zoom = next ?? current
		},
	},

	render(h) {
		if (this.state === 'error') {
			return h('div', { class: 'hwpviewer' }, [h('p', { class: 'hwpviewer__message' }, this.error)])
		}

		const button = (label, title, onClick) => h('button', {
			class: 'hwpviewer__button',
			attrs: { type: 'button', title, 'aria-label': title },
			on: { click: onClick },
		}, label)

		return h('div', { class: 'hwpviewer' }, [
			h('div', { ref: 'scroller', class: 'hwpviewer__scroller', attrs: { tabindex: '0' } },
				this.pages.map((page, index) => h('div', {
					key: index,
					class: 'hwpviewer__page',
					style: {
						width: this.zoom ? `${page.width * this.zoom}px` : `min(${page.width}px, 100%)`,
						aspectRatio: `${page.width} / ${page.height}`,
					},
					attrs: { 'data-index': index },
				}, page.url
					? [h('img', { attrs: { src: page.url, alt: tr('Page {number}', { number: index + 1 }) } })]
					: []))),
			this.state === 'ready' && h('div', { class: 'hwpviewer__toolbar' }, [
				button('−', tr('Zoom out'), () => this.changeZoom(-1)),
				button(this.zoom ? `${Math.round(this.zoom * 100)}%` : tr('Fit'), tr('Fit to width'), () => { this.zoom = null }),
				button('+', tr('Zoom in'), () => this.changeZoom(1)),
				h('span', { class: 'hwpviewer__count' }, window.n('hwpviewer', '%n page', '%n pages', this.pages.length)),
				// Editing needs an account: it is not offered on public share links.
				this.fileid && getCurrentUser() && !isPublicShare()
					? button(tr('Edit'), tr('Edit in a new tab'), () => this.openEditor())
					: null,
			]),
		])
	},
}
