from src.data_flow.database import set_page_data, get_page_data, add_output
from src.data_flow.page_traverse_task import PruneRule
from src.data_flow.pdg import PDGTraverseTask, PagePDG
from src.data_flow.task_utils import get_any_sequence_pages
from src.floita.floita import Floita
from src.static.page_composite import Data, Property, DTO
from src.static.pdg_js.node import Node


class FindDataAndPropertiesTask(PDGTraverseTask):
    """
    Page["data"]: dict[str, Data] 所有data
    Page["properties"]: dict[str, Property] 所有property
    """

    def __init__(self, sequence: int):
        super().__init__(sequence)
        self.page_object: Node | None = None
        self.data_floita = Floita.from_path("config/pdg_queries/predefined_page_data.yml")
        self.prop_floita = Floita.from_path("config/pdg_queries/predefined_page_properties.yml")
        self.dynamic_floita = Floita.from_path("config/pdg_queries/dynamic_page_data.yml")
        self.data_dict: dict[str, Data] = dict()
        self.prop_dict: dict[str, Property] = dict()

    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        return get_any_sequence_pages(flow_miniapp)

    def should_handle(self, pdg: PagePDG, node: Node) -> PruneRule:
        return PruneRule.DoNotPrune

    def handle_node(self, pdg: PagePDG, node: Node):
        # Predefined
        if self.page_object:
            data_nodes = self.data_floita.query_nodes(node)
            for data_node in data_nodes:
                add_dto(self.data_dict, parse_data_node(data_node))
            prop_nodes = self.prop_floita.query_nodes(node)
            for prop_node in prop_nodes:
                add_dto(self.prop_dict, parse_data_node(prop_node))
        else:
            # TODO: 模糊搜索
            pass
        # Dynamically defined
        dynamic_data_nodes = self.dynamic_floita.query_nodes(node)
        for node in dynamic_data_nodes:
            add_dto(self.data_dict, parse_data_node(node))

    def preprocess(self, pdg: PagePDG):
        self.page_object = get_page_data(pdg.page.page_path, "pageObject", None)
        if self.page_object:
            self.data_floita.register_presets({"PAGE_OBJECT_ID": str(self.page_object.id)})
            self.prop_floita.register_presets({"PAGE_OBJECT_ID": str(self.page_object.id)})
        self.data_dict = dict()
        self.prop_dict = dict()

    def postprocess(self, pdg: PagePDG):
        name = pdg.page.page_path
        set_page_data(name, "data", self.data_dict)
        set_page_data(name, "properties", self.prop_dict)
        add_output(list(self.data_dict.keys()), "pages", name, "data")
        add_output(list(self.prop_dict.keys()), "pages", name, "properties")


def add_dto(dto_dict: dict[str, DTO], dto: DTO | None):
    if dto:
        if dto.name in dto_dict.keys():
            dto_dict[dto.name].merge(dto)
        else:
            dto_dict[dto.name] = dto


def parse_data_node(data_node: Node) -> Data | None:
    try:
        if data_node.name != "Property":
            return None
        key = data_node.children[0]
        if key.name == "Identifier":
            name = key.attributes["name"]
        elif key.name == "Literal":
            name = key.attributes["value"].split('.')[0]
        else:
            return None
        data = Data(name, [data_node.children[1]])
        return data
    except:
        return None


def parse_prop_node(prop_node: Node) -> Data | None:
    try:
        if prop_node.name != "Property":
            return None
        name = prop_node.children[0].attributes["name"]
        prop = Property(name, [prop_node.children[1]])
        return prop
    except:
        return None
