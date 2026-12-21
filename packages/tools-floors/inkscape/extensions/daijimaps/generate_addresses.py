import inkex

from .save_addresses import SaveAddresses


class GenerateAddresses(SaveAddresses):
    def __init__(self) -> None:
        super().__init__()
        self._group_label = "(Addresses)"

    def _cleanup_addresses(self, layer) -> None:
        for child in list(layer):
            if "label" in child and child.label == self._group_label:
                child.delete()

    def _generate_addresses_address(self, aparent, k, x, y, bb, href) -> None:
        pass

    def _generate_addresses(self, layer, layer_name: str) -> None:
        self.msg("=== GenerateAddresses: _generate_addresses")
        if len(self._addresses.items()) == 0:
            self.msg("_generate_addresses: no items found!")
            return

        aparent = inkex.Group()
        aparent.set("inkscape:label", self._group_label)
        for k, ((x, y), bb, href) in self._addresses.items():
            self._generate_addresses_address(aparent, k, x, y, bb, href)
        layer.append(aparent)

    def _pre_process_addresses(self, node: inkex.Group) -> None:
        super()._pre_process_addresses(node)
        self._cleanup_addresses(node)

    def _process_addresses(self, node: inkex.Group) -> None:
        self.msg("=== GenerateAddresses: _process_addresses")
        super()._process_addresses(node)
        name = node.label
        if isinstance(name, str):
            self._generate_addresses(node, name)


__all__ = ["GenerateAddresses"]
