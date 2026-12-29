#!/usr/bin/env python3
"""Import exact published population/cropland rows, without interpolation.

Default: rebuild from checked-in, SHA256-verified source extracts (offline).
--refresh: fetch OWID CSV + metadata, retain World/Europe/China, 100..1960.
--verify: verify extracts and confirm the generated JSON is reproducible.

Only Python's standard library is required. Source values are estimates;
preserving their digits does not imply corresponding historical precision.
"""

from __future__ import annotations

import argparse
import csv
from datetime import datetime
from decimal import Decimal, InvalidOperation
from hashlib import sha256
import io
import json
from pathlib import Path
import urllib.request
from zoneinfo import ZoneInfo


ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw/historical-indicators"
OUTPUT = ROOT / "data/indicators-historical.json"
MIN_YEAR, MAX_YEAR = 100, 1960
ENTITIES = {"World": "world", "Europe": "europe", "China": "china"}
DATASETS = {
    "population": {
        "slug": "population",
        "column": "Population",
        "variableId": 953903,
        "unit": "people",
        "outputUnit": "persons",
    },
    "cropland_area": {
        "slug": "cropland-use-over-the-long-term",
        "column": "Land use: Cropland",
        "variableId": 1269904,
        "unit": "hectares",
        "outputUnit": "ha",
    },
}


def encoded(value: object) -> bytes:
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode()


def digest(raw: bytes) -> str:
    return sha256(raw).hexdigest()


def fetch(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "Historical-Atlas-Data/1.0 (source-preserving research prototype)"})
    with urllib.request.urlopen(request, timeout=45) as response:
        if response.status != 200:
            raise ValueError(f"Unexpected response {response.status}: {url}")
        raw = response.read(8_000_001)
    if len(raw) > 8_000_000:
        raise ValueError(f"Unexpectedly large response: {url}")
    return raw


def parse_csv(raw: bytes, column: str) -> tuple[list[str], list[dict[str, str]]]:
    reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    if reader.fieldnames != ["Entity", "Code", "Year", column]:
        raise ValueError(f"Unexpected CSV schema: {reader.fieldnames}")
    return reader.fieldnames, list(reader)


def validate_rows(rows: list[dict[str, str]], column: str) -> None:
    seen = set()
    for row in rows:
        year = int(row["Year"])
        key = row["Entity"], year
        if key in seen:
            raise ValueError(f"Duplicate source row: {key}")
        seen.add(key)
        if row["Entity"] not in ENTITIES or not MIN_YEAR <= year <= MAX_YEAR:
            raise ValueError(f"Unexpected extracted entity/year: {key}")
        try:
            value = Decimal(row[column])
        except InvalidOperation as error:
            raise ValueError(f"Non-numeric source value: {key}") from error
        if not value.is_finite() or value < 0:
            raise ValueError(f"Invalid source value: {key}")
    for entity in ENTITIES:
        if not any(row["Entity"] == entity for row in rows):
            raise ValueError(f"Missing expected entity: {entity}")


def refresh(retrieved_date: str) -> None:
    files: dict[str, bytes] = {}
    manifest: dict = {
        "schemaVersion": 1,
        "retrievedDate": retrieved_date,
        "selection": {"entities": list(ENTITIES), "yearMinimum": MIN_YEAR, "yearMaximum": MAX_YEAR},
        "datasets": {},
        "licenseEvidence": [
            {
                "source": "HYDE 3.3 primary publication",
                "url": "https://public.yoda.uu.nl/geo/UU01/AEZZIT.html",
                "license": "CC BY 4.0",
                "checkedDate": "2026-12-27",
            },
            {
                "source": "HYDE 3.5 primary publication",
                "url": "https://public.yoda.uu.nl/geo/UU01/F45D44.html",
                "license": "CC BY 4.0",
                "checkedDate": "2026-12-27",
                "note": "OWID's full indicator metadata records CC BY-NC 4.0 for this same origin. Both statements are preserved; the extract is not advertised as commercially unrestricted.",
            },
        ],
    }
    for indicator, config in DATASETS.items():
        base = f"https://ourworldindata.org/grapher/{config['slug']}"
        csv_url = base + ".csv"
        metadata_url = base + ".metadata.json"
        full_metadata_url = f"https://api.ourworldindata.org/v1/indicators/{config['variableId']}.metadata.json"
        csv_raw, metadata_raw, full_raw = fetch(csv_url), fetch(metadata_url), fetch(full_metadata_url)
        metadata = json.loads(metadata_raw)
        columns = list(metadata["columns"].values())
        if len(columns) != 1 or columns[0]["owidVariableId"] != config["variableId"]:
            raise ValueError(f"Upstream indicator changed: {indicator}")
        if columns[0]["unit"] != config["unit"]:
            raise ValueError(f"Upstream unit changed: {indicator}")
        full_metadata = json.loads(full_raw)
        if full_metadata.get("id") != config["variableId"] or full_metadata.get("nonRedistributable"):
            raise ValueError(f"Upstream identity or redistribution terms require review: {indicator}")
        fieldnames, all_rows = parse_csv(csv_raw, config["column"])
        rows = [row for row in all_rows if row["Entity"] in ENTITIES and MIN_YEAR <= int(row["Year"]) <= MAX_YEAR and row[config["column"]].strip()]
        rows.sort(key=lambda row: (row["Entity"], int(row["Year"])))
        validate_rows(rows, config["column"])
        buffer = io.StringIO(newline="")
        writer = csv.DictWriter(buffer, fieldnames=fieldnames, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
        extract = buffer.getvalue().encode()
        extract_name = indicator + ".csv"
        metadata_name = indicator + ".metadata.json"
        full_name = indicator + ".full-metadata.json"
        files.update({extract_name: extract, metadata_name: metadata_raw, full_name: full_raw})
        manifest["datasets"][indicator] = {
            "sourcePageUrl": base,
            "downloadUrl": csv_url,
            "rawSha256": digest(csv_raw),
            "rawByteLength": len(csv_raw),
            "rawRowCount": len(all_rows),
            "extractFile": extract_name,
            "extractSha256": digest(extract),
            "retainedRowCount": len(rows),
            "metadataUrl": metadata_url,
            "metadataFile": metadata_name,
            "metadataSha256": digest(metadata_raw),
            "fullMetadataUrl": full_metadata_url,
            "fullMetadataFile": full_name,
            "fullMetadataSha256": digest(full_raw),
            "variableId": config["variableId"],
            "sourceColumn": config["column"],
            "sourceUnit": config["unit"],
            "conversion": "people → persons (factor 1)" if indicator == "population" else "hectares → ha (factor 1)",
        }
    # Nothing is written until every download and validation has succeeded.
    RAW.mkdir(parents=True, exist_ok=True)
    for name, raw in files.items():
        (RAW / name).write_bytes(raw)
    (RAW / "manifest.json").write_bytes(encoded(manifest))


def load_extracts() -> tuple[dict, dict[str, list[dict[str, str]]]]:
    manifest = json.loads((RAW / "manifest.json").read_bytes())
    if manifest["selection"] != {"entities": list(ENTITIES), "yearMinimum": MIN_YEAR, "yearMaximum": MAX_YEAR}:
        raise ValueError("Extract selection differs from the import contract")
    rows_by_indicator = {}
    for indicator, config in DATASETS.items():
        entry = manifest["datasets"][indicator]
        for name_key, hash_key in [("extractFile", "extractSha256"), ("metadataFile", "metadataSha256"), ("fullMetadataFile", "fullMetadataSha256")]:
            raw = (RAW / entry[name_key]).read_bytes()
            if digest(raw) != entry[hash_key]:
                raise ValueError(f"Source integrity failure: {entry[name_key]}")
        _, rows = parse_csv((RAW / entry["extractFile"]).read_bytes(), config["column"])
        validate_rows(rows, config["column"])
        if len(rows) != entry["retainedRowCount"]:
            raise ValueError(f"Source row count changed: {indicator}")
        rows_by_indicator[indicator] = rows
    return manifest, rows_by_indicator


def sources(manifest: dict) -> list[dict]:
    definitions = [
        ("population-hyde33-owid", "population", "历史人口：HYDE 3.3 / Our World in Data", "CC BY 4.0", [100, 1799], "HYDE 3.3 (2023)", "https://doi.org/10.24416/UU01-AEZZIT", "1800 年前的人口重建；上游提供离散年份，不是逐年户籍统计。OWID 整理并提供地区汇总。"),
        ("population-gapminder7-owid", "population", "历史人口：Gapminder v7 / Our World in Data", "CC BY 4.0", [1800, 1949], "Gapminder v7 (2022)", "https://www.gapminder.org/data/documentation/gd003/", "1800–1949 年人口估计，经 Gapminder 与 OWID 整理；部分年度值包含上游估算或平滑，不能视作每年实测人口。"),
        ("population-unwpp2024-owid", "population", "历史人口：UN WPP 2024 / Our World in Data", "CC BY 3.0 IGO (UN); CC BY 4.0 (OWID processing)", [1950, 1960], "UN WPP 2024 estimates", "https://population.un.org/wpp/downloads/", "1950–1960 年联合国历史人口估计，经 OWID 整理；本文件不包含未来预测，也不把估计总人口称为直接户籍计数。"),
        ("cropland-hyde35-owid", "cropland_area", "耕地面积：HYDE 3.5 / Our World in Data", "CC BY-NC 4.0 recorded by OWID; primary HYDE landing states CC BY 4.0; see licenseNote", [100, 1960], "HYDE 3.5 (2025)", "https://doi.org/10.24416/UU01-F45D44", "HYDE 的土地利用重建，经 OWID 整理；耕地为 arable land and permanent crops，单位公顷，不是收获面积、单产或粮食吨数。"),
    ]
    result = []
    for id_, indicator, title, license_, years, version, primary, description in definitions:
        entry = manifest["datasets"][indicator]
        source = {
            "id": id_, "title": title, "url": entry["sourcePageUrl"],
            "license": license_, "description": description,
            "version": version, "yearRange": years, "primarySourceUrl": primary,
            "retrievedDate": manifest["retrievedDate"],
            "provenance": {**entry, "rawDirectory": "data/raw/historical-indicators"},
        }
        if indicator == "cropland_area":
            source["licenseNote"] = "2026-12-27 核验：Utrecht HYDE 3.5 主页面写 CC BY 4.0，OWID 完整元数据仍记 CC BY-NC 4.0。本原型保留两者，不将此衍生数据宣传为可不受限制商用；商业复用前需确认具体版本许可。"
        result.append(source)
    return result


def build(manifest: dict, rows_by_indicator: dict[str, list[dict[str, str]]]) -> dict:
    observations = []
    for indicator, rows in rows_by_indicator.items():
        config = DATASETS[indicator]
        for row in rows:
            year = int(row["Year"])
            entity = row["Entity"]
            region = ENTITIES[entity]
            decimal = Decimal(row[config["column"]])
            value = int(decimal) if decimal == decimal.to_integral_value() else float(decimal)
            if indicator == "cropland_area":
                source_id = "cropland-hyde35-owid"
                notes = "土地利用模型重建；保留上游实际年份与数值，未插值。面积不是粮食产量。"
            elif year < 1800:
                source_id = "population-hyde33-owid"
                notes = "HYDE 人口重建；保留上游实际年份与数值，未插值，不是逐年实测或户籍登记。"
            elif year < 1950:
                source_id = "population-gapminder7-owid"
                notes = "Gapminder 年度人口估计；上游可能含估算和平滑，本项目未插值，非每年实测。"
            else:
                source_id = "population-unwpp2024-owid"
                notes = "联合国历史人口估计，经 OWID 整理；非预测，本项目未插值。"
            if entity == "China":
                scope = "来源单列 China (CHN) 的固定地理统计区，按来源现行边界回溯；不等于某朝代疆域，也不代表东亚总量。"
            elif entity == "World":
                scope = "上游 World 全球汇总；不是将当前地图中历史政权数值相加。"
            elif indicator == "population" and year < 1800:
                scope = "上游 HYDE Europe 大洲人口估计；不是欧盟或某历史国家。1800 年起汇总方法改变。"
            else:
                scope = "上游 Europe 区域汇总；按来源的固定地理分组，不是欧盟或当前历史疆域。"
            observations.append({
                "id": f"{indicator}-{region}-{year}",
                "indicatorId": indicator, "regionId": region, "year": year,
                "value": value, "unit": config["outputUnit"],
                "sourceId": source_id, "status": "reconstruction",
                "spatialScope": scope, "notes": notes,
                "sourceEntity": entity, "sourceCode": row["Code"],
                "originalValue": row[config["column"]], "originalUnit": config["unit"],
            })
    observations.sort(key=lambda item: (item["indicatorId"], item["regionId"], item["year"]))
    ids = [item["id"] for item in observations]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate output observation IDs")
    return {
        "schemaVersion": 1,
        "sources": sources(manifest),
        "observations": observations,
        "coverageNotes": [
            "仅导入来源已有的 100–1960 年 World、Europe、China 记录；缺年保持缺失，本项目没有插值或把邻近年份改写成地图年份。",
            "东亚未接入：来源没有匹配的东亚汇总，不能把 China 当成东亚，也不拼接缺失地区后冒充完整总量。",
            "人口在 1800 年和 1950 年更换来源，可能产生方法断点；早期为 HYDE 3.3，1800–1949 为 Gapminder v7，1950–1960 为 UN WPP 2024。",
            "耕地使用 HYDE 3.5，早期人口使用 HYDE 3.3；不同版本可能有方法差异，不把它们自动组合成粮食承载力或因果结论。",
            "所有值标为 reconstruction，表示重建或人口估计，不意味着未经来源处理的直接观测。上游年度估计可能已插值或平滑，本项目只保留原始发布行。",
            "区域按来源固定地理范围，不与历史政权多边形自动连接。China 不代表汉、唐、宋、明等朝代的实际疆域。",
            "数量单位分别为人和公顷（1 ha = 10,000 m²），原值未缩放；不是百万单位。耕地面积不等于作物收获面积或粮食产量。",
            "页面可显示最近来源年份，但必须显著保留该资料年份和与地图年份的差距，不能暗示存在 1279 或 1492 年精确记录。",
            "数值的小数位或个位仅为上游文件精度，不代表史料能精确到一个人或一公顷；展示宜用约数。",
        ],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true", help="Download fresh source CSV/metadata and replace checked-in extracts")
    parser.add_argument("--verify", action="store_true", help="Check reproducibility without changing generated JSON")
    parser.add_argument("--retrieved-date", default=datetime.now(ZoneInfo("Asia/Shanghai")).date().isoformat())
    args = parser.parse_args()
    if args.refresh and args.verify:
        parser.error("--refresh and --verify cannot be combined")
    if args.refresh:
        refresh(args.retrieved_date)
    manifest, rows = load_extracts()
    result = build(manifest, rows)
    output = encoded(result)
    if args.verify:
        if OUTPUT.read_bytes() != output:
            raise SystemExit("Generated JSON does not match the verified source extracts; rebuild it.")
        print(f"Verified {len(result['observations'])} exact source observations; no interpolation.")
    else:
        OUTPUT.write_bytes(output)
        print(f"Wrote {len(result['observations'])} observations to {OUTPUT.relative_to(ROOT)}")
    for indicator in DATASETS:
        for region in ENTITIES.values():
            selected = [o for o in result["observations"] if o["indicatorId"] == indicator and o["regionId"] == region]
            print(f"  {indicator}: {region}: {len(selected)} points, {selected[0]['year']}–{selected[-1]['year']}")


if __name__ == "__main__":
    main()
