from src.data_flow.database import get_global_data, append_output, print_output
from src.data_flow.flow_miniapp import MiniappTraverseTask, FlowMiniapp
from src.data_flow.page_traverse_task import PageTraverseTask
from src.tasks.custom_privacy.pdg_event_finding import FindPDGEventTask
from src.tasks.custom_privacy.soup_event_finding import FindSoupEventTask
from src.tasks.custom_privacy.text_parsing import ParseSoupTextTask


class FindCustomPrivacyCollectionTask(MiniappTraverseTask):
    def get_page_tasks(self) -> list[PageTraverseTask]:
        return [
            ParseSoupTextTask(0),
            FindPDGEventTask(0),
            FindSoupEventTask(1)
        ]

    def preprocess(self, flow_miniapp: FlowMiniapp):
        print_output("malicious", "info", "开始执行恶意隐私收集分析任务")
        return

    def postprocess(self, flow_miniapp: FlowMiniapp):
        # 首先判断使用的输入框是不是收集隐私数据的(Page["privacyInputs"])，然后分两种情况：
        # 1. 该组件本身就是taint组件(len(taintFunction) > 0 或者有 taintData)
        # 2. 该组件并非taint组件，但给它绑定了taintData或者绑了page本身的taintFunction
        type_set = get_global_data("collectPrivacyTypeSet", set())
        for find_type in type_set:
            append_output(find_type, "collectPrivacyTypes")
        print_output("malicious", "info", "恶意隐私收集分析任务执行完成")
