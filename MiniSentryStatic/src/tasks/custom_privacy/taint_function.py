from src.data_flow.database import get_page_data, set_page_data, add_output
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.task_utils import get_any_sequence_pages
from src.floita.floita import Floita
from src.static.pdg_js.node import Node


class GetTaintFunctionTask(PDGTraverseTask):
    """
    Page["taintMethods"]: list[str] 被绑定在事件上的、并且把由事件传入的数据传出去的函数
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.cur_name = None
        self.page_methods: dict[str, Node] = dict()
        self.taint_methods: set[str] = set()
        self.floita = Floita.from_path("config/pdg_queries/custom_privacy/taint_function.yml")

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        for method_name, method_node in self.page_methods.items():
            if node == method_node:
                self.cur_name = method_name
        if self.cur_name is None:
            return PruneRule.PruneSelf
        return PruneRule.DoNotPrune

    def handle_node(self, pdg: PagePDG, node: Node):
        if self.floita.query_bool(node):
            self.taint_methods.add(self.cur_name)

    def preprocess(self, pdg: PagePDG):
        self.cur_name = None
        self.page_methods = get_page_data(pdg.page.page_path, "pageMethods", dict())
        self.taint_methods = set()

    def postprocess(self, pdg: PagePDG):
        taint_method_list = list(self.taint_methods)
        set_page_data(pdg.page.page_path, "taintMethods", taint_method_list)
        add_output(taint_method_list, "pages", pdg.page.page_path, "taintMethods")
