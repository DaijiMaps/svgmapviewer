import inkex

from .types import AddressString, NameString, TextInfoJson, V


def preferInt(n: float) -> float | int:
    r: float = round(n)
    return r if r == n else int(n)


def draw_label(text: str, size: float, x: float = 0, y: float = 0) -> inkex.TextElement:
    words: list[str] = text.split()
    return draw_label2(text, words, size, x, y)


def draw_label2(
    text: str,
    words: list[str],
    size: float,
    x: float = 0,
    y: float = 0,
    s: float = 1,
    dy: float = 0,
) -> inkex.TextElement:
    t = inkex.TextElement()
    t.set("inkscape:label", text)
    t.update(
        **{
            "transform": f"scale({s!s}) translate(0, {-dy!s})",
            "font-family": "'Noto Sans'",
            # "-inkscape-font-specification": "'Noto Sans Ultra-Light'",
            "font-size": f"{size}",
            "font-weight": "200",
            "text-anchor": "middle",
            "fill": "#000000",
            "stroke": "none",
            "data-s": str(s),
            "data-dy": str(dy),
        }
    )
    for idx, txt in enumerate(words):
        ts = inkex.Tspan()
        ts.text = txt
        ts.update(
            **{
                "y": dy + (size * 1.25) * idx,
                "sodipodi:role": "line",
            }
        )
        t.append(ts)
    return t


def draw_label3(info: TextInfoJson) -> inkex.TextElement:
    labels: list[str] = []
    t = inkex.TextElement()
    t.update(**info["attrs"])
    for tspan in info["children"]:
        ts = inkex.Tspan()
        ts.text = tspan["text"]
        ts.update(**tspan["attrs"])
        t.append(ts)
        labels.append(tspan["text"])
    t.set("inkscape:label", " ".join(labels))
    return t


def draw_name(text: str, x: float = 0, y: float = 0) -> inkex.TextElement:
    t = inkex.TextElement()
    t.set("inkscape:label", text)
    t.update(
        **{
            "x": round(x),
            "y": round(y),
            "font-size": "2px",
            "text-anchor": "middle",
        }
    )
    ts = inkex.Tspan()
    ts.text = text
    t.append(ts)
    return t


def redraw_name(
    t: inkex.TextElement, text: str, x: float = 0, y: float = 0
) -> inkex.TextElement:
    t.set("inkscape:label", text)
    t.update(
        **{
            "x": round(x),
            "y": round(y),
            "font-size": "2px",
            "text-anchor": "middle",
        }
    )
    first = None
    for ts in t:
        if first is None:
            first = ts
        else:
            t.remove(ts)
    if first is not None:
        first.text = text
    else:
        ts = inkex.Tspan()
        ts.text = text
        t.append(ts)
    return t


def remove_children_by_label(
    group: inkex.Group, label: str
) -> inkex.TextElement | None:
    for child in group:
        if not isinstance(child, inkex.TextElement):
            # XXX msg
            continue
        if child.label == label:
            group.remove(child)
            return child
    return None


def move_name(
    old_group: inkex.Group,
    new_group: inkex.Group,
    old_name: str,
    new_name: str,
    x: float,
    y: float,
) -> inkex.Group | None:
    remove_children_by_label(new_group, new_name)
    child = remove_children_by_label(old_group, old_name)
    t = (
        draw_name(new_name, x, y)
        if child is None or not isinstance(child, inkex.TextElement)
        else redraw_name(child, new_name, x, y)
    )
    new_group.append(t)


# type NameEntry = tuple[None | AddressString, NameString, XY]
type NameEntry = tuple[None | AddressString, NameString, V]


def read_name(node: inkex.BaseElement) -> None | NameEntry:
    if not isinstance(node, inkex.TextElement):
        return None
    assert isinstance(node.label, str)
    name_and_address: list[str] = node.label.split(" @ ")
    name: str = name_and_address[0]
    if len(name_and_address) == 1:
        address = None
    else:
        address: str = name_and_address[1]

    # dy = None if hasattr(node, "data-dy") else node.get("data-dy")
    # s = None if hasattr(node, "data-s") else node.get("data-s")

    # check "unmoved" node (x == 0 and y == 0 and transform is None)
    (x, y) = (node.x, node.y)
    tx = node.transform
    p = (
        inkex.Vector2d(0, 0)
        if (x == 0 and y == 0 and tx is None)
        else inkex.Vector2d(x, y)
        if tx is None
        else tx.apply_to_point(inkex.Vector2d(x, y))
    )
    v: V = {
        "x": round(p.x),
        "y": round(p.y),
        # XXX
        # XXX
        # XXX
        # "area": None,
        "rx": None,
        "ry": None,
        "rotate": None,
        # XXX
        # XXX
        # XXX
    }
    return (address, name, v)


def move_label(
    old_group: inkex.Group,
    new_group: inkex.Group,
    old_name: str,
    new_name: str,
    x: None | float = None,
    y: None | float = None,
) -> inkex.Group | None:
    remove_children_by_label(new_group, new_name)
    child = remove_children_by_label(old_group, old_name)
    if child is None:
        return
    child.set("inkscape:label", new_name)
    child.transform = None
    child.set("x", None)
    child.set("y", None)
    new_group.append(child)


__all__ = [
    "draw_label",
    "draw_label2",
    "draw_label3",
    "draw_name",
    "move_label",
    "move_name",
    "read_name",
    "redraw_name",
]
