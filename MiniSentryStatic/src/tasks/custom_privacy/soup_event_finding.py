from bs4 import Tag

from src.data_flow.database import get_page_data, set_page_data
from src.data_flow.flow_miniapp import FlowMiniapp
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.soup import SoupTraverseTask, PageSoup
from src.data_flow.task_utils import get_from_root_to_top_sequence_pages
from src.static.page_composite import InlineStr
from src.tasks.custom_privacy.config import binding_prefixes, basic_events, preset_event_dict


# Simply used as a struct
class EventBinding:
    def __init__(self, tag: Tag, event_name: str, bind_func: str, bind_data: dict[str, InlineStr]):
        self.tag = tag
        self.event_name = event_name
        self.bind_func = bind_func
        self.bind_data = bind_data


class FindSoupEventTask(SoupTraverseTask):
    """
    Page["eventBindings"]: list[EventBinding]
    Page["taintFunctions"]: list[str] 绑定在事件上的、并且把由事件传入的数据传出去的函数
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.event_bindings: list[EventBinding] = []
        self.taint_functions: list[str] = []

    def get_page_sequences(self, flow_miniapp: FlowMiniapp) -> list[list[str]]:
        return get_from_root_to_top_sequence_pages(flow_miniapp)

    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        # Any node can bind events
        return PruneRule.DoNotPrune

    def handle_node(self, soup: PageSoup, node: Tag):
        for attr in node.attrs.keys():
            binding_event = None
            if any(attr.startswith(prefix) for prefix in binding_prefixes):
                for basic_event in basic_events:
                    if attr.endswith(basic_event): binding_event = basic_event
                # Basic form tag
                if node.name in preset_event_dict.keys():
                    for preset_event in preset_event_dict[node.name]:
                        if attr.endswith(preset_event): binding_event = preset_event
                # Custom components
                elif node.name in soup.page.using_components.keys():
                    custom_events = get_page_data(soup.page.page_path, "customEvents", [])
                    for custom_event in custom_events:
                        if attr.endswith(custom_event): binding_event = custom_event
            if binding_event is not None:
                func_str: InlineStr = InlineStr.from_raw_text(node.attrs[attr], soup.page.page_path)
                func_names = func_str.get_possible_strs()
                func_name = func_names[0] if isinstance(func_names, list) else func_names
                bind_data: dict[str, InlineStr] = dict()
                for data_attr in node.attrs.keys():
                    if data_attr.startswith("data-"):
                        data_name = hyphen_to_camel(data_attr[5:])
                        bind_data[data_name] = InlineStr.from_raw_text(node.attrs[data_attr], soup.page.page_path)
                self.event_bindings.append(EventBinding(node, binding_event, func_name, bind_data))
                break

    def preprocess(self, soup: PageSoup):
        self.event_bindings = []
        self.taint_functions = []

    def postprocess(self, soup: PageSoup):
        set_page_data(soup.page.page_path, "eventBindings", self.event_bindings)


def hyphen_to_camel(s: str) -> str:
    parts = s.split('-')
    return parts[0].lower() + ''.join(word.title() for word in parts[1:])
