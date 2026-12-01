// Shared by the background worker, the popup and the options page, which load this file as a plain script.
// The token stays in local storage and is only ever sent to the KirakuStore API.
const KIRAKU_API = "https://kirakustore.com";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const KIRAKU_TOKEN = /^kk_[A-Za-z0-9_-]{20,100}$/;

async function kirakuSettings() {
  const s = await chrome.storage.local.get(["token", "prefix"]);
  return { token: typeof s.token === "string" ? s.token : "", prefix: typeof s.prefix === "string" && s.prefix ? s.prefix : ";;" };
}

async function kirakuPost(path, payload) {
  const { token } = await kirakuSettings();
  if (!token) return { ok: false, status: 401, error: "Add your token in the extension options first." };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(KIRAKU_API + path, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + token },
      body: JSON.stringify(payload),
      signal: ctl.signal
    });
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, body, error: res.ok ? "" : body.error || "Something went wrong." };
  } catch {
    return { ok: false, status: 0, error: "Could not reach KirakuStore. Check your connection." };
  } finally {
    clearTimeout(timer);
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const kirakuSave = (p) => kirakuPost("/api/save", p);
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const kirakuExpand = (keyword) => kirakuPost("/api/expand", { keyword });
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const kirakuFind = (query) => kirakuPost("/api/find", { query });
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const kirakuUse = (id) => kirakuPost("/api/find", { use: id });
