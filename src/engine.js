// SPDX-License-Identifier: AGPL-3.0-or-later
import init, { HwpDocument } from '@rhwp/core'
import { generateFilePath } from '@nextcloud/router'

let ready = null
let context = null

// The engine measures text through this host callback while laying out pages.
function measureTextWidth(font, text) {
	context ??= document.createElement('canvas').getContext('2d')
	context.font = font
	return context.measureText(text).width
}

export async function openDocument(bytes) {
	ready ??= (async () => {
		globalThis.measureTextWidth = measureTextWidth
		await init({ module_or_path: generateFilePath('hwpviewer', 'studio', __ENGINE_FILE__) })
	})().catch((error) => {
		ready = null
		throw error
	})
	await ready
	return new HwpDocument(bytes)
}
