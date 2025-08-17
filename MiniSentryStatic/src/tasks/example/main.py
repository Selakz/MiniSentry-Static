from loguru import logger

from src.data_flow.flow_miniapp import MiniappTraverseTask, FlowMiniapp
from src.data_flow.page_traverse_task import PageTraverseTask
from src.tasks.example.find_view import FindViewTask


class ExampleMiniappTask(MiniappTraverseTask):
    def get_page_tasks(self) -> list[PageTraverseTask]:
        logger.info("获取ExampleMiniappTask下的所有PageTraverseTask")
        return [FindViewTask(0)]

    def preprocess(self, flow_miniapp: FlowMiniapp):
        logger.info("开始执行ExampleMiniappTask的预处理任务")

    def postprocess(self, flow_miniapp: FlowMiniapp):
        logger.info("开始执行ExampleMiniappTask的后处理任务")
