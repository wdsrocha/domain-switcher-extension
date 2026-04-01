# Domain Switcher

A Chromium extension that lets you switch between domains while keeping the rest of the URL intact.

Useful when working with multiple environments (local, staging, production) that share the same URL structure.

## Example

You're browsing `http://localhost:3000/dashboard/settings?tab=billing`.

Click the extension icon, select `https://staging.example.com` from the list, and the browser navigates to `https://staging.example.com/dashboard/settings?tab=billing`.

The full path, query parameters, and hash are preserved.

## Screenshots

| Popup | Settings |
| --- | --- |
| ![Popup](screenshots/popup.png) | ![Settings](screenshots/settings.png) |

## Installation

1. Clone or download this repository.
2. Open `chrome://extensions` in your browser.
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select the project folder.

The extension icon will appear in your toolbar.

## Usage

### Switching domains

Click the extension icon to open the popup. All configured domains are listed. The current domain is highlighted. Click any other domain to navigate to it.

### Managing domains

Click the gear icon in the popup to open the settings page. Add, remove, and reorder your domains.

Each domain must include the protocol (e.g. `https://example.com`, `http://localhost:3000`).

Domains are stored in your browser's synced storage, so they persist across sessions and sync across devices when signed in to Chrome.

## Permissions

| Permission | Reason |
| --- | --- |
| `activeTab` | Read the current tab's URL and navigate it to the new domain. |
| `tabs` | Detect tab changes to enable quick swap mode. |
| `storage` | Persist the domain list across sessions. |

No data is sent to any external server. Everything runs locally in your browser.

## License

MIT
