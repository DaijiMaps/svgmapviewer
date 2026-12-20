#!/usr/bin/env python3

import argparse
import csv
import json
import re
from dataclasses import dataclass

from diskcache import Cache

from tools.config import DATA_DIR

####


@dataclass
class GenNamesOpts:
    use_prefix: bool = False


@dataclass
class GenNamesCtx:
    name_to_addresses: dict[str, list[str]]


####


opts = GenNamesOpts()
ctx = GenNamesCtx({})

cache = Cache(".gen-names-cache")


####


def collect_names_by_number1(
    idx_to_names: dict[int, str], idx_to_addresses: dict[int, str]
) -> dict[str, list[str]]:
    res = {}
    for idx, name in idx_to_names.items():
        if idx in idx_to_addresses:
            addresses = idx_to_addresses[idx]
            print(f"{name} => {addresses}")
            res[name] = [addresses]
    return res


def collect_names_by_number(floor: str) -> None:
    idx_to_names = {}

    # 1. make idx => name mapping
    with open(f"{DATA_DIR}/names-{floor}.txt", "r", encoding="utf-8") as fh:
        for line in fh:
            idx = line.split(" ")[0]
            idx = int(idx)
            idx_to_names[idx] = line.strip()

    # 2. make idx => address mapping via number
    idx_to_addresses = {}
    with open(f"{DATA_DIR}/address-to-number.csv", "r", encoding="utf-8") as fh:
        for line in fh:
            (a, i) = line.strip().split(",")
            idx_to_addresses[int(i)] = f"A{floor}-Shops-{a}"

    ctx.name_to_addresses = collect_names_by_number1(idx_to_names, idx_to_addresses)


def collect_names_by_name(floor: str) -> None:
    print(f"floor: ^A{floor}-.*$")
    v = re.compile(rf"^A{floor}-.*$")

    # 4. make name => address mapping directly
    with open(f"{DATA_DIR}/address-to-name.csv", "r", encoding="utf-8") as fh:
        rows = csv.reader(fh, delimiter=",", quotechar='"')
        for row in rows:
            a = row[0]
            n = row[1]
            if not v.match(a):
                continue
            print(f"{n} => {a}")
            ctx.name_to_addresses.setdefault(n, []).append(a)


def write_floor_names(floor: str) -> None:
    # print(idx_to_names)
    # print(idx_to_addresses)
    # print(name_to_addresses)

    # 5. save name => address mapping
    with open(f"{DATA_DIR}/floors-names-{floor}.json", "w", encoding="utf-8") as fh:
        json.dump(ctx.name_to_addresses, fh, indent=2, ensure_ascii=False)


def handle_floors() -> None:
    with open(f"{DATA_DIR}/floors.json", "r", encoding="utf-8") as fh:
        floors = json.load(fh)
        for floor in floors:
            ctx.name_to_addresses = {}
            if opts.use_prefix:
                collect_names_by_number(floor)
            else:
                collect_names_by_name(floor)
            write_floor_names(floor)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("-p", "--use-prefix", action="store_true")
    args = p.parse_args()
    if args.use_prefix is not None:
        opts.use_prefix = args.use_prefix

    handle_floors()


####


if __name__ == "__main__":
    main()
