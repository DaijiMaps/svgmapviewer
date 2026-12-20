#!/usr/bin/env python3

import argparse
import json
import subprocess
import xml.etree.ElementTree as ET
from dataclasses import dataclass

from tools.common import Box, LabelText
from tools.config import DATA_DIR

####


@dataclass
class GenLabelsSvgOpts:
    layer: None = None
    viewbox: None | Box = None
    do_expand_texts: bool = False
    output_file: str = "output_file.svg"


@dataclass
class GenLabelsSvgCtx:
    texts: list[LabelText]


####


opts = GenLabelsSvgOpts()
ctx = GenLabelsSvgCtx([])


####


def expand_texts(input_file: str, output_file: str) -> None:
    p = subprocess.Popen(
        ["inkscape", "-T", input_file, "-o", output_file],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    p.communicate()


def write_svg(viewbox: Box) -> None:
    svg = ET.Element(
        "svg",
        {
            "xmlns": "http://www.w3.org/2000/svg",
            "viewBox": f" {viewbox['x']} {viewbox['y']} {viewbox['width']} {viewbox['height']}",
        },
    )

    for idx, text in enumerate(ctx.texts):
        a = text["attrs"]
        x = a["x"]
        y = a["y"]
        rotate = float(a["rotate"])
        scale2 = float(a["scale2"])
        scale1 = float(a["scale1"])
        # dy = a["dy"]
        transform = (
            f"translate({x}, {y}) rotate({rotate}) scale({scale2}) scale({scale1})"
        )
        text_ = ET.SubElement(
            svg,
            "text",
            {
                "font-family": a["font-family"],
                "font-weight": a["font-weight"],
                "font-size": a["font-size"],
                "text-anchor": a["text-anchor"],
                "transform": transform,
            },
        )
        for j, tspan in enumerate(text["children"]):
            a = tspan["attrs"]
            tspan_ = ET.SubElement(
                text_,
                "tspan",
                {
                    "x": a["x"],
                    "y": a["y"],
                },
            )
            tspan_.text = tspan["text"]

    tmp_file = opts.output_file
    if opts.do_expand_texts:
        tmp_file = opts.output_file + ".tmp"

    tree = ET.ElementTree(svg)
    ET.indent(tree, space="  ")
    tree.write(tmp_file, encoding="utf-8", xml_declaration=True)

    if opts.do_expand_texts:
        expand_texts(tmp_file, opts.output_file)


####


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument(
        "-o", "--output-file", type=str, help='output file (e.g. "output_file.svg")'
    )
    p.add_argument("-T", "--expand-texts", type=str, help="expand texts to paths")
    p.add_argument("layer", type=str, help='layer (e.g. "1F")')
    args = p.parse_args()

    if args.output_file is not None:
        opts.output_file = args.output_file
    if args.expand_texts is not None:
        opts.do_expand_texts = args.expand_texts
    layer = args.layer

    floors_labels_json = f"floors-labels-{layer}.json"

    with open(f"{DATA_DIR}/viewbox.json", "r", encoding="utf-8") as fh:
        viewbox = json.load(fh)
    with open(f"{DATA_DIR}/{floors_labels_json}", "r", encoding="utf-8") as fh:
        ctx.texts = json.load(fh)

    if viewbox is None:
        return

    write_svg(viewbox)


####


if __name__ == "__main__":
    main()
