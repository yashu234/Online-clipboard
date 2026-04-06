# ClipDrop (Frontend)

Temporary cross-device clipboard UI: share text + files via a 4-digit code. Data expires automatically after ~15 minutes.

This repo is **frontend-only**. To make the UI usable without a backend, clipboard sessions are stored in-browser (localStorage).

## Run locally

1) Install dependencies

```bash
npm install
```

2) Start dev server

```bash
npm run dev
```

3) Build / preview (optional)

```bash
npm run build
npm run preview
```

## Pages

- `/` Home (Create / Join)
- `/create` Create Clipboard (shows generated code, text + drag/drop upload)
- `/join` Join Clipboard (enter 4-digit code)
- `/view/:code` Clipboard View (text, downloads, copy-all, expiry countdown)
