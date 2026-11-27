# 峰谷时间

[English](README.md)

展开左侧边栏后，账号栏上方的细线显示当前时间前后各 6 小时，居中的圆点表示当前时间。
橙色代表峰时，蓝色代表谷时，绿色代表中国法定节假日。

需要 DeepSeek Harness 0.2.2-rc.5。在源码目录运行 `npm install`，再从 **插件** > **添加插件** 选择本目录。
在插件列表中可启用或停用 **峰谷时间**。

时段按 DeepSeek 直连 API 的北京时间规则计算。
节假日覆盖和开发检查见[项目文档](docs/README.md)。

## 实拍截图

在固定演示时刻，侧栏时间条显示距离下一次峰谷切换的倒计时。

![带有下一次峰谷切换倒计时的侧栏时间条](docs/assets/screenshots/main-light.png)

[深色主题](docs/assets/screenshots/main-dark.png)
