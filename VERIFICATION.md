# Visora implementation record

| Phase | Main files | Checks and remaining work |
|---|---|---|
| 1 · Foundation | package.json, package-lock.json, vite.config.ts, tsconfig.json, eslint.config.js, index.html | Installed dependencies. TypeScript, ESLint and production build passed. |
| 2 · Interface | src/main.tsx, Home.tsx, Button.tsx, Account.tsx, style.css, public | Inspected desktop landing screenshot and tested guest entry at 390px. OAuth and email flows need live credentials. |
| 3 · Discovery | src/questions.json, styles.json, Discover.tsx | Stage counts passed. Chrome navigated all 16 stages, reloaded mid-flow and uploaded a WebP. |
| 4 · Backend | src/core.ts, supabase/001.sql, tests/policies.ps1, tests/policies.sql | PostgreSQL 17 migration, read isolation, forged ownership rejection, snapshot access and cascade revocation passed with stub auth and storage schemas. Hosted Supabase not tested. |
| 5 · AI | api/generate.ts, .env.example | Invalid plan rejection, absent key and throttling tested. No live Gemini requests. |
| 6 · Imagery | api/generate.ts, mood.png, public/*.webp | Pexels request and credit mapping tested with a fixture. Live stock, opt-in generated images and licensing review outstanding. |
| 7 · Composition | src/layout.ts | Local composition passed. Real AI layout and query relevance still need review. |
| 8 · Editor | src/Editor.tsx | Chrome exercised adding text, edits, undo, redo, autosave, all template switches and template undo. Other transforms, keyboard and touch gestures need broader coverage. |
| 9 · Library and export | src/main.tsx, Editor.tsx, Account.tsx | Duplicate, reopen and PNG, HD PNG and PDF downloads passed. Pixel fidelity and live snapshot redaction not independently verified. |
| 10 · QA | tests/api.mjs, tests/browser.mjs, README.md | Four unit tests and local Chrome journey passed. Deployment, real device coverage, hosted integrations and load testing remain open. |

Run the database harness on Windows with PostgreSQL 17 tools on PATH using `./tests/policies.ps1`. It creates a fresh temporary cluster on loopback port 55739 and stops it afterward. Temporary cluster data and logs are left in the system temporary directory. The SQL harness is for an empty disposable cluster only. Browser screenshots are under test-results. The 503 for missing Gemini configuration in the guest test is intentional.

