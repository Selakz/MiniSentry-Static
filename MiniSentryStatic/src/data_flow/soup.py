from abc import abstractmethod
from typing import Any, Callable

from bs4 import BeautifulSoup, Tag
from loguru import logger

from src.data_flow.page_traverse_task import PageTraverseTask, PruneRule
from src.static.miniapp import Page


class PageSoup:
    def __init__(self, page: Page):
        self.page = page
        self.soup: BeautifulSoup = self.get_soup()
        self.temp_vars: dict[str, Any] = {}
        self.traverse_tasks: list[Callable[[PageSoup, Tag], None]] = []

    """ Public """

    def add_temp_var(self, name: str, var):
        self.temp_vars[name] = var

    def get_temp_var(self, name: str) -> Any:
        return self.temp_vars[name]

    def add_traverse_task(self, func: Callable[['PageSoup', Tag], None]):
        """ 添加一个遍历方法 """
        self.traverse_tasks.append(func)

    def dfs_traverse(self, tasks: list['SoupTraverseTask']):
        def dfs(node, tasks: list['SoupTraverseTask']):
            if isinstance(node, Tag):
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
        dfs(self.soup, tasks)
        for task in tasks:
            task.postprocess(self)

    """ Private """

    def get_soup(self) -> BeautifulSoup | None:
        try:
            return BeautifulSoup(open(self.page.abs_page_path + '.wxml', encoding='utf-8'), 'html.parser')
        except Exception as e:
            logger.error(f'WxmlNotFoundError: {e}')


class SoupTraverseTask(PageTraverseTask):
    @abstractmethod
    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        pass

    @abstractmethod
    def should_handle(self, soup: PageSoup, node: Tag) -> PruneRule:
        """ 1: 正常遍历 2: 不处理自己 3: 不处理子结点 4: 不处理自己和子结点 """
        pass

    @abstractmethod
    def handle_node(self, soup: PageSoup, node: Tag):
        pass

    @abstractmethod
    def preprocess(self, soup: PageSoup):
        pass

    @abstractmethod
    def postprocess(self, soup: PageSoup):
        pass
