"""يجمع ملفات التمارين المختارة من مستودع talktofit-3d-exercises في حزم قليلة.
python3 tools/pack.py <مسار المستودع الأصلي>
يقرأ قائمة التمارين من tools/ids.txt (كل سطر مجموعة عضلية).
"""
import json, shutil, sys
from pathlib import Path

src = Path(sys.argv[1]) / 'data'
root = Path(__file__).resolve().parent.parent
out = root / 'data'
for old in out.glob('*.bin'):
    old.unlink()
catalog = {e['id']: e for e in json.loads((src / 'catalog.json').read_text())}
chunks = []
for line in (root / 'tools/ids.txt').read_text().splitlines():
    ids = line.split()
    chunks += [ids[i:i + 5] for i in range(0, len(ids), 5)]

files, heads, users, sizes = {}, {}, {}, {}

def pack(name, paths):
    blob = b''
    for p in paths:
        data = (src / p).read_bytes()
        files[p] = [name, len(blob), len(data)]
        blob += data
    if blob:
        (out / f'{name}.bin').write_bytes(blob)
        sizes[name] = len(blob)

for n, ids in enumerate(chunks):
    for sex in ('male', 'female'):
        paths = [f'clips/{i}-{sex}.bin' for i in ids]
        pack(f'clips-{n:02}-{sex}', paths)
        for p in paths:
            raw = (src / p).read_bytes()
            h = json.loads(raw[8:int.from_bytes(raw[4:8], 'little')])
            users.setdefault(f'rigs/{h["rig"]}', set()).add(n)
            names = [h.get('prop'), h.get('stationary'), *(x[0] for x in h.get('pieces', [])), *h.get('rigid', [])]
            for name in filter(None, names):
                users.setdefault(f'equipment/{name}', set()).add(n)

by_chunk = {}
for path, used in sorted(users.items()):
    heads[path] = json.loads((src / f'{path}.json').read_text())
    if path.startswith('rigs/'):
        pack(path[5:], [path + '.bin'])
    else:
        # القطع الكبيرة المشتركة لها ملف خاص، عشان ما ينزل إلا المطلوب.
        big = (src / f'{path}.bin').stat().st_size > 200_000
        name = f'gear-{min(used):02}' if len(used) == 1 else path[10:] if big else 'gear-shared'
        by_chunk.setdefault(name, []).append(path + '.bin')
for name, paths in by_chunk.items():
    pack(name, paths)

keep = ('id', 'name', 'muscles', 'mistakes', 'frames', 'fps')
exercises = [{k: catalog[i][k] for k in keep} for ids in chunks for i in ids]
(out / 'index.json').write_text(json.dumps({'files': files, 'sizes': sizes, 'heads': heads, 'exercises': exercises}, separators=(',', ':')))
for sex in ('male', 'female'):
    shutil.copy(src / f'skins/{sex}.jpg', out / f'{sex}.jpg')
shutil.copy(src / 'equipment/gym3d-LICENSE.txt', out / 'gym3d-LICENSE.txt')
