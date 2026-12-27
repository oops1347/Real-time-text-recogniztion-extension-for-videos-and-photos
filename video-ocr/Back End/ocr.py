from paddleocr import PaddleOCRVL
from fastapi import FastAPI, UploadFile, File
from PIL import Image

app = FastAPI()

@app("/ocr")
async def GetResults(file: UploadFile = File(...)):
  image = Image.open(file.file).convert("RGB")