import re
from abc import ABC, abstractmethod
from collections import defaultdict
from functools import cache

from bs4 import Tag

from src.data_flow.database import get_page_data
from src.data_flow.sourcing import Source, SourceType

""" DTO: Data and Property """


class DTO(ABC):
    def __init__(self, name: str, sources: list):
        self.name = name
        self.sources = sources

    def merge(self, dto: 'DTO'):
        if dto.name == self.name: self.sources.extend(dto.sources)

    def get_sources(self) -> list[Source]:
        return []


class Data(DTO):
    def __init__(self, name: str, sources: list):
        super().__init__(name, sources)

    @staticmethod
    def get_all(page_path: str) -> dict[str, 'Data']:
        return get_page_data(page_path, "data", {})


class Property(DTO):
    def __init__(self, name: str, sources: list):
        super().__init__(name, sources)
        self.used_by: dict[str, set[str]] = defaultdict(list)  # 被哪些页面传入了哪些值

    def add_input(self, page_path: str, value: str):
        self.used_by[page_path].add(value)

    @staticmethod
    def get_all(page_path: str) -> dict[str, 'Property']:
        return get_page_data(page_path, "properties", {})


""" Encapsulation of wxml texts """


class InlineStr(ABC):
    MAX_RETURN = 100

    @abstractmethod
    def get_possible_strs(self) -> str | list[str]:
        pass

    @abstractmethod
    def replace_prop(self, prop_dict: dict[str, 'InlineStr']) -> 'InlineStr':
        pass

    @staticmethod
    @cache
    def from_raw_text(raw_text: str, page_path: str) -> 'InlineStr':
        parts = re.split(r'\{\{(.*?)}}', raw_text)
        if len(parts) == 1:
            return InlineStr.from_single(raw_text, page_path)
        composites = [InlineStr.from_single(part, page_path) for part in parts]
        return InlineComposite([], composites)

    @staticmethod
    @cache
    def from_single(raw_element: str, page_path: str) -> 'InlineStr':
        if not raw_element.startswith('{{') or not raw_element.endswith('}}'):
            return InlineLiteral(raw_element)
        else:
            # 目前仅简单考虑：找到一个data或property就离开，以后再详细分析...
            raw_element = raw_element[2:-2].strip()
            data_dict = Data.get_all(page_path)
            for data_key in data_dict.keys():
                if data_key in raw_element:
                    return InlineData(data_dict[data_key])
            prop_dict = Property.get_all(page_path)
            for prop_key in prop_dict.keys():
                if prop_key in raw_element:
                    return InlineProperty(prop_dict[prop_key])
            return InlineLiteral("")


class InlineLiteral(InlineStr):
    def __init__(self, literal: str):
        self.literal = literal

    def get_possible_strs(self) -> str | list[str]:
        return self.literal

    def replace_prop(self, prop_dict: dict[str, 'InlineStr']) -> 'InlineStr':
        return self


class InlineData(InlineStr):
    def __init__(self, data: Data):
        self.data = data

    def get_possible_strs(self) -> str | list[str]:
        return [source.description for source in self.data.get_sources()
                if source.type == SourceType.Literal]

    def replace_prop(self, prop_dict: dict[str, 'InlineStr']) -> 'InlineStr':
        return self


class InlineProperty(InlineStr):
    def __init__(self, prop: Property):
        self.prop = prop

    def get_possible_strs(self) -> str | list[str]:
        return [source.description for source in self.prop.get_sources()
                if source.type == SourceType.Literal]

    def replace_prop(self, prop_dict: dict[str, 'InlineStr']) -> 'InlineStr':
        known_strs = [source.description for source in self.prop.get_sources()
                      if source.type == SourceType.Literal]
        composites = [] if self.prop.name not in prop_dict.keys() else [prop_dict.get(self.prop.name)]
        return InlineComposite(known_strs, composites)


class InlineComposite(InlineStr):
    def __init__(self, known_strs: list[str], composites: list[InlineStr]):
        self.known_strs = known_strs
        self.composites = composites

    def get_possible_strs(self) -> str | list[str]:
        result = list(self.known_strs)

        def dfs(i: int, cur_str: str):
            if len(result) >= InlineStr.MAX_RETURN:
                return
            if i == len(self.composites):
                result.append(cur_str)
                return
            to_add = self.composites[i].get_possible_strs()
            if isinstance(to_add, str):
                dfs(i + 1, cur_str + to_add)
            elif isinstance(to_add, list):
                for to in to_add:
                    dfs(i + 1, cur_str + to)

        dfs(0, '')
        return result if len(result) else ''

    def replace_prop(self, prop_dict: dict[str, 'InlineStr']) -> 'InlineStr':
        new_composites = [composite.replace_prop(prop_dict) for composite in self.composites]
        return InlineComposite(self.known_strs, new_composites)


class XmlTag:
    def __init__(self, tag: Tag, page_path: str):
        self.tag = tag
        self.page_path = page_path
        self.attrs = dict()
        for k, v in tag.attrs.items():
            self.attrs[k] = v

    def get_binding_function(self) -> tuple[set[str], set[str]]:
        """ 获取该tag上所有绑定的函数以及它们可能附带的数据(data-xxx) """
        # TODO
        pass

    def get_binding_data(self, attr: str) -> tuple[str, set[str], set[str]]:
        """ 从字符串上提取出纯文本、Data和Property，宜在PrerequisiteTask之后调用 """
        if attr not in self.tag.attrs.keys():
            return "", {}, {}
        literal = self.tag.attrs[attr]
        pattern = re.compile(r'\{\{(.*?)}}')
        matches = pattern.findall(literal)
        data: set[str] = set()
        props: set[str] = set()
        data_names = get_page_data(self.page_path, "data", dict()).keys()
        prop_names = get_page_data(self.page_path, "properties", dict()).keys()

        for match in matches:
            words = set(re.findall(r'\b\w+\b', match.strip()))
            data.update(words & data_names)
            props.update(words & prop_names)
        remaining = pattern.sub('', literal).strip()
        return remaining, data, props
