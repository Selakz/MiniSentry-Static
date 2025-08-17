from bs4 import Tag

from src.data_flow.database import set_page_data, add_output
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.soup import SoupTraverseTask, PageSoup
from src.data_flow.task_utils import get_any_sequence_pages
from src.static.page_composite import XmlTag

ambiguous_attrs = {"wx:if", "wx:elif", "wx:else", "wx:for"}


class FindAmbiguousTagTask(SoupTraverseTask):
    """
    Page["ambiguousTags"]: dict[str, list[XmlTag]]
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.ambiguous_tags: dict[str, list[XmlTag]] = dict()

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, soup: PageSoup, node: Tag):
        for attr in ambiguous_attrs:
            if attr in node.attrs.keys():
                xml_tag = XmlTag(node, soup.page.page_path)
                self.ambiguous_tags[attr].append(xml_tag)

    def preprocess(self, soup: PageSoup):
        self.ambiguous_tags = dict()
        for attr in ambiguous_attrs:
            self.ambiguous_tags[attr] = []

    def postprocess(self, soup: PageSoup):
        set_page_data(soup.page.page_path, "ambiguousTags", self.ambiguous_tags)
        ambiguous_count = 0
        for tags in self.ambiguous_tags.values():
            ambiguous_count += len(tags)
        add_output(ambiguous_count, "pages", soup.page.page_path, "ambiguous")
