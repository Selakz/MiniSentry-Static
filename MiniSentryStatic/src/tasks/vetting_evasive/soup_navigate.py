from bs4 import Tag

from src.data_flow.database import get_page_data
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.soup import SoupTraverseTask, PageSoup
from src.data_flow.task_utils import get_from_root_to_top_sequence_pages
from src.tasks.vetting_evasive.navigator import PageNavigator


class FindSoupNavigatorsTask(SoupTraverseTask):
    """
    Page["navigators"]: list[PageNavigator] 该页包括调用的组件在内所有可能出现的navigator
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.navigators: list[PageNavigator] = []
        self.added_components: set[str] = set()

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_from_root_to_top_sequence_pages(flow_miniapp)

    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, soup: PageSoup, node: Tag):
        navigator = PageNavigator.from_tag(node, soup.page.page_path)
        if navigator:
            self.navigators.append(navigator)
        # TODO: What if navigate params are given by properties???
        if node.name in soup.page.using_components.keys() and node.name not in self.added_components:
            sub_navigators = get_page_data(soup.page.using_components[node.name], "navigators", [])
            self.navigators.extend(sub_navigators)
            self.added_components.add(node.name)

    def preprocess(self, soup: PageSoup):
        self.navigators = []
        self.added_components = set()

    def postprocess(self, soup: PageSoup):
        cur_navigators: list[PageNavigator] = get_page_data(soup.page.page_path, "navigators", [])
        cur_navigators.extend(self.navigators)
