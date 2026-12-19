import typing

####


class Coord(typing.TypedDict):
    x: float
    y: float


class Address(typing.TypedDict):
    fidx: int
    coord: Coord


class Box(typing.TypedDict):
    x: float
    y: float
    width: float
    height: float


class LabelTspan(typing.TypedDict):
    attrs: dict[str, str]
    text: str


class LabelText(typing.TypedDict):
    attrs: dict[str, str]
    children: list[LabelTspan]
