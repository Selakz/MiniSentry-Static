from bs4 import Tag

from src.data_flow.database import get_page_data
from src.data_flow.sourcing import get_sources, SourceType
from src.floita.floita import Floita
from src.static.page_composite import InlineStr
from src.static.pdg_js.node import Node

route_api = [
    'switchTab', 'reLaunch', 'redirectTo',
    'navigateTo', 'navigateToSync', 'navigateBack'
]

navigate_api = [
    'navigateToMiniProgram', 'navigateBackMiniProgram', 'exitMiniProgram'
]


class PageNavigator:
    def __init__(self, node: Node | Tag, targets: dict[str, dict[str, str]] = None,
                 success: Node = None, fail: Node = None, complete: Node = None):
        self.node = node
        self.targets = targets  # targets[url] = params, params[key] = value
        self.success = success
        self.fail = fail
        self.complete = complete

    @classmethod
    def from_node(cls, node: Node) -> 'PageNavigator':
        if node.name != "Identifier" or node.attributes.get("name", "") not in route_api: return None
        ret = cls(node)
        node_floita = Floita.from_path("config/pdg_queries/pdg_navigate/navigate_node.yml")
        navigate_api_regex = f"r_({'|'.join(route_api)})"
        node_floita.register_presets(
            macro_dict={"API_NAMES": navigate_api_regex},
            callback_dict={
                "URL_NODE": lambda node: parse_url(ret, [source.description for source in get_sources(node)
                                                         if source.type == SourceType.Literal]),
                "SUCCESS_NODE": lambda node: set_callback_node(ret, "success", node),
                "FAIL_NODE": lambda node: set_callback_node(ret, "fail", node),
                "COMPLETE_NODE": lambda node: set_callback_node(ret, "complete", node),
            })
        nodes = node_floita.query_nodes(node)
        if nodes:
            return ret
        return None

    @classmethod
    def from_tag(cls, tag: Tag, page_path: str) -> 'PageNavigator':
        if tag.name != "navigator" or tag.attrs.get('target', 'self') != "self": return None
        ret = cls(tag)
        raw_url = tag.attrs.get('url', None)
        bindsuccess = tag.attrs.get('bindsuccess', None)
        bindfail = tag.attrs.get('bindfail', None)
        bindcomplete = tag.attrs.get('bindcomplete', None)
        if raw_url:
            parse_url(ret, InlineStr.from_raw_text(raw_url, page_path).get_possible_strs())
        page_method_dict: dict[str, Node] = get_page_data(page_path, "pageMethods", dict())
        success_strs = InlineStr.from_raw_text(bindsuccess, page_path).get_possible_strs()
        for success_str in success_strs:
            if success_str in page_method_dict.keys():
                ret.success = page_method_dict[success_str]
                break
        fail_strs = InlineStr.from_raw_text(bindfail, page_path).get_possible_strs()
        for fail_str in fail_strs:
            if fail_str in page_method_dict.keys():
                ret.fail = page_method_dict[fail_str]
                break
        complete_strs = InlineStr.from_raw_text(bindcomplete, page_path).get_possible_strs()
        for complete_str in complete_strs:
            if complete_str in page_method_dict.keys():
                ret.complete = page_method_dict[complete_str]
                break


def parse_url(navigator: PageNavigator, urls: str | list[str]):
    targets: dict[str, dict[str, str]] = dict()
    if isinstance(urls, str): urls = [urls]
    for raw_url in urls:
        splits = raw_url.split('?')
        url = splits[0]
        params_str = splits[1] if len(splits) > 1 else None
        params = dict()
        if params_str:
            for param_str in params_str.split('&'):
                pair = param_str.split('=')
                if len(pair) > 1:
                    params[pair[0]] = pair[1]
        targets[url] = params
    navigator.targets = targets


def set_callback_node(navigator: PageNavigator, callback_type: str, callback_node: Node):
    match callback_type:
        case "success":
            navigator.success = callback_node
        case "fail":
            navigator.fail = callback_node
        case "complete":
            navigator.complete = callback_node
