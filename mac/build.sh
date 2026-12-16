#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
DASH="$(cd "$ROOT/.." && pwd)"
WORK="$(mktemp -d /tmp/dailycockpit.XXXXXX)"
APP="$WORK/Daily Cockpit.app"
BIN="$APP/Contents/MacOS"
RES="$APP/Contents/Resources"

mkdir -p "$BIN" "$RES"
swiftc -O -framework Cocoa -o "$WORK/IconMake" "$ROOT/IconMake.swift"
"$WORK/IconMake" "$WORK/icon-1024.png"
ICONSET="$WORK/AppIcon.iconset"
mkdir -p "$ICONSET"
sips -z 16 16 "$WORK/icon-1024.png" --out "$ICONSET/icon_16x16.png" >/dev/null
sips -z 32 32 "$WORK/icon-1024.png" --out "$ICONSET/icon_16x16@2x.png" >/dev/null
sips -z 32 32 "$WORK/icon-1024.png" --out "$ICONSET/icon_32x32.png" >/dev/null
sips -z 64 64 "$WORK/icon-1024.png" --out "$ICONSET/icon_32x32@2x.png" >/dev/null
sips -z 128 128 "$WORK/icon-1024.png" --out "$ICONSET/icon_128x128.png" >/dev/null
sips -z 256 256 "$WORK/icon-1024.png" --out "$ICONSET/icon_128x128@2x.png" >/dev/null
sips -z 256 256 "$WORK/icon-1024.png" --out "$ICONSET/icon_256x256.png" >/dev/null
sips -z 512 512 "$WORK/icon-1024.png" --out "$ICONSET/icon_256x256@2x.png" >/dev/null
sips -z 512 512 "$WORK/icon-1024.png" --out "$ICONSET/icon_512x512.png" >/dev/null
sips -z 1024 1024 "$WORK/icon-1024.png" --out "$ICONSET/icon_512x512@2x.png" >/dev/null
iconutil -c icns "$ICONSET" -o "$RES/AppIcon.icns"
printf '%s\n' "$DASH" > "$RES/dashboard.path"
cp "$ROOT/Info.plist" "$APP/Contents/Info.plist"
swiftc -O -framework Cocoa -framework WebKit -o "$BIN/DailyCockpit" "$ROOT/main.swift"
codesign --force --sign - "$APP"
DEST="/Applications/Daily Cockpit.app"
rm -rf "$DEST"
ditto "$APP" "$DEST"
xattr -cr "$DEST"
codesign --force --sign - "$DEST"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$DEST"
rm -rf "$WORK"
echo "INSTALLED $DEST"
