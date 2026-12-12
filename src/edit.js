// SPDX-License-Identifier: AGPL-3.0-or-later
// Full page editor: rhwp-studio runs in an iframe, saving goes through WebDAV.
import { getCurrentUser, getRequestToken } from '@nextcloud/auth'
import { loadState } from '@nextcloud/initial-state'
import { generateFilePath, generateRemoteUrl, generateUrl } from '@nextcloud/router'
import { createEditor } from '@rhwp/editor'

const tr = (text, vars) => window.t('hwpviewer', text, vars)
const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/')
const davUrl = (path) => generateRemoteUrl(`dav/files/${encodeURIComponent(getCurrentUser().uid)}${encodePath(path)}`)
const etagOf = (response) => response.headers.get('OC-ETag') ?? response.headers.get('ETag')

function element(tag, className, text) {
	const node = document.createElement(tag)
	node.className = className
	node.textContent = text ?? ''
	return node
}

async function start() {
	const root = document.getElementById('hwpviewer-edit')
	const file = loadState('hwpviewer', 'file', null)
	const title = element('strong', 'hwpviewer-edit__name', file?.name)
	const status = element('span', 'hwpviewer-edit__status', tr('Loading …'))
	status.setAttribute('role', 'status')
	const copyButton = element('button', 'primary', tr('Save a copy'))
	const originalButton = element('button', '', tr('Overwrite original'))
	const closeButton = element('button', '', tr('Close'))
	const bar = element('div', 'hwpviewer-edit__bar')
	bar.append(title, status, copyButton, originalButton, closeButton)
	const body = element('div', 'hwpviewer-edit__body')
	root.append(bar, body)
	copyButton.disabled = originalButton.disabled = true
	closeButton.onclick = () => window.location.assign(generateUrl('/apps/files'))

	if (!file) {
		status.textContent = tr('File not found')
		return
	}

	const extension = file.name.split('.').pop().toLowerCase()
	const folder = file.path.slice(0, file.path.lastIndexOf('/') + 1)
	const baseName = file.name.slice(0, -(extension.length + 1))
	let originalEtag
	let copy = null
	let editor
	let busy = false

	async function put(path, bytes, condition) {
		const response = await fetch(davUrl(path), {
			method: 'PUT',
			credentials: 'same-origin',
			headers: { requesttoken: getRequestToken(), 'Content-Type': 'application/octet-stream', ...condition },
			body: bytes,
		})
		if (!response.ok) {
			const error = new Error(`HTTP ${response.status}`)
			error.status = response.status
			throw error
		}
		return etagOf(response)
	}

	// The first copy gets a free name; later saves update that same copy.
	async function saveCopy(bytes) {
		if (copy) {
			copy.etag = await put(copy.path, bytes, copy.etag ? { 'If-Match': copy.etag } : {})
			return copy.name
		}
		for (let index = 1; index <= 50; index++) {
			const suffix = index > 1 ? ` ${index}` : ''
			const name = `${tr('{name} (edited)', { name: baseName })}${suffix}.${extension}`
			try {
				const etag = await put(folder + name, bytes, { 'If-None-Match': '*' })
				copy = { path: folder + name, name, etag }
				return name
			} catch (error) {
				if (error.status !== 412) {
					throw error
				}
			}
		}
		throw new Error(tr('No free file name for the copy'))
	}

	async function save(target) {
		if (busy || !editor) {
			return
		}
		if (target === 'original' && !window.confirm(tr('Overwrite the original file? Formatting can change when the editor converts it.'))) {
			return
		}
		busy = true
		status.textContent = tr('Saving …')
		try {
			const bytes = extension === 'hwpx' ? await editor.exportHwpx() : await editor.exportHwp()
			if (!bytes.length) {
				throw new Error(tr('The editor returned an empty document'))
			}
			let name = file.name
			if (target === 'original') {
				originalEtag = await put(file.path, bytes, originalEtag ? { 'If-Match': originalEtag } : {})
			} else {
				name = await saveCopy(bytes)
				copyButton.textContent = tr('Save to the copy')
			}
			await editor.notifySaved(name)
			status.textContent = tr('Saved: {name}', { name })
		} catch (error) {
			console.error('[hwpviewer]', error)
			status.textContent = error.status === 412
				? tr('Not saved: the file was changed elsewhere')
				: tr('Saving failed: {message}', { message: error.message })
		}
		busy = false
	}

	try {
		const response = await fetch(davUrl(file.path), { credentials: 'same-origin', cache: 'no-store' })
		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`)
		}
		originalEtag = etagOf(response)
		const bytes = new Uint8Array(await response.arrayBuffer())

		const studio = new URL(generateFilePath('hwpviewer', 'studio', 'index.html'), window.location.origin)
		studio.searchParams.set('chrome', 'embed')
		studio.searchParams.set('lang', document.documentElement.lang.startsWith('ko') ? 'ko' : 'en')
		editor = await createEditor(body, { studioUrl: studio.href, requestTimeoutMs: 120000 })
		await editor.loadFile(bytes, file.name)

		// Ctrl/Cmd+S inside the editor saves a copy.
		body.querySelector('iframe').contentWindow.addEventListener('keydown', (event) => {
			if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.code === 'KeyS' && file.canCreate) {
				event.preventDefault()
				save('copy')
			}
		}, true)

		const protection = await editor.getSaveProtectionState()
		if (protection.requiresPasswordForSave) {
			// Exporting would silently drop the password.
			status.textContent = tr('Password protected documents cannot be saved here')
			editor = null
			return
		}
		copyButton.disabled = !file.canCreate
		originalButton.disabled = !file.canUpdate
		status.textContent = ''
		copyButton.onclick = () => save('copy')
		originalButton.onclick = () => save('original')
	} catch (error) {
		console.error('[hwpviewer]', error)
		status.textContent = tr('This document could not be opened')
	}
}

start()
