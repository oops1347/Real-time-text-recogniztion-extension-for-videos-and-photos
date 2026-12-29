async function recognize(dataURL, signal) {
  if (typeof dataURL !== "string" ||
      !/^data:(?:image\/[\w.+-]+|application\/octet-stream)?;base64,/i.test(dataURL)) {
    throw new Error("Expected an encoded image");
  }
  const blob = await (await fetch(dataURL, {signal})).blob();
  const form = new FormData();
  form.append("file", blob, "image.png");
  const response = await fetch("http://localhost:8000/ocr", {
    method: "POST",
    body: form,
    credentials: "omit",
    redirect: "error",
    signal
  });
  if (!response.ok){
    throw new Error("OCR HTTP " + response.status);
  } 
  return response.json();
}

chrome.runtime.onConnect.addListener(port => {
  if (port.name !== "ocr" || port.sender?.id !== chrome.runtime.id || !port.sender.tab){
    return;
  }
  const controller = new AbortController();
  const { signal } = controller;
  port.onDisconnect.addListener(() => controller.abort());
  async function receive(dataURL) {
    port.onMessage.removeListener(receive);
    let reply;
    try {
      reply = {data: await recognize(dataURL, signal)};
    } catch (error) {
      reply = {error: "OCR request failed. " + error.message};
    }
    if (!signal.aborted){
      port.postMessage(reply);
    } 
  }
  port.onMessage.addListener(receive);
});