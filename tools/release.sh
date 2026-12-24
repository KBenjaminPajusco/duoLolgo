#!/bin/bash
# Publie l'appli Windows : bash tools/release.sh "Ce qui change"
# Avant : monter la version dans desktop/tauri.conf.json et desktop/Cargo.toml, commiter et pousser.
# La clé de signature reste sur ce PC (~/.tauri/duololgo.key). Sans elle, les applis déjà installées refuseront les mises à jour.
set -euo pipefail; cd "$(dirname "$0")/.."; V=$(node -p "require('./desktop/tauri.conf.json').version"); grep -q "^version = \"$V\"" desktop/Cargo.toml || { echo "versions différentes"; exit 1; }
[ -z "$(git status --porcelain -- ':!desktop/Cargo.lock')" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse '@{u}')" ] || { echo "commiter et pousser d'abord"; exit 1; }
node tests/coach.test.mjs; node tests/debrief.test.mjs; export TAURI_SIGNING_PRIVATE_KEY="$(cat ~/.tauri/duololgo.key)" TAURI_SIGNING_PRIVATE_KEY_PASSWORD=""
[ "${2:-}" = "--sans-compiler" ] || (cd desktop && npx -y @tauri-apps/cli@2 build)
O=desktop/target/release/bundle/nsis; D=desktop/target/publier; rm -rf "$D"; mkdir -p "$D"; cp "$O/duoLOLGo_${V}_x64-setup.exe" "$D/duoLOLGo-setup.exe"
N="$1" V=$V node -e "const e=process.env,fs=require('fs');fs.writeFileSync('$D/latest.json',JSON.stringify({version:e.V,notes:e.N,pub_date:new Date().toISOString(),platforms:{'windows-x86_64':{signature:fs.readFileSync('$O/duoLOLGo_'+e.V+'_x64-setup.exe.sig','utf8'),url:'https://github.com/KBenjaminPajusco/duoLolgo/releases/download/v'+e.V+'/duoLOLGo-setup.exe'}}},null,1))"
gh release create "v$V" "$D/duoLOLGo-setup.exe" "$D/latest.json" --title "duoLOLGo $V" --notes "$1"
