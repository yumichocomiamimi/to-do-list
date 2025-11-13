// Simple client-side "AI" suggestions (no external APIs)
// Shows template suggestions while typing and inserts chosen suggestion into #taskInput

(function () {
  const templates = [
    "Buy groceries",
    "Do homework",
    "Call mom",
    "Pay bills",
    "Prepare presentation",
    "Finish project",
    "Workout for 30 mins",
    "Read for 30 minutes",
    "Walk the dog",
    "Clean the room",
    "Schedule dentist appointment",
    "Email project update",
    "record submission",
    "dance class",
    "sports class", 
    "meeting my friend",
  ];

  // small helper to create suggestion box styles (keeps edits out of your main CSS)
  function injectStyles() {
    if (document.getElementById("ai-suggest-styles")) return;
    const css = `
      .ai-suggest-box{position:relative}
      .ai-suggest-list{position:absolute;left:0;right:0;top:100%;background:rgba(20,20,35,0.95);border:1px solid rgba(255,255,255,0.06);box-shadow:0 6px 20px rgba(0,0,0,0.6);z-index:9999;margin-top:8px;border-radius:8px;padding:6px 6px;}
      .ai-suggest-item{padding:8px 10px;border-radius:6px;color:#cfefff;cursor:pointer;font-size:14px}
      .ai-suggest-item:hover{background:linear-gradient(90deg, rgba(102,126,234,0.15), rgba(240,147,251,0.06));color:#fff}
      .ai-suggest-empty{padding:8px 10px;color:#8aa6b0;font-size:13px}
      `;
    const s = document.createElement("style");
    s.id = "ai-suggest-styles";
    s.textContent = css;
    document.head.appendChild(s);
  }

  function createSuggestBox(taskInput) {
    const wrapper = document.createElement("div");
    wrapper.className = "ai-suggest-box";
    // wrap the input to position dropdown correctly
    const parent = taskInput.parentNode;
    parent.replaceChild(wrapper, taskInput);
    wrapper.appendChild(taskInput);

    const list = document.createElement("div");
    list.className = "ai-suggest-list";
    list.style.display = "none";
    wrapper.appendChild(list);

    function show(items) {
      list.innerHTML = "";
      if (!items || items.length === 0) {
        const e = document.createElement("div");
        e.className = "ai-suggest-empty";
        e.textContent = "No suggestions";
        list.appendChild(e);
      } else {
        items.slice(0, 6).forEach((t) => {
          const it = document.createElement("div");
          it.className = "ai-suggest-item";
          it.textContent = t;
          it.addEventListener("click", () => {
            taskInput.value = t;
            taskInput.focus();
            hide();
          });
          list.appendChild(it);
        });
      }
      list.style.display = "block";
    }

    function hide() {
      list.style.display = "none";
    }

    // keyboard support: Esc hides, ArrowDown focuses next suggestion (basic)
    taskInput.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") hide();
    });

    // filter suggestions as user types
    taskInput.addEventListener("input", (ev) => {
      const q = taskInput.value.trim().toLowerCase();
      if (!q) {
        // show top templates as friendly hints
        show(templates.slice(0, 5));
        return;
      }
      const matched = templates.filter((t) => t.toLowerCase().includes(q));
      show(matched);
    });

    // when input focused show suggestions
    taskInput.addEventListener("focus", () => {
      const q = taskInput.value.trim().toLowerCase();
      if (!q) show(templates.slice(0, 5));
      else show(templates.filter((t) => t.toLowerCase().includes(q)));
    });

    // hide when clicking outside
    document.addEventListener("click", (e) => {
      if (!wrapper.contains(e.target)) hide();
    });
  }

  function init() {
    injectStyles();
    const taskInput = document.getElementById("taskInput");
    if (!taskInput) return;
    // Only initialize once
    if (taskInput.dataset.aiSuggest === "1") return;
    taskInput.dataset.aiSuggest = "1";
    createSuggestBox(taskInput);
  }

  // wait for DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
