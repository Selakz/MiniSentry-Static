from src.data_flow.database import print_output
from src.data_flow.flow_miniapp import MiniappTraverseTask, FlowMiniapp
from src.data_flow.page_traverse_task import PageTraverseTask
from src.floita.floita import Floita
from src.tasks.custom_floita.custom_data_flow import CustomDataFlowTask


class CustomFloitaTask(MiniappTraverseTask):
    def __init__(self, sequence: int, floita: Floita):
        super().__init__(sequence)
        self.floita = floita

    def get_page_tasks(self) -> list[PageTraverseTask]:
        return [
            CustomDataFlowTask(0, self.floita)
        ]

    def preprocess(self, flow_miniapp: FlowMiniapp):
        print_output("customDataFlow", "info", "开始执行自定义数据流分析任务")
        return

    def postprocess(self, flow_miniapp: FlowMiniapp):
        print_output("customDataFlow", "info", "自定义数据流分析任务执行完成")
        return
