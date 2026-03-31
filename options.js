const input = document.getElementById("new-domain");
const addBtn = document.getElementById("add-btn");
const listEl = document.getElementById("domain-list");
const emptyEl = document.getElementById("empty-state");

let domains = [];

function save() {
  chrome.storage.sync.set({ domains });
}

function render() {
  listEl.innerHTML = "";

  if (domains.length === 0) {
    emptyEl.style.display = "block";
    return;
  }

  emptyEl.style.display = "none";

  domains.forEach((domain, i) => {
    const li = document.createElement("li");

    const label = document.createElement("span");
    label.className = "domain-label";
    label.textContent = domain;

    const upBtn = document.createElement("button");
    upBtn.className = "btn-icon";
    upBtn.textContent = "\u2191";
    upBtn.title = "Move up";
    upBtn.disabled = i === 0;
    upBtn.addEventListener("click", () => move(i, -1));

    const downBtn = document.createElement("button");
    downBtn.className = "btn-icon";
    downBtn.textContent = "\u2193";
    downBtn.title = "Move down";
    downBtn.disabled = i === domains.length - 1;
    downBtn.addEventListener("click", () => move(i, 1));

    const removeBtn = document.createElement("button");
    removeBtn.className = "btn-icon danger";
    removeBtn.textContent = "\u00D7";
    removeBtn.title = "Remove";
    removeBtn.addEventListener("click", () => remove(i));

    li.append(label, upBtn, downBtn, removeBtn);
    listEl.appendChild(li);
  });
}

function addDomain() {
  const value = input.value.trim();
  if (!value) return;

  try {
    new URL(value);
  } catch {
    input.setCustomValidity("Please enter a valid URL with protocol (e.g. https://example.com)");
    input.reportValidity();
    return;
  }

  if (domains.includes(value)) {
    input.setCustomValidity("This domain is already in the list.");
    input.reportValidity();
    return;
  }

  domains.push(value);
  save();
  render();
  input.value = "";
}

function remove(index) {
  domains.splice(index, 1);
  save();
  render();
}

function move(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= domains.length) return;
  [domains[index], domains[target]] = [domains[target], domains[index]];
  save();
  render();
}

addBtn.addEventListener("click", addDomain);

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addDomain();
});

input.addEventListener("input", () => {
  input.setCustomValidity("");
});

chrome.storage.sync.get({ domains: [] }, (data) => {
  domains = data.domains;
  render();
});
