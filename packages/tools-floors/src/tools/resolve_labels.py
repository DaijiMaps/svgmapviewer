#!/usr/bin/env python3

import argparse
import json
import math
from dataclasses import dataclass
from pathlib import Path

from tools.common import FloorAddress, LabelParams, LabelText, LabelTspan
from tools.config import (
    AREA_RATIO,
    FONT_FAMILY,
    FONT_SIZE,
    FONT_WEIGHT,
    LAYER_DEFAULT,
    LINE_HEIGHT,
    LONG_ARATIO_RATIO,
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
    long_ratio = LONG_ARATIO_RATIO
    use_prefix = False
    labels_json = "./.labels-XXX.json"
    labels_nowrap_json = "./.labels-nowrap-XXX.json"
    floors_addresses_json = "./floors-addresses-XXX.json"
    floors_names_json = "./floors-names-XXX.json"
    output_labels_json = "./floors-labels-XXX.json"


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
    with open(opts.labels_json, "r", encoding="utf-8") as fh:
        params = json.load(fh)
        for param in params:
            name = param["name"]
            ctx.name_to_params[name] = param

    with open(opts.labels_nowrap_json, "r", encoding="utf-8") as fh:
        params = json.load(fh)
        for param in params:
            name = param["name"]
            ctx.name_to_params_nowrap[name] = param

    with open(opts.floors_addresses_json, "r", encoding="utf-8") as fh:
        ctx.addresses = json.load(fh)

    with open(opts.floors_names_json, "r", encoding="utf-8") as fh:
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
    name: list[str] = (
        [" ".join(words)] if not opts.use_prefix else [words[0], " ".join(words[1:])]
    )
    return make_label_text(name, x, y, rotate, scale2, scale1, dy)


def calc_transform(
    point: FloorAddress, name: str
) -> tuple[float, float, float, float, float, float, bool]:
    # dst = point["area"]
    # print(f"{name}: params.area={src} point.area={dst} s={round(s, 2)}")
    x = point["x"]
    y = point["y"]
    rx = point["rx"]
    ry = point["ry"]

    aratio = rx / ry if rx > ry else ry / rx
    # long = aratio > LONG_ARATIO_THRESHOLD
    dst = rx * ry * math.pi

    short_params = ctx.name_to_params[name]
    long_params = ctx.name_to_params_nowrap[name]

    # decide if long (nowrap) label is used or not!
    long = long_params["aratio"] < aratio * opts.long_ratio

    params = short_params if not long else long_params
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
    p.add_argument("-L", "--labels-json", type=Path)
    p.add_argument("-A", "--addresses-json", type=Path)
    p.add_argument("-N", "--names-json", type=Path)
    p.add_argument("-O", "--output-labels-json", type=Path)
    p.add_argument("-a", "--area-ratio", type=float)
    p.add_argument("-F", "--font-family", type=str)
    p.add_argument("-f", "--font-size", type=float)
    p.add_argument("-w", "--font-weight", type=float)
    p.add_argument("-l", "--line-height", type=float)
    p.add_argument("-r", "--long-ratio", type=float)
    p.add_argument("-p", "--use-prefix", action="store_true")
    args = p.parse_args()

    if args.labels_json is not None:
        opts.labels_json = Path.resolve(args.labels_json)
    if args.addresses_json is not None:
        opts.floors_addresses_json = Path.resolve(args.addresses_json)
    if args.names_json is not None:
        opts.floors_names_json = Path.resolve(args.names_json)
    if args.output_labels_json is not None:
        opts.output_labels_json = Path.resolve(args.output_labels_json)
    if args.area_ratio is not None:
        opts.area_ratio = args.area_ratio
    if args.long_ratio is not None:
        opts.long_ratio = args.long_ratio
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

    opts.labels_json = opts.labels_json.replace("XXX", layer)
    opts.labels_nowrap_json = opts.labels_json.replace("XXX", f"nowrap-{layer}")
    opts.floors_addresses_json = opts.floors_addresses_json.replace("XXX", layer)
    opts.floors_names_json = opts.floors_names_json.replace("XXX", layer)
    opts.output_labels_json = opts.output_labels_json.replace("XXX", layer)

    prepare()
    proc()
    with open(opts.output_labels_json, "w", encoding="utf-8") as fh:
        json.dump(ctx.texts, fh, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
