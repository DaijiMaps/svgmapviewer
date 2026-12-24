#!/usr/bin/env python3

import argparse
import json
import os
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path

from tools.common import Address, FloorAddress, eprint
from tools.config import ASSETS_DIR, FLOORS_JSON, MAP_SVG

####


@dataclass
class CollectFloorsOpts:
    use_prefix = False
    addresses_json = Path.resolve(Path("./floors-addresses-XXX.json"))
    names_json = Path.resolve(Path("./floors-names-XXX.json"))
    output_addresses_json = Path.resolve(Path("./astro-addresses.json"))
    output_names_json = Path.resolve(Path("./astro-names.json"))


@dataclass
class CollectFloorsCtx:
    floors: dict[str, dict[str, str]]
    floor_to_fidx: dict[str, int]
    floor_addresses: dict[str, dict[str, FloorAddress]]
    all_addresses: dict[str, Address]
    all_names: dict[str, list[str]]


####


opts = CollectFloorsOpts()
ctx = CollectFloorsCtx({}, {}, {}, {}, {})


####


def unprefix(name: str) -> str:
    if opts.use_prefix:
        words = name.strip().split(" ")
        return " ".join(words[1:])
    else:
        return name


def xopenR(p):
    return open(p, "r", encoding="utf-8")


def xopenW(p):
    return open(p, "w", encoding="utf-8")


def xload(p):
    with xopenR(p) as f:
        return json.load(f)


def xdump(j, p):
    with xopenW(p) as f:
        json.dump(j, f, indent=2, ensure_ascii=False)


def split_floor_svg(floor: str, id: str) -> None:
    subprocess.run(
        [
            "inkscape",
            "-j",
            "-i",
            id,
            "-l",
            "-o",
            f"{ASSETS_DIR}/floor-{floor}.svg",
            MAP_SVG,
        ],
        check=False,
    )


def fixup_floor_svg(floor: str) -> None:
    # XXX
    # XXX
    # XXX
    pass


####


def collect_floors():
    return xload(FLOORS_JSON)


def split_floors():
    os.makedirs(ASSETS_DIR, exist_ok=True)
    for k, v in ctx.floors.items():
        eprint(f"splitting floors: {k}: {v}")
        eprint(f"k={k} v={v}")
        id = v["contentId"]
        split_floor_svg(k, id)
        fixup_floor_svg(k)


# astro src/content/addresses.json
def collect_addresses():
    # floor_addresses: dict[str, dict[str, FloorAddress]] = {}
    for floor in dict(ctx.floors):
        path = str(opts.addresses_json).replace(r"XXX", floor)
        ctx.floor_addresses[floor] = xload(path)
    for floor, addresses in ctx.floor_addresses.items():
        fidx = ctx.floor_to_fidx[floor]
        for addressString, fa in addresses.items():
            a: Address = {
                "fidx": fidx,
                "coord": {
                    "x": fa["x"],
                    "y": fa["y"],
                },
            }
            ctx.all_addresses[addressString] = a


def save_addresses():
    xdump(ctx.all_addresses, opts.output_addresses_json)


# astro src/content/names.json
def collect_names():
    floor_names = {}
    for floor in dict(ctx.floors):
        path = str(opts.names_json).replace(r"XXX", floor)
        floor_names[floor] = xload(path)
    for names in floor_names.values():
        for name, addrs in names.items():
            # eprint(f"name: {name}")
            if opts.use_prefix:
                name = unprefix(name)  # XXX
            ctx.all_names.setdefault(name, []).extend(addrs)


def collect_facilities():
    for addresses in ctx.floor_addresses.values():
        for addressString in addresses:
            m = re.match(r"^([^-]+?)-Facilities-([^-]+?)-(.+?)$", addressString)
            if m is None:
                continue
            facility_floor = re.sub(r"^A", "", m.group(1))
            facility_kind = str(m.group(2))
            facility_index = str(m.group(3))
            facility_name = f"{facility_kind} {facility_index} @ {facility_floor}"
            ctx.all_names.setdefault(facility_name, []).extend([addressString])


def save_names():
    xdump(ctx.all_names, opts.output_names_json)


####


def main():
    p = argparse.ArgumentParser()
    p.add_argument("-A", "--output-addresses-json", type=Path)
    p.add_argument("-N", "--output-names-json", type=Path)
    p.add_argument("-a", "--addresses-json", type=Path)
    p.add_argument("-n", "--names-json", type=Path)
    p.add_argument("-p", "--use-prefix", action="store_true")
    args = p.parse_args()

    if args.output_addresses_json is not None:
        opts.output_addresses_json = Path.resolve(args.output_addresses_json)
    if args.output_names_json is not None:
        opts.output_names_json = Path.resolve(args.output_names_json)
    if args.addresses_json is not None:
        opts.addresses_json = Path.resolve(args.addresses_json)
    if args.names_json is not None:
        opts.names_json = Path.resolve(args.names_json)
    if args.use_prefix is not None:
        opts.use_prefix = args.use_prefix
    eprint(f"use_prefix={opts.use_prefix}")

    eprint("collecting floors")
    ctx.floors = collect_floors()
    eprint(f"floors: {ctx.floors}")
    for idx, name in enumerate(ctx.floors):
        eprint(f"floor: {idx}:{name}")
        ctx.floor_to_fidx[name] = idx
    split_floors()
    collect_addresses()
    collect_names()
    collect_facilities()
    save_addresses()
    save_names()


if __name__ == "__main__":
    main()
