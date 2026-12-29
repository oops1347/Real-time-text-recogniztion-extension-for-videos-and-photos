import importlib.util
import sys

if (
    sys.platform == "win32"
    and "torch" not in sys.modules
    and importlib.util.find_spec("modelscope") is not None
):
    # ModelScope probes PyTorch for distributed logging. Its cuDNN conflicts
    # with Paddle's on Windows. Skip that optional probe during import.
    sys.modules["torch"] = None
    try:
        import modelscope.utils.file_utils
    finally:
        del sys.modules["torch"]

import paddle
from paddleocr import PaddleOCR
from fastapi import FastAPI, UploadFile, File, Body, HTTPException
from PIL import Image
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

@app.post("/language")
def GetLanguage(new_language: str = Body(...)):
    global language, ocr
    if new_language != language:
        ocr = CreateOCR(new_language)
        language = new_language
    return {"language": language}

@app.post("/ocr")
def GetResults(file: UploadFile = File(...)):
    data = file.file.read()
    image = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(400, "Invalid image")
    height, width = image.shape[:2]
    result = ocr.predict(image)[0]
    res = result.json["res"]
    return {"width": width, "height":height, 
            "texts": res["rec_texts"],"boxes": res["rec_boxes"],
            "scores": res["rec_scores"]}
