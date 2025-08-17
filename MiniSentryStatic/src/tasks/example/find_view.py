from bs4 import Tag
from loguru import logger

from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.soup import SoupTraverseTask, PageSoup
from src.data_flow.task_utils import get_any_sequence_pages


class FindViewTask(SoupTraverseTask):
    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.has_view = False

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        logger.info("获取FindViewTask的页面遍历顺序")
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        # logger.info(f"获取FindViewTask是否应该处理{soup.page.page_path}的{node.name}节点")
        return PruneRule.DoNotPrune

    def handle_node(self, soup: PageSoup, node: Tag):
        if node.name == "view" and not self.has_view:
            logger.info(f"找到了{soup.page.page_path}中的一个view节点")
            self.has_view = True

    def preprocess(self, soup: PageSoup):
        logger.info(f"预处理{soup.page.page_path}")
        self.has_view = False

    def postprocess(self, soup: PageSoup):
        logger.info(f"后处理{soup.page.page_path}")
