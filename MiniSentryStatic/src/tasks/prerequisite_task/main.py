from collections import defaultdict, deque

from src.data_flow.database import get_page_data, set_page_data, set_global_data, add_output, print_output
from src.data_flow.flow_miniapp import MiniappTraverseTask, FlowMiniapp
from src.data_flow.page_traverse_task import PageTraverseTask
from src.data_flow.task_utils import get_any_sequence_pages
from src.tasks.prerequisite_task.page_object import FindPageObjectTask
from src.tasks.prerequisite_task.data_properties import FindDataAndPropertiesTask
from src.tasks.prerequisite_task.page_methods import FindPageMethodsTask
from src.tasks.prerequisite_task.using_components import FindActualUsingComponentsTask


class PrerequisiteTask(MiniappTraverseTask):
    """
    Global["maxLevel"]: int 表示所有页中的最大层级
    Page["level"]: int 表示该页的层级，没有调用任何页的页为0级，调用了最多n级页的页为n+1级
    """

    def get_page_tasks(self) -> list[PageTraverseTask]:
        return [
            FindActualUsingComponentsTask(0),
            FindPageObjectTask(0),
            FindPageMethodsTask(1),
            FindDataAndPropertiesTask(1)
        ]

    def preprocess(self, flow_miniapp: FlowMiniapp):
        print_output("prerequisite", "info", "开始执行前置分析任务")
        return

    def postprocess(self, flow_miniapp: FlowMiniapp):
        print_output("prerequisite", "info", "开始构建小程序组件调用图")
        max_level = PrerequisiteTask.set_level(flow_miniapp)
        print_output("prerequisite", "info", f"小程序最大调用深度：{max_level}")
        print_output("prerequisite", "info", "前置分析任务执行完成")

    @staticmethod
    def set_level(flow_miniapp: FlowMiniapp):
        # Kahn O(m + n)
        miniapp = flow_miniapp.miniapp
        all_pages = get_any_sequence_pages(flow_miniapp)[0]
        in_degree: dict[str, int] = defaultdict(int)
        for page in all_pages:
            for using_page in miniapp.get_any_page(page).using_components.values():
                in_degree[using_page] += 1
        queue = deque()
        topo_order: list[str] = []
        for page in all_pages:
            if in_degree[page] == 0:
                queue.append(page)
        while queue:
            page = queue.popleft()
            topo_order.append(page)
            for using_page in miniapp.get_any_page(page).using_components.values():
                in_degree[using_page] -= 1
                if in_degree[using_page] == 0:
                    queue.append(using_page)
        total_max_level = 0
        for page in reversed(topo_order):
            max_level = -1
            for using_page in miniapp.get_any_page(page).using_components.values():
                level: int = get_page_data(using_page, "level", 0)
                max_level = max(max_level, level)
            set_page_data(page, "level", max_level + 1)
            if not miniapp.get_any_page(page).is_empty:
                add_output(max_level + 1, "pages", page, "level")
            total_max_level = max(total_max_level, max_level + 1)
        set_global_data("maxLevel", total_max_level)
        return total_max_level
