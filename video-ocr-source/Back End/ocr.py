import importlib.util
import sys

if (
    sys.platform == "win32"
    and "torch" not in sys.modules
    and importlib.util.find_spec("modelscope") is not None
):
    sys.modules["torch"] = None
    try:
        import modelscope.utils.file_utils
    finally:
        del sys.modules["torch"]

import paddle
from paddleocr import PaddleOCR
from fastapi import FastAPI, UploadFile, File, Body, HTTPException
from threading import Lock
import cv2
import numpy as np
app = FastAPI()
language = "en"

def CreateOCR(lang_):
    return PaddleOCR(
        lang=lang_,
        use_doc_orientation_classify=False,
        use_doc_unwarping=False,
        use_textline_orientation=False
    )
ocr = CreateOCR(language)
# FastAPI runs synchronous routes on multiple threads. Share one predictor safely.
model_lock = Lock()

@app.post("/language")
def GetLanguage(new_language: str = Body(...)):
    global language, ocr
    with model_lock:
        if new_language != language:
            ocr = CreateOCR(new_language)
            language = new_language
        return {"language": language}

@app.post("/ocr")
def GetResults(file: UploadFile = File(...)):
    data = file.file.read()
    if not data:
        raise HTTPException(400, 'Empty image')
    image = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(400, "Invalid image")
    height, width = image.shape[:2]
    with model_lock:
        result = ocr.predict(image)[0]
        res = result.json["res"]
    return {"width": width, "height":height, 
            "texts": res["rec_texts"],"boxes": res["rec_boxes"],
            "scores": res["rec_scores"]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)