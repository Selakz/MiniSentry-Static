from bs4 import Tag

from src.data_flow.database import get_global_data, get_page_data
from src.data_flow.flow_miniapp import FlowMiniapp
from src.data_flow.page_traverse_task import PruneRule

can_prune_self_names = ["view"]

__any_sequence_pages: list[list[str]] = []

__from_root_to_top_sequence_pages: list[list[str]] = []

__real_pages_only: list[list[str]] = []

__components_only: list[list[str]] = []


def get_any_sequence_pages(flow_miniapp: FlowMiniapp) -> list[list[str]]:
    if not __any_sequence_pages:
        inner: list[str] = []
        for page in flow_miniapp.miniapp.pages.keys():
            inner.append(page)
        for component in flow_miniapp.miniapp.declared_components.keys():
            inner.append(component)
        __any_sequence_pages.append(inner)
    return __any_sequence_pages


def get_from_root_to_top_sequence_pages(flow_miniapp: FlowMiniapp) -> list[list[str]]:
    # 必须在BasicHandlingTask完成后调用
    if not __from_root_to_top_sequence_pages:
        all_pages = get_any_sequence_pages(flow_miniapp)[0]
        max_level: int = get_global_data("maxLevel")
        for _ in range(max_level + 1):
            __from_root_to_top_sequence_pages.append([])
        for page in all_pages:
            level: int = get_page_data(page, "level")
            __from_root_to_top_sequence_pages[level].append(page)
    return __from_root_to_top_sequence_pages


def get_real_pages_only(flow_miniapp: FlowMiniapp) -> list[list[str]]:
    if not __real_pages_only:
        inner: list[str] = []
        for page in flow_miniapp.miniapp.pages.keys():
            inner.append(page)
        __real_pages_only.append(inner)
    return __real_pages_only


def get_components_only(flow_miniapp: FlowMiniapp) -> list[list[str]]:
    if not __real_pages_only:
        inner: list[str] = []
        for component in flow_miniapp.miniapp.declared_components.keys():
            inner.append(component)
        __components_only.append(inner)
    return __components_only


def pass_basic_tags(tag: Tag) -> PruneRule:
    if tag.name in can_prune_self_names:
        return PruneRule.PruneSelf
    else:
        return PruneRule.DoNotPrune
