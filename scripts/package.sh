#!/bin/sh
# Build the release archive for the Nextcloud app store.
set -eu
cd "$(dirname "$0")/.."
out=build/hwpviewer
rm -rf build
mkdir -p "$out/third-party/rhwp"
cp -R appinfo lib templates js studio css img l10n LICENSE README.md README.ko.md CHANGELOG.md "$out/"
engine=node_modules/@rhwp/core
cp -R "$engine/LICENSE" "$engine/notices" "$out/third-party/rhwp/"
COPYFILE_DISABLE=1 tar --no-xattrs -czf build/hwpviewer.tar.gz -C build hwpviewer
ls -lh build/hwpviewer.tar.gz
