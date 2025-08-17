from bs4 import Tag

from src.data_flow.flow_miniapp import FlowMiniapp
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.soup import SoupTraverseTask, PageSoup
from src.data_flow.task_utils import get_any_sequence_pages


class FindActualUsingComponentsTask(SoupTraverseTask):
    """
    特殊任务：
    获取页面真正使用的组件，直接更改Page.using_components
    """

    def get_page_sequences(self, flow_miniapp: FlowMiniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, soup: PageSoup, node: Tag):
        if node.name in soup.page.declared_components.keys():
            soup.page.using_components[node.name] = soup.page.declared_components[node.name]

    def preprocess(self, pdg: PageSoup):
        return

    def postprocess(self, pdg: PageSoup):
        return
