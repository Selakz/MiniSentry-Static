# MiniSentry Static Analyzer

[![Static Analysis](https://img.shields.io/badge/Type-Static%20Analysis-blue)]() [![Python 3.11](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://www.python.org/downloads/)

MiniSentry Static 是小程序安全分析工具链中的静态分析模块。本部分包含其核心源码，支持对小程序项目进行静态代码分析。

## 🚀 快速开始

### Node.js 依赖

```bash
# 确保设备上拥有Node.js环境
node -v
```

> 如果特定版本的 Node.js 导致程序运行出现异常，请考虑使用 Node.js v20.18。

### Python 依赖

```bash
# 创建并激活 Python 3.11 虚拟环境 (推荐)
python3.11 -m venv venv
source venv/bin/activate

# 安装依赖
cd MiniSentryStatic
pip install -r requirements.txt
```

### 运行静态分析

```bash
# 基本用法 (在 MiniSentryStatic 目录下执行)
python main.py -i [INPUT_PROJECT_PATH] -o [OUTPUT_JSON_PATH]

# 示例：使用预反编译的测试包
python main.py -i ../ReversedPackages/wxe54b7a00b72afa2f

# 示例：自定义输出位置
python main.py -i ~/projects/my_miniapp -o ~/analysis/report.json
```

> 参数说明
>
> - -i/--input (必需)：小程序项目根目录路径
>
> - -o/--output：结果输出文件路径 (默认为 ./output.json)

## 🔧 可选：小程序反编译

### 使用内置反编译工具

1. 将原始小程序包放入 OriginalPackages/ 目录，其应满足以下结构：

```text
wxebadf544ddae62cb/       # 微信小程序id
└── 40/                   # 版本编号
    ├── __APP__.wxapkg    # 小程序主包
    ├── subpackage.wxapkg # 小程序分包（可选）
    └── ......
```

2. 执行批量反编译：

```bash
python decompile.py  # 输出至 ReversedPackages/
```

3. 自定义输入/输出路径：

```bash
python decompile.py -i D:/downloads/packages -o D:/reversed_projects
```

### 手动使用 Unveilr

`MiniSentryStatic/tool`下提供了三种不同的反编译程序，我们推荐直接使用更强大的反编译工具 Unveilr。Unveilr 的具体使用方式请见[junxiaqiao/unveilr-v2.0.0](https://github.com/junxiaqiao/unveilr-v2.0.0)。

## 📂 项目结构

```text
MiniSentryStatic/
├── src/                  # 静态分析核心源码
├── tool/                 # 反编译工具集
│   ├── unveilr.exe       # Unveilr 反编译器
│   └── ...               # 其他反编译工具
├── main.py               # 主入口脚本
├── decompile.py          # 批量反编译脚本
└── requirements.txt      # 依赖清单
```

## 📕 后话

本仓库为第十八届全国大学生信息安全竞赛作品赛三等奖作品：“MiniSentry——基于任务驱动的规避型恶意小程序检测系统”的静态分析部分。

实用意义不强，仅供参考，仅供娱乐。
