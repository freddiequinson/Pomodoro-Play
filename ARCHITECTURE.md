# Architecture

Pomodoro Play is a Manifest V3 Chrome extension. Its service worker owns timer state, task
persistence, statistics and notifications. The popup and content script are clients of that state.

## Runtime boundaries

- `src/background/background.js` receives public Chrome messages, persists state and schedules a
  Chrome alarm as a completion backstop. The one-second interval keeps an open UI smooth, while the
  alarm completes the timer if Chrome suspends the worker.
- `src/pages/popup/` renders timer controls, tasks and statistics. It sends commands rather than
  owning the authoritative timer.
- `src/content/floating-tasks.js` renders the optional task panel on matched pages and receives
  state broadcasts from the worker.
- `src/games/` contains local break-time games. No remote code is executed.

## Invariants

1. `START_TIMER`, `PAUSE_TIMER`, `STOP_TIMER` and `GET_STATE` are the public timer contract.
2. A started timer has one completion alarm. Pausing or stopping cancels it.
3. Timer state is observable immediately after a command and is persisted through
   `chrome.storage.local`.
4. The popup has unique DOM identities, so every control binds to the intended element.
5. The extension requests only storage, alarms and notification permissions.
