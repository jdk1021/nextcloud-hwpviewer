// SPDX-License-Identifier: AGPL-3.0-or-later
import HwpViewer from './viewer.js'

window.OCA.Viewer.registerHandler({
	id: 'hwpviewer',
	mimes: [
		'application/x-hwp',
		'application/x-hwp-v5',
		'application/haansofthwp',
		'application/vnd.hancom.hwp',
		'application/vnd.haansoft-hwp',
		'application/x-hwpx',
		'application/hwp+zip',
		'application/haansofthwpx',
		'application/vnd.hancom.hwpx',
		'application/vnd.haansoft-hwpx',
	],
	component: HwpViewer,
})
