#!/usr/bin/env python3
"""Rebuild local map assets from pinned public upstream versions.

Optional maintenance tool: python -m pip install -r scripts/requirements.txt
No Python dependencies are required to view the atlas.
"""
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen
from shapely.geometry import shape, mapping

ROOT = Path(__file__).resolve().parents[1]
COMMIT = '2bc211ee968eef5706857a171e68c199ae47c80f'
BASE = f'https://raw.githubusercontent.com/aourednik/historical-basemaps/{COMMIT}'
YEARS = [100, 600, 1000, 1200, 1279, 1492, 1700, 1815, 1914, 1938]

def get(url):
    with urlopen(url, timeout=60) as response:
        return response.read()

def compact(value):
    if isinstance(value, float):
        return round(value, 3)
    if isinstance(value, (tuple, list)):
        return [compact(item) for item in value]
    if isinstance(value, dict):
        return {key: compact(item) for key, item in value.items()}
    return value

def import_year(year):
    name = f'world_{year}.geojson'
    raw = get(f'{BASE}/geojson/{name}')
    data = json.loads(raw)
    for feature in data['features']:
        geom = shape(feature['geometry'])
        # World/continent display only. Preserve each feature's topology.
        # Neighboring features are not jointly simplified; seams can remain.
        feature['geometry'] = mapping(geom.simplify(0.10, preserve_topology=True))
    data['attribution'] = 'André Ourednik and historical-basemaps contributors; GPL-3.0; simplified by Historical Atlas'
    data['source_commit'] = COMMIT
    output = (json.dumps(compact(data), ensure_ascii=False, separators=(',', ':')) + '\n').encode()
    target = ROOT / 'data/borders' / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(output)
    return {'year': year, 'file': f'data/borders/{name}', 'features': len(data['features']),
            'sha256': hashlib.sha256(output).hexdigest(),
            'upstreamSha256': hashlib.sha256(raw).hexdigest(),
            'upstreamUrl': f'{BASE}/geojson/{name}'}

def main():
    with ThreadPoolExecutor(max_workers=4) as pool:
        snapshots = list(pool.map(import_year, YEARS))
    manifest = {'snapshots': snapshots, 'source': {
        'title': 'historical-basemaps · André Ourednik & contributors',
        'url': 'https://github.com/aourednik/historical-basemaps', 'license': 'GPL-3.0', 'commit': COMMIT},
        'note': '离散年份快照；非逐年疆域。边界数据仍需史料复核，简化后仅适合世界／大陆尺度。',
        'transformation': 'Topology-preserving simplification per feature, tolerance 0.10 degrees; coordinates rounded to 3 decimals; no political boundary corrections.',
        'retrieved': '2026-12-27'}
    (ROOT / 'data/snapshots.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    for remote, local in [('LICENSE', 'licenses/historical-basemaps-GPL-3.0.txt'), ('README.md', 'licenses/historical-basemaps-README.md')]:
        target = ROOT / local
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(get(f'{BASE}/{remote}'))
    for s in snapshots:
        print(s['year'], s['features'], (ROOT / s['file']).stat().st_size)

if __name__ == '__main__':
    main()
