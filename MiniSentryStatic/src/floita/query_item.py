import re
from distutils.util import strtobool
from functools import cache
from itertools import chain
from typing import Any, Callable

from loguru import logger

from src.static.pdg_js.node import Node


class QueryItem:
    type_dict = {
        "int": {"id", "goto"},
        "bool": {"loop", "has_data_dep_parent", "has_data_dep_children"},
    }
    judge_dict: dict[str, Callable[['QueryItem', Node], bool]] = {
        "id": lambda item, node: item.get("id") == node.id,
        "name": lambda item, node: compare_str(item.get("name"), node.name),
        "attr": lambda item, node: all(
            compare_str(value, node.attributes.get(key))
            for key, value in (rule.split(":") for rule in item.get("attr").split("/"))
        ),
        "body": lambda item, node: compare_str(item.get("body"), node.body),
        "value": lambda item, node: compare_str(item.get("value"), node.value),
        "has_data_dep_parent": lambda item, node: item.get("has_data_dep_parent") == (
                hasattr(node, "data_dep_parents") and len(node.data_dep_parents) != 0),
        "has_data_dep_children": lambda item, node: item.get("has_data_dep_children") == (
                hasattr(node, "data_dep_children") and len(node.data_dep_children) != 0),
        "peek_parent": lambda item, node: node.parent and compare_str(item.get("peek_parent"), node.parent.name)
    }

    def __init__(self, floita, qid: int, raw_item: dict):
        self.qid = qid
        self.floita = floita
        self.raw_item: dict[str, Any] = dict(raw_item)
        self.judge_item: dict[str, Any] = dict(raw_item)

    def get(self, attr: str):
        return self.judge_item.get(attr, None)

    def judge(self, node: Node | Any) -> bool:
        try:
            return all(func(self, node) for attr, func in QueryItem.judge_dict.items()
                       if attr in self.judge_item.keys())
        except:
            return False

    def get_next_nodes(self, node: Node) -> list[Node]:
        if not self.judge(node):
            return []
        if "call" in self.judge_item.keys():
            try:
                self.floita.callback_dict.get(self.judge_item["call"], lambda node: None)(node)
            except:
                logger.warning(f"Exception occurs when calling {self.judge_item['call']} at {node.id}")

        query = lambda node: [node]
        if "direction" in self.judge_item.keys():
            query = direction_queries.get(self.judge_item["direction"])
        elif "subquery" in self.judge_item.keys():
            subquery_keys = self.judge_item.get("subquery").split(',')
            subqueries = [self.floita.subquery_dict[key] for key in subquery_keys
                          if key in self.floita.subquery_dict.keys()]
            query = lambda node: [*chain.from_iterable(subquery.query_nodes(node) for subquery in subqueries)]
        if "loop" in self.judge_item.keys():
            return loop_query(query, self, node, self.get_next_item())
        return query(node)

    def get_next_item(self) -> 'QueryItem':
        if all(guider not in self.judge_item.keys() for guider in {"direction", "subquery"}):
            return None
        return self.floita.query_dict[self.judge_item.get("goto", self.qid + 1)]

    @cache
    def has_macro(self) -> bool:
        return any(isinstance(value, str) and any(macro in value for macro in self.floita.macro_list)
                   for value in self.raw_item.values())

    def macro_replace(self, macro_dict: dict[str, str]):
        if not self.has_macro():
            return
        for key, value in self.raw_item.items():
            replaced_value = str(value)
            for macro_name in self.floita.macro_list:
                replaced_value = replaced_value.replace(macro_name, macro_dict.get(macro_name, ""))
            if key in QueryItem.type_dict["int"]:
                replaced_value = int(replaced_value)
            elif key in QueryItem.type_dict["bool"]:
                replaced_value = strtobool(replaced_value)
            self.judge_item[key] = replaced_value


def compare_str(may_regex: str, target: str | None) -> bool:
    if target is None: return False
    if may_regex.startswith("r_"):
        may_regex = may_regex[2:]
        return bool(re.match(may_regex, target))
    else:
        return may_regex == target


direction_queries: dict[str, Callable[[Node], list[Node]]] = {
    "PARENT": lambda node: [node.parent],
    "CHILDREN": lambda node: node.children,
    "DATA_DEP_PARENT": lambda node: [dependence.extremity for dependence in node.data_dep_parents]
    if hasattr(node, "data_dep_parents") else [],
    "DATA_DEP_CHILDREN": lambda node: [dependence.extremity for dependence in node.data_dep_children]
    if hasattr(node, "data_dep_children") else [],
    "BROTHER": lambda node: [brother for brother in node.parent.children
                             if brother.id != node.id] if node.parent else []
}


def loop_query(original_query: Callable[[Node], list[Node]],
               cur_item: QueryItem, node: Node, next_item: QueryItem):
    result = []
    cur_nodes = original_query(node)
    while cur_nodes:
        next_nodes = []
        for node in cur_nodes:
            if next_item.judge(node):
                result.append(node)
            else:
                next_nodes.extend(cur_item.get_next_nodes(node))
        cur_nodes = next_nodes
    return result
