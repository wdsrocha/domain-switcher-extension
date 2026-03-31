document.getElementById("settings-btn").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

function getCurrentOrigin(url) {
  try {
    const parsed = new URL(url);
    return parsed.origin;
  } catch {
    return null;
  }
}

function render(domains, currentOrigin) {
  const list = document.getElementById("domain-list");
  const empty = document.getElementById("empty-state");

  if (domains.length === 0) {
    list.style.display = "none";
    empty.style.display = "block";
    return;
  }

  list.style.display = "block";
  empty.style.display = "none";
  list.innerHTML = "";

  for (const domain of domains) {
    const item = document.createElement("div");
    item.className = "domain-item";

    let domainOrigin = null;
    try {
      domainOrigin = new URL(domain).origin;
    } catch {
      // skip invalid entries
    }

    if (domainOrigin && domainOrigin === currentOrigin) {
      item.classList.add("active");
    }

    const text = document.createElement("span");
    text.className = "domain-text";
    text.textContent = domain;
    item.appendChild(text);

    item.addEventListener("click", () => {
      if (domainOrigin === currentOrigin) return;

      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]) return;
        try {
          const current = new URL(tabs[0].url);
          const pathAndRest = current.pathname + current.search + current.hash;
          const newUrl = domain.replace(/\/+$/, "") + pathAndRest;
          chrome.tabs.update(tabs[0].id, { url: newUrl });
          window.close();
        } catch {
          // ignore
        }
      });
    });

    list.appendChild(item);
  }
}

chrome.storage.sync.get({ domains: [] }, (data) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const currentOrigin = tabs[0] ? getCurrentOrigin(tabs[0].url) : null;
    render(data.domains, currentOrigin);
  });
});
