
let detecting = false;
let controller = null;
const overlays = new Map();

function RemoveOverlay(element){
    if (overlays.has(element)) {
        overlays.get(element)();
        overlays.delete(element);
    }
}
function requestOCR(blob, signal){
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const reader = new FileReader();
    const port = chrome.runtime.connect({name: "ocr"});
    function finish(error, data){
      signal.removeEventListener("abort", cancel);
      reader.abort();
      port.disconnect();
      if (error){
        reject(error);
      } 
      else{
        resolve(data);
      }
    }
    function cancel() {
      finish(signal.reason);
    }
    signal.addEventListener("abort", cancel, {once: true});
    port.onDisconnect.addListener(() => {
      finish(new Error(chrome.runtime.lastError?.message || "OCR worker disconnected"));
    });
    port.onMessage.addListener(({error, data}) => {
      finish(error ? new Error(error) : null, data);
    });
    reader.onerror = () => finish(reader.error);
    reader.onload = () =>{
      try {
        port.postMessage(reader.result);
      }catch(error) {
        finish(error);
      }
    };
    reader.readAsDataURL(blob);
  });
}
function GetImage(signal){
  if(detecting){
    const images = document.querySelectorAll("img");
    images.forEach(async (image)=>{
      const src = image.currentSrc || image.src;
      if (!src){
        return;
      }
      try{
        const response =  await fetch(src, {signal:signal});
        if (!response.ok){
          throw new Error("Image HTTP " + response.status);
        } 
        const blob = await response.blob();
        const data = await requestOCR(blob, signal);
        if (signal.aborted || src !== (image.currentSrc || image.src)){
          return;
        }
        RemoveOverlay(image); 
        const remove_img_overlay = PaintText(image, data);
        overlays.set(image, remove_img_overlay);
      }catch (error) {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      }
    });
  }
}
function PaintText(element, result){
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
        outline: "none"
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
      if (!detecting || !video.videoWidth || !video.videoHeight){
        return;
      } 
      try {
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
      }catch(error) {
        console.error("Could not read video frame", error);
      } 
    }
    const OnPlay = () => {
      RemoveOverlay(video);
    };
    video.addEventListener("pause", OnPause, {signal:signal});
    video.addEventListener("play", OnPlay, {signal:signal});
    if (video.paused && video.readyState >= 2) {
      OnPause();
    }
  });
}

async function GetVideoResult(video_element, blob_video, signal){
  if (!video_element.paused || signal.aborted){
    return;
  } 
  try{
    const data = await requestOCR(blob_video, signal);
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
    overlays.forEach((remove, element) => {
      remove();
    });
    overlays.clear();
  }
});