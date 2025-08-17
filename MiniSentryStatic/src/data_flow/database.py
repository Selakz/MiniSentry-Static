from typing import Any
import json

from collections import defaultdict
from loguru import logger

__global: dict[str, Any] = defaultdict(lambda: None)
__pages: dict[str, dict[str, Any]] = defaultdict(lambda: defaultdict(lambda: None))
__output_tree: dict[str, Any] = dict()


def set_global_data(key: str, data):
    __global[key] = data


def get_global_data(key: str, fallback=None):
    res = __global[key]
    if res is None:
        __global[key] = fallback
        return fallback
    return res


def set_page_data(page_name: str, key: str, data):
    __pages[page_name][key] = data


def get_page_data(page_name: str, key: str, fallback=None):
    res = __pages[page_name][key]
    if res is None:
        __pages[page_name][key] = fallback
        return fallback
    return res


def clear_data():
    __global.clear()
    __pages.clear()


def add_output(output_value: Any, *args):
    """ 按args顺序遍历输出树并在指定位置插入数据。如果指定位置是数组的话就加到这个数组里 """
    current = __output_tree
    n = len(args)
    for i in range(n - 1):
        if args[i] not in current.keys():
            current[args[i]] = dict()
        current = current[args[i]]
    current[args[-1]] = output_value


def append_output(output_value: Any, *args):
    """ 按args顺序遍历输出树，如果指定位置是数组的话就加到这个数组里 """
    current = __output_tree
    n = len(args)
    for i in range(n - 1):
        if args[i] not in current.keys():
            current[args[i]] = dict()
        current = current[args[i]]
    if args[-1] not in current:
        current[args[-1]] = []
    if isinstance(current[args[-1]], list):
        current[args[-1]].append(output_value)
    else:
        logger.warning(f"{args[-1]} is not a list, can't append to it")


def write_output(output_path: str):
    with open(output_path, 'w', encoding='utf-8') as file:
        json.dump(__output_tree, file, indent=True, ensure_ascii=False)


def get_output(default_value=None, *args):
    """ 按args顺序遍历输出树并在指定位置插入数据。如果指定位置是数组的话就加到这个数组里 """
    current = __output_tree
    n = len(args)
    for i in range(n):
        if args[i] not in current.keys():
            return default_value
        current = current[args[i]]
    return current


def print_output(module: str, level: str, content: str):
    print(f"{module}::{level}::{content}::||", flush=True)


if __name__ == '__main__':
    add_output("hello", "1", "2", "3")
    add_output("world", "1", "2", "4")
    add_output([], "1", "5")
    append_output("in array", "1", "5")
    add_output([], "1", "6")
    add_output("override", "1", "6")
    write_output("out.json")
