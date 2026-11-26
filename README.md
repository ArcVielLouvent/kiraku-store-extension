# KirakuStore browser extension

Save pages, links and selections to your [KirakuStore](https://kirakustore.com) library, and expand `;;shortcuts` into your best ranked item in any text field.

Works in Chrome, Edge and Brave (Manifest V3). A Chrome Web Store listing will come later.

## Install

1. Download this repository as a ZIP, or the ready-made file from https://kirakustore.com/download/extension, and unzip it.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on Developer mode.
4. Choose Load unpacked and select the unzipped folder.
5. Create a token in KirakuStore under AI tools, then paste it in the extension options.

## Use

- Click the toolbar icon, or press `Alt+Shift+K`, to save the current page.
- Right click a page, a link or selected text to save it.
- In any text field, type your prefix (default `;;`), a keyword, then Space or Tab. The keyword is replaced by your top ranked item for that shortcut.

## Privacy

- Your token stays in the browser's local extension storage and is only sent to `https://kirakustore.com`.
- The content script reads the text before the caret only to find your prefix and keyword. It never reads password fields and never sends page text anywhere.
- The only host permission is `https://kirakustore.com/*`.

## Files

- `manifest.json`: extension manifest.
- `background.js`: context menu, shortcut command and API calls for the content script.
- `content.js`: detects the prefix and keyword and inserts the expanded text.
- `shared.js`: token storage and API helpers.
- `popup.*`, `options.*`: toolbar popup and options page.

## License

MIT. See `LICENSE`.
