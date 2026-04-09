const express = require("express");

const {
  createTask,
  getAllTasks,
  updateTask,
  deleteTaskById,
} = require("../store/taskStore");
const {
  validateTaskTitle,
  parseCompletedQuery,
  validateTaskPatchPayload,
} = require("../utils/validation");

const router = express.Router();

router.get("/", (req, res) => {
  const completedQuery = parseCompletedQuery(req.query.completed);
  if (completedQuery.error) {
    return res.status(400).json({
      success: false,
      error: completedQuery.error,
    });
  }

  res.status(200).json({
    success: true,
    data: getAllTasks(completedQuery.value),
  });
});

router.post("/", (req, res) => {
  const { title } = req.body;
  const error = validateTaskTitle(title);

  if (error) {
    return res.status(400).json({
      success: false,
      error,
    });
  }

  const task = createTask(title.trim());
  return res.status(201).json({
    success: true,
    data: task,
  });
});

router.patch("/:id", (req, res) => {
  const { id } = req.params;
  const validation = validateTaskPatchPayload(req.body || {});
  if (validation.error) {
    return res.status(400).json({
      success: false,
      error: validation.error,
    });
  }

  const updatedTask = updateTask(id, validation.updates);
  if (!updatedTask) {
    return res.status(404).json({
      success: false,
      error: "Task not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: updatedTask,
  });
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;
  const removedTask = deleteTaskById(id);

  if (!removedTask) {
    return res.status(404).json({
      success: false,
      error: "Task not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: removedTask,
  });
});

module.exports = router;
