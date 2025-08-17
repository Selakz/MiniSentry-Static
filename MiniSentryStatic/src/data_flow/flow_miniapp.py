from abc import ABC, abstractmethod
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor, as_completed
from typing import Callable

from collections import defaultdict

import psutil
from loguru import logger

from src.data_flow.database import print_output
from src.data_flow.pdg import PagePDG, PDGTraverseTask
from src.data_flow.soup import PageSoup, SoupTraverseTask
from src.data_flow.page_traverse_task import PageTraverseTask
from src.static.miniapp import Miniapp


class FlowMiniapp:
    """ 进行数据流分析的装饰后的Miniapp """

    def __init__(self, miniapp: Miniapp, max_workers: int = 1):
        self.miniapp = miniapp
        self.pdgs: dict[str, PagePDG] = {}
        self.soups: dict[str, PageSoup] = {}
        self.tasks: dict[int, list['MiniappTraverseTask']] = defaultdict(list)
        self.summary_tasks: list[Callable[[FlowMiniapp], None]] = []

        if max_workers == 1:
            self.set_pdgs_and_soups()
        elif max_workers > 1:
            self.set_pdgs_and_soups_mp(max_workers)
        else:
            logger.error("The count of workers should not be less than 1")

    """ Public """

    def add_task(self, task: 'MiniappTraverseTask'):
        self.tasks[task.sequence].append(task)

    def process(self):
        sequences = list(self.tasks.keys())
        sequences.sort()
        for i in sequences:
            i_tasks = self.tasks[i]
            for task in i_tasks:
                task.preprocess(self)
            self.merged_traverse(i_tasks)
            for task in i_tasks:
                task.postprocess(self)

    def add_summary_task(self, task: Callable[['FlowMiniapp'], None]):
        """ Obsolete """
        self.summary_tasks.append(task)

    def summary(self):
        """ Obsolete """
        for task in self.summary_tasks:
            task(self)

    """ Private """

    def set_pdgs_and_soups(self):
        for path, page in self.miniapp.pages.items():
            self.pdgs[path] = PagePDG(page)
            self.soups[path] = PageSoup(page)
        for path, page in self.miniapp.declared_components.items():
            self.pdgs[path] = PagePDG(page)
            self.soups[path] = PageSoup(page)
        self.pdgs["app"] = PagePDG(self.miniapp.app_page)

    def set_pdgs_and_soups_mp(self, max_workers: int):
        with ProcessPoolExecutor(max_workers=max_workers) as ppe, \
                ThreadPoolExecutor() as tpe:
            pdg_futures = []
            pdg_futures.extend(
                ppe.submit(gen_pdg, key, value) for key, value in self.miniapp.pages.items())
            pdg_futures.extend(
                ppe.submit(gen_pdg, key, value) for key, value in self.miniapp.declared_components.items())
            pdg_futures.append(
                ppe.submit(gen_pdg, "app", self.miniapp.app_page))
            soup_futures = []
            soup_futures.extend(
                tpe.submit(gen_soup, key, value) for key, value in self.miniapp.pages.items())
            soup_futures.extend(
                tpe.submit(gen_soup, key, value) for key, value in self.miniapp.declared_components.items())
            for soup_future in as_completed(soup_futures):
                key, soup = soup_future.result()
                print_output("basic", "info", f"成功生成视图{soup.page.page_path}的Soup")
                self.soups[key] = soup
            for pdg_future in as_completed(pdg_futures):
                key, pdg = pdg_future.result()
                print_output("basic", "info", f"成功生成视图{pdg.page.page_path}的PDG")
                self.pdgs[key] = pdg

    def merged_traverse(self, tasks: list['MiniappTraverseTask']):
        page_tasks: dict[int, list[PageTraverseTask]] = defaultdict(list)
        for miniapp_task in tasks:
            # 将这些PageTraverseTask按照sequence分堆，然后按序将每堆一起遍历
            for page_task in miniapp_task.get_page_tasks():
                page_tasks[page_task.sequence].append(page_task)
        max_sequence = max(page_tasks.keys())
        for i in range(max_sequence + 1):
            to_traverse = page_tasks[i]
            traverse_sequence = get_traverse_sequence(self, to_traverse)
            for page_name, tasks in traverse_sequence:
                page = self.pdgs[page_name].page
                if not page.is_empty:
                    pdg_tasks = [task for task in tasks if isinstance(task, PDGTraverseTask)]
                    soup_tasks = [task for task in tasks if isinstance(task, SoupTraverseTask)]
                    if pdg_tasks:
                        self.pdgs[page_name].dfs_traverse(pdg_tasks)
                    if soup_tasks:
                        self.soups[page_name].dfs_traverse(soup_tasks)


class MiniappTraverseTask(ABC):
    """ 代表一个完整的小程序分析任务 """

    def __init__(self, sequence: int):
        self.sequence = sequence

    @abstractmethod
    def get_page_tasks(self) -> list[PageTraverseTask]:
        pass

    @abstractmethod
    def preprocess(self, flow_miniapp: FlowMiniapp):
        pass

    @abstractmethod
    def postprocess(self, flow_miniapp: FlowMiniapp):
        pass


def gen_pdg(path, page):
    pdg = PagePDG(page)
    return path, pdg


def gen_soup(path, page):
    return path, PageSoup(page)


def get_traverse_sequence(
        flow_miniapp: FlowMiniapp,
        tasks: list[PageTraverseTask]) -> list[tuple[str, list[PageTraverseTask]]]:
    class TaskState:
        def __init__(self, stages: list[list[str]]):
            self.stages = [set(stage) for stage in stages]
            self.completed = [False] * len(self.stages)
            self.remaining = [set(stage) for stage in self.stages]

    task_sequences = [task.get_page_sequences(flow_miniapp) for task in tasks]
    # 预处理：构建page到任务及阶段的映射
    page_to_tasks: dict[str, list[tuple[int, int]]] = defaultdict(list)
    # 第task_idx个任务，和它的阶段
    for task_idx, stages in enumerate(task_sequences):
        # 第stage_idx个阶段，和它的所有需要遍历的页面
        for stage_idx, pages in enumerate(stages):
            for page in pages:
                # 页面page在第task_idx个任务的第stage_idx组要用到
                page_to_tasks[page].append((task_idx, stage_idx))

    # 计算每个页面最多会在第几阶段被用到
    max_stage: dict[str, int] = defaultdict(int)
    for page in page_to_tasks.keys():
        max_stage[page] = max(stage_idx for (_, stage_idx) in page_to_tasks[page])

    # 获取所有唯一的阶段层级并按升序处理
    all_stages = sorted(set(max_stage.values()))
    # 每个TaskState含有该任务的所有阶段、该任务的某阶段是否完成、该任务还剩下哪些阶段要完成
    task_states = [TaskState(stages) for stages in task_sequences]
    global_order: list[tuple[str, list[PageTraverseTask]]] = []

    for current_global_stage in all_stages:
        # 收集所有最高阶段为该阶段的页面
        page_in_stage = [page for page in max_stage.keys() if max_stage[page] == current_global_stage]
        while True:
            page_required: dict[str, list[int]] = defaultdict(list)
            # 统计每个页面被需要的次数
            for page in page_in_stage:
                for (task_idx, stage_idx) in page_to_tasks[page]:
                    if stage_idx > current_global_stage:
                        continue  # 不处理更高阶段的服务 # 也许不需要这个判断？
                    task_state = task_states[task_idx]
                    # 检查前置阶段是否完成且当前阶段未完成且服务存在
                    pre_completed = all(task_state.completed[i] for i in range(stage_idx))
                    if pre_completed and not task_state.completed[stage_idx] and page in task_state.remaining[
                        stage_idx]:
                        page_required[page].append(task_idx)
            if not page_required:
                break  # 当前阶段没有更多服务可处理

            # 选择被最多需要的page，若平局则选字典序最小的
            max_count = max([len(tasks) for tasks in page_required.values()])
            candidates = [page for page, required_tasks in page_required.items() if len(required_tasks) == max_count]
            selected = min(candidates)
            global_order.append((selected, [tasks[idx] for idx in page_required[selected]]))

            # 更新所有相关任务的剩余服务
            for (task_idx, stage_idx) in page_to_tasks[selected]:
                if stage_idx > current_global_stage:
                    continue
                task_state = task_states[task_idx]
                if (all(task_state.completed[i] for i in range(stage_idx))
                        and selected in task_state.remaining[stage_idx]):
                    task_state.remaining[stage_idx].remove(selected)
                    # 检查该阶段是否完成
                    if not task_state.remaining[stage_idx]:
                        task_state.completed[stage_idx] = True
    return global_order
