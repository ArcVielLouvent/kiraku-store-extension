# KirakuStore browser extension

Save pages, links and selections to your [KirakuStore](https://kirakustore.com) library, find them again from the toolbar, and expand `;;shortcuts` into your best ranked item in any text field.

Works in Chrome, Edge and Brave (Manifest V3). A Chrome Web Store listing will come later.

## Install

1. Download the ready-made file from https://kirakustore.com/download/extension (or this repository as a ZIP) and unzip it.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on Developer mode.
3. Choose Load unpacked and select the unzipped folder.
4. In KirakuStore open AI tools and create a token with read and write access. Paste it in the extension options and press Test connection.

## Use

- Toolbar button, tab Save: saves the current page. If you selected text first, you can save it as a snippet instead.
- Toolbar button, tab Find: search your library or browse the best ranked items, and copy one. A copy counts as a use.
- `Alt+Shift+K` saves the current page. Change the key under `chrome://extensions/shortcuts`.
- Right click a page, a link or selected text and choose the KirakuStore entry to save it.
- In any text field type your prefix (default `;;`), a keyword, then Space or Tab. The keyword is replaced by your top ranked item for that shortcut.

## Privacy

- Your token stays in this browser's local extension storage and is only sent to `https://kirakustore.com`.
- The content script reads the text before the caret only to find your prefix and keyword. It never reads password fields and never sends page text anywhere.
- The only host permission is `https://kirakustore.com/*`. `activeTab` and `scripting` are used only to read the text you selected when you open the popup.

## Files

- `manifest.json`: extension manifest.
- `background.js`: context menu, keyboard command and API calls for the content script.
- `content.js`: detects the prefix and keyword and inserts the expanded text.
- `shared.js`: token storage and API helpers.
- `popup.*`, `options.*`, `ui.css`: toolbar popup and options page.
- `icons/`: toolbar and store icons.

The source of truth is `apps/web/public/extension` in the main KirakuStore repository, which is also what the website serves.

## License

MIT. See `LICENSE`.
