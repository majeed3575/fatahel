#!/bin/bash
# يجهز تحديث للتلفزيونات: updates/vN + updates/latest.json. زيد الرقم في game/version.js أول.
# الأسئلة الجديدة تنضاف في آخر كل قائمة دايمًا، لأن سجل «ما يتكرر» يعتمد على ترتيبها.
set -euo pipefail
cd "$(dirname "$0")"; GAME=${1:-../game}; OUT=${2:-../updates}
VER=$(grep -oE 'GAME_VERSION = [0-9]+' "$GAME/version.js" | grep -oE '[0-9]+')
python3 - "$OUT" "$VER" <<'P'
import json, os, sys
p = os.path.join(sys.argv[1], 'latest.json')
if os.path.exists(p) and json.load(open(p))['version'] >= int(sys.argv[2]): sys.exit('النسخة هذي منزّلة من قبل. زيد الرقم في version.js')
P
# نتأكد من الأسئلة، ونقارنها بآخر نسخة نزلت: لو تغيّر ترتيبها ينخرب سجل «ما يتكرر» عند الناس
OLD=$(ls -d "$OUT"/v* 2>/dev/null | sort -V | tail -1 || true); node tools/check.js "$GAME" ${OLD:+"$OLD"}
python3 tools/assets.py "$GAME" "$OUT/v$VER" fonts
python3 - "$OUT" "$VER" "${MIN_APP:-2}" <<'P'
import hashlib, json, os, re, shutil, sys
out, ver, app = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); d = os.path.join(out, f'v{ver}')
files = [{'name': n, 'size': os.path.getsize(os.path.join(d, n)), 'sha256': hashlib.sha256(open(os.path.join(d, n), 'rb').read()).hexdigest()} for n in sorted(os.listdir(d))]
json.dump({'version': ver, 'minApp': app, 'files': files}, open(os.path.join(out, 'latest.json'), 'w'), indent=1)
old = sorted(int(x[1:]) for x in os.listdir(out) if re.fullmatch(r'v\d+', x))[:-3]  # آخر ثلاث نسخ تكفي
for v in old: shutil.rmtree(os.path.join(out, f'v{v}'))
print('جاهز: النسخة', ver, len(files), 'ملفات', sum(f['size'] for f in files) // 1024, 'KB')
P
