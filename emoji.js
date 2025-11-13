(function () {
  const EMOJIS = [
    "😀","😁","😂","😊","😉","😍","😘","😎","🤩",
    "😅","😇","🙂","🤔","😴","😬","😭","😡","👍",
    "👎","🙏","👏","🙌","🔥","⭐","💡","📚","🛒",
    "🏃‍♀️","🏋️‍♂️","🧠","💻","📅","💼"
  ];

  function injectStyles() {
    if (document.getElementById("emoji-picker-styles")) return;
    const css = `
      .emoji-picker-btn { margin-left:8px; background:#2b2f45;color:#fff;border:none;padding:8px 10px;border-radius:8px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.4); }
      .emoji-picker-panel { position:absolute; z-index:9999; background:linear-gradient(180deg,#1b1d2b,#232636); border:1px solid rgba(255,255,255,0.04); padding:8px; border-radius:10px; display:grid; grid-template-columns: repeat(8, 1fr); gap:6px; width:260px; box-shadow:0 8px 40px rgba(0,0,0,0.6); }
      .emoji-item { font-size:18px; padding:6px; text-align:center; cursor:pointer; border-radius:6px; color:#e6f9ff; }
      .emoji-item:hover { background: rgba(255,255,255,0.04); transform:translateY(-2px); }
      .emoji-wrapper { position:relative; display:inline-flex; align-items:center; }
    `;
    const s = document.createElement("style");
    s.id = "emoji-picker-styles";
    s.textContent = css;
    document.head.appendChild(s);
  }

  function insertAtCaret(input, text) {
    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const before = input.value.substring(0, start);
    const after = input.value.substring(end);
    input.value = before + text + after;
    const newPos = start + text.length;
    input.setSelectionRange(newPos, newPos);
    input.focus();
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function createPicker(taskInput) {
    const wrapper = document.createElement("span");
    wrapper.className = "emoji-wrapper";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "emoji-picker-btn";
    btn.textContent = "😀";
    btn.title = "Insert emoji";

    const panel = document.createElement("div");
    panel.className = "emoji-picker-panel";
    panel.style.display = "none";

    EMOJIS.forEach((e) => {
      const item = document.createElement("div");
      item.className = "emoji-item";
      item.textContent = e;
      item.addEventListener("click", (ev) => {
        insertAtCaret(taskInput, e);
        panel.style.display = "none";
      });
      panel.appendChild(item);
    });

    const parent = taskInput.parentNode;
    // place wrapper after the input
    parent.insertBefore(wrapper, taskInput.nextSibling);
    wrapper.appendChild(btn);
    wrapper.appendChild(panel);

    // toggle panel
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      panel.style.display = panel.style.display === "block" ? "none" : "block";
      // ensure panel doesn't overflow the viewport horizontally
      const rect = panel.getBoundingClientRect();
      if (rect.right > window.innerWidth) {
        panel.style.left = `-${rect.right - window.innerWidth + 10}px`;
      } else {
        panel.style.left = "0";
      }
    });

    // hide on outside click
    document.addEventListener("click", (e) => {
      if (!wrapper.contains(e.target)) panel.style.display = "none";
    });

    // keyboard shortcut: Ctrl+E toggles panel
    taskInput.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        btn.click();
      }
    });
  }

  function init() {
    injectStyles();
    const taskInput = document.getElementById("taskInput");
    if (!taskInput) return;
    if (taskInput.dataset.emojiInit === "1") return;
    taskInput.dataset.emojiInit = "1";
    createPicker(taskInput);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();