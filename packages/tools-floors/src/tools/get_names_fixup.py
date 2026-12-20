#!/usr/bin/env python3

import os
import sys

from tools.common import make_spans, pat_to_spans, read_names, read_patterns

####


DATA_DIR = os.getcwd()


####


def gen_labels(names_file: str) -> None:
    num_to_name = {}
    name_to_pat = {}
    name_to_spans: dict[str, str] = {}

    name_to_pat = read_patterns()
    num_to_name = read_names(names_file, False)
    name_to_spans = make_spans(num_to_name, name_to_pat)

    for name, pat in name_to_spans.items():
        print(f"{name}@@@{pat_to_spans(pat)}")


####


gen_labels(sys.argv[1])
