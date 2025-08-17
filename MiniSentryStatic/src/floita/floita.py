import os
from typing import Callable, Any

import yaml

from src.floita.query_item import QueryItem
from src.static.pdg_js.node import Node


class Floita:
    query_buffer: dict[str, 'Floita'] = dict()

    def __init__(self):
        # Initialization
        self.query_dict: dict[int, QueryItem] = dict()
        self.subquery_dict: dict[str, Floita] = dict()
        self.import_query_dict: dict[str, Floita] = dict()
        self.macro_list: set[str] = set()
        # Presets
        self.callback_dict: dict[str, Callable[[], Node]] = dict()

    def register_presets(self, macro_dict: dict[str, str] = None,
                         callback_dict: dict[str, Callable[[Node], None]] = None):
        self.callback_dict = callback_dict
        for item in self.query_dict.values():
            item.macro_replace(macro_dict)
        # Subqueries share the same presets
        for subquery in self.subquery_dict.values():
            subquery.callback_dict = callback_dict
            for item in subquery.query_dict.values():
                item.macro_replace(macro_dict)

    def query_nodes(self, start_node: Node) -> list[Node]:
        cur_item = self.query_dict.get(1, None)
        cur_nodes = [start_node]
        while cur_item is not None:
            next_nodes = []
            for node in cur_nodes:
                next_nodes.extend(cur_item.get_next_nodes(node))
            cur_nodes = next_nodes
            cur_item = cur_item.get_next_item()
        return cur_nodes

    def query_bool(self, start_node: Node) -> bool:
        nodes = self.query_nodes(start_node)
        return bool(nodes)

    @classmethod
    def from_list(cls, raw_items: list[dict[str, Any]]):
        ret = cls()
        query_dict: dict[str, QueryItem] = dict()
        for raw_item in raw_items:
            qid: int = raw_item.pop("qid")
            query_dict[qid] = QueryItem(ret, qid, raw_item)
        ret.query_dict = query_dict
        return ret

    @classmethod
    def from_path(cls, file_path: str, no_buffer=False):
        # Buffer
        abs_path = os.path.abspath(file_path)
        if not no_buffer and abs_path in Floita.query_buffer.keys():
            return Floita.query_buffer[abs_path]

        query_dict: dict[int, QueryItem] = dict()
        subquery_dict: dict[str, Floita] = dict()
        import_query_dict: dict[str, Floita] = dict()
        macro_list = []
        with open(file_path, 'r', encoding='utf-8') as fp:
            content: dict = yaml.load(fp, yaml.FullLoader)
            # Read all macro definitions
            if "macro" in content.keys():
                macro_list = content["macro"]
            # Read all importing files
            if "import" in content.keys():
                import_ = content["import"]
                for import_item in import_:
                    file_abspath = os.path.abspath(os.path.join(os.path.dirname(abs_path), import_item["path"]))
                    import_query = Floita.from_path(file_abspath, True)
                    # TODO: grammar to add macro and callbacks in the future
                    import_query_dict[import_item["sid"]] = import_query
            # Read all subqueries defined in current file
            if "subquery" in content.keys():
                subquery_ = content["subquery"]
                for subquery_item in subquery_:
                    subquery = Floita.from_list(subquery_item["body"])
                    subquery_dict[subquery_item["sid"]] = subquery
            # Read main query
            ret = cls()
            main_ = content["main"]
            for main_item in main_:
                qid: int = main_item.pop("qid")
                query_dict[qid] = QueryItem(ret, qid, main_item)

        ret.query_dict = query_dict
        ret.subquery_dict = subquery_dict
        ret.import_query_dict = import_query_dict
        ret.macro_list = macro_list
        # Subqueries share the same initializations
        for subquery in ret.subquery_dict.values():
            subquery.subquery_dict = subquery_dict  # Recursive!
            subquery.import_query_dict = import_query_dict
            subquery.macro_list = macro_list

        # Buffer
        if not no_buffer:
            Floita.query_buffer[abs_path] = ret
        return ret
