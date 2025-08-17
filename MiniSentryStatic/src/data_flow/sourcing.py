from enum import Enum, auto

from src.floita.floita import Floita
from src.static.pdg_js.node import Node

""" 这个文件用来对给定的某个节点进行溯源，找到所有的可能来源 """


class SourceType(Enum):
    Unknown = auto()
    Literal = auto()
    SuperAppApi = auto()
    OnLoadParams = auto()
    Backend = auto()
    UserInput = auto()


class Source:
    def __init__(self, src_type: SourceType, description: str, node: Node | None = None):
        self.type = src_type
        self.description = description
        self.node = node


def get_sources(node: Node) -> list[Source]:
    if node.name == "Literal": return [Source(SourceType.Literal, node.attributes["value"], node)]
    floita = Floita.from_path("config/pdg_queries/base/source_declaration.yml")
    floita.register_presets({"SOURCE_NAME": "r_.*"})
    temp_source_nodes = floita.query_nodes(node)
    return [Source(SourceType.Literal, node.name, node) for node in temp_source_nodes]
