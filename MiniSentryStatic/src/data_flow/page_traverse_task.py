from abc import ABC, abstractmethod
from enum import Enum, auto


class PageTraverseTask(ABC):
    def __init__(self, sequence: int):
        self.sequence = sequence

    @abstractmethod
    def get_page_sequences(self, flow_miniapp) -> list[list[str]]:
        """ 获取遍历页面的顺序。在同一个数组里的页面表示互相没有顺序要求，可以同时进行 """
        pass


class PruneRule(Enum):
    DoNotPrune = auto()
    PruneSelf = auto()
    PruneChild = auto()
    PruneSelfAndChild = auto()
