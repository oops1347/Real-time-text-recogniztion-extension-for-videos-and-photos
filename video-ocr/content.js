
let detecting = false;
const overlays = new Map();
const videoListeners = new Map();

function RemoveOverlay(element) {
    if (overlays.has(element)) {
        overlays.get(element)();
        overlays.delete(element);
    }
}
async function GetImage(){
  if(detecting){
    const images = document.querySelectorAll("img");
    images.forEach(async (image)=>{
      const response =  await fetch(image.currentSrc || image.src);
      const blob = await response.blob();
      GetImageResult(image, blob);
    });
  }
}

async function GetImageResult(image, blob_image){
  const transfer_image = new FormData();
  transfer_image.append("file", blob_image, "image.png")
  const result = await fetch("http://localhost:8000/ocr", {
    method:"POST",
    body : transfer_image
  });
  const data = await result.json();
  const remove_img_overlay = await PaintText(image, data);
}
async function PaintText(element, result){
  console.log(result);
  const overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position: "fixed",
    width: `${result.width}px`,
    height: `${result.height}px`,
    transformOrigin: "top left",
    pointerEvents: "none",
    zIndex: "2147483647"
  });
  document.body.appendChild(overlay);
  result.texts.forEach((text, index) => {
    const [x1, y1, x2, y2] = result.boxes[index];
    const width = x2 - x1;
    const height = y2 - y1;
    const textbox = document.createElement("span");
    textbox.textContent = text;
    textbox.className = "ocr-text";
    Object.assign(textbox.style, {
        position: "absolute",
        left: `${x1}px`,
        top: `${y1}px`,
        width: "max-content",
        height: `${height}px`,
        fontSize: `${height}px`,
        lineHeight: "1",
        whiteSpace: "pre",
        color: "transparent",
        userSelect: "text",
        pointerEvents: "auto",
        cursor: "text",
        transformOrigin: "top left",
        outline: "1px solid red"
    });
    overlay.appendChild(textbox);
    const textWidth = textbox.getBoundingClientRect().width;
    if (textWidth > 0) {
      textbox.style.transform = `scaleX(${width / textWidth})`;
    }
  });
  function UpdatePosition() {
    const rect = element.getBoundingClientRect();
    const scaleX = rect.width / result.width;
    const scaleY = rect.height / result.height;
    Object.assign(overlay.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      transform: `scale(${scaleX}, ${scaleY})`
    });
  }
  UpdatePosition();
  window.addEventListener("scroll", UpdatePosition, true);
  window.addEventListener("resize", UpdatePosition);
  const observer = new ResizeObserver(UpdatePosition);
  observer.observe(element);
  return ()=>{
    overlay.remove();
    observer.disconnect();
    window.removeEventListener("scroll", UpdatePosition, true);
    window.removeEventListener("resize", UpdatePosition);
  }
  //Reposition overlay everytime user do anything? Yeah I know it's stupid.
}

async function GetVideo(){
  const videos = document.querySelectorAll("video");
  videos.forEach((video)=>{
    const OnPause = ()=>{
      if(detecting){
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);
        canvas.toBlob((video, blob) => {
          if (blob){
            GetVideoResult(video, blob)
          }
        });
      } 
    }
    const onPlay = () => {
      RemoveOverlay(video);
    };
    video.addEventListener("pause", OnPause);
    video.addEventListener("play", onPlay);
    videoListeners.set(video, {OnPause, onPlay});
  });
}

async function GetVideoResult(video_element, blob_video){
  if(video_element.paused){
    const transfer_video = new FormData();
    transfer_image.append("file", blob_video, "video.mp4")
    const result = await fetch("http://localhost:8000/ocr", {
      method:"POST",
      body : transfer_video
    });
    const data = await result.json();
    const remove_overlay = await PaintText(video_element, data);
    video_element.addEventListener("play", remove_overlay, {once:true});
  } 
}

chrome.runtime.onMessage.addListener(async (message, sender, response) => {
  if(message == "start_detection" && detecting == false){
    detecting=true;
    await GetImage();
    await GetVideo();
  }else if(message == "stop_detection" && detecting == true){
    
  }
});