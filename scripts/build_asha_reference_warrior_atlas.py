from __future__ import annotations

import argparse
import hashlib
import json
from copy import deepcopy
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "asset-sources/expedition/player/asha-reference-warrior-source"
BASE_ATLAS_JSON = ROOT / "public/assets/expedition/player/asha-v5-spritesheet.json"
TARGET_DIR = ROOT / "public/assets/expedition/player"
TARGET_JSON = TARGET_DIR / "asha-reference-warrior-spritesheet.json"
TARGET_PNG = TARGET_DIR / "asha-reference-warrior-spritesheet.png"
TARGET_REFERENCE = TARGET_DIR / "asha-reference-warrior-reference.png"
TARGET_MASTER_REFERENCE = TARGET_DIR / "asha-reference-warrior-master-reference.png"
DODGE_PREVIEW_JSON = TARGET_DIR / "asha-reference-warrior-dodge-preview-spritesheet.json"
DODGE_PREVIEW_PNG = TARGET_DIR / "asha-reference-warrior-dodge-preview-spritesheet.png"
APPROVED_WALK_SOURCE = SOURCE_DIR / "asha-reference-warrior-grounded-walk-approved-2048x1024-2026-09-11.png"
GROUNDED_WALK_JSON = TARGET_DIR / "asha-reference-warrior-grounded-walk-spritesheet.json"
GROUNDED_WALK_PNG = TARGET_DIR / "asha-reference-warrior-grounded-walk-spritesheet.png"
APPROVED_WALK_ROWS = ("walk", "run", "survey_walk")
APPROVED_RUN_SOURCE = SOURCE_DIR / "asha-reference-warrior-grounded-run-approved-2048x1024-2026-09-11.png"
GROUNDED_RUN_JSON = TARGET_DIR / "asha-reference-warrior-grounded-run-spritesheet.json"
GROUNDED_RUN_PNG = TARGET_DIR / "asha-reference-warrior-grounded-run-spritesheet.png"

TARGET_CELL_WIDTH = 390
TARGET_CELL_HEIGHT = 256
TARGET_GROUND_LINE_Y = 236
TARGET_DRAW_HEIGHT = 130
TARGET_SOURCE_HEIGHT = 224
TARGET_RUN_FRAME_DISTANCE = 26

SOURCES = {
    "idle": SOURCE_DIR / "asha-reference-warrior-idle-still-guard-pass1-normalized-4096x512-candidate-2026-05-30.png",
    "run": SOURCE_DIR / "asha-reference-warrior-run-framebyframe-pass1-normalized-4096x512-candidate-2026-05-30.png",
    "jump": SOURCE_DIR / "asha-reference-warrior-jump-framebyframe-pass1-normalized-4096x512-candidate-2026-05-30.png",
    "attack_pick_swing": SOURCE_DIR / "asha-reference-warrior-attack-chain-01-entry-horizontal-framebyframe-approved-4096x512-2026-06-03.png",
    "attack_pick_swing_alt": SOURCE_DIR / "asha-reference-warrior-attack-chain-02-rising-diagonal-framebyframe-approved-4096x512-2026-06-03.png",
    "attack_pick_swing_sweep": SOURCE_DIR / "asha-reference-warrior-attack-chain-03-heavy-sweep-framebyframe-approved-4096x512-2026-06-03.png",
    "hurt": SOURCE_DIR / "asha-reference-warrior-hurt-framebyframe-pass1-normalized-2560x512-candidate-2026-05-30.png",
    "dodge": SOURCE_DIR / "asha-reference-warrior-dodge-backstep-approved-3120x256-2026-06-05.png",
}

SOURCE_FRAME_COUNTS = {
    "idle": 8,
    "run": 8,
    "jump": 8,
    "attack_pick_swing": 8,
    "attack_pick_swing_alt": 8,
    "attack_pick_swing_sweep": 8,
    "hurt": 5,
    "dodge": 8,
}

ROW_INDEX = {
    "idle": 0,
    "walk": 1,
    "run": 2,
    "survey_walk": 3,
    "jump": 4,
    "fall": 5,
    "land": 6,
    "attack_pick_swing": 7,
    "hurt": 8,
    "interact": 9,
    "climb": 10,
    "push_pull": 11,
    "attack_pick_swing_alt": 12,
    "attack_pick_swing_sweep": 13,
    "dodge": 14,
}

ROW_SOURCE = {
    "idle": ("idle", [0, 1, 2, 3, 4, 5, 6, 7]),
    "walk": ("run", [0, 1, 2, 3, 4, 5, 6, 7]),
    "run": ("run", [0, 1, 2, 3, 4, 5, 6, 7]),
    "survey_walk": ("run", [0, 1, 2, 3, 4, 5, 6, 7]),
    "jump": ("jump", [0, 1, 2, 3, 4, 5, 6, 7]),
    "fall": ("jump", [3, 4, 5, 5, 6, 6, 7, 7]),
    "land": ("jump", [5, 6, 7, 7, 7, 7, 7, 7]),
    "attack_pick_swing": ("attack_pick_swing", [0, 1, 2, 3, 4, 5, 6, 7]),
    "attack_pick_swing_alt": ("attack_pick_swing_alt", [0, 1, 2, 3, 4, 5, 6, 7]),
    "attack_pick_swing_sweep": ("attack_pick_swing_sweep", [0, 1, 2, 3, 4, 5, 6, 7]),
    "hurt": ("hurt", [0, 1, 2, 3, 4]),
    "interact": ("idle", [0, 1, 2, 3, 4, 5]),
    "climb": ("jump", [0, 1, 2, 3, 4, 5, 6, 7]),
    "push_pull": ("attack_pick_swing", [0, 1, 2, 3, 4, 5, 6, 7]),
    "dodge": ("dodge", [0, 1, 2, 3, 4, 5, 6, 7]),
}

ROW_SPRITE_SCALE = {
    "idle": 1.015,
    "walk": 1.058,
    "run": 1.058,
    "survey_walk": 1.058,
    "jump": 1.016,
    "fall": 1.016,
    "land": 1.016,
    "attack_pick_swing": 1.018,
    "attack_pick_swing_alt": 1.018,
    "attack_pick_swing_sweep": 1.018,
    "hurt": 1.018,
    "interact": 1.018,
    "climb": 1.017,
    "push_pull": 1.018,
    "dodge": 1,
}


def frame_key(row_name: str, index: int) -> str:
    return f"{row_name}_{index:02d}"


def remove_chroma_background(image: Image.Image) -> Image.Image:
    rgba = image.convert("RGBA")
    data = np.array(rgba)
    rgb = data[..., :3].astype(np.int16)
    green_key = (
        (rgb[..., 1] > 130)
        & (rgb[..., 1] - rgb[..., 0] > 42)
        & (rgb[..., 1] - rgb[..., 2] > 42)
    )
    bright_green = (
        (rgb[..., 1] > 185)
        & (rgb[..., 0] < 115)
        & (rgb[..., 2] < 150)
    )
    key_mask = green_key | bright_green
    data[..., 3] = np.where(key_mask, 0, data[..., 3]).astype(np.uint8)
    visible = data[..., 3] > 0
    green_spill = visible & (rgb[..., 1] > rgb[..., 0] + 20) & (rgb[..., 1] > rgb[..., 2] + 20)
    neutral_green = np.maximum(rgb[..., 0], rgb[..., 2]) + 10
    data[..., 1] = np.where(green_spill, np.minimum(data[..., 1], neutral_green), data[..., 1]).astype(np.uint8)
    return Image.fromarray(data, "RGBA").filter(ImageFilter.GaussianBlur(radius=0.08))


def keep_visible_components(image: Image.Image, *, min_pixels: int = 80) -> Image.Image:
    rgba = image.convert("RGBA")
    data = np.array(rgba)
    alpha = data[..., 3] > 20
    height, width = alpha.shape
    seen = np.zeros((height, width), dtype=bool)
    components: list[list[tuple[int, int]]] = []

    for y in range(height):
        for x in range(width):
            if not alpha[y, x] or seen[y, x]:
                continue
            stack = [(x, y)]
            seen[y, x] = True
            pixels: list[tuple[int, int]] = []
            while stack:
                px, py = stack.pop()
                pixels.append((px, py))
                for nx, ny in ((px + 1, py), (px - 1, py), (px, py + 1), (px, py - 1)):
                    if 0 <= nx < width and 0 <= ny < height and alpha[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((nx, ny))
            if len(pixels) >= min_pixels:
                components.append(pixels)

    if not components:
        return rgba

    keep = np.zeros((height, width), dtype=bool)
    for component in components:
        for px, py in component:
            keep[py, px] = True

    data[..., 3] = np.where(keep, data[..., 3], 0).astype(np.uint8)
    return Image.fromarray(data, "RGBA")


def improve_gameplay_readability(image: Image.Image) -> Image.Image:
    rgba = image.convert("RGBA")
    alpha = rgba.getchannel("A")
    rgb = rgba.convert("RGB")
    rgb = ImageEnhance.Brightness(rgb).enhance(1.06)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
    rgb = ImageEnhance.Color(rgb).enhance(1.06)
    rgb = ImageEnhance.Sharpness(rgb).enhance(1.12)
    tuned = rgb.convert("RGBA")
    tuned.putalpha(alpha)
    return tuned


def extract_frames(source_name: str) -> list[Image.Image]:
    source = Image.open(SOURCES[source_name]).convert("RGBA")
    frame_count = SOURCE_FRAME_COUNTS[source_name]
    frames = []
    cell_w = source.width / frame_count
    min_component_pixels = 1000 if source_name == "jump" or source_name.startswith("attack_pick_swing") else 80
    for index in range(frame_count):
        left = max(0, round(index * cell_w))
        right = min(source.width, round((index + 1) * cell_w))
        frame = source.crop((left, 0, right, source.height))
        frame = remove_chroma_background(frame)
        frame = keep_visible_components(frame, min_pixels=min_component_pixels)
        frames.append(improve_gameplay_readability(frame))
    return frames


def extract_exact_cell_frames(source_name: str) -> list[Image.Image]:
    source = Image.open(SOURCES[source_name]).convert("RGBA")
    frame_count = SOURCE_FRAME_COUNTS[source_name]
    frames = []
    for index in range(frame_count):
        left = index * TARGET_CELL_WIDTH
        right = left + TARGET_CELL_WIDTH
        frames.append(source.crop((left, 0, right, TARGET_CELL_HEIGHT)))
    return frames


def trim_to_visible(image: Image.Image) -> Image.Image:
    alpha = image.getchannel("A")
    bbox = alpha.point(lambda value: 255 if value > 4 else 0).getbbox()
    return image.crop(bbox) if bbox else image


def measure_bounds(image: Image.Image, *, padding: int = 3) -> dict[str, int]:
    alpha = image.getchannel("A")
    bbox = alpha.point(lambda value: 255 if value > 4 else 0).getbbox()
    if bbox is None:
        return {"x": 0, "y": 0, "w": 1, "h": 1}
    left, top, right, bottom = bbox
    left = max(0, left - padding)
    top = max(0, top - padding)
    right = min(image.width, right + padding)
    bottom = min(image.height, bottom + padding)
    return {"x": left, "y": top, "w": right - left, "h": bottom - top}


def paste_sprite_cell(
    target: Image.Image,
    sprite: Image.Image,
    *,
    row_name: str,
    row_index: int,
    column: int,
    cell_w: int,
    cell_h: int,
    ground_line_y: int,
    max_source_height: int,
) -> dict[str, int]:
    fitted = trim_to_visible(sprite)
    max_source_width = cell_w - 12
    scale = min(
        max_source_height / fitted.height if fitted.height > 0 else 1,
        max_source_width / fitted.width if fitted.width > 0 else 1,
        1,
    ) * ROW_SPRITE_SCALE.get(row_name, 1)
    fitted = fitted.resize(
        (max(1, round(fitted.width * scale)), max(1, round(fitted.height * scale))),
        Image.Resampling.LANCZOS,
    )
    target_x = column * cell_w
    target_y = row_index * cell_h
    paste_x = target_x + round((cell_w - fitted.width) / 2)
    paste_y = target_y + ground_line_y - fitted.height
    target.alpha_composite(fitted, (paste_x, paste_y))
    final_cell = target.crop((target_x, target_y, target_x + cell_w, target_y + cell_h))
    final_bounds = measure_bounds(final_cell)
    return {
        "x": target_x,
        "y": target_y,
        "w": cell_w,
        "h": cell_h,
        "drawBounds": {
            "x": final_bounds["x"],
            "y": final_bounds["y"],
            "w": final_bounds["w"],
            "h": final_bounds["h"],
        },
        "groundLineY": ground_line_y,
    }


def paste_exact_sprite_cell(
    target: Image.Image,
    sprite: Image.Image,
    *,
    row_index: int,
    column: int,
    cell_w: int,
    cell_h: int,
    ground_line_y: int,
) -> dict[str, int]:
    target_x = column * cell_w
    target_y = row_index * cell_h
    target.alpha_composite(sprite, (target_x, target_y))
    final_cell = target.crop((target_x, target_y, target_x + cell_w, target_y + cell_h))
    final_bounds = measure_bounds(final_cell)
    return {
        "x": target_x,
        "y": target_y,
        "w": cell_w,
        "h": cell_h,
        "drawBounds": {
            "x": final_bounds["x"],
            "y": final_bounds["y"],
            "w": final_bounds["w"],
            "h": final_bounds["h"],
        },
        "groundLineY": ground_line_y,
    }


def build_approved_movement_atlas(
    source_path: Path,
    *,
    baseline_png: Path,
    baseline_json: Path,
    replaced_rows: tuple[str, ...],
    label: str,
) -> tuple[Image.Image, dict, dict]:
    """Replace fixed cells in a copy of an existing atlas, preserving every other row."""
    baseline_metadata = json.loads(baseline_json.read_text(encoding="utf-8"))
    with Image.open(baseline_png) as image:
        baseline = image.convert("RGBA")
    with Image.open(source_path) as image:
        if image.size != (2048, 1024):
            raise ValueError(f"Approved {label} source must be 2048x1024, got {image.size}")
        source = image.convert("RGBA")
    expected_size = (TARGET_CELL_WIDTH * 8, TARGET_CELL_HEIGHT * len(ROW_INDEX))
    if baseline.size != expected_size or any(
        baseline_metadata["frame"].get(key) != value
        for key, value in {
            "width": TARGET_CELL_WIDTH,
            "height": TARGET_CELL_HEIGHT,
            "groundLineY": TARGET_GROUND_LINE_Y,
        }.items()
    ):
        raise ValueError(f"{baseline_png.name} no longer matches the 390x256 cell / ground 236 contract")
    rows = {row["name"]: row for row in baseline_metadata["rows"]}
    if len(rows) != len(ROW_INDEX) or any(
        name not in rows or rows[name]["row"] != index for name, index in ROW_INDEX.items()
    ):
        raise ValueError(f"Baseline row layout changed; review the approved {label} import")

    # Whole 512px cells share one scale and anchor. Never fit individual silhouettes.
    # (256, 496) * 0.5 + (67, -12) = the atlas anchor (195, 236).
    cells = []
    frame_bounds = []
    for index in range(8):
        x, y = (index % 4) * 512, (index // 4) * 512
        frame = source.crop((x, y, x + 512, y + 512))
        source_bounds = frame.getchannel("A").getbbox()
        resized = frame.resize((256, 256), Image.Resampling.LANCZOS)
        resized_bounds = resized.getchannel("A").getbbox()
        if source_bounds is None or resized_bounds is None:
            raise ValueError(f"Approved {label} frame {index} is empty")
        left, top, right, bottom = resized_bounds
        placed_bounds = (left + 67, top - 12, right + 67, bottom - 12)
        if (
            placed_bounds[0] < 0 or placed_bounds[1] < 0
            or placed_bounds[2] > TARGET_CELL_WIDTH or placed_bounds[3] > TARGET_CELL_HEIGHT
        ):
            raise ValueError(f"Approved {label} frame {index} would clip visible pixels: {placed_bounds}")
        # Paste into an isolated cell so negative transparent padding cannot touch another row.
        cell = Image.new("RGBA", (TARGET_CELL_WIDTH, TARGET_CELL_HEIGHT), (0, 0, 0, 0))
        cell.paste(resized, (67, -12))
        cells.append(cell)
        frame_bounds.append({
            "frame": index,
            "sourceAlphaBounds": list(source_bounds),
            "resizedAlphaBounds": list(resized_bounds),
            "placedAlphaBounds": list(placed_bounds),
        })

    target = baseline.copy()
    metadata = deepcopy(baseline_metadata)
    replaced_keys = set()
    for row_name in replaced_rows:
        expected_keys = [frame_key(row_name, index) for index in range(8)]
        if rows[row_name]["frameCount"] != 8 or rows[row_name]["frames"] != expected_keys:
            raise ValueError(f"Baseline {row_name} no longer has the expected eight frames")
        for index, key in enumerate(expected_keys):
            region = metadata["regions"][key]
            expected_region = {
                "x": index * TARGET_CELL_WIDTH,
                "y": ROW_INDEX[row_name] * TARGET_CELL_HEIGHT,
                "w": TARGET_CELL_WIDTH,
                "h": TARGET_CELL_HEIGHT,
                "groundLineY": TARGET_GROUND_LINE_Y,
            }
            if any(region.get(field) != value for field, value in expected_region.items()):
                raise ValueError(f"Baseline region {key} no longer matches its fixed cell")
            target.paste(cells[index], (region["x"], region["y"]))
            region["drawBounds"] = {"x": 0, "y": 0, "w": TARGET_CELL_WIDTH, "h": TARGET_CELL_HEIGHT}
            metadata["poseSources"][key] = f"{source_path.name}:frame_{index:02d}"
            replaced_keys.add(key)

    preserved_names = [name for name in ROW_INDEX if name not in replaced_rows]
    for name in preserved_names:
        y = ROW_INDEX[name] * TARGET_CELL_HEIGHT
        box = (0, y, baseline.width, y + TARGET_CELL_HEIGHT)
        if baseline.crop(box).tobytes() != target.crop(box).tobytes():
            raise ValueError(f"Preserved row pixels changed: {name}")
    preserved_keys = set(baseline_metadata["regions"]) - replaced_keys
    for key in preserved_keys:
        if metadata["regions"][key] != baseline_metadata["regions"][key]:
            raise ValueError(f"Preserved region changed: {key}")
        if metadata["poseSources"].get(key) != baseline_metadata["poseSources"].get(key):
            raise ValueError(f"Preserved pose source changed: {key}")
    if any(metadata[key] != baseline_metadata[key] for key in ("frame", "draw", "rows")):
        raise ValueError(f"Approved {label} import changed the baseline scale, anchor, or cadence")
    report = {
        "preservedRowsRGBAIdentical": len(preserved_names),
        "preservedRegionsIdentical": len(preserved_keys),
        "movementRegionsReplaced": len(replaced_keys),
        "frameDrawAndCadenceUnchanged": True,
        "alphaBoundsConvention": "[left, top, right, bottom], right/bottom exclusive; alpha > 0",
        "frames": frame_bounds,
    }
    return target, metadata, report


def approved_movement_provenance(
    source_path: Path, baseline_png: Path, baseline_json: Path, replaced_rows: tuple[str, ...],
) -> dict:
    return {
        "file": source_path.name,
        "sha256": hashlib.sha256(source_path.read_bytes()).hexdigest(),
        "status": "owner-approved",
        "approvedDate": "2026-09-11",
        "baselineImage": baseline_png.name,
        "baselineImageSha256": hashlib.sha256(baseline_png.read_bytes()).hexdigest(),
        "baselineMetadata": baseline_json.name,
        "baselineMetadataSha256": hashlib.sha256(baseline_json.read_bytes()).hexdigest(),
        "replacedRows": list(replaced_rows),
        "sourceLayout": {"columns": 4, "rows": 2, "cellWidth": 512, "cellHeight": 512},
        "sourceAnchor": {"x": 256, "y": 496},
        "scale": 0.5,
        "resampling": "Pillow LANCZOS",
        "cellOffset": {"x": 67, "y": -12},
        "atlasAnchor": {"x": 195, "y": TARGET_GROUND_LINE_Y},
        "processing": "Whole-cell resize and translation only; no trim, key, or recolor.",
    }


def build_approved_walk_atlas(
    source_path: Path = APPROVED_WALK_SOURCE,
) -> tuple[Image.Image, dict, dict]:
    target, metadata, report = build_approved_movement_atlas(
        source_path,
        baseline_png=DODGE_PREVIEW_PNG,
        baseline_json=DODGE_PREVIEW_JSON,
        replaced_rows=APPROVED_WALK_ROWS,
        label="walk",
    )

    metadata["image"] = GROUNDED_WALK_PNG.name
    metadata["source"] = "asha-reference-warrior-grounded-walk-approved-2026-09-11"
    metadata["status"] = "approved-asha-reference-warrior-grounded-walk"
    metadata["description"] += (
        " Walk, run, and survey_walk now share the owner-approved eight-frame grounded "
        "walking cycle, with fixed cell anchors and the existing animation cadence and scale. "
        "All other animation rows are preserved from the dodge baseline."
    )
    metadata["approvedWalkSource"] = approved_movement_provenance(
        source_path, DODGE_PREVIEW_PNG, DODGE_PREVIEW_JSON, APPROVED_WALK_ROWS,
    )
    # Retain the existing walk-only report contract as well as its exact output metadata.
    report = {
        "nonmovementRowsRGBAIdentical": report.pop("preservedRowsRGBAIdentical"),
        "nonmovementRegionsIdentical": report.pop("preservedRegionsIdentical"),
        **report,
    }
    return target, metadata, report


def write_approved_walk_atlas() -> None:
    target, metadata, report = build_approved_walk_atlas()
    target.save(GROUNDED_WALK_PNG)
    GROUNDED_WALK_JSON.write_text(f"{json.dumps(metadata, indent=2)}\n", encoding="utf-8")
    print(f"Wrote {GROUNDED_WALK_PNG.relative_to(ROOT)}")
    print(f"Wrote {GROUNDED_WALK_JSON.relative_to(ROOT)}")
    print(json.dumps(report, indent=2))


def build_approved_run_atlas(
    source_path: Path = APPROVED_RUN_SOURCE,
) -> tuple[Image.Image, dict, dict]:
    target, metadata, report = build_approved_movement_atlas(
        source_path,
        baseline_png=GROUNDED_WALK_PNG,
        baseline_json=GROUNDED_WALK_JSON,
        replaced_rows=("run",),
        label="run",
    )
    metadata["image"] = GROUNDED_RUN_PNG.name
    metadata["source"] = "asha-reference-warrior-grounded-run-approved-2026-09-11"
    metadata["status"] = "approved-asha-reference-warrior-grounded-run"
    metadata["description"] += (
        " The run row now uses the owner-approved eight-frame running cycle, preserving "
        "its airborne frames with the same fixed source-cell scale and anchor. Walk, "
        "survey_walk, and all other rows remain unchanged from the approved walk atlas."
    )
    metadata["approvedRunSource"] = approved_movement_provenance(
        source_path, GROUNDED_WALK_PNG, GROUNDED_WALK_JSON, ("run",),
    )
    return target, metadata, report


def write_approved_run_atlas() -> None:
    target, metadata, report = build_approved_run_atlas()
    target.save(GROUNDED_RUN_PNG)
    GROUNDED_RUN_JSON.write_text(f"{json.dumps(metadata, indent=2)}\n", encoding="utf-8")
    print(f"Wrote {GROUNDED_RUN_PNG.relative_to(ROOT)}")
    print(f"Wrote {GROUNDED_RUN_JSON.relative_to(ROOT)}")
    print(json.dumps(report, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the Asha reference-warrior sprite atlases.")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument(
        "--approved-walk-only",
        action="store_true",
        help="Create the grounded-walk pair from the existing dodge baseline without rebuilding or overwriting it.",
    )
    modes.add_argument(
        "--approved-run-only",
        action="store_true",
        help="Create the grounded-run pair from the existing grounded-walk baseline without rebuilding or overwriting it.",
    )
    args = parser.parse_args()
    if args.approved_walk_only:
        write_approved_walk_atlas()
        return
    if args.approved_run_only:
        write_approved_run_atlas()
        return

    metadata = json.loads(BASE_ATLAS_JSON.read_text(encoding="utf-8"))
    cell_w = TARGET_CELL_WIDTH
    cell_h = TARGET_CELL_HEIGHT
    ground_line_y = TARGET_GROUND_LINE_Y
    max_source_height = TARGET_SOURCE_HEIGHT
    max_columns = max(len(source_indices) for _source_name, source_indices in ROW_SOURCE.values())
    target = Image.new("RGBA", (cell_w * max_columns, cell_h * len(ROW_INDEX)), (0, 0, 0, 0))
    extracted = {
        source_name: extract_exact_cell_frames(source_name) if source_name == "dodge" else extract_frames(source_name)
        for source_name in SOURCES
    }
    regions = {}
    pose_sources = {}

    for row_name, row_index in ROW_INDEX.items():
        source_name, source_indices = ROW_SOURCE[row_name]
        for column, source_index in enumerate(source_indices):
            key = frame_key(row_name, column)
            if source_name == "dodge":
                regions[key] = paste_exact_sprite_cell(
                    target,
                    extracted[source_name][source_index],
                    row_index=row_index,
                    column=column,
                    cell_w=cell_w,
                    cell_h=cell_h,
                    ground_line_y=ground_line_y,
                )
            else:
                regions[key] = paste_sprite_cell(
                    target,
                    extracted[source_name][source_index],
                    row_name=row_name,
                    row_index=row_index,
                    column=column,
                    cell_w=cell_w,
                    cell_h=cell_h,
                    ground_line_y=ground_line_y,
                    max_source_height=max_source_height,
                )
            pose_sources[key] = f"{SOURCES[source_name].name}:frame_{source_index:02d}"

    base_rows = {row["name"]: row for row in metadata["rows"]}
    rows = []
    for row_name, row_index in ROW_INDEX.items():
        next_row = deepcopy(base_rows.get(row_name, base_rows["attack_pick_swing"]))
        _source_name, source_indices = ROW_SOURCE[row_name]
        next_row["name"] = row_name
        next_row["row"] = row_index
        next_row["frameCount"] = len(source_indices)
        next_row["frames"] = [frame_key(row_name, index) for index in range(len(source_indices))]
        if row_name == "dodge":
            next_row["loop"] = False
        rows.append(next_row)

    metadata["image"] = TARGET_PNG.name
    metadata["source"] = "asha-reference-warrior-dodge-backstep-tone-matched-2026-06-05"
    metadata["status"] = "approved-asha-reference-warrior-dodge-backstep-tone-matched"
    metadata["productionReference"] = TARGET_REFERENCE.name
    metadata["masterReference"] = TARGET_MASTER_REFERENCE.name
    metadata["description"] = (
        "New Asha runtime atlas based on the user-provided warrior reference: dark-skinned "
        "braided explorer-warrior, bronze Egyptian armor, teal accents, tan field cloth, "
        "and the locked-reference vertical khopesh polearm. Idle, run, jump, hurt, and the "
        "upgraded three-hit attack chain use the new reference-warrior identity. The combo "
        "now separates a quick horizontal entry slash, rising diagonal follow-up, and heavy "
        "finisher sweep with clearer windup and follow-through poses. Utility "
        "rows borrow from those rows so the runtime atlas does not mix in older Asha identities "
        "while final utility animation rows await visual approval. The atlas also includes an "
        "approved eight-frame dodge/backstep row with the peak evade on frame 02 and a low, "
        "braced recovery through frames 06-07."
    )
    metadata["frame"]["width"] = cell_w
    metadata["frame"]["height"] = cell_h
    metadata["frame"]["groundLineY"] = ground_line_y
    metadata["draw"]["height"] = TARGET_DRAW_HEIGHT
    metadata["draw"]["sourceHeight"] = max_source_height
    metadata["draw"]["integratedAttackTool"] = True
    metadata["draw"]["suppressExternalWeapon"] = True
    metadata["draw"]["suppressExternalWeaponDuringAttack"] = True
    metadata["draw"]["suppressRuntimeAttackArc"] = True
    metadata["draw"]["rimLightColor"] = "rgba(253, 186, 116, 0.2)"
    metadata["draw"]["rimLightBlur"] = 2
    metadata["draw"]["warmLightStrength"] = 0.65
    metadata["draw"]["clarityFilter"] = "contrast(1.08) saturate(1.03)"
    metadata["draw"]["frameDistance"] = {
        "run": TARGET_RUN_FRAME_DISTANCE,
        "walk": 24,
        "survey_walk": 34,
    }
    metadata["draw"]["rowScaleMultipliers"] = {
        "walk": 0.965,
        "run": 0.965,
        "survey_walk": 0.965,
        "attack_pick_swing_sweep": 1.16,
    }
    metadata["draw"]["frameScaleMultipliers"] = {
        "attack_pick_swing_alt_02": 1.12,
        "attack_pick_swing_alt_03": 1.3,
        "attack_pick_swing_alt_04": 1.24,
        "attack_pick_swing_alt_05": 1.22,
    }
    metadata["draw"]["fixedFrame"] = {}
    metadata["draw"]["attackChainRows"] = [
        "attack_pick_swing",
        "attack_pick_swing_alt",
        "attack_pick_swing_sweep",
    ]
    metadata["draw"]["alternateAttackRows"] = metadata["draw"]["attackChainRows"]
    metadata["rows"] = rows
    metadata["regions"] = regions
    metadata["poseSources"] = pose_sources

    target.save(TARGET_PNG)
    trim_to_visible(extracted["idle"][0]).save(TARGET_REFERENCE)
    TARGET_JSON.write_text(f"{json.dumps(metadata, indent=2)}\n", encoding="utf-8")
    preview_metadata = deepcopy(metadata)
    preview_metadata["image"] = DODGE_PREVIEW_PNG.name
    target.save(DODGE_PREVIEW_PNG)
    DODGE_PREVIEW_JSON.write_text(f"{json.dumps(preview_metadata, indent=2)}\n", encoding="utf-8")
    print(f"Wrote {TARGET_PNG.relative_to(ROOT)}")
    print(f"Wrote {TARGET_JSON.relative_to(ROOT)}")
    print(f"Wrote {DODGE_PREVIEW_PNG.relative_to(ROOT)}")
    print(f"Wrote {DODGE_PREVIEW_JSON.relative_to(ROOT)}")
    print(f"Wrote {TARGET_REFERENCE.relative_to(ROOT)}")
    if APPROVED_WALK_SOURCE.exists():
        write_approved_walk_atlas()
    if APPROVED_RUN_SOURCE.exists():
        write_approved_run_atlas()


if __name__ == "__main__":
    main()
