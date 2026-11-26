const $ = (id) => document.getElementById(id);
let tab = null;

chrome.tabs.query({ active: true, currentWindow: true }).then(([t]) => {
  tab = t || null;
  if (tab) $("title").value = (tab.title || tab.url || "").slice(0, 200);
});

$("opts").addEventListener("click", (e) => { e.preventDefault(); chrome.runtime.openOptionsPage(); });

$("save").addEventListener("click", async () => {
  const msg = $("msg");
  if (!tab || !/^https?:\/\//.test(tab.url || "")) { msg.textContent = "Only web pages can be saved."; return; }
  const tag = $("tag").value.trim().toLowerCase() || "saved";
  if (!/^[a-z0-9-]{1,40}$/.test(tag)) { msg.textContent = "Tags use letters, numbers and dashes."; return; }
  $("save").disabled = true;
  msg.textContent = "Saving...";
  const r = await kirakuSave({ kind: "link", title: $("title").value.trim() || tab.url, body: "", url: tab.url, tag });
  msg.textContent = r.ok ? "Saved." : r.error;
  $("save").disabled = false;
});
