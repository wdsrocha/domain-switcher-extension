const input = document.getElementById("new-domain");
const addBtn = document.getElementById("add-btn");
const listEl = document.getElementById("domain-list");
const emptyEl = document.getElementById("empty-state");

let domains = [];
let dragFromIndex = null;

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
    li.dataset.index = i;

    const handle = document.createElement("span");
    handle.className = "drag-handle";
    handle.innerHTML = "<svg width='10' height='14' viewBox='0 0 10 14'><circle cx='3' cy='2' r='1.2' fill='currentColor'/><circle cx='7' cy='2' r='1.2' fill='currentColor'/><circle cx='3' cy='7' r='1.2' fill='currentColor'/><circle cx='7' cy='7' r='1.2' fill='currentColor'/><circle cx='3' cy='12' r='1.2' fill='currentColor'/><circle cx='7' cy='12' r='1.2' fill='currentColor'/></svg>";

    handle.addEventListener("mousedown", () => { li.draggable = true; });
    handle.addEventListener("mouseup", () => { li.draggable = false; });

    const label = document.createElement("span");
    label.className = "domain-label";
    label.textContent = domain;

    const removeBtn = document.createElement("button");
    removeBtn.className = "btn-icon danger";
    removeBtn.textContent = "\u00D7";
    removeBtn.title = "Remove";
    removeBtn.addEventListener("click", () => remove(i));

    li.addEventListener("dragstart", (e) => {
      dragFromIndex = i;
      li.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
      li.draggable = false;
      dragFromIndex = null;
      listEl.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
    });

    li.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      li.classList.add("drag-over");
    });

    li.addEventListener("dragleave", () => {
      li.classList.remove("drag-over");
    });

    li.addEventListener("drop", (e) => {
      e.preventDefault();
      li.classList.remove("drag-over");
      const toIndex = i;
      if (dragFromIndex === null || dragFromIndex === toIndex) return;
      const [moved] = domains.splice(dragFromIndex, 1);
      domains.splice(toIndex, 0, moved);
      save();
      render();
    });

    li.append(handle, label, removeBtn);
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
