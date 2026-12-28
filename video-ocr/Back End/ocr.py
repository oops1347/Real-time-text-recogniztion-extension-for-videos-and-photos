from paddleocr import PaddleOCRVL
from fastapi import FastAPI, UploadFile, File
from PIL import Image

app = FastAPI()

@app("/ocrphoto")
def GetResults(file: UploadFile = File(...)):
  image = Image.open(file.file).convert("RGB")
  pipeline = PaddleOCRVL(pipeline_version="v1.6")
  result = pipeline.predict(image)[0]
  return result.json

@app("/ocrvideo")
def GetResultsVideo(file: UploadFile = File(...)):
  