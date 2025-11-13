const API_URL = "http://127.0.0.1:5000";
let token = localStorage.getItem("token");
let tasks = [];

console.log("🔍 Initial token from localStorage:", token);
console.log("📡 API URL:", API_URL);

// Clear invalid old tokens
if (token && token.length < 10) {
  console.log("🗑️ Clearing invalid old token");
  localStorage.removeItem("token");
  token = null;
}

// Elements
const authDiv = document.getElementById("auth");
const todoSection = document.getElementById("todoSection");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filters button");

// ==================== AUTH =======================
if (token) {
  console.log("✅ Token found, loading tasks...");
  showTasks();
} else {
  console.log("❌ No token found, showing auth screen");
}

document.getElementById("registerBtn").addEventListener("click", async () => {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  if (!username || !password) {
    alert("❌ Please enter username and password!");
    return;
  }
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (res.ok) {
    alert("✅ Registered successfully!");
  } else {
    alert(`❌ ${data.message}`);
  }
});

document.getElementById("loginBtn").addEventListener("click", async () => {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  
  if (!username || !password) {
    alert("❌ Please enter username and password!");
    return;
  }
  
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    console.log("📍 Login response:", data);

    if (data.token) {
      token = data.token;
      localStorage.setItem("token", token);
      console.log("✅ Login successful, token saved:", token);
      document.getElementById("username").value = "";
      document.getElementById("password").value = "";
      showTasks();
    } else {
      console.error("❌ Login failed:", data);
      alert(data.message || "Login failed!");
    }
  } catch (error) {
    console.error("❌ Login error:", error);
    alert("❌ Login error: " + error.message);
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  token = null;
  authDiv.style.display = "block";
  todoSection.style.display = "none";
});

// ==================== TASKS =======================
document.getElementById("addTaskBtn").addEventListener("click", async () => {
  const taskText = document.getElementById("taskInput").value.trim();
  const deadline = document.getElementById("deadlineInput").value; // YYYY-MM-DD or empty
  if (!taskText) {
    alert("❌ Please enter a task!");
    return;
  }

  // encode deadline into task string to avoid backend schema changes
  const task = deadline ? `${taskText} ||due:${deadline}` : taskText;

  try {
    const res = await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ task }),
    });

    if (res.ok) {
      const data = await res.json();
      tasks = data;
      displayTasks(tasks);
      document.getElementById("taskInput").value = "";
      document.getElementById("deadlineInput").value = "";
      console.log("✅ Task added successfully");
    } else {
      const errorData = await res.json();
      console.error("❌ Failed to add task:", errorData);
      alert(`❌ Failed to add task: ${errorData.message}`);
    }
  } catch (error) {
    console.error("❌ Error adding task:", error);
    alert("❌ Error connecting to server!");
  }
});

async function showTasks() {
  authDiv.style.display = "none";
  todoSection.style.display = "block";

  try {
    const res = await fetch(`${API_URL}/tasks`, {
      headers: { Authorization: token },
    });
    if (res.ok) {
      tasks = await res.json();
      displayTasks(tasks);
    } else {
      const errorData = await res.json();
      console.error("❌ Failed to load tasks:", errorData);
      alert(`❌ Failed to load tasks: ${errorData.message}`);
    }
  } catch (error) {
    console.error("❌ Error loading tasks:", error);
    alert("❌ Error connecting to server. Make sure backend is running!");
  }
}

// ==================== FILTER & SEARCH =======================
searchInput.addEventListener("input", () => {
  const searchText = searchInput.value.toLowerCase();
  const filtered = tasks.filter((t) => t.toLowerCase().includes(searchText));
  displayTasks(filtered);
});

filterBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelector(".filters .active").classList.remove("active");
    btn.classList.add("active");
    const type = btn.dataset.filter;
    if (type === "all") displayTasks(tasks);
    if (type === "completed")
      displayTasks(tasks.filter((t) => t.includes("(done)")));
    if (type === "pending")
      displayTasks(tasks.filter((t) => !t.includes("(done)")));
  })
);

// ==================== BACKEND API CALLS =======================
async function updateTaskBackend(oldTask, newTask) {
  const res = await fetch(`${API_URL}/tasks/update`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify({ oldTask, newTask }),
  });
  if (res.ok) {
    tasks = tasks.map((t) => (t === oldTask ? newTask : t));
    displayTasks(tasks);
  } else {
    alert("❌ Failed to update task!");
  }
}

async function deleteTaskBackend(task) {
  const res = await fetch(`${API_URL}/tasks/delete`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify({ task }),
  });
  if (res.ok) {
    tasks = tasks.filter((t) => t !== task);
    displayTasks(tasks);
  } else {
    alert("❌ Failed to delete task!");
  }
}

// ==================== DISPLAY =======================
function displayTasks(taskArray) {
  console.log("📋 Displaying tasks:", taskArray);
  taskList.innerHTML = "";
  
  if (!taskArray || taskArray.length === 0) {
    console.log("📭 No tasks to display");
    taskList.innerHTML = "<li>No tasks yet. Add one to get started!</li>";
    return;
  }
  
  taskArray.forEach((task) => {
    // task may be a string with optional deadline encoded as "... ||due:YYYY-MM-DD"
    let text = task;
    let due = null;
    const dueToken = "||due:";
    if (typeof task === "string" && task.includes(dueToken)) {
      const parts = task.split(dueToken);
      text = parts[0].trim();
      due = parts[1].trim();
    }

    const li = document.createElement("li");

    const content = document.createElement("div");
    content.style.flex = "1";
    content.textContent = text;
    li.appendChild(content);

    if (due) {
      const badge = document.createElement("span");
      badge.textContent = new Date(due).toLocaleDateString();
      badge.style.background = "rgba(255,255,255,0.06)";
      badge.style.padding = "6px 8px";
      badge.style.borderRadius = "8px";
      badge.style.marginRight = "8px";
      badge.style.color = "#bfefff";
      badge.style.fontSize = "13px";
      li.insertBefore(badge, content);
    }

    const completeBtn = document.createElement("button");
    completeBtn.textContent = "✔";
    completeBtn.style.background = "#48bb78";
    completeBtn.onclick = async () => {
      if (text.includes("(done)")) return;
      const updated = (due ? `${text} ||due:${due}` : text) + " (done)";
      await updateTaskBackend(task, updated);
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑";
    delBtn.style.background = "#f56565";
    delBtn.onclick = async () => {
      await deleteTaskBackend(task);
    };

    li.appendChild(completeBtn);
    li.appendChild(delBtn);
    if (typeof task === "string" && task.includes("(done)")) li.classList.add("completed");
    taskList.appendChild(li);
  });
}
