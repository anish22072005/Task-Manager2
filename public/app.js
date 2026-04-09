const taskListEl = document.getElementById("task-list");
const formEl = document.getElementById("task-form");
const titleInputEl = document.getElementById("title");
const filterDropdownEl = document.getElementById("filter-dropdown");
const filterTriggerEl = document.getElementById("filter-trigger");
const filterMenuEl = document.getElementById("filter-menu");
const filterLabelEl = document.getElementById("filter-label");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");

let tasks = [];
let loading = false;
let currentFilter = "all";

const filterLabels = {
  all: "All",
  completed: "Completed",
  incomplete: "Incomplete",
};

const setStatus = (message) => {
  statusEl.textContent = message;
};

const setError = (message) => {
  errorEl.textContent = message;
};

const setLoading = (value) => {
  loading = value;
  formEl.querySelector("button[type='submit']").disabled = value;
  titleInputEl.disabled = value;
};

const setDropdownOpen = (isOpen) => {
  filterDropdownEl.classList.toggle("open", isOpen);
  filterTriggerEl.setAttribute("aria-expanded", String(isOpen));
};

const syncFilterUi = () => {
  filterLabelEl.textContent = filterLabels[currentFilter] || "All";

  const options = filterMenuEl.querySelectorAll(".filter-option");
  options.forEach((option) => {
    const selected = option.dataset.value === currentFilter;
    option.classList.toggle("active", selected);
    option.setAttribute("aria-selected", String(selected));
  });
};

const formatDate = (isoDate) => {
  const date = new Date(isoDate);
  return date.toLocaleString();
};

const renderTasks = () => {
  taskListEl.innerHTML = "";

  if (!tasks.length) {
    const emptyEl = document.createElement("li");
    emptyEl.textContent = "No tasks yet.";
    emptyEl.className = "task-item";
    taskListEl.appendChild(emptyEl);
    return;
  }

  tasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.className = "task-item";
    item.style.setProperty("--stagger", String(index));

    const main = document.createElement("div");
    main.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} complete`);
    checkbox.addEventListener("change", async () => {
      await updateTaskStatus(task.id, checkbox.checked);
    });

    const textWrap = document.createElement("div");

    const title = document.createElement("span");
    title.className = `task-title ${task.completed ? "completed" : ""}`;
    title.textContent = task.title;

    const meta = document.createElement("small");
    meta.className = "task-meta";
    meta.textContent = `Created: ${formatDate(task.createdAt)}`;

    textWrap.appendChild(title);
    textWrap.appendChild(meta);

    main.appendChild(checkbox);
    main.appendChild(textWrap);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", async () => {
      await deleteTask(task.id);
    });

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "secondary-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", async () => {
      const nextTitle = window.prompt("Edit task title", task.title);
      if (nextTitle === null) {
        return;
      }

      await updateTask(task.id, { title: nextTitle.trim() });
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    item.appendChild(main);
    item.appendChild(actions);
    taskListEl.appendChild(item);
  });
};

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "Request failed.");
  }

  return payload;
};

const loadTasks = async () => {
  setError("");
  setStatus("Loading tasks...");

  try {
    const query =
      currentFilter === "all"
        ? ""
        : `?completed=${currentFilter === "completed" ? "true" : "false"}`;
    const result = await request(`/tasks${query}`);
    tasks = result.data || [];
    renderTasks();
    setStatus("Tasks loaded.");
  } catch (error) {
    setError(error.message);
    setStatus("");
  }
};

const applyFilter = async (filterValue) => {
  currentFilter = filterValue;
  syncFilterUi();
  await loadTasks();
};

const addTask = async (title) => {
  setError("");
  setStatus("Adding task...");
  setLoading(true);

  try {
    await request("/tasks", {
      method: "POST",
      body: JSON.stringify({ title }),
    });

    titleInputEl.value = "";
    await loadTasks();
    setStatus("Task added.");
  } catch (error) {
    setError(error.message);
    setStatus("");
  } finally {
    setLoading(false);
  }
};

const updateTask = async (id, payload) => {
  setError("");
  setStatus("Updating task...");

  try {
    await request(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });

    await loadTasks();
    setStatus("Task updated.");
  } catch (error) {
    setError(error.message);
    setStatus("");
  }
};

const updateTaskStatus = async (id, completed) => {
  await updateTask(id, { completed });
};

const deleteTask = async (id) => {
  setError("");
  setStatus("Deleting task...");

  try {
    await request(`/tasks/${id}`, {
      method: "DELETE",
    });

    await loadTasks();
    setStatus("Task deleted.");
  } catch (error) {
    setError(error.message);
    setStatus("");
  }
};

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = titleInputEl.value.trim();
  if (!title) {
    setError("Please enter a task title.");
    return;
  }

  await addTask(title);
});

filterTriggerEl.addEventListener("click", () => {
  const next = !filterDropdownEl.classList.contains("open");
  setDropdownOpen(next);
});

filterMenuEl.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement) || !target.classList.contains("filter-option")) {
    return;
  }

  setDropdownOpen(false);
  await applyFilter(target.dataset.value || "all");
});

document.addEventListener("click", (event) => {
  if (!filterDropdownEl.contains(event.target)) {
    setDropdownOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setDropdownOpen(false);
  }
});

syncFilterUi();
void loadTasks();
