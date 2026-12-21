#!/usr/bin/env python3

import argparse
import html
import io
import json
import math
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

from diskcache import Cache

from tools.common import (
    BB,
    Label,
    eprint,
    make_spans,
    read_names,
    read_patterns,
)
from tools.config import DATA_DIR, FONT_SIZE, LINE_HEIGHT
from tools.svg import write_svg_footer, write_svg_header

####


@dataclass
class GenLabelOpts:
    circle_area: float
    font_size: float
    line_height: float
    output_file: None | str
    output_json: bool
    use_prefix: bool
    no_wrap: bool


@dataclass
class LabelParams:
    scale: float
    dy: float
    area: float


@dataclass
class GenLabelCtx:
    name_to_pat: dict[str, str]
    name_to_spans: dict[str, list[str]]

    names: dict[str, list[str]]

    id_to_bb: dict[str, BB]
    idx_to_numbered_name: dict[int, str]
    idx_to_params: dict[int, LabelParams]

    word_to_idx: dict[str, int]


####


TEXT_ID_LINE_RE = re.compile("text[0-9]+,")  # inkscape -S output
TEXT_ID_RE = re.compile("text([0-9]+)")
TSPAN_ID_LINE_RE = re.compile("tspan[0-9]+,")  # inkscape -S output
TSPAN_ID_RE = re.compile("tspan([0-9]+)")


####


opts = GenLabelOpts(1, FONT_SIZE, LINE_HEIGHT, None, False, False, False)
ctx = GenLabelCtx({}, {}, {}, {}, {}, {}, {})

cache = Cache(".gen-labels-cache")


####


# read names and output patterns that needs fixups
#
# INPUT:
# グランドセイコー
#
# OUTPUT:
# グランドセイコー@@@グランド///セイコー
#
# where split-patterns.txt has
# グランドセイコー@@@グランド セイコー
def gen_labels(names_txt: str) -> None:
    name_to_pat: dict[str, str] = read_patterns()
    num_to_name: dict[str, str] = read_names(names_txt, opts.use_prefix)
    name_to_spans: dict[str, str] = make_spans(num_to_name, name_to_pat)

    with open("/tmp/names-patterns.txt", "w", encoding="utf-8") as fh:
        fh.writelines(f"{name}@@@{spans}\n" for name, spans in name_to_spans.items())


####


def make_patterns(names_txt: str) -> None:
    gen_labels(names_txt)

    with open("/tmp/names-patterns.txt", "r", encoding="utf-8") as fh:
        for line in fh:
            (name, pat) = line.strip().split("@@@")
            spans = pat.split("///")
            ctx.name_to_pat[name] = pat
            ctx.name_to_spans[name] = spans


def make_idxs(names_txt: str) -> None:
    with open(f"{DATA_DIR}/{names_txt}", "r", encoding="utf-8") as fh:
        for idx, line in enumerate(fh.readlines()):
            numbered_name = line.strip()
            ctx.idx_to_numbered_name[idx] = numbered_name
            eprint(f"IDX: {idx} => {numbered_name}")


def get_name(idx) -> None | str:
    numbered_name = ctx.idx_to_numbered_name[idx]
    numbered_words = numbered_name.split(" ")
    # if len(numbered_words) < 2:
    #    None
    # heads = [numbered_words[0]] if use_prefix else []
    words = numbered_words[1:] if opts.use_prefix else numbered_words
    name = " ".join(words)
    # print('XXX get_name', idx, ':::', words, ':::', name)
    return name


def get_num_spans(numbered_name: str) -> list[str]:
    # numbered_name = idx_to_numbered_name[idx]
    numbered_words = numbered_name.split(" ")
    # if len(numbered_words) < 2:
    #    None
    heads = [numbered_words[0]] if opts.use_prefix else []
    words = numbered_words[1:] if opts.use_prefix else numbered_words
    name = " ".join(words)
    spans = ctx.name_to_spans.get(name, words)
    res = heads + spans
    if opts.no_wrap:
        res = [" ".join(res)]
        print("res", res, file=sys.stderr)
    return res


def make_tmp_svg(
    idx_to_numbered_name: dict[int, str], opts: GenLabelOpts
) -> dict[str, int]:
    svg_texts: dict[int, list[str]] = {}
    svg_tspans: dict[str, int] = {}

    word_idx = 0
    for idx, numbered_name in idx_to_numbered_name.items():
        spans = get_num_spans(numbered_name)
        if spans is None:
            continue
        svg_texts[idx] = spans
        for word in spans:
            svg_tspans[word] = word_idx
            word_idx = word_idx + 1

    with open("/tmp/gen-labels-names.svg", "w", encoding="utf-8") as fh:
        write_svg_header(fh, opts.font_size)
        for idx, spans in svg_texts.items():
            fh.write(f"<text id='text{idx}' text-anchor='middle'>\n")
            for i, word in enumerate(spans):
                word_idx = svg_tspans[word]
                fh.write(
                    f"<tspan id='tspan{word_idx}' x='0' y='{LINE_HEIGHT * i}em'>{html.escape(word)}</tspan>\n"
                )
            fh.write("</text>\n")
        write_svg_footer(fh)

    return svg_tspans


def get_bboxes() -> dict[str, BB]:
    p = subprocess.Popen(
        ["inkscape", "-S", "/tmp/gen-labels-names.svg"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    stdout, _ = p.communicate()

    res: dict[str, BB] = {}

    for line in stdout.strip().split("\n"):
        (id, x, y, w, h) = line.strip().split(",")
        bb: BB = (float(x), float(y), float(w), float(h))
        res[id] = bb

    return res


@cache.memoize()
def calc_params1(
    id_to_bb: dict[str, BB],
    idx_to_numbered_name: dict[int, str],
    word_to_idx: dict[str, int],
    opts: GenLabelOpts,
) -> dict[int, LabelParams]:
    res = {}
    # XXX circle1
    (_cx, cy, _cw, ch) = id_to_bb["circle1"]
    # ox = cx + cw / 2
    oy = cy + ch / 2

    text_id_to_bb = {}
    word_idx_to_bb = {}

    # eprint("id_to_bb", ctx.id_to_bb)
    for id, bb in ctx.id_to_bb.items():
        m = TEXT_ID_RE.match(id)
        if m is not None:
            idx = int(m[1])
            text_id_to_bb[idx] = bb
        m = TSPAN_ID_RE.match(id)
        if m is not None:
            word_idx = int(m[1])
            word_idx_to_bb[word_idx] = bb

    for idx, bb in text_id_to_bb.items():
        numbered_name = idx_to_numbered_name[idx]
        (_x, y, w, h) = bb
        a = w * h
        # r = w / h

        spans = get_num_spans(numbered_name)
        if spans is None:
            continue
        # eprint("word_to_idx", word_to_idx)
        # eprint("word_idx_to_bb", word_idx_to_bb)
        idxs = [word_to_idx[word] for word in spans]
        # for idx in idxs:
        # if idx not in word_idx_to_bb:
        # eprint(f"idx {idx} not found!")
        bbs = [word_idx_to_bb[idx] for idx in idxs]
        sas = [w * h for (_x, _y, w, h) in bbs]
        total_sa: float = sum(sas)
        eprint(f"{numbered_name} -> {total_sa}")

        # print(f"{numbered_name}: a = {a}; sa = {total_sa}", file=sys.stderr)
        if total_sa != 0:
            a = total_sa

        # if a > circle_area:
        #    pass # print(f"bb too big: numbered_name={numbered_name} a={a}")
        # if r > 3:
        #    pass # print(f"bb too wide: numbered_name={numbered_name} r={r}")
        # if r < 1 / 2:
        #    pass # print(f"bb too tall: numbered_name={numbered_name} r={r}")

        s = a / opts.circle_area

        # cx = (x - ox) + w / 2
        cy = (y - oy) + h / 2

        params = LabelParams(1 / s, cy, opts.circle_area)
        res[idx] = params

    return res


@cache.memoize()
def get_bboxes1(
    idx_to_numbered_name: dict[int, str], opts: GenLabelOpts
) -> tuple[dict[str, int], dict[str, BB]]:
    word_to_idx = make_tmp_svg(idx_to_numbered_name, opts)
    id_to_bb = get_bboxes()
    return (word_to_idx, id_to_bb)


def calc_params() -> None:
    (ctx.word_to_idx, ctx.id_to_bb) = get_bboxes1(ctx.idx_to_numbered_name, opts)
    ctx.idx_to_params = calc_params1(
        ctx.id_to_bb, ctx.idx_to_numbered_name, ctx.word_to_idx, opts
    )


def write_scaled_names_svg() -> None:
    with open("/tmp/scaled-names.svg", "w", encoding="utf-8") as fh:
        write_svg_header(fh, opts.font_size)
        for idx, numbered_name in ctx.idx_to_numbered_name.items():
            spans = get_num_spans(numbered_name)
            s = math.sqrt(ctx.idx_to_params[idx].scale)
            dy = ctx.idx_to_params[idx].dy
            fh.write(
                f"<text id='text{idx}' text-anchor='middle' transform='scale({s}) translate(0, {round(-dy, 2)})'>\n"
            )
            fh.writelines(
                f"<tspan x='0' y='{LINE_HEIGHT * i}em'>{word}</tspan>\n"
                for i, word in enumerate(spans)
            )
            fh.write("</text>\n")
        write_svg_footer(fh)


@cache.memoize()
def write_scaled_names_txt1(
    idx_to_numbered_name: dict[int, str],
    name_to_pat: dict[str, str],
    idx_to_params: dict[int, LabelParams],
) -> list[Label]:
    labels: list[Label] = []
    for idx, numbered_name in idx_to_numbered_name.items():
        name = get_name(idx)
        if name is None:
            continue
        pat = name_to_pat.get(name, "")
        s = math.sqrt(idx_to_params[idx].scale)
        # XXX
        # XXX
        # XXX
        s = math.sqrt(s)
        # XXX
        # XXX
        # XXX
        dy = idx_to_params[idx].dy
        area = idx_to_params[idx].area
        label: Label = {
            "name": numbered_name,
            "pat": pat,
            "s": round(s, 2),
            "dy": round(dy, 2),
            "area": round(area, 2),
        }
        labels.append(label)
    return labels


def write_scaled_names_json() -> None:
    labels: list[Label] = write_scaled_names_txt1(
        ctx.idx_to_numbered_name,
        ctx.name_to_pat,
        ctx.idx_to_params,
    )
    ys: list[str] = []
    if not opts.output_json:
        for label in labels:
            # XXX area
            xs = [label["name"], label["pat"], str(label["s"]), str(label["dy"])]
            ys.append("@@@".join(xs))
        print("\n".join(ys))
    else:
        if opts.output_file is None:
            if isinstance(sys.stdout, io.TextIOWrapper):
                sys.stdout.reconfigure(encoding="utf-8")
            json.dump(labels, sys.stdout, ensure_ascii=False, indent=2)
        else:
            with open(f"{opts.output_file}", "w", encoding="utf-8") as fh:
                json.dump(labels, fh, ensure_ascii=False, indent=2)


def calc_bb(names_txt: str) -> None:
    make_patterns(names_txt)
    make_idxs(names_txt)
    calc_params()
    # write_scaled_names_svg()
    write_scaled_names_json()


####


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("names_txt", type=str, help="names-XXX.txt")
    p.add_argument("-f", "--font-size", type=float)
    p.add_argument("-j", "--json", action="store_true")
    p.add_argument("-l", "--line-height", type=float)
    p.add_argument("-o", "--output-file", type=Path)
    p.add_argument("-p", "--prefix", action="store_true")
    p.add_argument("-w", "--no-wrap", action="store_true")
    args = p.parse_args()

    if args.font_size is not None:
        opts.font_size = args.font_size
    if args.json is not None:
        opts.output_json = args.json
    if args.output_file is not None:
        opts.output_file = Path.resolve(args.output_file)
    if args.prefix is not None:
        opts.use_prefix = args.prefix
    if args.line_height is not None:
        opts.line_height = args.line_height
    if args.no_wrap is not None:
        eprint("no_wrap!")
        opts.no_wrap = args.no_wrap

    # 5em circle
    opts.circle_area = pow(opts.font_size * 5 / 2, 2) * 3.14

    calc_bb(args.names_txt)


if __name__ == "__main__":
    main()
