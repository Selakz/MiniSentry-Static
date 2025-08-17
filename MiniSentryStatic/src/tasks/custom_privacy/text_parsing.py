from bs4 import Tag

from src.data_flow.database import get_page_data, set_page_data, append_output, get_global_data
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.soup import SoupTraverseTask, PageSoup
from src.data_flow.task_utils import get_from_root_to_top_sequence_pages
from src.static.page_composite import Property, InlineStr
from src.tasks.custom_privacy.config import basic_form_tags
from src.tasks.custom_privacy.nlp import get_word_type

# 开启会更准确，但会显著减慢判断速度
USE_TOKENIZER = False
# cosine / l2 / dice / overlap / contain
USE_METHOD = "dice"


class ParseSoupTextTask(SoupTraverseTask):
    """
    Page["hasInput"]: bool 该页面里是否含有可输入内容
    Page["inputTexts"]: dict[Tag, list[InlineStr]] 可输入内容对应的Tag以及它附近的文本
    Page["privacyInputs"]: list[Tag] 仅页面有该属性：包含所有确认是用来收集隐私的输入框
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.has_input = False
        self.input_text_dict: dict[Tag, list[InlineStr]] = dict()

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_from_root_to_top_sequence_pages(flow_miniapp)

    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, soup: PageSoup, node: Tag):
        if node.name in basic_form_tags:
            self.has_input = True
            input_texts = get_nearby_strs(node, soup.page.page_path)
            self.input_text_dict[node] = input_texts
        elif node.name in soup.page.using_components.keys():
            node_page = soup.page.using_components[node.name]
            has_input: bool = get_page_data(node_page, "hasInput")
            if has_input:
                self.has_input = True
                # Extract nearby texts in current view
                input_texts = get_nearby_strs(node, soup.page.page_path)
                # Get texts and props in components
                node_input_text_dict: dict[Tag, list[InlineStr]] = get_page_data(node_page, "inputTexts", dict())
                node_prop_dict = Property.get_all(node_page)
                # Get properties transferring to it
                transfer_prop_dict: dict[str, InlineStr] = dict()
                for attr_name, attr_value in node.attrs.items():
                    if attr_name in node_prop_dict.keys():
                        transfer_prop_dict[attr_name] = InlineStr.from_raw_text(attr_value)
                # Replace properties with their actual values and add them in current view's input texts
                for node_input_texts in node_input_text_dict.values():
                    input_texts.extend([input_text.replace_prop(transfer_prop_dict) for input_text in node_input_texts])
                self.input_text_dict[node] = input_texts

    def preprocess(self, soup: PageSoup):
        self.has_input = False
        self.input_text_dict = dict()

    def postprocess(self, soup: PageSoup):
        set_page_data(soup.page.page_path, "hasInput", self.has_input)
        set_page_data(soup.page.page_path, "inputTexts", self.input_text_dict)
        type_set = get_global_data("collectPrivacyTypeSet", set())
        if not soup.page.is_component:
            for input_texts in self.input_text_dict.values():
                for input_text in input_texts:
                    texts = input_text.get_possible_strs()
                    if isinstance(texts, str): input_text = texts
                    if isinstance(texts, list):
                        if len(texts) > 0: continue
                        input_text = texts[0]
                    types = get_word_type(input_text, USE_METHOD, 0.8, USE_TOKENIZER)
                    for find_type in types:
                        append_output(find_type, "pages", soup.page.page_path, "collectPrivacyTypes")
                        type_set.add(find_type["type"])


def get_nearby_strs(tag: Tag, page_path: str, up_levels: int = 1) -> list[InlineStr]:
    """ 获取组件附近的文本 """
    while up_levels > 0 and tag.parent:
        tag = tag.parent
        tag_children = list(tag.children)
        if tag.name != "view" or len(tag_children) > 1:
            up_levels -= 1
    return [InlineStr.from_raw_text(string, page_path) for string in tag.strings]
