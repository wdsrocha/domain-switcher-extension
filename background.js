chrome.action.onClicked.addListener((tab) => {
  // This only fires when no popup is set.
  // We dynamically remove/restore the popup, so this handles the quick-swap case.
  swapDomain(tab);
});

function swapDomain(tab) {
  chrome.storage.sync.get({ domains: [] }, (data) => {
    const domains = data.domains;
    if (domains.length !== 2 || !tab.url) return;

    let currentOrigin;
    try {
      currentOrigin = new URL(tab.url).origin;
    } catch {
      return;
    }

    const origins = domains.map((d) => {
      try { return new URL(d).origin; } catch { return null; }
    });

    const matchIndex = origins.indexOf(currentOrigin);
    if (matchIndex === -1) return;

    const targetDomain = domains[matchIndex === 0 ? 1 : 0];
    try {
      const current = new URL(tab.url);
      const pathAndRest = current.pathname + current.search + current.hash;
      const newUrl = targetDomain.replace(/\/+$/, "") + pathAndRest;
      chrome.tabs.update(tab.id, { url: newUrl });
    } catch {
      // ignore
    }
  });
}

// Decide whether to show popup or allow direct click-through
function updatePopupBehavior() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;

    chrome.storage.sync.get({ domains: [] }, (data) => {
      const domains = data.domains;
      if (domains.length !== 2 || !tabs[0].url) {
        chrome.action.setPopup({ popup: "popup.html" });
        return;
      }

      let currentOrigin;
      try {
        currentOrigin = new URL(tabs[0].url).origin;
      } catch {
        chrome.action.setPopup({ popup: "popup.html" });
        return;
      }

      const origins = domains.map((d) => {
        try { return new URL(d).origin; } catch { return null; }
      });

      if (origins.includes(currentOrigin)) {
        // Quick swap: remove popup so onClicked fires
        chrome.action.setPopup({ popup: "" });
      } else {
        chrome.action.setPopup({ popup: "popup.html" });
      }
    });
  });
}

// Re-evaluate on tab switch, navigation, or storage change
chrome.tabs.onActivated.addListener(updatePopupBehavior);
chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
  if (changeInfo.url || changeInfo.status === "complete") {
    updatePopupBehavior();
  }
});
chrome.storage.onChanged.addListener(updatePopupBehavior);

// Initial check
updatePopupBehavior();
