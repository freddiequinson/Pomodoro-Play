# Security

## Trust boundary

Pomodoro Play stores tasks, timer state and aggregate productivity statistics in Chrome extension
storage. It does not require an account, backend service or network API. Treat task text as private
browser data and do not add telemetry without an explicit product decision and privacy review.

## Permission policy

The extension requests `storage`, `alarms` and `notifications`. The content script is declared for
ordinary web pages because the floating task panel is a product feature. Redundant `tabs`,
`activeTab` and blanket host permissions are prohibited by the manifest contract test.

Chrome internal pages, the Chrome Web Store and other protected schemes do not allow ordinary
content-script injection. Code must tolerate a tab without a listening content script and must not
turn that expected condition into a permission expansion.

## Release checks

- Run `npm ci` and `npm test` from a clean checkout.
- Scan the complete Git history with the approved secret scanner before publication.
- Review every permission change and reject remotely hosted code.
- Load the unpacked extension and verify start, pause, resume, stop, alarm completion,
  notifications, task persistence and both game buttons.
