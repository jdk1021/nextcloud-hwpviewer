#!/bin/sh
# Build the editor (rhwp-studio) from the upstream release matching @rhwp/core.
# AI assistant, external web fonts and the service worker are left out.
set -eu
cd "$(dirname "$0")/.."
root=$PWD
version=$(node -p "require('./node_modules/@rhwp/core/package.json').version")
src="$root/.cache/rhwp-$version"
if [ ! -d "$src" ]; then
	git -c advice.detachedHead=false clone -q --depth 1 --filter=blob:none --sparse -b "v$version" https://github.com/edwardkim/rhwp.git "$src"
	git -C "$src" sparse-checkout set rhwp-studio rhwp-shared npm/editor vendor/npm/ajv assets/fonts src/renderer
fi

mkdir -p "$src/pkg"
cp node_modules/@rhwp/core/rhwp.js node_modules/@rhwp/core/rhwp.d.ts node_modules/@rhwp/core/rhwp_bg.wasm node_modules/@rhwp/core/rhwp_bg.wasm.d.ts "$src/pkg/"

# Only a few open fonts: the whole set is larger than the app store limit.
public="$src/public-nextcloud"
rm -rf "$public"
mkdir -p "$public/fonts"
cp -R "$src/rhwp-studio/public/icons" "$src/rhwp-studio/public/images" "$public/"
cp "$src/rhwp-studio/public/theme-init.js" "$src/rhwp-studio/public/locale-init.js" "$src/rhwp-studio/public/favicon.ico" "$public/"
for font in RHWPOldHangul-Regular Pretendard-Regular Pretendard-Bold NotoSansKR-ExtraLight NotoSansKR-Regular NotoSansKR-Bold NotoSerifKR-Regular NotoSerifKR-Bold; do
	cp "$src/assets/fonts/$font.woff2" "$public/fonts/"
done
mkdir "$public/fonts/licenses"
cp "$src"/assets/fonts/licenses/*.txt "$src"/assets/fonts/licenses/README.md "$public/fonts/licenses/"

cd "$src/rhwp-studio"
[ -d node_modules ] || npm ci --ignore-scripts --no-audit --no-fund
rm -rf "$root/studio"
RHWP_WITHOUT_AI=1 RHWP_WITHOUT_HWPCTRL=1 RHWP_DISABLE_EXTERNAL_WEBFONTS=1 RHWP_DESKTOP_PUBLIC_DIR="$public" \
	npx vite build --base=./ --outDir "$root/studio" --emptyOutDir

# CanvasKit is an optional renderer that the app never selects.
rm "$root"/studio/assets/canvaskit-*.wasm

# The editor runs on the Nextcloud origin: forbid every external connection.
node -e '
const fs = require("fs")
const file = process.argv[1]
const csp = "default-src \x27none\x27; script-src \x27self\x27 \x27wasm-unsafe-eval\x27; style-src \x27self\x27 \x27unsafe-inline\x27; img-src \x27self\x27 data: blob:; font-src \x27self\x27 data: blob:; connect-src \x27self\x27 data: blob:; worker-src \x27self\x27 blob:; frame-src \x27self\x27 blob:; base-uri \x27none\x27; form-action \x27none\x27"
const html = fs.readFileSync(file, "utf8")
const out = html.replace(/<meta charset="UTF-8"\s*\/?>/i, (tag) => `${tag}\n  <meta http-equiv="Content-Security-Policy" content="${csp}" />`)
if (out === html) throw new Error("charset meta not found")
fs.writeFileSync(file, out)
' "$root/studio/index.html"
