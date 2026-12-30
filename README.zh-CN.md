# VideoOCR — 视频和图片实时文字识别

[English](README.md) | **简体中文**

使用 VideoOCR，你可以在大多数网站上直接选中并复制视频暂停画面和图片中的文字。扩展会在原文位置叠加一层可选中的透明文本，支持约 50 种语言。

**硬件要求** — 运行 PaddleOCR 模型需要 NVIDIA 显卡。

## 安装

1. 从 [GitHub 发布页](https://github.com/oops1347/Real-time-text-recogniztion-extension-for-videos-and-photos/releases) 或 [Google 云端硬盘](https://drive.google.com/file/d/1eqt8fAh4EhR-yG_BQmkz27m-yNBWN6qx/view?usp=sharing) 下载最新版 `VideoOCR-Release.zip` 并解压。
2. 打开 `Backend` 文件夹，双击 `VideoOCR.exe`。
3. 等待终端显示以下两行信息。

   ```text
   Application startup complete.
   Uvicorn running on http://127.0.0.1:8000
   ```

4. 在 Chrome 地址栏中输入 `chrome://extensions/` 并按回车键，开启右上角的**开发者模式**。
5. 点击**加载已解压的扩展程序**，选择解压后包含 `manifest.json` 的 `Extension` 文件夹。
6. 将 VideoOCR 固定到 Chrome 工具栏。

## 使用方法

1. 如果后端尚未运行，请启动 `VideoOCR.exe`。**使用扩展期间，请保持终端窗口开启。**
2. 打开或刷新需要识别文字的网页。
3. 点击 VideoOCR 图标，选择要识别的文字所用的语言，然后点击 **Submit**（提交）。
4. 点击 **Start Detecting**（开始识别）。如果要识别视频中的文字，请将视频暂停在目标画面。
5. 选中并复制识别出的文字。
6. 使用完毕后，点击 **Stop Detecting**（停止识别）。
