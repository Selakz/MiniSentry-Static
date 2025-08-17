import os

from src.data_flow.flow_miniapp import FlowMiniapp
from src.static.miniapp import Miniapp
from src.tasks.example.main import ExampleMiniappTask

if __name__ == '__main__':
    base_path = "D:\\File\\PyCharm\\miniapp_handle\\src\\tasks\\example"
    paths = ["wx9f4cec4b76d0b075"]

    for raw_path in paths:
        path = os.path.join(base_path, raw_path)
        miniapp = Miniapp(path)
        flow_miniapp = FlowMiniapp(miniapp)

        flow_miniapp.add_task(ExampleMiniappTask(0))
        flow_miniapp.process()
