import json
import os
from pathlib import Path

from loguru import logger


class Page:
    def __init__(self, page_path: str, miniapp: 'Miniapp'):
        self.page_path: str = page_path
        self.abs_page_path: str = os.path.join(miniapp.miniapp_path, page_path).replace("\\", "/")
        self.miniapp = miniapp
        self.declared_components: dict[str, str] = self.get_components()
        self.using_components: dict[str, str] = dict()
        self.is_empty = self.judge_is_empty()
        self.is_component = self.judge_is_component()

    """ Public """

    def judge_is_empty(self) -> bool:
        js_file_path = self.abs_page_path + '.js'
        if os.path.exists(js_file_path):
            with open(js_file_path, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                if len(lines) >= 2:
                    second_line = lines[1].strip()
                    return second_line == "Page({data: {}})"
                else:
                    return False
        else:
            return True

    def judge_is_component(self) -> bool:
        with open(self.abs_page_path + '.json', 'r', encoding='utf-8') as fp:
            page_info = json.load(fp)
        if "component" in page_info.keys():
            return page_info["component"]
        return False

    def parse_page_path(self, raw_path: str) -> str | None:
        """ 将表示页面的相对路径转换为开头无相对标志的路径，失败返回None """
        raw_path = raw_path.replace("\\", "/")
        if raw_path.startswith('/./'):
            return raw_path[3:]
        if raw_path.startswith('/'):
            return raw_path[1:]
        if raw_path.startswith('./'):
            target_path = raw_path[2:]  # 删除 target_path 开头的 './'
            page_path = self.page_path
            page_parts = page_path.split('/')
            page_parts.pop()  # 删除 page_parts 最后一个元素
            # 将处理后的路径重新组合起来
            resolved_path = '/'.join(page_parts)
            # 将剩余的 target_path 拼接到 resolved_path 后面
            if target_path:
                if resolved_path:
                    resolved_path = f"{resolved_path}/{target_path}"
                    return resolved_path
                else:
                    return target_path
        if raw_path.startswith('../'):
            target_path = raw_path
            page_path = self.page_path
            page_parts = page_path.split('/')
            page_parts.pop()
            # 逐步处理 target_path
            while target_path.startswith('../'):
                target_path = target_path[3:]  # 删除 target_path 开头的 '../'
                if len(page_parts) > 0:  # 保证至少保留根路径
                    page_parts.pop()  # 删除 page_parts 最后一个元素
            # 将处理后的路径重新组合起来
            resolved_path = '/'.join(page_parts)
            # 将剩余的 target_path 拼接到 resolved_path 后面
            if target_path:
                if resolved_path:
                    resolved_path = f"{resolved_path}/{target_path}"
                    return resolved_path
                else:
                    return target_path
        return raw_path

    """ Private """

    def get_components(self):
        components: dict[str, str] = dict()
        with open(self.abs_page_path + '.json', 'r', encoding='utf-8') as fp:
            page_info = json.load(fp)
        if "usingComponents" in page_info.keys():
            for calias, cname in page_info["usingComponents"].items():
                cname = self.parse_page_path(cname)
                components[calias] = cname
                self.miniapp.register_component(cname)
        return components


class Miniapp:

    def __init__(self, miniapp_path: str):
        if not os.path.exists(miniapp_path):
            raise ValueError("Miniapp path does not exist")
        self.miniapp_path: str = os.path.abspath(miniapp_path)
        self.name: str = miniapp_path.split('/')[-1]
        self.pages: dict[str, Page] = {}
        self.global_components: dict[str, Page] = {}
        self.declared_components: dict[str, Page] = {}
        self.using_components: dict[str, Page] = {}
        self.index_page: str | None = None
        self.tabBars: dict[str, str] = {}
        self.sensi_apis = set()

        self.app_page: Page = Page('app', self)
        self.set_pages_and_tab_bar(miniapp_path)

    """ Public """

    def register_component(self, component_name: str):
        if component_name not in self.declared_components.keys():
            self.declared_components[component_name] = None  # 先加key再生成Page,避免循环引用
            component = Page(component_name, self)
            self.declared_components[component_name] = component

    def get_any_page(self, page_name: str) -> Page:
        if page_name in self.pages.keys():
            return self.pages[page_name]
        else:
            return self.declared_components[page_name]

    """ Private """

    def set_pages_and_tab_bar(self, miniapp_path: str):
        try:
            if os.path.exists(os.path.join(miniapp_path, 'app.json')):
                with open(os.path.join(miniapp_path, 'app.json'), 'r', encoding='utf-8') as fp:
                    app_config = json.load(fp)
                app_config_keys = {i.lower(): i for i in app_config.keys()}

                if "usingcomponents" in app_config_keys.keys():
                    component_paths = app_config[app_config_keys['pages']]
                    for cpath in component_paths:
                        self.register_component(cpath)
                        self.global_components[cpath] = self.declared_components[cpath]

                # Generate pages according to app.json
                if "pages" in app_config_keys.keys():
                    page_paths = app_config[app_config_keys['pages']]
                    self.index_page = page_paths[0]
                    for page_path in page_paths:
                        self.pages[page_path] = Page(page_path, self)

                # Set subpackages
                if "subpackages" in app_config_keys.keys():
                    for sub_pkg in app_config[app_config_keys['subpackages']]:
                        root_path = sub_pkg["root"]
                        for page_path in sub_pkg["pages"]:
                            if page_path.startswith('/'): page_path = page_path[1:]
                            page_path = Path(root_path) / page_path
                            abs_page_dir = Path(self.miniapp_path) / root_path
                            if os.path.exists(str(abs_page_dir)):
                                _path = str(page_path).replace('\\', '/')
                                page = Page(_path, self)
                                self.pages[_path] = page
                                if page.is_empty:
                                    logger.info(f"{_path} Page is empty")
                            else:
                                logger.warning(f"SubpackageNotFoundError: lack of subpackage file {str(abs_page_dir)}")

                # Set tabBars
                if "tabbar" in app_config_keys.keys():
                    tab_bar_list = app_config[app_config_keys['tabbar']]['list']
                    for tab_bar in tab_bar_list:
                        self.tabBars[tab_bar['pagePath']] = tab_bar['text']
                else:
                    self.tabBars[self.index_page] = '首页'
            else:
                raise ValueError("Page declared in app.json does not exist")
        except Exception as e:
            logger.warning(
                f"MiniappStructureError: the miniapp in {self.miniapp_path} has unexpected structure. Error: {e}")
            raise e


if __name__ == '__main__':
    """base_path = "../../reverse_miniapp_pkg/"
    paths = ["wx4e146f88a7e8d263", "wx30deb24dae8ed2b3", "wx543f068f80231434"]
    for raw_path in paths:
        path = base_path + raw_path
        miniapp = Miniapp(path)
        print(miniapp.pages)
        print(miniapp.tabBars)"""
    # wxa49d15eb3ea7e4b7
    # 有问题的：wxd91f1f9e743993ec，wxca37bc2c84631d4c default.js中toPage
    # miniapp = Miniapp("E:/burp/miniapp_handle/reverse_miniapp_pkg/wxca37bc2c84631d4c")
    miniapp = Miniapp("D:/File/PyCharm/miniapp_handle/reverse_miniapp_pkg/wxf9749fc489d5cd39")  # 注意要用绝对路径，否则page中js运行出错
    print(miniapp.pages)
    print(miniapp.tabBars)

    for path, page in miniapp.pages.items():
        print(path)
        print("_______________________________")
    print(miniapp.sensi_apis)
