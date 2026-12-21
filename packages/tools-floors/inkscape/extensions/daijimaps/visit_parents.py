import typing
from collections.abc import Callable

import inkex

type Cont = typing.Literal[0]
type Skip = typing.Literal[1]
type Exit = typing.Literal[2]
type Visit = Cont | Skip | Exit

type Tree = inkex.Group
type Parents = list[inkex.Group]
type Visitor = Callable[[Tree, Parents], Visit]


CONT = 0
SKIP = 1
EXIT = 2


def _visit_parents_inner(tree: Tree, parents: Parents, visitor: Visitor) -> None:
    res = visitor(tree, parents)
    if res == SKIP:
        return
    parents.append(tree)
    for child in list(tree):
        if not isinstance(child, inkex.Group):
            continue
        _visit_parents_inner(child, parents, visitor)
    parents.pop()


def _visit_parents(tree: Tree, visitor: Visitor) -> None:
    _visit_parents_inner(tree, [], visitor)


__all__ = [
    "CONT",
    "EXIT",
    "SKIP",
    "Parents",
    "Tree",
    "Visit",
    "Visitor",
    "_visit_parents",
]
