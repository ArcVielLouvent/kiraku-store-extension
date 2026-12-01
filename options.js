const $ = (id) => document.getElementById(id);
const say = (text, tone) => { const m = $("msg"); m.textContent = text || ""; if (tone) m.dataset.tone = tone; else delete m.dataset.tone; };
const PREFIX = /^[^\sa-z0-9]{1,3}$/i;

chrome.storage.local.get(["token", "prefix"]).then((s) => {
  $("token").value = typeof s.token === "string" ? s.token : "";
  $("prefix").value = typeof s.prefix === "string" && s.prefix ? s.prefix : ";;";
});

$("save").addEventListener("click", async () => {
  const token = $("token").value.trim();
  const prefix = $("prefix").value.trim() || ";;";
  if (token && !KIRAKU_TOKEN.test(token)) return say("That does not look like a KirakuStore token. It starts with kk_.", "bad");
  if (!PREFIX.test(prefix)) return say("Use 1 to 3 symbols for the prefix, such as ;; or //.", "bad");
  await chrome.storage.local.set({ token, prefix });
  say(token ? "Saved. Press Test connection to check it." : "Saved.", "ok");
});

$("test").addEventListener("click", async () => {
  const token = $("token").value.trim();
  if (token && KIRAKU_TOKEN.test(token)) await chrome.storage.local.set({ token });
  say("Testing");
  $("test").disabled = true;
  const r = await kirakuFind("");
  $("test").disabled = false;
  if (r.ok) return say("Connected. This token can read and save.", "ok");
  if (r.status === 403) return say("The token is valid but cannot read. Create one with read and write access to use Find and shortcuts.", "bad");
  say(r.error, "bad");
});

$("clear").addEventListener("click", async () => {
  await chrome.storage.local.remove("token");
  $("token").value = "";
  say("Token removed from this browser. Revoke it in KirakuStore under AI tools to cancel it everywhere.", "ok");
});
