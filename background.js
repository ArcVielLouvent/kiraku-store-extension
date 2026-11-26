importScripts("shared.js");

const MENUS = [
  { id: "save-page", title: "Save page to KirakuStore", contexts: ["page"] },
  { id: "save-link", title: "Save link to KirakuStore", contexts: ["link"] },
  { id: "save-selection", title: "Save selection as snippet", contexts: ["selection"] }
];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => MENUS.forEach((m) => chrome.contextMenus.create(m)));
});

function flash(tabId, ok) {
  chrome.action.setBadgeBackgroundColor({ color: ok ? "#2e7d32" : "#b71c1c" });
  chrome.action.setBadgeText({ text: ok ? "OK" : "!", tabId });
  setTimeout(() => chrome.action.setBadgeText({ text: "", tabId }), 2500);
}

function isWeb(url) {
  return typeof url === "string" && /^https?:\/\//.test(url);
}

async function save(info, tab) {
  let payload = null;
  if (info.menuItemId === "save-selection" && info.selectionText) {
    payload = { kind: "snippet", title: (info.selectionText.trim().split("\n")[0] || "Selection").slice(0, 80), body: info.selectionText.slice(0, 60000), url: isWeb(tab && tab.url) ? tab.url : null, tag: "saved" };
  } else if (info.menuItemId === "save-link" && isWeb(info.linkUrl)) {
    payload = { kind: "link", title: (info.selectionText || info.linkUrl).slice(0, 200), body: "", url: info.linkUrl, tag: "saved" };
  } else if (isWeb(tab && tab.url)) {
    payload = { kind: "link", title: ((tab.title || tab.url) + "").slice(0, 200), body: "", url: tab.url, tag: "saved" };
  }
  if (!payload) return flash(tab && tab.id, false);
  const r = await kirakuSave(payload);
  flash(tab && tab.id, r.ok);
}

chrome.contextMenus.onClicked.addListener((info, tab) => { save(info, tab); });
chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== "save-page") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) save({ menuItemId: "save-page" }, tab);
});

// The content script cannot call the API itself because a page's own security policy may block it.
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!sender || sender.id !== chrome.runtime.id || !msg || msg.type !== "expand" || typeof msg.keyword !== "string") return false;
  kirakuExpand(msg.keyword).then((r) => reply(r.ok && r.body && r.body.found ? { found: true, text: String(r.body.text || "") } : { found: false }));
  return true;
});
