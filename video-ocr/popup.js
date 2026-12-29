const start_button = document.getElementById("start");
const end_button = document.getElementById("end");
const submit_button = document.getElementById("submit");

let currently_detecting = false;

async function getTabId() {
    const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });
    return tabs[0].id;
}

start_button.addEventListener("click", async ()=>{
  if(currently_detecting == false){
    currently_detecting = true;
    const active_tab = await getTabId();
    chrome.tabs.sendMessage(active_tab, "start_detection");
  }
});
end_button.addEventListener("click", async ()=>{
  if(currently_detecting == true){
    currently_detecting = false;
    const active_tab = await getTabId();
    chrome.tabs.sendMessage(active_tab, "stop_detection");
  }
});
submit_button.addEventListener("click", async ()=>{
  const current_language = document.getElementById("language");
  const choice = current_language.value;
  await fetch("http://localhost:8000/language", {
    method:"POST",
    headers: {
        "Content-Type": "text/plain"
    },
    body: choice
  })
});