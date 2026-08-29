# Pomodoro Play

Pomodoro Play is a Manifest V3 Chrome extension that combines a configurable focus timer, a small
task list and local break-time games. The service worker owns timer state, while the popup and
floating task panel remain synchronized through Chrome's message and storage APIs.

## What is implemented

- Configurable work and break durations with repeated cycles
- Pause, resume and stop controls
- Chrome alarm completion backstop for suspended service workers
- Desktop notifications with timer actions
- A task list shared between the popup and floating page panel
- Local break-time games, including Snake, 2048, Tic Tac Toe and Rock Paper Scissors
- Aggregate work, break, task and streak statistics in extension storage

## Install locally

1. Clone the repository.
2. Open `chrome://extensions` in Chrome.
3. Enable Developer mode.
4. Select Load unpacked and choose the repository root.
5. Pin Pomodoro Play from the extensions menu.

The extension has no production build step and sends no task or timer data to a backend.

## Verify the repository

Node.js 22 or later is recommended.

```text
npm ci
npx playwright install chromium
npm test
```

The test suite validates the manifest permission contract, timer commands through mocked public
Chrome APIs, alarm completion behavior and the rendered popup DOM. CI runs the same commands on
every push and pull request.

See `ARCHITECTURE.md` for runtime boundaries and `SECURITY.md` for the permission and release model.
See `PROVENANCE.md` for the source repository and preserved-history record.

## Licence

MIT. See `LICENSE`.
