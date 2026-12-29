from paddleocr import PaddleOCR
from fastapi import FastAPI, UploadFile, File, Body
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
    RGB_image = Image.open(file.file).convert("RGB")
    data = file.file.read()
    image = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    result = ocr.predict(image)[0]
    res = result.json["res"]
    return {"width": RGB_image.width, "height":RGB_image.height, 
            "texts": res["rec_texts"],"boxes": res["rec_boxes"],
            "scores": res["rec_scores"]}
