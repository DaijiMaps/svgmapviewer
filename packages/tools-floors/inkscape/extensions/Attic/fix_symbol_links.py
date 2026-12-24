#!/usr/bin/env python3

import daijimaps
import inkex


class FixSymbolLinks(daijimaps.AddressTree):
    # XXX Find Content/Facilities
    # XXX Find Toilets
    # XXX Iterate children
    # XXX   Check if child has transform="translate()"
    # XXX   Check if child is <use/> or <g>
    # XXX   If not correct, regen <use/> with the correct href

    def _make_use(self, kind, target):
        x = inkex.Use()
        x.label = target.label
        x.attrib["href"] = f"X{kind}"
        x.attrib["transform"] = target.atrib["transform"]
        return x

    def _is_good_use(self, child, kind):
        return bool(
            isinstance(child, inkex.Use)
            and "transform" in child.attrib
            and "href" in child.attrib
            and child.attrib["href"] == f"X{kind}"
        )

    def _find_group(self, layer, label) -> inkex.Group | None:
        for child in list(layer):
            if not isinstance(child, inkex.Group):
                continue
            if child.label is None or child.label != label:
                continue
            return child
        return None

    def _process_addresses(self, node):
        content: inkex.Group | None = self._find_group(node, "Content")
        if content is None:
            return False
        facilities: inkex.Group | None = self._find_group(content, "Facilities")
        if facilities is None:
            return False
        for facility in list(facilities):
            if not isinstance(facility, inkex.Group):
                continue
            # e.g. kind == Toilets
            kind = facility.label
            if kind is None:
                continue
            if self.svg.getElementById(f"X{kind}") is None:
                self.msg(f"unknown facility kind: {kind}")
                continue
            for child in list(facility):
                # XXX style => attribute
                if self._is_good_use(child, kind):
                    # good - nothing to do
                    continue
                # fixup
                self.msg(f"fixup use: {facility}: {kind}")
                x = self._make_use(kind, child)
                facility.remove(child)
                facility.append(x)


if __name__ == "__main__":
    FixSymbolLinks().run()
