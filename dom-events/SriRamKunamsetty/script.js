const keycapEl = document.getElementById("keycap");
const keyLabelEl = document.getElementById("key-label");
const eventKeyEl = document.getElementById("event-key");
const eventCodeEl = document.getElementById("event-code");
const historyListEl = document.getElementById("history-list");

const modifierMap = {
  shift: document.getElementById("mod-shift"),
  ctrl: document.getElementById("mod-ctrl"),
  alt: document.getElementById("mod-alt"),
  meta: document.getElementById("mod-meta"),
};

const MAX_HISTORY = 5;
const keyHistory = [];

function formatKey(key) {
  if (key === " ") {
    return "Space";
  }
  return key || "Unknown";
}

function updateModifiers(event) {
  modifierMap.shift.classList.toggle("active", Boolean(event.shiftKey));
  modifierMap.ctrl.classList.toggle("active", Boolean(event.ctrlKey));
  modifierMap.alt.classList.toggle("active", Boolean(event.altKey));
  modifierMap.meta.classList.toggle("active", Boolean(event.metaKey));
}

function renderHistory() {
  historyListEl.textContent = "";

  if (!keyHistory.length) {
    const empty = document.createElement("li");
    empty.className = "history-empty";
    empty.textContent = "No keys pressed yet.";
    historyListEl.appendChild(empty);
    return;
  }

  keyHistory.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "history-item";
    item.textContent = entry;
    historyListEl.appendChild(item);
  });
}

function recordHistory(formattedKey) {
  keyHistory.unshift(formattedKey);
  if (keyHistory.length > MAX_HISTORY) {
    keyHistory.pop();
  }
  renderHistory();
}

window.addEventListener("keydown", (event) => {
  const displayKey = formatKey(event.key);

  if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
  }

  keyLabelEl.textContent = displayKey;
  eventKeyEl.textContent = event.key === " " ? '" " (Space)' : displayKey;
  eventCodeEl.textContent = event.code || "Unknown";

  keycapEl.classList.add("pressed");
  updateModifiers(event);

  if (!event.repeat) {
    recordHistory(displayKey);
  }
});

window.addEventListener("keyup", (event) => {
  keycapEl.classList.remove("pressed");
  updateModifiers(event);
});

window.addEventListener("blur", () => {
  keycapEl.classList.remove("pressed");
  Object.values(modifierMap).forEach((el) => el.classList.remove("active"));
});
