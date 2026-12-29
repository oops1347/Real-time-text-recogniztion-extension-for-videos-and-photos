# Real-time-text-recogniztion-extension-for-videos-and-photos
Support text copying in videos and photos on most websites.
Ready to copy texts are transparent overlays of their originals.
Support around 50 languages.
## Need Nvidia GPU to run PaddleOCR model
# Installation
1. Download and extract VideoOCR-Release.zip.
https://drive.google.com/file/d/1eqt8fAh4EhR-yG_BQmkz27m-yNBWN6qx/view?usp=sharing 
(Since it's a little over 2gb I cant put it in the release file.
Maybe I will figure something out later. Please download from my Google drive for now.)
3. Open the Backend folder.
4. Double-click VideoOCR.exe.
5. Wait until the terminal displays:
Application startup complete.
Uvicorn running on http://127.0.0.1:8000
6. Open Chrome and navigate to chrome://extensions/.
7. Enable Developer mode in the upper-right corner.
8. Click Load unpacked.
9. Select the extracted Extension folder containing manifest.json.
10. Pin the extension to the Chrome toolbar.

# Usage
1. Launch VideoOCR.exe.
2. Open or refresh the desired webpage.
3. Click the extension icon.
4. Select a language and click Submit.
5. Click Start Detecting.
6. Pause a video to detect and select text.
7. Click Stop Detecting when finished.
Keep the backend terminal open while using the extension.
