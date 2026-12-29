
let detecting = false;
let controller = null;
const overlays = new Map();

function RemoveOverlay(element) {
    if (overlays.has(element)) {
        overlays.get(element)();
        overlays.delete(element);
    }
}
function GetImage(signal){
  if(detecting){
    const images = document.querySelectorAll("img");
    images.forEach(async (image)=>{
      try{
        const response =  await fetch(image.currentSrc || image.src, {signal:signal});
        const blob = await response.blob();
        await GetImageResult(image, blob, signal);
      }catch (error) {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      }
    });
  }
}

async function GetImageResult(image, blob_image, signal){
  const transfer_image = new FormData();
  transfer_image.append("file", blob_image, "image.png")
  try{
    const result = await fetch("http://localhost:8000/ocr", {
      method:"POST",
      body : transfer_image,
      signal
    });
    if (!result.ok) {
      throw new Error(`OCR error ${result.status}`);
    }
    const data = await result.json();
    if(signal.aborted){
      return;
    }
    RemoveOverlay(image); 
    const remove_img_overlay = PaintText(image, data);
    overlays.set(image, remove_img_overlay);
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error(error);
    }
  }
}
function PaintText(element, result){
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

function GetVideo(signal){
  const videos = document.querySelectorAll("video");
  videos.forEach((video)=>{
    const OnPause = ()=>{
      if(signal.aborted){
        return;
      }
      if(detecting){
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);
        canvas.toBlob(blob => {
          if (blob && !signal.aborted && video.paused) {
            GetVideoResult(video, blob, signal);
          }
        });
      } 
    }
    const OnPlay = () => {
      RemoveOverlay(video);
    };
    video.addEventListener("pause", OnPause, {signal:signal});
    video.addEventListener("play", OnPlay, {signal:signal});
  });
}

async function GetVideoResult(video_element, blob_video, signal){
  if (!video_element.paused || signal.aborted){
    return;
  } 
  const transfer_video = new FormData();
  transfer_video.append("file", blob_video, "frame.png");
  try{
    const result = await fetch("http://localhost:8000/ocr", {
      method:"POST",
      body : transfer_video,
      signal
    });
    if (!result.ok){
      throw new Error(`OCR error ${result.status}`);
    } 
    const data = await result.json();
    if(signal.aborted || !video_element.paused){
      return;
    } 
    RemoveOverlay(video_element);
    const remove = PaintText(video_element, data);
    overlays.set(video_element, remove);
  }catch (error) {
    if (error.name !== "AbortError") {
      console.error(error);
    }
  }
}

chrome.runtime.onMessage.addListener((message, sender, response) => {
  if(message == "start_detection" && detecting == false){
    detecting=true;
    controller = new AbortController();
    GetImage(controller.signal);
    GetVideo(controller.signal);
  }else if(message == "stop_detection" && detecting == true){
    detecting = false;
    controller.abort();
    controller = null;
    overlays.forEach(remove => {
      remove();
    });
    overlays.clear();
  }
});