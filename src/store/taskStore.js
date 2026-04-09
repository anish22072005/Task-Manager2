const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const storageFile = process.env.TASKS_STORAGE_FILE
  ? path.resolve(process.env.TASKS_STORAGE_FILE)
  : path.resolve(__dirname, "../../data/tasks.json");

const ensureStorageFile = () => {
  const dir = path.dirname(storageFile);
  fs.mkdirSync(dir, { recursive: true });

  if (!fs.existsSync(storageFile)) {
    fs.writeFileSync(storageFile, "[]", "utf-8");
  }
};

const loadTasksFromFile = () => {
  ensureStorageFile();

  try {
    const raw = fs.readFileSync(storageFile, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const persistTasks = (tasks) => {
  ensureStorageFile();
  fs.writeFileSync(storageFile, JSON.stringify(tasks, null, 2), "utf-8");
};

const tasks = loadTasksFromFile();

const createTask = (title) => {
  const task = {
    id: crypto.randomUUID(),
    title,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(task);
  persistTasks(tasks);
  return task;
};

const getAllTasks = (completedFilter) => {
  if (typeof completedFilter === "boolean") {
    return tasks.filter((task) => task.completed === completedFilter);
  }

  return tasks;
};

const findTaskById = (id) => tasks.find((task) => task.id === id);

const updateTask = (id, updates) => {
  const task = findTaskById(id);
  if (!task) {
    return null;
  }

  if (typeof updates.completed === "boolean") {
    task.completed = updates.completed;
  }

  if (typeof updates.title === "string") {
    task.title = updates.title;
  }

  persistTasks(tasks);
  return task;
};

const deleteTaskById = (id) => {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return null;
  }

  const [removedTask] = tasks.splice(index, 1);
  persistTasks(tasks);
  return removedTask;
};

const resetTasks = () => {
  tasks.splice(0, tasks.length);
  persistTasks(tasks);
};

module.exports = {
  createTask,
  getAllTasks,
  updateTask,
  deleteTaskById,
  resetTasks,
};
