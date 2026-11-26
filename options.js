const $ = (id) => document.getElementById(id);

chrome.storage.local.get(["token", "prefix"]).then((s) => {
  $("token").value = typeof s.token === "string" ? s.token : "";
  $("prefix").value = typeof s.prefix === "string" ? s.prefix : ";;";
});

$("save").addEventListener("click", async () => {
  const token = $("token").value.trim();
  const prefix = $("prefix").value.trim() || ";;";
  if (token && !/^kk_[A-Za-z0-9_-]{20,100}$/.test(token)) { $("msg").textContent = "That does not look like a KirakuStore token."; return; }
  await chrome.storage.local.set({ token, prefix });
  $("msg").textContent = "Saved. Reload open tabs to use a new prefix.";
});

$("test").addEventListener("click", async () => {
  const r = await kirakuExpand("connection-test");
  $("msg").textContent = r.status === 401 ? r.error : r.status === 0 ? r.error : "Token works.";
});
