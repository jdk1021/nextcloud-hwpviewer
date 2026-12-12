# HWP Viewer for Nextcloud

**English** | [한국어](README.ko.md)

View and edit Hangul word processor documents (`.hwp` / `.hwpx`) in Nextcloud 34 and 35.

## Screenshots

| Viewer | Editor |
|---|---|
| ![Viewer](screenshots/viewer-en.png) | ![Editor](screenshots/editor-en.png) |

## Features

- Open documents from Files or a public share link. Rendering happens in your browser with [rhwp](https://github.com/edwardkim/rhwp) (MIT, WebAssembly), so no document server is needed.
- Edit in a new tab with [rhwp-studio](https://github.com/edwardkim/rhwp/tree/main/rhwp-studio), which is shipped with the app.
- Saving creates a copy by default. The original is only overwritten after you confirm it.
- Public share links are view only.
- The editor runs in its embed mode, without draft autosave, and a content security policy blocks external connections.

## Limitations

- Layout may differ from the original word processor, and converting a document while saving can change its formatting.
- Password protected documents are not supported.
- Fonts that are not bundled and not installed on your device are replaced with similar ones.
- Other apps that open hwp/hwpx (ONLYOFFICE, Euro-Office, …) may compete for the default action.

## Build

Requires Node.js and git.

```bash
npm ci
npm run package   # builds the editor, then build/hwpviewer.tar.gz
```

## Install

Copy `build/hwpviewer` into the `custom_apps/` folder of Nextcloud and run `occ app:enable hwpviewer`.
Run `occ maintenance:mimetype:update-js` to refresh the file icons.

## Notice

This product was developed with reference to the HWP file format documents published by Hancom Inc. It is not affiliated with Hancom.

## License

AGPL-3.0-or-later. Licenses of the engine and fonts are included in the release archive (`third-party/`, `studio/fonts/licenses/`).
