# VideoOCR — Real-time text recognition for videos and images

**English** | [简体中文](README.zh-CN.md)

VideoOCR lets you select and copy text from paused videos and images on most websites. It places a transparent, selectable text layer over the original text and supports about 50 languages.

**Hardware requirement** — You need an NVIDIA GPU to run the PaddleOCR model.

## Installation

1. Download `VideoOCR-Release.zip` from the [latest GitHub release](https://github.com/oops1347/Real-time-text-recogniztion-extension-for-videos-and-photos/releases) or [Google Drive](https://drive.google.com/file/d/1eqt8fAh4EhR-yG_BQmkz27m-yNBWN6qx/view?usp=sharing) and extract it.
2. Open the `Backend` folder and double-click `VideoOCR.exe`.
3. Wait for both messages to appear in the terminal.

   ```text
   Application startup complete.
   Uvicorn running on http://127.0.0.1:8000
   ```

4. In Chrome, open `chrome://extensions/` and enable **Developer mode** in the upper-right corner.
5. Click **Load unpacked** and select the extracted `Extension` folder containing `manifest.json`.
6. Pin VideoOCR to the Chrome toolbar.

## Usage

1. Start `VideoOCR.exe` if it isn't already running. **Keep the terminal open** while using the extension.
2. Open or refresh the webpage you want to use.
3. Click the VideoOCR icon, choose the language of the text, and click **Submit**.
4. Click **Start Detecting**. If you're watching a video, pause it on the frame you want to read.
5. Select and copy the recognized text.
6. Click **Stop Detecting** when you're done.
