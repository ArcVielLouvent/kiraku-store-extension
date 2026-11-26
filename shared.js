// Shared by the background worker and the popup. The token stays in local storage and is only ever sent to the KirakuStore API.
const KIRAKU_API = "https://kirakustore.com";

async function kirakuSettings() {
  const s = await chrome.storage.local.get(["token", "prefix"]);
  return { token: typeof s.token === "string" ? s.token : "", prefix: typeof s.prefix === "string" && s.prefix ? s.prefix : ";;" };
}

async function kirakuPost(path, payload) {
  const { token } = await kirakuSettings();
  if (!token) return { ok: false, status: 401, error: "Add your token in the extension options first." };
  try {
    const res = await fetch(KIRAKU_API + path, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + token },
      body: JSON.stringify(payload)
    });
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, body, error: res.ok ? "" : body.error || "Something went wrong." };
  } catch {
    return { ok: false, status: 0, error: "Could not reach KirakuStore." };
  }
}

// Used by background.js, popup.js and options.js, which load this file as a plain script.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const kirakuSave = (p) => kirakuPost("/api/save", p);
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const kirakuExpand = (keyword) => kirakuPost("/api/expand", { keyword });
