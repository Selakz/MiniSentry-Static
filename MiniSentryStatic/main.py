import argparse
import json
import os
import multiprocessing
import time
from collections import defaultdict

os.chdir("D:\\AlreTestField\\ReportTestField\\MiniSentry\\MiniSentryStatic")

from src.data_flow.database import print_output, clear_data, write_output, get_global_data, get_page_data, get_output
from src.data_flow.flow_miniapp import FlowMiniapp
from src.floita.floita import Floita
from src.static.miniapp import Miniapp
from src.tasks.custom_privacy.main import FindCustomPrivacyCollectionTask
from src.tasks.prerequisite_task.main import PrerequisiteTask
from src.tasks.vetting_evasive.main import FindVettingEvasionTask
from src.tasks.custom_floita.main import CustomFloitaTask


def generate_stats(flow_miniapp: FlowMiniapp) -> dict:
    stats = defaultdict(int)
    # 信息概览
    page_count = len([page for page in flow_miniapp.miniapp.pages.values() if not page.is_empty])
    component_count = len(flow_miniapp.miniapp.declared_components) + len(flow_miniapp.miniapp.pages) - page_count
    stats["pageCount"] = page_count
    stats["componentCount"] = component_count
    stats["viewCount"] = page_count + component_count
    stats["indexPage"] = flow_miniapp.miniapp.index_page

    # 前置任务
    full_page_count = 0
    total_component_count = 0
    total_data_count = 0
    total_method_count = 0
    for view in flow_miniapp.miniapp.pages.values():
        if not view.is_empty:
            full_page_count += 1
            total_component_count += len(view.using_components)
            data_dict = get_page_data(view.page_path, "data", dict())
            total_data_count += len(data_dict)
            method_dict = get_page_data(view.page_path, "pageMethods", dict())
            total_method_count += len(method_dict)
    stats["maxLevel"] = get_global_data("maxLevel", 0)
    stats["averageComponentCount"] = total_component_count / full_page_count
    stats["averageDataCount"] = total_data_count / full_page_count
    stats["averageMethodCount"] = total_method_count / full_page_count

    # 隐私收集任务
    has_input_page_count = 0
    has_input_component_count = 0
    custom_event_count = 0
    privacy_list = get_output([], "collectPrivacyTypes")
    api_list = []
    for view in flow_miniapp.miniapp.pages.values():
        has_input = get_page_data(view.page_path, "hasInput", False)
        if has_input: has_input_page_count += 1
        custom_events = get_page_data(view.page_path, "customEvents", [])
        custom_event_count += len(custom_events)
    for view in flow_miniapp.miniapp.declared_components.values():
        has_input = get_page_data(view.page_path, "hasInput", False)
        if has_input: has_input_component_count += 1
        custom_events = get_page_data(view.page_path, "customEvents", [])
        custom_event_count += len(custom_events)
    stats["hasInputPageCount"] = has_input_page_count
    stats["hasInputComponentCount"] = has_input_component_count
    stats["customEventCount"] = custom_event_count
    stats["privacyList"] = privacy_list
    stats["apiList"] = api_list

    # 规避审查任务
    hidden_page_count = 0
    connected_components = get_output([], "connected_components")
    for connected_component in connected_components:
        if len(connected_component) == 1: hidden_page_count += 1
    ambiguous_count = 0
    for view in flow_miniapp.miniapp.pages.values():
        ambiguous_count += get_output(0, "pages", view.page_path, "ambiguous")
    stats["hiddenPageCount"] = hidden_page_count
    stats["ambiguousCount"] = ambiguous_count
    stats["dynamicPageCount"] = len(get_output([], "dynamic_execution", "potential_pages"))
    stats["urlCount"] = len(get_output([], "urls"))

    # 自定义数据流任务
    custom_node_count = 0
    custom_identifiers = set()
    for view in flow_miniapp.miniapp.pages.values():
        custom_node_count += get_output(0, "pages", view.page_path, "customNodeCount")
        custom_identifiers.update(get_output([], "pages", view.page_path, "customIdentifiers"))
    stats["customNodeCount"] = custom_node_count
    stats["customIdentifierNameCount"] = len(custom_identifiers)
    return stats


def main(input_path, output_path, task_str: str, stats_path: str, floita_path: str):
    t1 = time.time()
    try:
        miniapp = Miniapp(input_path)
    except:
        print_output("basic", "error", "小程序结构错误，无法继续分析。这不是MiniSentry的错。")
        return

    t2 = time.time()
    workers = multiprocessing.cpu_count() - 6 if multiprocessing.cpu_count() > 6 else 1
    try:
        flow_miniapp = FlowMiniapp(miniapp, workers)
    except:
        print_output("basic", "error", "生成基本数据结构时出错，无法继续分析。这不是MiniSentry的错。")
        return

    t3 = time.time()
    try:
        clear_data()
        tasks = task_str.split(",")
        for task in tasks:
            match task.strip():
                case 'prerequisite':
                    flow_miniapp.add_task(PrerequisiteTask(0))
                case 'malicious':
                    flow_miniapp.add_task(FindCustomPrivacyCollectionTask(1))
                case 'evasive':
                    flow_miniapp.add_task(FindVettingEvasionTask(1))
                case 'customDataFlow':
                    try:
                        floita = Floita.from_path(floita_path)
                        flow_miniapp.add_task(CustomFloitaTask(0, floita))
                    except Exception:
                        print_output("customDataFlow", "error",
                                     "未提供或提供的YAML配置文件不符合Floita语法，将不进行自定义数据流分析任务")
        flow_miniapp.process()
    except Exception as e:
        print_output("basic", "error", "执行分析任务时产生异常错误，分析程序提前退出。" + str(e))

    stats = generate_stats(flow_miniapp)
    with open(stats_path, 'w', encoding='utf-8') as file:
        json.dump(stats, file, ensure_ascii=False, indent=True)
    write_output(output_path)
    t4 = time.time()

    print_output("basic", "info", f"解析基本信息用时：{(t2 - t1):.3f}秒")
    print_output("basic", "info", f"构建数据结构用时：{(t3 - t2):.3f}秒，参与进程数：{workers}")
    print_output("basic", "info", f"执行分析任务用时：{(t4 - t3):.3f}秒")


if __name__ == "__main__":
    default_output_path = "./output.json"
    default_stats_path = "./stats.json"
    parser = argparse.ArgumentParser(description="MiniSentry static analysis")
    parser.add_argument(
        "-i",
        "--input",
        type=str,
        help=f"小程序项目根目录路径"
    )
    parser.add_argument(
        "-o",
        "--output",
        type=str,
        default=default_output_path,
        help=f"输出文件路径（默认: {default_output_path}）"
    )
    parser.add_argument(
        "-t",
        "--tasks",
        type=str,
        default='',
        help=f"需要执行的任务（默认: 无任务），多个任务间使用逗号隔开"
    )
    parser.add_argument(
        "-f",
        "--floita",
        type=str,
        help=f"如果执行自定义数据流任务，所使用的配置文件的路径"
    )
    parser.add_argument(
        "-s",
        "--stats",
        type=str,
        default=default_stats_path,
        help=f"简明统计结果的输出路径（默认: {default_stats_path}）"
    )

    args = parser.parse_args()
    if not os.path.isdir(args.input):
        print("输入路径不正确，请重新检查")

    main(args.input, args.output, args.tasks, args.stats, args.floita)
