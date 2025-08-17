from src.data_flow.database import get_page_data
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.task_utils import get_any_sequence_pages
from src.static.pdg_js.node import Node
from src.tasks.vetting_evasive.navigator import PageNavigator


class FindPDGNavigatorsTask(PDGTraverseTask):
    """
    Page["navigators"]: list[PageNavigator]
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.navigators: list[PageNavigator] = []

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, pdg: PagePDG, node: Node):
        navigator = PageNavigator.from_node(node)
        if navigator:
            self.navigators.append(navigator)

    def preprocess(self, pdg: PagePDG):
        self.navigators = []

    def postprocess(self, pdg: PagePDG):
        cur_navigators: list[PageNavigator] = get_page_data(pdg.page.page_path, "navigators", [])
        cur_navigators.extend(self.navigators)
