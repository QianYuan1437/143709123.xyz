# 项目导航界面规范

导航用于快速查找和切换项目。首页、设置和侧栏共用 `docs/directory.css` 的颜色、字体与交互状态。参考 [Stitch taste-design](https://github.com/google-labs-code/stitch-skills/blob/10b1e077b1f59054af29a3bce87988741f4784e3/plugins/stitch-utilities/skills/taste-design/SKILL.md) 的设计规范结构、[GitHub Primer 弹窗](https://primer.style/product/components/dialog/) 和 [WAI 模态对话框](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)的键盘行为。

## 层级与颜色

- 系统字体优先，中文使用苹方或微软雅黑。导航和控件文字 14px，说明文字 13px，弹窗标题 21px。小屏优先保证控件能在一行内对齐。
- 页面、面板、正文、说明和细线分别使用 `--page`、`--surface`、`--ink`、`--muted`、`--rule`。深色模式切换同一组变量。主按钮、焦点框和当前选项使用 `--accent`。选中色块加勾，避免单靠色彩表示状态。
- 顶部链接与设置按钮同字号、同行高、同高度。图标与文本用 flex 居中，保留 6px 间距。顶栏链接不加装饰箭头。侧栏的「独立打开」保留外开图标以说明行为。

## 设置弹窗

- 桌面最大宽度 492px，圆角 20px，左右留白 26px。标题和关闭按钮同行居中，底部左侧恢复默认，右侧完成。短屏允许内部滚动。
- 选项按外观、强调色、项目打开方式分组。使用原生单选输入，整块标签可点击，主题预览只作示意。选项高度至少 44px。支持方向键选择和 Escape 关闭，焦点回到入口。
- 540px 以下缩小间距，370px 以下色块和标签上下排列。手机侧栏使用抽屉。切换外观不改项目页面内容。

## 发布与验证

发布前将导航样式和脚本随首页一起打包，防止缓存中的旧资源影响新版界面。修改时分别检查源文件和发布版本。运行 `node tests/directory.cjs`，复核桌面、小屏、旧缓存、键盘操作和侧栏切换。
