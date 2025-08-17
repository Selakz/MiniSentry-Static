from src.data_flow.database import get_page_data, set_page_data, add_output
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.task_utils import get_any_sequence_pages
from src.floita.floita import Floita
from src.static.pdg_js.node import Node


class FindPageMethodsTask(PDGTraverseTask):
    """
    Page["pageMethods"]: dict[str, Node] 该页的Page()或Component()里定义的页面方法名称和它们所对应的结点
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.page_object: Node | None = None
        self.method_dict: dict[str, Node] = dict()
        self.floita = Floita.from_path("config/pdg_queries/predefined_page_methods.yml")

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        if self.page_object:
            if node.name == "ObjectExpression":
                return PruneRule.PruneChild
            else:
                return PruneRule.DoNotPrune
        else:
            # TODO: 非严格搜索模式
            pass

    def handle_node(self, pdg: PagePDG, node: Node):
        if self.page_object:
            page_object_id = self.page_object.id
            self.floita.register_presets({"PAGE_OBJECT_ID": str(page_object_id)})
            method_nodes = self.floita.query_nodes(node)
            for method_node in method_nodes:
                method_name = method_node.parent.children[0].attributes["name"]
                self.method_dict[method_name] = method_node
        else:
            pass

    def preprocess(self, pdg: PagePDG):
        self.page_object = get_page_data(pdg.page.page_path, "pageObject", None)
        self.method_dict = dict()

    def postprocess(self, pdg: PagePDG):
        name = pdg.page.page_path
        set_page_data(name, "pageMethods", self.method_dict)
        add_output(list(self.method_dict.keys()), "pages", name, "pageMethods")
