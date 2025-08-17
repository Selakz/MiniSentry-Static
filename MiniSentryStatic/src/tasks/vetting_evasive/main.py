import networkx as nx

from src.data_flow.database import add_output, get_page_data, append_output, print_output
from src.data_flow.flow_miniapp import MiniappTraverseTask, FlowMiniapp
from src.data_flow.page_traverse_task import PageTraverseTask
from src.tasks.vetting_evasive.eval_finding import FindDynamicExecutionTask
from src.tasks.vetting_evasive.navigator import PageNavigator
from src.tasks.vetting_evasive.pdg_navigate import FindPDGNavigatorsTask
from src.tasks.vetting_evasive.soup_navigate import FindSoupNavigatorsTask
from src.tasks.vetting_evasive.soup_ambiguous import FindAmbiguousTagTask
from src.tasks.vetting_evasive.soup_webview_tracing import FindWebviewTask


class FindVettingEvasionTask(MiniappTraverseTask):
    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.tasks = [FindWebviewTask(0),
                      FindAmbiguousTagTask(0),
                      FindDynamicExecutionTask(0),
                      FindSoupNavigatorsTask(0),
                      FindPDGNavigatorsTask(1)]

    def get_page_tasks(self) -> list[PageTraverseTask]:
        # return [
        #     FindDynamicExecutionTask(0),
        #     FindWebviewTask(0),
        #     FindAmbiguousTagTask(0),
        #     FindSoupNavigatorsTask(0),
        #     FindPDGNavigatorsTask(1)
        # ]
        return self.tasks

    def preprocess(self, flow_miniapp: FlowMiniapp):
        print_output("evasive", "info", "开始执行规避审查特征分析任务")
        return

    def postprocess(self, flow_miniapp: FlowMiniapp):
        # Navigate
        connected_components = find_hidden_page(flow_miniapp)
        for component in connected_components:
            append_output(list(component), "connected_components")

        for task in self.tasks:
            if isinstance(task, FindDynamicExecutionTask):
                add_output(list(task.potential_pages), "dynamic_execution", "potential_pages")
                add_output(list(task.suspicious_pages), "dynamic_execution", "suspicious_pages")
        print_output("evasive", "info", "规避审查特征分析任务执行完成")


def find_hidden_page(flow_miniapp: FlowMiniapp) -> list[set]:
    G = nx.DiGraph()
    for page in flow_miniapp.miniapp.pages.values():
        if not page.is_empty:
            G.add_node(page.page_path)
            navigators: list[PageNavigator] = get_page_data(page.page_path, "navigators", [])
            for navigator in navigators:
                for target in navigator.targets.keys():
                    target_page = page.parse_page_path(target)
                    if target_page is not None and target_page in flow_miniapp.miniapp.pages.keys():
                        G.add_edge(page.page_path, target_page)
    connected_components = list(nx.weakly_connected_components(G))
    return connected_components
