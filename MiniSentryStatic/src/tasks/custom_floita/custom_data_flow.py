from src.data_flow.database import add_output, print_output
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.task_utils import get_any_sequence_pages
from src.floita.floita import Floita
from src.static.pdg_js.node import Node


class CustomDataFlowTask(PDGTraverseTask):
    def __init__(self, sequence: int, floita: Floita):
        super().__init__(sequence)
        self.result_nodes = []
        self.floita = floita

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, pdg: PagePDG, node: Node):
        result_nodes = self.floita.query_nodes(node)
        self.result_nodes.extend(result_nodes)

    def preprocess(self, pdg: PagePDG):
        self.result_nodes = []

    def postprocess(self, pdg: PagePDG):
        add_output(len(self.result_nodes), "pages", pdg.page.page_path, "customNodeCount")
        names = [node.attributes["name"] for node in self.result_nodes if node.name == "Identifier"]
        add_output(names, "pages", pdg.page.page_path, "customIdentifiers")
        if len(self.result_nodes) > 0:
            print_output("customDataFlow", "info",
                         f"在{pdg.page.page_path}中找到了{len(self.result_nodes)}个目标结点，其中{len(names)}个为Identifier结点")
