# 足球棋联机版

足球棋的 Windows 与 Android 联机版，支持公共大厅、IPv4/IPv6 直连、本地对弈、AI 对弈、棋谱和自愿 AI 擂台。

## 下载

从 [Releases](https://github.com/ruojimy/football-chess/releases/latest) 下载 Windows x64 EXE 或 Android APK。Windows 需要 Edge WebView2，Android 需要 8.0 或更新版本。

## 源码

- `联机版/` 包含服务器、客户端、界面、图标、部署脚本和测试。
- `安卓源码/android-chessball/` 包含规则与 AI 的 Kotlin 源码，以及旧版 Android 项目。联机版的 Kotlin 引擎编译脚本依赖其中的 core 源码。

使用方法和构建说明见 [联机与收件](联机版/联机与收件.md)。引擎构建需要本机 Gradle 8.14.3 的 Kotlin 编译器，客户端打包需要 Windows、Android SDK 和构建工具。安卓签名凭证及作者收件凭证由构建者自行保管。
