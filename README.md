# DSH Kxxy 插件

适配 DeepSeek Harness Web 0.4.0-rc.2。本仓库提供两个独立插件的源码、测试和本地安装包。

| 插件 | 下载 | 使用范围 |
| --- | --- | --- |
| <img src="plugins/dsh-kxxy-mobile/icon.svg" width="32" alt=""> [Kxxy 移动端对话](plugins/dsh-kxxy-mobile) | [1.1.1](dist/dsh-kxxy-mobile-1.1.1.tgz) | DSH Web，修复旧版 WebView 的模型与模式菜单定位，适配设置、插件页和对话输入栏 |
| <img src="plugins/dsh-task-overlay/icon.svg" width="32" alt=""> [任务小窗](plugins/dsh-task-overlay) | [0.4.1](dist/dsh-task-overlay-0.4.1.tgz) | 需要支持 overlay.v2 的 Android Kxxy 宿主 |

## 安装

1. 打开上表的下载链接，选择 Download raw file。按需下载单个插件，无需解压。
2. 在 Kxxy 控制台的插件页选择本地安装，核对包名与版本并启用。已内置相同版本时无需重复安装。
3. 待当前任务结束后手动重启引擎。从本机对话侧栏进入「插件」，打开相应插件详情调整设置。任务小窗需要单独授权。
4. 移动布局插件应避免与其他移动布局插件同时启用。远程连接使用远端服务提供的界面。

[安装包 SHA-256](dist/SHA256SUMS)

## 测试

使用 Node.js 24 在仓库根目录运行 `node --test tests/*.mjs`，无需安装依赖或提供账号。测试覆盖客户端加载、布局生命周期、设置范围、会话选择、草稿和回执。真机上的悬浮窗授权及切换应用行为需搭配 Android 宿主验证。
