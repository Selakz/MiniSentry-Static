import os
import shutil
import subprocess
from typing import Tuple
import argparse

"""
Usage: unveilr [wx] [options]

Options:
  -v, --version               output the version number
  $ unveilr wx /path/to/wxapkg/dir/           Specify wx subcommand
  $ unveilr wx 1.wxapkg 2.wxapkg 3.wxapkg ... Specify wx subcommand
  $ unveilr wx -h                             Show wx help info
"""

is_output_shown = False
time_out = 120


def get_first_subfolder(folder_path):
    for item in os.listdir(folder_path):
        item_path = os.path.join(folder_path, item)
        if os.path.isdir(item_path):
            return item  # 返回找到的第一个子文件夹名
    return None  # 没有子文件夹返回 None


def execute(args) -> bool:
    out_type = subprocess.PIPE if is_output_shown else subprocess.DEVNULL
    popen = subprocess.Popen(args, stdout=out_type)
    try:
        if time_out > 0:
            popen.communicate(timeout=time_out)
        else:
            popen.communicate()
    except subprocess.TimeoutExpired:
        popen.kill()
        print(f"Miniapp{args[1]} meets execution timeout.")
        return False
    print(f"Miniapp{args[1]} is processed successfully")
    return True


def unveilr_wxapkg(in_path):
    exe_path = os.path.abspath("./tool/unveilr.exe")
    in_path = os.path.abspath(in_path)
    print(in_path)
    args = [
        exe_path,
        in_path
    ]
    return execute(args)


def kill_wxapkg_batch(in_directory, out_directory) -> Tuple[list[str], list[str]]:
    """ 返回二元组，两项分别为超时的和已经处理过的 """
    timeout_miniapps = []
    processed_miniapps = []
    for folder_name in os.listdir(in_directory):
        folder_path = os.path.join(in_directory, folder_name)
        if os.path.isdir(folder_path):
            wxapkg_id = folder_name
            out_path = os.path.join(out_directory, wxapkg_id)
            if wxapkg_id in os.listdir(out_directory):
                print(f"{wxapkg_id} has already been processed before")
                processed_miniapps.append(wxapkg_id)
                continue
            for folder1_name in os.listdir(folder_path):
                folder1_path = os.path.join(folder_path, folder1_name)
                in_path = os.path.abspath(folder1_path)

                print(f"Begin to process {wxapkg_id}: {out_path}")

                if not unveilr_wxapkg(in_path):
                    timeout_miniapps.append(wxapkg_id)
                else:
                    # 把生成的文件夹重命名，剪切放入 out_directory
                    app_path = os.path.join(in_path, '__APP__')
                    new_in_path = os.path.join(in_path, wxapkg_id)

                    if os.path.exists(app_path):
                        os.rename(app_path, new_in_path)  # 重命名
                        shutil.move(new_in_path, out_path)  # 移动
                    else:
                        print(f"Warning: Folder _APP_ not found in {in_path}, skipping...")

    return timeout_miniapps, processed_miniapps


async def decompile_single_wxapkg(in_folder_path: str, out_directory: str):
    """
    处理单个目标文件夹进行反编译

    Args:
        in_folder_path: 输入文件夹路径（包含待处理的wxapkg文件）
        out_directory: 输出目录路径（存放反编译结果）
    """
    # 获取wxapkg_id（使用输入文件夹的名称）
    wxapkg_id = os.path.basename(os.path.normpath(in_folder_path))
    out_path = os.path.join(out_directory, wxapkg_id)

    print(f"开始处理 {wxapkg_id}: {out_path}")

    # 获取文件夹内的第一个子文件夹
    item_name = os.listdir(in_folder_path)[0]
    item_path = os.path.join(in_folder_path, item_name)

    print("item_path",item_path)

    # 只处理文件（假设wxapkg文件直接放在文件夹内）

    try:
        # 调用反编译函数
        if not unveilr_wxapkg(item_path):  # 假设返回False表示超时
            print("反编译超时处理失败")
            return False
        else:
            # 处理输出结果
            app_path = os.path.join(item_path, '__APP__')
            new_out_path = os.path.join(out_directory, wxapkg_id)
            print("new_out_path",new_out_path)
            if os.path.exists(app_path):
                # 如果目标目录已存在，先删除
                if os.path.exists(new_out_path):
                    shutil.rmtree(new_out_path)
                # 移动并重命名结果文件夹
                shutil.move(app_path, new_out_path)
                return True
            else:
                print(f"警告: 未找到反编译输出目录 {app_path}")
                return False
    except Exception as e:
        print(f"处理 {item_path} 时出错: {e}")
        return False


if __name__ == '__main__':
    default_input_path = "../OriginalPackages"
    default_output_path = "../ReversedPackages"
    parser = argparse.ArgumentParser(description="MiniSentry batch decompiling")
    parser.add_argument(
        "-i",
        "--input",
        type=str,
        default=default_input_path,
        help=f"小程序包根目录路径（默认: {default_input_path}）"
    )
    parser.add_argument(
        "-o",
        "--output",
        type=str,
        default=default_output_path,
        help=f"反编译项目路径（默认: {default_output_path}）"
    )

    args = parser.parse_args()
    if not os.path.isdir(args.input) or not os.path.isdir(args.output):
        print("输入路径不正确，请重新检查")

    timeout, processed = kill_wxapkg_batch(args.input, args.output)
    print(f"timeout miniapps: {timeout}")
    print(f"processed miniapps: {processed}")
