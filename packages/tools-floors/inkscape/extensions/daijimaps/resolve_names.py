import json
import os

import inkex
import inkex.command

from .common import V, a2astr, a2v
from .name import read_name
from .save_addresses import SaveAddresses
from .types import (
    AddressNamesV,
    AddressString,
    FloorsAddressesJson,
    FloorsNamesJson,
    NameAddressesV,
    TmpNameAddress,
    TmpNameCoords,
)


class ResolveNames(SaveAddresses):
    def __init__(self) -> None:
        super().__init__()
        self._resolved_names: NameAddressesV = {}
        self._resolved_addresses: AddressNamesV = {}
        self._unresolved_names: NameAddressesV = {}
        self._unresolved_addresses: AddressNamesV = {}
        # _tmp_unresolved_name_coords: TmpNameCoords = {}
        self._tmp_resolved_names: TmpNameAddress = {}

    def _reset(self) -> None:
        super()._reset()
        self._resolved_names = {}
        self._resolved_addresses = {}
        self._unresolved_names = {}
        self._unresolved_addresses = {}
        # self._tmp_unresolved_name_coords = {}
        self._tmp_resolved_names = {}

    def _exec_resolve(self) -> str:
        exe: str = f"{os.path.dirname(__file__)}/../resolve-addresses"
        return inkex.command.call(
            "node",
            exe,
            self._layerPaths["addresses"],
            self._layerPaths["tmpUnresolvedNames"],
            self._layerPaths["tmpResolvedNames"],
        )

    def _read_names(self, node: inkex.Group) -> tuple[NameAddressesV, AddressNamesV]:
        name_addresses: NameAddressesV = {}
        address_names: AddressNamesV = {}
        for child in list(node):
            if not isinstance(child, inkex.TextElement):
                # XXX msg
                continue
            shop = read_name(child)
            if not shop:
                self.msg(f"loading (Names): {child.label}: failed")
                continue
            (address, name, v) = shop
            # name -> (address, xy)
            # address can be None
            if name not in name_addresses:
                name_addresses[name] = []
            name_addresses[name].append((address, v))
            # address -> (name, xy)
            # address must not be None
            if address is None:
                self.msg(f"skipping a resolved name without address: {name}")
                continue
            if address not in address_names:
                address_names[address] = []
            address_names[address].append((name, v))

        return (name_addresses, address_names)

    def _read_resolved_names(self, node: inkex.Group) -> AddressNamesV:
        (name_addresses, address_names) = self._read_names(node)
        self._resolved_names = name_addresses
        self._resolved_addresses = address_names
        return address_names

    def _read_unresolved_names(self, node: inkex.Group) -> NameAddressesV:
        (name_addresses, address_names) = self._read_names(node)
        self._unresolved_names = name_addresses
        self._unresolved_addresses = address_names
        return name_addresses

    def _load_tmp_resolved_names(self) -> None:
        p = self._layerPaths["tmpResolvedNames"]
        assert p is not None, "tmp resolved_names.json path is unspecified"
        with open(p, mode="r", encoding="utf-8") as f:
            # XXX
            # XXX
            # XXX
            # XXX validate
            j = json.load(f)
            # XXX
            # XXX
            # XXX
            self._tmp_resolved_names = j

    def _get_tmp_unresolved_names(self) -> TmpNameCoords:
        j: TmpNameCoords = {}
        for name in self._unresolved_names:
            xys: list[V] = list(map(a2v, self._unresolved_names[name]))
            j[name] = xys
        return j

    def _get_floors_addresses(self) -> FloorsAddressesJson:
        j: FloorsAddressesJson = {}
        for astr in self._addresses:
            (v, _bb, _url) = self._addresses[astr]
            p = self._address_areas.get(astr, None)
            if p is not None:
                # area = p["area"]
                rx = p["rx"]
                ry = p["ry"]
                rotate = p["rotate"]
                # if area is not None:
                #    v["area"] = round(area, 2)
                if rx is not None:
                    v["rx"] = round(rx, 2)
                if ry is not None:
                    v["ry"] = round(ry, 2)
                v["rotate"] = rotate
            j[astr] = v
        return j

    def _get_floors_names(self) -> FloorsNamesJson:
        j: FloorsNamesJson = {}
        for name in self._resolved_names:
            aa = self._resolved_names[name]
            xs: list[AddressString | None] = list(map(a2astr, aa))
            j[name] = [x for x in xs if x is not None]
        return j

    def _save_resolved_names(self) -> None:
        j: NameAddressesV = self._resolved_names
        p = self._layerPaths["resolvedNames"]
        makedirsAndDump(p, j)

    def _save_unresolved_names(self) -> None:
        j: NameAddressesV = self._unresolved_names
        p = self._layerPaths["unresolvedNames"]
        makedirsAndDump(p, j)

    def _save_tmp_unresolved_names(self) -> None:
        j: TmpNameCoords = self._get_tmp_unresolved_names()
        p = self._layerPaths["tmpUnresolvedNames"]
        makedirsAndDump(p, j)

    def _save_floors_addresses(self) -> None:
        j: FloorsAddressesJson = self._get_floors_addresses()
        p = self._layerPaths["floorsAddresses"]
        makedirsAndDump(p, j)

    def _save_floors_names(self) -> None:
        j: FloorsNamesJson = self._get_floors_names()
        p = self._layerPaths["floorsNames"]
        makedirsAndDump(p, j)

    def _prepare_names_group(self, layer) -> inkex.Group | None:
        names_group = self._find_or_make_group(layer, "(Names)")
        self.msg(f"_process_addresses: names {names_group}")
        if names_group is not None:
            self._read_resolved_names(names_group)
        else:
            self._resolved_names = {}
        return names_group

    def _prepare_unresolved_names_group(self, layer) -> inkex.Group | None:
        unresolved_names_group = self._find_or_make_group(layer, "(Unresolved Names)")
        self.msg(f"_process_addresses: unresolved_names {unresolved_names_group}")
        if unresolved_names_group is not None:
            self._read_unresolved_names(unresolved_names_group)
        else:
            self._unresolved_names = {}
        return unresolved_names_group

    def _resolve_names(self):
        self._save_tmp_unresolved_names()
        self._exec_resolve()
        self._load_tmp_resolved_names()


def makedirsAndDump(p: str, j: dict) -> None:
    d = os.path.dirname(p)
    os.makedirs(d, exist_ok=True)
    with open(p, mode="w", encoding="utf-8") as f:
        json.dump(j, f, indent=2, ensure_ascii=False)


__all__ = ["ResolveNames"]
