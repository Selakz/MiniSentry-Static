from src.data_flow.database import set_page_data, add_output
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.task_utils import get_any_sequence_pages
from src.floita.floita import Floita
from src.static.pdg_js.node import Node


class FindPDGEventTask(PDGTraverseTask):
    """
    Page["customEvents"]: set[str] 该组件自定义的事件
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.floita = Floita.from_path("config/pdg_queries/custom_privacy/trigger_event.yml")
        self.events: set[str] = set()

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, pdg: PagePDG, node: Node):
        nodes = self.floita.query_nodes(node)
        self.events.update([res_node.attributes["value"] for res_node in nodes])

    def preprocess(self, pdg: PagePDG):
        self.events = set()

    def postprocess(self, pdg: PagePDG):
        set_page_data(pdg.page.page_path, "customEvents", self.events)
        if self.events:
            add_output(list(self.events), "pages", pdg.page.page_path, "customEvents")
