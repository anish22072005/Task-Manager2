const validateTaskTitle = (title) => {
  if (typeof title !== "string") {
    return "Title must be a string.";
  }

  const normalized = title.trim();
  if (!normalized) {
    return "Title is required.";
  }

  if (normalized.length > 120) {
    return "Title must be 120 characters or fewer.";
  }

  return null;
};

const validateCompletedStatus = (completed) => {
  if (typeof completed !== "boolean") {
    return "Completed must be a boolean value.";
  }

  return null;
};

const parseCompletedQuery = (value) => {
  if (value === undefined) {
    return { error: null, value: undefined };
  }

  if (value === "true") {
    return { error: null, value: true };
  }

  if (value === "false") {
    return { error: null, value: false };
  }

  return {
    error: "Query parameter 'completed' must be 'true' or 'false'.",
    value: undefined,
  };
};

const validateTaskPatchPayload = (payload) => {
  const hasCompleted = Object.prototype.hasOwnProperty.call(payload, "completed");
  const hasTitle = Object.prototype.hasOwnProperty.call(payload, "title");

  if (!hasCompleted && !hasTitle) {
    return {
      error: "Provide at least one of 'completed' or 'title'.",
      updates: null,
    };
  }

  const updates = {};

  if (hasCompleted) {
    const completedError = validateCompletedStatus(payload.completed);
    if (completedError) {
      return { error: completedError, updates: null };
    }
    updates.completed = payload.completed;
  }

  if (hasTitle) {
    const titleError = validateTaskTitle(payload.title);
    if (titleError) {
      return { error: titleError, updates: null };
    }
    updates.title = payload.title.trim();
  }

  return { error: null, updates };
};

module.exports = {
  validateTaskTitle,
  validateCompletedStatus,
  parseCompletedQuery,
  validateTaskPatchPayload,
};
