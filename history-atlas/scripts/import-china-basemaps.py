#!/usr/bin/env python3
"""Import a documented, unsimplified regional subset of pinned public basemaps.

Requires scripts/requirements.txt. --cache-dir reads/writes upstream files outside
the distributed data; --verify compares a deterministic rebuild without edits.
"""
import argparse
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

from shapely.geometry import box, shape

ROOT = Path(__file__).resolve().parents[1]
COMMIT = '2bc211ee968eef5706857a171e68c199ae47c80f'
BASE = f'https://raw.githubusercontent.com/aourednik/historical-basemaps/{COMMIT}'
YEARS = [200, 600, 900, 1000, 1100, 1279, 1300, 1500, 1600, 1700, 1800]
BOUNDS = [[15, 73], [54, 137]]
WINDOW = box(73, 15, 137, 54)
TRANSFORMATION = ('Select whole source features intersecting [73,15,137,54]; '
                  'exclude explicitly documented suspect features; preserve all '
                  'remaining geometries, coordinates and properties exactly as '
                  'parsed. No clipping, simplification, rounding, relabeling or filling.')
PRECISION = '保留上游原始几何细节；仍为近似政权轮廓，不是精确历史疆界或省府县界。'
GAP_WARNING = '有疑点区域已留空，空白不是无人居住或无政权。未补画、合并或改标为其他政权。'
SOURCES = {
    'six': {'title': 'Cambridge History of China, Volume 2: chronology',
            'url': 'https://assets.cambridge.org/97811070/20771/frontmatter/9781107020771_frontmatter.pdf'},
    'song': {'title': 'The Met: China, 1000–1400 A.D.',
             'url': 'https://www.metmuseum.org/zh/toah/ht/07/eac'},
    'ming': {'title': 'The Met: Ming Dynasty (1368–1644)',
             'url': 'https://www.metmuseum.org/essays/ming-dynasty-1368-1644'},
    'nanzhao': {'title': '故宫博物院研究材料：南诏、大理绘画',
                'url': 'https://www.dpm.org.cn/Uploads/pdf/1915/T00044_00.pdf'},
    'tibet': {'title': 'The Met: Himalayan Region, 500–1000 A.D.',
              'url': 'https://www.metmuseum.org/pt/toah/ht/06/ssh'},
    'hk': {'title': 'Hong Kong Yearbook 2017: History',
           'url': 'https://www.yearbook.gov.hk/2017/en/pdf/E22.pdf'},
    'formosa': {'title': '中央研究院臺灣史研究所：釋析十七世紀荷蘭據臺時期的環境探索與自然資源利用（2011）',
                'url': 'https://www.ith.sinica.edu.tw/quarterly_history_look.php?id=586&l=c&print=print'},
    'three': {'title': '故宫博物院：平定三藩',
              'url': 'https://www.dpm.org.cn/court/event/160317.html'},
}
EXCLUSIONS = {
    900: [('Tibetan Empire', '该整区帝国标签与9世纪中叶后王朝瓦解的年代存在疑点，暂不展示；未重建后继地方势力。', 'tibet')],
    1000: [('Nan Chao', '南诏902年结束，大理937年建立；不能用改名代替历史疆域校订，暂不展示该要素。', 'nanzhao')],
    1100: [('Nan Chao', '南诏902年结束，大理937年建立；不能用改名代替历史疆域校订，暂不展示该要素。', 'nanzhao')],
    1700: [('Hong Kong', '上游将香港列为独立政权要素，不能据此解释1700年的归属；不以1841—1842年后的建制倒套。', 'hk'),
           ('Post-Ming Warlords', '1700年仍有明后割据势力整区标签，缺少具体政权及年代依据；结合1681年三藩结束的记录暂不展示。', 'three'),
           ('Dutch Formosa', '1700年仍标Dutch Formosa，与研究所列荷兰殖民福尔摩沙1624—1662年时段冲突；移除该要素，不以更名替代疆域校订。', 'formosa')],
    1800: [('Hong Kong', '上游将香港列为独立政权要素，不能据此解释1800年的归属；不以1841—1842年后的建制倒套。', 'hk')],
}
UNAVAILABLE = [
    {'year': 300, 'reason': '上游出现304年才建立的Han Zhao（汉赵／前赵），暂不展示中国地图。', 'sources': [SOURCES['six']]},
    {'year': 700, 'reason': '上游中原仍标Sui Empire（隋），与618年隋结束存在年代冲突，暂不展示中国地图。', 'sources': [SOURCES['six']]},
    {'year': 1200, 'reason': '上游华北政权标注存在年代冲突（仍标辽），暂不展示中国地图。', 'sources': [SOURCES['song']]},
    {'year': 1400, 'reason': '上游政权标注存在年代冲突（仍标蒙古大汗国），暂不展示中国地图。', 'sources': [SOURCES['ming']]},
]


def sha(data):
    return hashlib.sha256(data).hexdigest()


def serialized(data, indent=None):
    return (json.dumps(data, ensure_ascii=False, indent=indent,
                       separators=None if indent else (',', ':'), allow_nan=False) + '\n').encode()


def vertex_count(value):
    if not isinstance(value, (tuple, list)):
        return 0
    if len(value) >= 2 and isinstance(value[0], (int, float)):
        return 1
    return sum(vertex_count(item) for item in value)


def fetch(relative, cache_dir):
    cached = cache_dir / Path(relative).name if cache_dir else None
    if cached and cached.exists():
        return cached.read_bytes()
    with urlopen(f'{BASE}/{relative}', timeout=45) as response:
        data = response.read()
    if cached:
        cached.parent.mkdir(parents=True, exist_ok=True)
        cached.write_bytes(data)
    return data


def build_year(year, cache_dir):
    filename = f'world_{year}.geojson'
    raw = fetch(f'geojson/{filename}', cache_dir)
    upstream = json.loads(raw)
    assert upstream['type'] == 'FeatureCollection'
    regional = [(index, feature) for index, feature in enumerate(upstream['features'])
                if feature.get('geometry') and shape(feature['geometry']).intersects(WINDOW)]
    exclusions = []
    excluded_indexes = set()
    for name, reason, source_key in EXCLUSIONS.get(year, []):
        indexes = [index for index, feature in regional if feature['properties'].get('NAME') == name]
        if not indexes:
            raise ValueError(f'{year}: documented exclusion {name!r} is absent in pinned source')
        excluded_indexes.update(indexes)
        exclusions.append({'name': name, 'reason': reason, 'sources': [SOURCES[source_key]],
                           'sourceFeatureIndexes': indexes})
    kept = [(index, feature) for index, feature in regional if index not in excluded_indexes]
    features = [feature for _, feature in kept]
    assert features and all(feature == upstream['features'][index] for index, feature in kept)
    output = serialized({
        'type': 'FeatureCollection', 'name': f'China and neighbouring regions, {year}',
        'features': features,
        'attribution': 'André Ourednik and historical-basemaps contributors; GPL-3.0',
        'source_commit': COMMIT, 'source_url': f'{BASE}/geojson/{filename}',
        'source_sha256': sha(raw), 'transformation': TRANSFORMATION,
        'precision_note': PRECISION, 'excluded_features': exclusions,
    })
    warnings = [PRECISION, '仅完成部分标签年代初筛，其他边界、归属和邻近地区仍需逐要素史料复核。']
    if exclusions:
        warnings.append(GAP_WARNING)
    unnamed = sum(not (feature['properties'].get('NAME') or '').strip() for feature in features)
    if unnamed:
        warnings.append(f'保留{unnamed}个上游未命名要素，不据此推定政治归属。')
    record = {
        'year': year, 'file': f'data/china-borders/china_{year}.geojson',
        'features': len(features), 'sha256': sha(output), 'precisionNote': PRECISION,
        'upstreamUrl': f'{BASE}/geojson/{filename}', 'upstreamSha256': sha(raw),
        'upstreamBytes': len(raw), 'outputBytes': len(output),
        'sourceFeatureIndexes': [index for index, _ in kept],
        'regionalSourceFeatures': len(regional), 'unnamedFeatures': unnamed,
        'retainedVertexCount': sum(vertex_count(feature['geometry']['coordinates']) for feature in features),
        'transformation': TRANSFORMATION, 'excludedFeatures': exclusions, 'qualityWarnings': warnings,
    }
    return record, output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache-dir', type=Path)
    parser.add_argument('--verify', action='store_true')
    args = parser.parse_args()
    index_raw = fetch('index.json', args.cache_dir)
    available = {entry['year']: entry['filename'] for entry in json.loads(index_raw)['years']}
    for year in YEARS:
        assert available.get(year) == f'world_{year}.geojson', f'No real upstream snapshot for {year}'
    with ThreadPoolExecutor(max_workers=4) as pool:
        built = list(pool.map(lambda year: build_year(year, args.cache_dir), YEARS))
    manifest = {
        'schemaVersion': 1, 'source': {
            'title': 'historical-basemaps · André Ourednik & contributors',
            'url': 'https://github.com/aourednik/historical-basemaps', 'license': 'GPL-3.0', 'commit': COMMIT,
            'indexUrl': f'{BASE}/index.json', 'indexSha256': sha(index_raw),
        },
        'bounds': BOUNDS, 'snapshots': [record for record, _ in built],
        'unavailableYears': UNAVAILABLE,
        'missingYears': [{'year': 220, 'reason': '固定上游没有220年快照；不将200年或其他年份改名代替。'}],
        'note': '中国及周边专题窗口；离散近似政权轮廓。保留原始几何细节，未绘制府县行政边界。',
        'qualityWarnings': [PRECISION, GAP_WARNING, '部分年份因明显年代冲突停用；不得静默回退到全球版同年图层。'],
        'transformation': TRANSFORMATION, 'retrieved': '2026-12-27',
    }
    outputs = [(ROOT / record['file'], output) for record, output in built]
    outputs.append((ROOT / 'data/china-atlas.json', serialized(manifest, indent=2)))
    for path, content in outputs:
        if args.verify:
            if not path.exists() or path.read_bytes() != content:
                raise SystemExit(f'Reproducibility mismatch: {path.relative_to(ROOT)}')
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
    action = 'Verified' if args.verify else 'Imported'
    print(f'{action} {len(built)} exact source years, {sum(r["features"] for r, _ in built)} retained features, '
          f'{sum(len(r["excludedFeatures"]) for r, _ in built)} documented exclusions; no geometry edits.')
    for record, _ in built:
        print(record['year'], record['features'], record['outputBytes'], 'bytes',
              record['retainedVertexCount'], 'vertices')


if __name__ == '__main__':
    main()
