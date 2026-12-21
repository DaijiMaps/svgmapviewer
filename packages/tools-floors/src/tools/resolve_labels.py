#!/usr/bin/env python3

import argparse
import json
import math
import sys
from dataclasses import dataclass

from tools.common import FloorAddress, LabelParams, LabelText, LabelTspan
from tools.config import (
    AREA_RATIO,
    DATA_DIR,
    FONT_FAMILY,
    FONT_SIZE,
    FONT_WEIGHT,
    LAYER_DEFAULT,
    LINE_HEIGHT,
    LONG_ARATIO_THRESHOLD,
)

####


@dataclass
class ResolveLabelsOpts:
    layer = LAYER_DEFAULT
    line_height = LINE_HEIGHT
    font_family = FONT_FAMILY
    font_size = FONT_SIZE
    font_weight = FONT_WEIGHT
    area_ratio = AREA_RATIO
    use_prefix = False
    labels_json = f".labels-{LAYER_DEFAULT}.json"
    labels_nowrap_json = f".labels-nowrap-{LAYER_DEFAULT}.json"
    floors_addresses_json = f"floors-addresses-{LAYER_DEFAULT}.json"
    floors_names_json = f"floors-names-{LAYER_DEFAULT}.json"
    floors_labels_json = f"floors-labels-{LAYER_DEFAULT}.json"


@dataclass
class ResolveLabelsCtx:
    params: list[LabelParams]
    addresses: dict[str, FloorAddress]
    names: dict[str, list[str]]
    address_to_names: dict[str, list[str]]
    name_to_params: dict[str, LabelParams]
    name_to_params_nowrap: dict[str, LabelParams]
    texts: list[LabelText]


####


opts = ResolveLabelsOpts()
ctx = ResolveLabelsCtx([], {}, {}, {}, {}, {}, [])


####


def prepare():
    with open(f"{DATA_DIR}/{opts.labels_json}", "r", encoding="utf-8") as fh:
        params = json.load(fh)
        for param in params:
            name = param["name"]
            ctx.name_to_params[name] = param

    with open(f"{DATA_DIR}/{opts.labels_nowrap_json}", "r", encoding="utf-8") as fh:
        params = json.load(fh)
        for param in params:
            name = param["name"]
            ctx.name_to_params_nowrap[name] = param

    with open(f"{DATA_DIR}/{opts.floors_addresses_json}", "r", encoding="utf-8") as fh:
        ctx.addresses = json.load(fh)

    with open(f"{DATA_DIR}/{opts.floors_names_json}", "r", encoding="utf-8") as fh:
        names = json.load(fh)
        for name, astrs in names.items():
            for astr in astrs:
                ctx.address_to_names.setdefault(astr, []).append(name)


def make_label_text(
    words: list[str],
    x: float,
    y: float,
    rotate: float,
    scale2: float,
    scale1: float,
    dy: float,
) -> LabelText:
    tspans: list[LabelTspan] = []
    for idx, word in enumerate(words):
        tspan: LabelTspan = {
            "attrs": {
                "x": "0",
                "y": f"{opts.line_height * idx}em",
            },
            "text": word,
        }
        tspans.append(tspan)
    text: LabelText = {
        "attrs": {
            "font-family": f"{opts.font_family}",
            "font-weight": f"{opts.font_weight}",
            "font-size": f"{opts.font_size}px",
            "text-anchor": "middle",
            "x": str(x),
            "y": str(y),
            "rotate": str(rotate),
            "scale2": str(scale2),
            "scale1": str(scale1),
            "dy": str(dy),
        },
        "children": tspans,
    }
    return text


def make_label_text_long(
    words: list[str],
    x: float,
    y: float,
    rotate: float,
    scale2: float,
    scale1: float,
    dy: float,
) -> LabelText:
    name = " ".join(words)
    print(f"long: {name}", file=sys.stderr)
    return make_label_text([name], x, y, rotate, scale2, scale1, dy)


def calc_transform(
    point: FloorAddress, name: str
) -> tuple[float, float, float, float, float, float, bool]:
    dst = point["area"]
    # print(f"{name}: params.area={src} point.area={dst} s={round(s, 2)}")
    x = float(point["x"])
    y = float(point["y"])
    rx = float(point["rx"])
    ry = float(point["ry"])

    aratio = rx / ry if rx > ry else ry / rx
    long = aratio > LONG_ARATIO_THRESHOLD

    params = ctx.name_to_params[name] if not long else ctx.name_to_params_nowrap[name]
    src = params["area"]
    s = params["s"]
    dy = params["dy"]

    rotate = 0 if ry / rx < 1.01 else 90

    scale2 = dst * opts.area_ratio / src
    scale = round(math.sqrt(scale2), 4)

    # return (f"translate({x}, {y}) rotate({rotate}) scale({scale}) scale({s}) translate(0, {-dy})", long)
    return (x, y, rotate, scale, s, dy, long)


def proc_name(point: FloorAddress, name: str):
    params = ctx.name_to_params[name]

    (x, y, rotate, scale2, scale1, dy, long) = calc_transform(point, name)
    words = name.strip().split(" ")
    num: list[str] = [words[0]] if opts.use_prefix else []
    pat = params["pat"]
    if len(pat) > 0:
        words = pat.strip().split("///")
        if opts.use_prefix:
            words = num + words

    text = (
        make_label_text(words, x, y, rotate, scale2, scale1, dy)
        if not long
        else make_label_text_long(words, x, y, rotate, scale2, scale1, dy)
    )
    ctx.texts.append(text)


def proc() -> None:
    for astr, point in ctx.addresses.items():
        if astr not in ctx.address_to_names:
            continue
        names = ctx.address_to_names[astr]
        # XXX
        # XXX
        # XXX
        name = names[0]
        # XXX
        # XXX
        # XXX
        proc_name(point, name)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("layer", type=str, help='layer (e.g. "1F")')
    p.add_argument("-a", "--area-ratio", type=float)
    p.add_argument("-F", "--font-family", type=str)
    p.add_argument("-f", "--font-size", type=float)
    p.add_argument("-w", "--font-weight", type=float)
    p.add_argument("-l", "--line-height", type=float)
    p.add_argument("-p", "--use-prefix", action="store_true")
    args = p.parse_args()

    if args.area_ratio is not None:
        opts.area_ratio = args.area_ratio
    if args.font_family is not None:
        opts.font_family = args.font_family
    if args.font_size is not None:
        opts.font_size = args.font_size
    if args.font_weight is not None:
        opts.font_weight = args.font_weight
    if args.line_height is not None:
        opts.line_height = args.line_height
    if args.use_prefix is not None:
        opts.use_prefix = args.use_prefix
    layer = args.layer

    opts.labels_json = f".labels-{layer}.json"
    opts.labels_nowrap_json = f".labels-nowrap-{layer}.json"
    opts.floors_addresses_json = f"floors-addresses-{layer}.json"
    opts.floors_names_json = f"floors-names-{layer}.json"
    opts.floors_labels_json = f"floors-labels-{layer}.json"

    prepare()
    proc()
    with open(f"{DATA_DIR}/{opts.floors_labels_json}", "w", encoding="utf-8") as fh:
        json.dump(ctx.texts, fh, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
