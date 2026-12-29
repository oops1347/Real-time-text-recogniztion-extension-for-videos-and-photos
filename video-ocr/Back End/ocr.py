from paddleocr import PaddleOCR
from fastapi import FastAPI, UploadFile, File, Body
from PIL import Image

app = FastAPI()
language = "en"

def CreateOCR(lang):
    return PaddleOCR(
        lang=lang,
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
    image = Image.open(file.file).convert("RGB")
    pipeline = PaddleOCR(pipeline_version="v1.6")
    result = pipeline.predict(image)[0]
    return result.json
