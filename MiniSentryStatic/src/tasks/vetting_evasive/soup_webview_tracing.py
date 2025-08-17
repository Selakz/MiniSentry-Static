from bs4 import Tag

from src.data_flow.database import set_page_data, add_output, append_output
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.soup import SoupTraverseTask, PageSoup
from src.data_flow.task_utils import get_any_sequence_pages
from src.static.page_composite import XmlTag


class FindWebviewTask(SoupTraverseTask):
    """
    Page["webviews"]: list[XmlTag]
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.webviews: list[XmlTag] = []

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, soup: PageSoup, node: Tag):
        if node.name == "web-view" and "src" in node.attrs.keys():
            xml_tag = XmlTag(node, soup.page.page_path)
            self.webviews.append(xml_tag)

    def preprocess(self, soup: PageSoup):
        self.webviews = []

    def postprocess(self, soup: PageSoup):
        set_page_data(soup.page.page_path, "webviews", self.webviews)
        if self.webviews:
            add_output([xml_tag.tag.attrs["src"] for xml_tag in self.webviews],
                       "pages", soup.page.page_path, "urls")
        for xml_tag in self.webviews:
            url = xml_tag.tag.attrs["src"]
            append_output(url, "urls")