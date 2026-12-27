# 143709123.xyz

[项目导航](https://143709123.xyz/)汇集公开 GitHub Pages、[OSS Sync](https://143709123.xyz/software/oss-sync/) 和 [科技日报](https://143709123.xyz/TechNews/)。域名绑定在本仓库，不需要给各项目单独配置域名。

- `docs/directory.js` 中的 `topics` 定义首页分类和中文说明。打开时先显示内置列表，再核对账号下公开且启用 Pages 的仓库。新增项目出现在「新站点」。未启用 Pages 的项目可在[仓库目录](https://qianyuan1437.github.io/)查找。
- 普通项目使用默认的 github.io 路径。若新增独立域名，在本仓库的 `projectCard` 以及仓库目录的 `docs/catalog.mjs` 补充该地址。
- GitHub 接口不可用时尝试读取仓库目录快照。两个来源都不可用时保留内置列表。星标仅保存在当前浏览器的本地存储中。
- 主分支推送站点文件时直接发布 `docs/`。每日计划北京时间 08:47 及手动运行会先读取 [TechNews](https://github.com/QianYuan1437/TechNews) 当天的非空 JSON。若该数据尚未就绪，则从 RSS 抓取。两种方式都失败时保留已发布页面。定时任务可能排队。

本地预览可用 `python -m http.server 8000 --directory docs --bind 127.0.0.1`。新闻回归测试使用 Python 3.11，安装 requirements.txt 的依赖后运行 `python -B -m unittest discover -s scripts`。
