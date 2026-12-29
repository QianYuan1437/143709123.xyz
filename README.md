# 143709123.xyz

[项目导航](https://143709123.xyz/)汇集公开 GitHub Pages、[OSS Sync](https://143709123.xyz/software/oss-sync/) 和 [科技日报](https://143709123.xyz/TechNews/)。域名绑定在本仓库，不需要给各项目单独配置域名。

- `docs/directory.js` 中的 `topics` 定义首页分类和中文说明。打开时先显示内置列表，再核对账号下公开且启用 Pages 的仓库。新增项目出现在「新站点」。未启用 Pages 的项目可在[仓库目录](https://qianyuan1437.github.io/)查找。
- 普通项目使用默认的 github.io 路径。若新增独立域名，在本仓库的 `projectURL` 以及仓库目录的 `docs/catalog.mjs` 补充该地址。
- GitHub 接口不可用时尝试读取仓库目录快照。两个来源都不可用时保留内置列表。星标仅保存在当前浏览器的本地存储中。
- 主分支推送站点文件后，工作流在上传 Pages 之前执行 `python3 -B scripts/build_directory.py --deploy`。该命令仅在发布工作副本中把样式和脚本嵌入首页，避免浏览器混用不同版本。每日计划北京时间 08:47 及手动运行会先读取 [TechNews](https://github.com/QianYuan1437/TechNews) 当天的非空 JSON。若该数据尚未就绪，则从 RSS 抓取。两种方式都失败时保留已发布页面。定时任务可能排队。

## 设置与侧栏

首页可切换网格或列表，输入多个关键词可同时匹配项目名、仓库名、分类与说明。回车打开第一项，搜索和分类可以从地址栏分享。收藏和视图偏好只保存在当前浏览器。原 ArxivCBF 收藏和侧栏地址可继续打开合并后的论文库。

[OSS Sync 下载页](https://143709123.xyz/software/oss-sync/)从 GitHub 正式版读取 Windows、Android 和 Ubuntu 安装包。若 GitHub 不可用或文件不齐，保留 HTML 中已核验的完整版本。更新打包命名时需同时维护 `docs/software/oss-sync/sync.js` 和 HTML 中的备用链接。

首页右上角「设置」提供跟随系统、浅色和深色三种外观以及四种强调色。设置即时生效，保存在当前浏览器，恢复默认不影响收藏。主题仅改变导航和侧栏，嵌入的项目保留自己的外观。

默认打开新标签页。选择「站内侧栏」后，点击项目即可在当前页切换站点。左侧可搜索项目，收藏排在最前。左上角按钮可收起或展开侧栏，桌面浏览器会记住选择。手机上列表以抽屉展开，选中项目后自动收起。导航区域获得焦点时按 / 可直接搜索项目。浏览器的前进和后退可以在访问过的项目间切换，也可分享 [IEEE 与 arXiv 论文库的侧栏入口](https://143709123.xyz/#site=IEEECBF)。切换站点会卸载上一个项目，编辑中的内容请先保存。

侧栏只加载目录中已有的项目。浏览器可能限制跨站存储、设备权限或嵌入，外层页面也无法可靠判断所有跨域加载错误。遇到空白页或功能受限时，请点击右上角「独立打开」。在首页按住 Ctrl 或 ⌘ 点击卡片也可直接外开。

## 本地验证

[界面规范](./DESIGN.md)记录了导航与设置的对齐、选中态和响应式规则。本地可用 `python -B scripts/build_directory.py --stdout` 检查打包结果。

浏览器回归测试使用 Python 3.11+、Node.js 22+、本机 Chrome 和 `playwright-core`。在可解析该模块的环境中运行 `node tests/directory.cjs`，或把环境变量 `PLAYWRIGHT_CORE` 指向已有模块的绝对路径。测试使用模拟网络响应，不访问真实站点。

本地预览可用 `python -m http.server 8000 --directory docs --bind 127.0.0.1`。新闻回归测试使用 Python 3.11，安装 requirements.txt 的依赖后运行 `python -B -m unittest discover -s scripts`。
