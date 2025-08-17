from src.data_flow.database import set_page_data
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.sourcing import get_sources, SourceType
from src.data_flow.task_utils import get_any_sequence_pages
from src.floita.floita import Floita
from src.static.pdg_js.node import Node

eval_func_names = ["evaluate", "appendCode", "createContext", "compileFunction",
                   "runInContext", "runInNewContext"]
eval_ctor_names = ["Interpreter", "Function", "Script"]


class FindDynamicExecutionTask(PDGTraverseTask):
    """
    Page["potentialEvals"]: list[Node] 可能为eval api的Identifier
    Page["suspiciousEvals"]: list[Node] 几乎可断定为eval api的Identifier
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.func_floita = Floita.from_path("config/pdg_queries/eval_finding/eval_funcs.yml")
        self.func_names_regex = f"r_({'|'.join(eval_func_names)})"
        self.func_floita.register_presets({"FUNC_NAME": self.func_names_regex})

        self.potential_pages = set()
        self.suspicious_pages = set()
        self.potential_evals: list[Node] = []
        self.suspicious_evals: list[Node] = []

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, pdg: PagePDG, node: Node):
        arg_nodes = self.func_floita.query_nodes(node)
        if arg_nodes:
            self.potential_pages.add(pdg.page.page_path)
            self.potential_evals.append(node)
        for arg_node in arg_nodes:
            arg_sources = get_sources(arg_node)
            for arg_source in arg_sources:
                if arg_source.type != SourceType.Literal and arg_source.type != SourceType.Unknown:
                    self.suspicious_pages.add(pdg.page.page_path)
                    self.suspicious_evals.append(node)

    def preprocess(self, pdg: PagePDG):
        self.potential_evals = []
        self.suspicious_evals = []

    def postprocess(self, pdg: PagePDG):
        set_page_data(pdg.page.page_path, "potentialEvals", self.potential_evals)
        set_page_data(pdg.page.page_path, "suspiciousEvals", self.suspicious_evals)
