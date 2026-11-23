# 峰谷时间项目文档

[使用说明](../README.zh.md) · [English](../README.md) · [开发约定](../AGENTS.local.md)

## 时段规则

时间线用 2 px 细线显示实际经过的 12 小时。默认模式下，正中的 7 px 圆点取当前时段的颜色。
左右端分别为当前时间减、加 6 小时。时间线随时钟推进，色块在切换时刻的对应位置交接。
悬停可见当前状态和北京时间，读屏可读取各段的时刻。
在 **插件 → 峰谷时间** 的详情页打开 **显示下次换色倒计时** 后，线中央的圆点变成显示剩余时间的小卡。
小卡的细边沿用当前时段的色值，底色和字色随深浅主题调整。
开关默认关闭，由当前浏览器记住。倒计时按分钟向上取整，直到下一个实际换色时刻，即使该时刻在线外。
在同一详情页的 **倒计时格式** 中输入自定义写法，按回车或移开焦点保存。
点 **重置** 或留空可恢复本地化。当前浏览器记住格式，悬停和读屏使用本地化时长。

`D` 表示天，`H` 表示小时，`m` 表示分钟，双写补到至少两位。
方括号内的文字原样显示。例如 `HH:mm` 可显示 `02:27`，超过一天时按总小时显示。
`D天 HH:mm` 将天数另列，小时从 0 到 23。
只输入 `m` 时显示总分钟。

按北京时间，周一至周五的 09:00–12:00 和 14:00–18:00 为峰时，包含起点，终点进入谷时。
普通周末及调休上班的周末全天为谷时。节假日用绿色标记，即使与周末重合也优先显示节假日，计价仍归谷时。
假期数据来自 [dsh-cost-meter 1.9.70](https://www.npmjs.com/package/dsh-cost-meter/v/1.9.70) 的 2026 年中秋和国庆区间，
以及[国务院办公厅 2027 年节假日安排](https://www.gov.cn/zhengce/content/202611/content_7085101.htm)。
后续年份的假期数据随插件版本维护。
[DeepSeek API 定价](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)

## 开发与验证

浏览器使用当前时间计算时段，每到整分钟更新，并在标签页重新可见时校准。
界面通过 `sidebar.footer.action` 渲染在账号控件上方，侧栏收起时卸载计时器。
账号栏布局依据 `@deepseek-ai/dsh-client-ui-sidebar` 0.2.2-rc.5 的 `SidebarRoot.tsx` 和 `SidebarRoot.module.css`。
插件在该 slot 内贡献一整行，并沿用侧栏行的横向留白。

```sh
npm ci
npm test
npm run check
npm pack --dry-run --json
```

在工作区根目录运行 `node tools/new-dsh-plugin/cli.mts --check plugins/dsh-peak-pricing-sidebar`。
在一次性 profile 检查深浅主题、账号栏位置、侧栏收起和展开、插件开关以及图标和本地化文案。
