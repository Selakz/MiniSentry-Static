import os
from abc import abstractmethod
from typing import Callable, Any

from loguru import logger

from src.data_flow.page_traverse_task import PageTraverseTask, PruneRule
from src.static.miniapp import Page, Miniapp
from src.static.pdg_js.build_pdg import get_data_flow
from src.static.pdg_js.node import Node


class PagePDG:
    def __init__(self, page: Page):
        self.page = page
        self.node = None
        self.temp_vars: dict[str, Any] = {}
        self.traverse_tasks: list[Callable[[PagePDG, Any], None]] = []
        self.set_node()

    """ Public """

    def add_temp_var(self, name: str, var):
        self.temp_vars[name] = var

    def get_temp_var(self, name: str) -> Any:
        return self.temp_vars[name]

    def add_traverse_task(self, func: Callable[['PagePDG', Any], None]):
        """ 添加一个遍历方法 """
        self.traverse_tasks.append(func)

    def dfs_traverse(self, tasks: list['PDGTraverseTask']):
        def dfs(node, tasks: list['PDGTraverseTask']):
            new_tasks = list(tasks)
            for task in tasks:
                should_handle = task.should_handle(self, node)
                if should_handle in {PruneRule.DoNotPrune, PruneRule.PruneChild}:
                    task.handle_node(self, node)
                if should_handle in {PruneRule.PruneChild, PruneRule.PruneSelfAndChild}:
                    new_tasks.remove(task)
            if new_tasks:
                for child in node.children:
                    dfs(child, new_tasks)

        for task in tasks:
            task.preprocess(self)
        dfs(self.node, tasks)
        for task in tasks:
            task.postprocess(self)

    """ Private """

    def set_node(self):
        if os.path.exists(self.page.abs_page_path + '.js'):
            self.node = get_data_flow(input_file=self.page.abs_page_path + '.js', benchmarks={})
        elif os.path.exists(self.page.abs_page_path + '.ts'):
            self.node = get_data_flow(input_file=self.page.abs_page_path + '.ts', benchmarks={})
        else:
            logger.error(f"JsNotFoundError: {self.page.page_path}.js do not exist")


class PDGTraverseTask(PageTraverseTask):
    @abstractmethod
    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        pass

    @abstractmethod
    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        pass

    @abstractmethod
    def handle_node(self, pdg: PagePDG, node: Node):
        pass

    @abstractmethod
    def preprocess(self, pdg: PagePDG):
        pass

    @abstractmethod
    def postprocess(self, pdg: PagePDG):
        pass


if __name__ == '__main__':
    base_path = "D:/File/PyCharm/miniapp_handle/reverse_miniapp_pkg/"
    paths = ["wxf93114aba1953ff4"]

    for raw_path in paths:
        path = base_path + raw_path
        miniapp = Miniapp(path)
