const $ = (id) => document.getElementById(id);
const say = (text, tone) => { const m = $("msg"); m.textContent = text || ""; if (tone) m.dataset.tone = tone; else delete m.dataset.tone; };
const isWeb = (url) => typeof url === "string" && /^https?:\/\//.test(url);

let tab = null;
let selection = "";
let findSeq = 0;
let findTimer = 0;
let findLoaded = false;

function showTab(name) {
  for (const t of ["save", "find"]) {
    const on = t === name;
    $("tab-" + t).setAttribute("aria-selected", String(on));
    $("tab-" + t).tabIndex = on ? 0 : -1;
    $("pane-" + t).hidden = !on;
  }
  say("");
  if (name === "find") { $("q").focus(); if (!findLoaded) runFind(); }
}

async function readSelection() {
  if (!tab || !tab.id || !isWeb(tab.url)) return "";
  try {
    const [out] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => String(getSelection() || "") });
    return ((out && out.result) || "").trim();
  } catch { return ""; }
}

async function save() {
  if (!tab || !isWeb(tab.url)) return say("Only web pages can be saved.", "bad");
  const tag = $("tag").value.trim().toLowerCase() || "saved";
  if (!/^[a-z0-9-]{1,40}$/.test(tag)) return say("Tags use letters, numbers and dashes.", "bad");
  const asSnippet = selection && $("usesel").checked;
  const title = $("title").value.trim() || (asSnippet ? selection.split("\n")[0].slice(0, 80) : tab.url);
  const payload = asSnippet
    ? { kind: "snippet", title: title.slice(0, 200), body: selection.slice(0, 60000), url: tab.url, tag }
    : { kind: "link", title: title.slice(0, 200), body: "", url: tab.url, tag };
  $("save").disabled = true;
  say("Saving");
  const r = await kirakuSave(payload);
  say(r.ok ? (r.body && r.body.message) || "Saved." : r.error, r.ok ? "ok" : "bad");
  $("save").disabled = false;
  if (r.ok) findLoaded = false;
}

function row(item) {
  const li = document.createElement("li");
  const text = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = item.title || "Untitled";
  const meta = document.createElement("small");
  meta.textContent = [item.kind, item.tag].filter(Boolean).join(" \u00b7 ");
  text.append(title, meta);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ghost copy";
  btn.textContent = "Copy";
  btn.setAttribute("aria-label", "Copy " + (item.title || "item"));
  btn.addEventListener("click", async () => {
    const value = item.kind === "link" && item.url ? item.url : item.body || item.url || "";
    if (!value) return say("This item has nothing to copy.", "bad");
    try { await navigator.clipboard.writeText(value); } catch { return say("Could not copy. Allow clipboard access and try again.", "bad"); }
    btn.textContent = "Copied";
    setTimeout(() => { btn.textContent = "Copy"; }, 1400);
    say("Copied.", "ok");
    if (item.id) kirakuUse(item.id);
  });
  li.append(text, btn);
  return li;
}

async function runFind() {
  const seq = ++findSeq;
  const list = $("results");
  const query = $("q").value.trim();
  const r = await kirakuFind(query);
  if (seq !== findSeq) return;
  list.replaceChildren();
  document.querySelectorAll(".empty").forEach((n) => n.remove());
  if (!r.ok) return say(r.error, "bad");
  say("");
  findLoaded = true;
  const items = (r.body && Array.isArray(r.body.items)) ? r.body.items : [];
  if (!items.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = query.length >= 2 ? "Nothing matches that yet." : "Your library is empty. Save a page to start.";
    list.after(p);
    return;
  }
  list.append(...items.map(row));
}

function onTabKeys(e) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const next = e.currentTarget.id === "tab-save" ? "find" : "save";
  showTab(next);
  $("tab-" + next).focus();
}

async function init() {
  $("opts").addEventListener("click", () => chrome.runtime.openOptionsPage());
  $("open-opts").addEventListener("click", () => chrome.runtime.openOptionsPage());
  const { token } = await kirakuSettings();
  if (!token) { $("setup").hidden = false; return; }
  $("app").hidden = false;
  $("tab-save").addEventListener("click", () => showTab("save"));
  $("tab-find").addEventListener("click", () => showTab("find"));
  $("tab-save").addEventListener("keydown", onTabKeys);
  $("tab-find").addEventListener("keydown", onTabKeys);
  $("save").addEventListener("click", save);
  $("q").addEventListener("input", () => { clearTimeout(findTimer); findTimer = setTimeout(runFind, 250); });
  $("q").addEventListener("keydown", (e) => { if (e.key === "Escape" && $("q").value) { e.stopPropagation(); $("q").value = ""; runFind(); } });
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) $("title").value = (tab.title || tab.url || "").slice(0, 200);
  if (!isWeb(tab && tab.url)) { $("save").disabled = true; say("Open a web page to save it."); return; }
  selection = await readSelection();
  if (selection) {
    $("selrow").hidden = false;
    $("usesel").checked = true;
    $("save").textContent = "Save snippet";
    $("usesel").addEventListener("change", () => { $("save").textContent = $("usesel").checked ? "Save snippet" : "Save this page"; });
  }
}

init();
