(async () => {
  const { prefix } = await chrome.storage.local.get("prefix").then((s) => ({ prefix: typeof s.prefix === "string" && s.prefix ? s.prefix : ";;" }));
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp("(^|\\s)" + escaped + "([a-z0-9-]{1,32})$");
  const TEXT_TYPES = ["text", "search", "email", "url", "tel", ""];

  function typedBefore(el) {
    if (el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && TEXT_TYPES.includes(el.type))) {
      if (el.selectionStart == null || el.selectionStart !== el.selectionEnd) return null;
      return { text: el.value.slice(0, el.selectionStart), kind: "field" };
    }
    if (el.isContentEditable) {
      const sel = window.getSelection();
      if (!sel || !sel.isCollapsed || !sel.anchorNode || sel.anchorNode.nodeType !== Node.TEXT_NODE) return null;
      return { text: sel.anchorNode.textContent.slice(0, sel.anchorOffset), kind: "editable", node: sel.anchorNode, offset: sel.anchorOffset };
    }
    return null;
  }

  function insert(el, ctx, matchLength, text) {
    if (ctx.kind === "field") {
      const end = el.selectionStart;
      el.setSelectionRange(end - matchLength, end);
    } else {
      const sel = window.getSelection();
      const range = document.createRange();
      range.setStart(ctx.node, ctx.offset - matchLength);
      range.setEnd(ctx.node, ctx.offset);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    // Real editing command, so rich editors and undo keep working.
    if (!document.execCommand("insertText", false, text) && ctx.kind === "field") {
      el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  document.addEventListener("keydown", (e) => {
    if ((e.key !== " " && e.key !== "Tab") || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const el = document.activeElement;
    if (!el || (el instanceof HTMLInputElement && el.type === "password")) return;
    const ctx = typedBefore(el);
    if (!ctx) return;
    const m = pattern.exec(ctx.text);
    if (!m) return;
    e.preventDefault();
    const matchLength = prefix.length + m[2].length;
    chrome.runtime.sendMessage({ type: "expand", keyword: m[2] }, (res) => {
      if (chrome.runtime.lastError || !res || !res.found) {
        if (e.key === " ") document.execCommand("insertText", false, " ");
        return;
      }
      insert(el, typedBefore(el) || ctx, matchLength, res.text);
    });
  }, true);
})();
