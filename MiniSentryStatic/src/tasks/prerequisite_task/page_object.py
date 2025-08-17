from typing import Any
from loguru import logger
from src.data_flow.database import set_page_data
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.task_utils import get_any_sequence_pages
from src.floita.floita import Floita


class FindPageObjectTask(PDGTraverseTask):
    """ Page["pageObject"]: Node|None，即Page()或Component()内的那个ObjectExpression """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.floita = None
        self.is_find = False

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Any) -> PruneRule:
        return PruneRule.PruneChild

    def handle_node(self, pdg: PagePDG, node: Any):
        page_objects = self.floita.query_nodes(node)
        if page_objects:
            set_page_data(pdg.page.page_path, "pageObject", page_objects[0])
            self.is_find = True

    def preprocess(self, pdg: PagePDG):
        self.is_find = False
        self.floita = Floita.from_path("config/pdg_queries/page_object.yml")

    def postprocess(self, pdg: PagePDG):
        name = pdg.page.page_path
        if not self.is_find:
            set_page_data(name, "pageObject", None)
            logger.info(f"{name}: Cannot find object inside Page() or Component()")
