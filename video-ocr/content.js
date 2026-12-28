const videos = document.querySelectorAll("video")
const images = document.querySelectorAll("img")

async function GetRawImage(){
  images.forEach(async (image)=>{
    const response =  await fetch(image.currentSrc || image.src);
    const blob = await response.blob();
    GetImageResult(blob);
  });
}

async function GetImageResult(blob_image){
  const transfer_image = new FormData();
  transfer_image.append("file", blob_image, "image.png")
  const result = await fetch("http://localhost:8000/ocrphoto", {
    method:"POST",
    body : transfer_image
  });
  await PaintText(result);
}

async function PaintText(result){

}

chrome.runtime.onMessage.addListener((obj, sender, response) => {
  
});