
const detecting = false;

async function GetImage(){
  const images = document.querySelectorAll("img");
  images.forEach(async (image)=>{
    const response =  await fetch(image.currentSrc || image.src);
    const blob = await response.blob();
    GetImageResult(blob);
  });
}

async function GetImageResult(blob_image){
  const transfer_image = new FormData();
  transfer_image.append("file", blob_image, "image.png")
  const result = await fetch("http://localhost:8000/ocr", {
    method:"POST",
    body : transfer_image
  });
  await PaintText(result);
}

async function PaintText(result){
  const results = result.res.parsing_res_list;
  result.forEach((object) => {
    
  })

}
async function GetVideo(){
  const videos = document.querySelectorAll("video");
  videos.forEach(async (video)=>{
    video.addEventListener("pause", async ()=>{
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0);
      canvas.toBlob(async (blob) => {await GetVideoResult(blob)});
    })
  });
}



async function GetVideoResult(blob_video){
  const transfer_video = new FormData();
  transfer_image.append("file", blob_video, "video.mp4")
  const result = await fetch("http://localhost:8000/ocr", {
    method:"POST",
    body : transfer_video
  });
  await PaintText(result);
}

chrome.runtime.onMessage.addListener(async (message, sender, response) => {
  if(message == "start_detection" && detecting == false){
    await GetImage();
    await GetVideo();
    detecting = true;
  }else if(message == "stop_detection" && detecting == true){

  }
});