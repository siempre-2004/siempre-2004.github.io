#!/usr/bin/env python3
"""Build reviewed FAO/UN indicator slices without filling missing values.

Default: rebuild deterministically from the small, checksum-pinned source extract.
--download: download the three complete OWID CSVs, verify their pinned checksums,
then regenerate the same extract. Upstream changes fail closed for human review.
Uses Python's standard library only. No API key or browser session is needed.
"""
import argparse
import csv
import hashlib
import io
import json
import math
import tempfile
import urllib.request
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT_DATE = "2026-12-27"
EXTRACT = ROOT / "data/source-extracts/modern-selected.csv"
EXTRACT_SHA256 = "9271660a76a8d1c39f01c12b9f3e06a96c9b965bebb4b45aa6644fbcacac967a"
QUERY = "?v=1&csvType=full&useColumnShortNames=false"
SPECS = [
    {
        "slug": "population-and-demography",
        "id": "un-wpp2024-owid-population",
        "indicatorId": "population", "unit": "persons", "lastYear": 2023,
        "column": "all years",
        "csvSha256": "8331e05746576ca5008ca00e7b02257c05d789ab055c980971d4890db8c534c0",
        "title": "UN World Population Prospects 2024，经 Our World in Data 整理",
        "license": "UN: CC BY 3.0 IGO; OWID processing: CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0/igo/",
        "metadataUrl": "https://api.ourworldindata.org/v1/indicators/951674.metadata.json",
        "originalUrl": "https://population.un.org/wpp/",
        "description": "7 月 1 日总人口，男女合计、全年龄，使用 estimates 序列；不含 2024 年以后的预测。",
        "sourceEdition": "World Population Prospects 2024; OWID metadata also records the 2026 Togo interim update",
        "entities": {"World": "world", "Europe (UN)": "europe", "China": "china"},
    },
    {
        "slug": "cropland-area",
        "id": "fao-rl-owid-cropland",
        "indicatorId": "cropland_area", "unit": "ha", "lastYear": 2024,
        "column": "Cropland - Area (hectares)",
        "csvSha256": "af09d87ebb57927db3bc6c5da59c642c40e787f02b3c053cceef7d0e52929a81",
        "title": "FAOSTAT Land Use 2026，经 Our World in Data 整理",
        "license": "CC BY 4.0; FAO Statistical Database Terms apply",
        "licenseUrl": "https://www.fao.org/contact-us/terms/db-terms-of-use/en",
        "metadataUrl": "https://api.ourworldindata.org/v1/indicators/1357970.metadata.json",
        "originalUrl": "https://www.fao.org/faostat/en/#data/RL",
        "description": "Cropland 为 arable land 加 permanent crops 的土地面积，包含永久作物用地，不含永久牧场；不是播种面积或收获面积。",
        "sourceEdition": "FAOSTAT RL, published 2026-10-02; OWID retrieved 2026-11-23",
        "entities": {"World": "world", "Eastern Asia (FAO)": "east-asia", "Europe (FAO)": "europe", "China": "china"},
    },
    {
        "slug": "cereal-production",
        "id": "fao-qcl-owid-cereals",
        "indicatorId": "cereal_production", "unit": "tonnes", "lastYear": 2024,
        "column": "Cereals - Production (tonnes)",
        "csvSha256": "9ba91c407a2e519bd0263162e6490432faede162eafaf7f4e88d403cdaa39fcf",
        "title": "FAOSTAT Crops and Livestock Products 2025，经 Our World in Data 整理",
        "license": "CC BY 4.0; FAO Statistical Database Terms apply",
        "licenseUrl": "https://www.fao.org/contact-us/terms/db-terms-of-use/en",
        "metadataUrl": "https://api.ourworldindata.org/v1/indicators/1359986.metadata.json",
        "originalUrl": "https://www.fao.org/faostat/en/#data/QCL",
        "description": "谷物原粮产量，稻谷按带壳重量统计；不包括豆类、薯类等其他食物，也不是可食用热量或人均食物供给。",
        "sourceEdition": "FAOSTAT QCL, published 2025-12-31; OWID retrieved 2026-11-23",
        "entities": {"World": "world", "Eastern Asia (FAO)": "east-asia", "Europe (FAO)": "europe", "China": "china"},
    },
]


def checksum(body):
    return hashlib.sha256(body).hexdigest()


def checked(body, expected, label):
    actual = checksum(body)
    if actual != expected:
        raise ValueError(f"{label}: SHA-256 differs ({actual}). Review the upstream edition; do not silently update pins.")
    return body


def download_extract(cache_dir):
    """Validate all inputs before replacing the local frozen extract."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    selected = io.StringIO(newline="")
    writer = csv.writer(selected, lineterminator="\n")
    writer.writerow(["sourceSlug", "Entity", "Code", "Year", "Value"])
    for spec in SPECS:
        cache_file = cache_dir / f"{spec['slug']}.csv"
        if cache_file.exists():
            body = checked(cache_file.read_bytes(), spec["csvSha256"], str(cache_file))
        else:
            url = f"https://ourworldindata.org/grapher/{spec['slug']}.csv{QUERY}"
            req = urllib.request.Request(url, headers={"User-Agent": "Our World In Data data fetch/1.0"})
            with urllib.request.urlopen(req, timeout=60) as response:
                body = response.read()
            checked(body, spec["csvSha256"], url)
            cache_file.write_bytes(body)
        rows = csv.DictReader(io.StringIO(body.decode("utf-8-sig")))
        expected_columns = ["Entity", "Code", "Year", spec["column"]]
        if rows.fieldnames != expected_columns:
            raise ValueError(f"Unexpected input columns for {spec['slug']}: {rows.fieldnames}")
        for row in rows:
            if row["Entity"] in spec["entities"] and 1961 <= int(row["Year"]) <= spec["lastYear"] and row[spec["column"]] != "":
                writer.writerow([spec["slug"], row["Entity"], row["Code"], row["Year"], row[spec["column"]]])
    body = checked(selected.getvalue().encode("utf-8"), EXTRACT_SHA256, "selected extract")
    EXTRACT.parent.mkdir(parents=True, exist_ok=True)
    EXTRACT.write_bytes(body)


def source_record(spec):
    record = {key: spec[key] for key in ["id", "title", "license", "licenseUrl", "description", "sourceEdition", "originalUrl", "metadataUrl", "csvSha256"]}
    record.update({
        "url": f"https://ourworldindata.org/grapher/{spec['slug']}",
        "downloadUrl": f"https://ourworldindata.org/grapher/{spec['slug']}.csv{QUERY}",
        "snapshotDate": SNAPSHOT_DATE,
        "originalValueColumn": spec["column"],
        "sourceFlags": "not-provided",
        "flagsNote": "所下载的 Grapher CSV 没有逐行 FAO flag 或原始记录注释列。statistical 只区分现代统计序列与历史重建，不等于全部为直接观测或官方实测。",
    })
    if spec["indicatorId"] == "cropland_area":
        record["upstreamAnnotations"] = [{
            "entity": "Europe (FAO)",
            "text": "Break in 1992: the USSR's successors are split between Europe and Asia",
            "fromYear": 1992,
            "origin": "OWID chart metadata annotations",
        }]
    return record


def observation(spec, row):
    year = int(row["Year"])
    decimal = Decimal(row["Value"])
    value = int(decimal) if decimal == decimal.to_integral_value() else float(decimal)
    if not math.isfinite(value) or value < 0:
        raise ValueError(f"Invalid numeric input: {row}")
    region = spec["entities"][row["Entity"]]
    is_population = spec["indicatorId"] == "population"
    scopes = {
        "world": "全球：采用来源的 World 汇总；不由历史地图多边形求和。",
        "east-asia": "东亚：FAO 的 Eastern Asia 地理分组；不是东亚及太平洋、收入组或东亚地图视窗。",
        "europe": "欧洲：UN WPP 的 Europe (UN) 分组。" if is_population else "欧洲：FAO 的 Europe (FAO) 地理分组；含苏联解体前后的报告边界变化。",
        "china": "中国大陆统计范围：来源实体 China / CHN；不含港澳台；不是历代中国疆域。",
    }
    notes = ["数值保留下载文件的精度；缺值不作零值、插值或预测。"]
    if is_population:
        notes.append("联合国人口估计序列，不是逐年人口普查；2024 年以后未导入。")
    else:
        notes.append("原始 FAO 逐行状态标记未包含在 OWID CSV 中。")
    if region == "china":
        notes.append("使用 CHN，不使用范围更大的 China (FAO) 汇总。")
    segment = f"{'un-wpp2024' if is_population else 'fao'}-{region}"
    if region == "europe" and not is_population:
        segment += "-pre1992" if year < 1992 else "-post1992"
        notes.append("1991→1992 为报告范围断点；不得把跨段变化直接解释为真实增减。")
    return {
        "id": f"{spec['id']}-{region}-{year}",
        "indicatorId": spec["indicatorId"], "regionId": region,
        "year": year, "value": value, "unit": spec["unit"],
        "sourceId": spec["id"], "status": "statistical",
        "spatialScope": scopes[region], "notes": " ".join(notes),
        "sourceEntity": row["Entity"], "sourceEntityCode": row["Code"],
        "sourceFlags": "not-provided", "comparableSegment": segment,
    }


def build():
    body = checked(EXTRACT.read_bytes(), EXTRACT_SHA256, str(EXTRACT))
    by_slug = {spec["slug"]: spec for spec in SPECS}
    observations = []
    for row in csv.DictReader(io.StringIO(body.decode("utf-8"))):
        spec = by_slug[row["sourceSlug"]]
        if not 1961 <= int(row["Year"]) <= spec["lastYear"]:
            raise ValueError(f"Unexpected year: {row}")
        observations.append(observation(spec, row))
    keys = [(o["indicatorId"], o["regionId"], o["year"]) for o in observations]
    if len(keys) != len(set(keys)):
        raise ValueError("Duplicate observation keys")
    # A missing year is a gap, never an implicitly observed zero.
    for spec in SPECS:
        for region in spec["entities"].values():
            years = {o["year"] for o in observations if o["sourceId"] == spec["id"] and o["regionId"] == region}
            if years != set(range(1961, spec["lastYear"] + 1)):
                raise ValueError(f"Unexpected coverage change: {spec['slug']}/{region}")
    observations.sort(key=lambda o: (o["indicatorId"], o["regionId"], o["year"]))
    return {
        "schemaVersion": 1, "snapshotDate": SNAPSHOT_DATE,
        "sources": [source_record(spec) for spec in SPECS],
        "observations": observations,
        "coverageNotes": [
            "人口：全球、欧洲（UN）、中国大陆，1961–2023；东亚人口暂缺，未以东亚及太平洋或收入组代替。",
            "农作物用地和谷物产量：全球、东亚（FAO）、欧洲（FAO）、中国大陆，1961–2024。",
            "2024 年农作物用地和谷物产量保留，人口仍为空缺；不得沿用 2023 年人口假装为 2024 年值。",
            "Cropland 为 arable land + permanent crops，应标注农作物用地（含永久作物），不是狭义耕地、农业用地总面积或收获面积。",
            "谷物产量不是全部粮食产量或热量供给：不含豆类、薯类；稻谷使用带壳重量。",
            "欧洲 FAO 统计在 1991→1992 存在苏联解体相关的报告范围断点，记录以 comparableSegment 分段。",
            "现代区域统计范围与历史政权疆域分开；欧洲人口与农业数据采用各自发布者的地理分组，不能默认完全同口径计算比值。",
            "原始逐行质量标记在 OWID Grapher CSV 中不可用，均记作 not-provided；保留可获得的上游断点注释。",
        ],
        "provenance": {
            "method": "Select exact source entity/year rows; rename columns only; no sums, interpolation, forecast, or unit rescaling.",
            "sourceExtract": "data/source-extracts/modern-selected.csv",
            "sourceExtractSha256": EXTRACT_SHA256,
            "script": "scripts/import-modern-indicators.py",
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--download", action="store_true", help="Re-download/check pinned CSVs and rebuild the selected extract")
    parser.add_argument("--cache-dir", type=Path, default=Path(tempfile.gettempdir()) / "historical-atlas-modern-raw")
    parser.add_argument("--output", type=Path, default=ROOT / "data/indicators-modern.json")
    args = parser.parse_args()
    if args.download:
        download_extract(args.cache_dir)
    data = build()
    payload = json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temp = args.output.with_suffix(args.output.suffix + ".tmp")
    temp.write_text(payload, encoding="utf-8")
    temp.replace(args.output)
    print(f"Wrote {len(data['observations'])} observations to {args.output}")


if __name__ == "__main__":
    main()
