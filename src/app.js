const express = require("express");
const path = require("path");

const taskRoutes = require("./routes/tasks");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.use("/tasks", taskRoutes);

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true });
});

app.use((req, res) => {
  if (req.path.startsWith("/tasks")) {
    return res.status(404).json({
      success: false,
      error: "Route not found.",
    });
  }

  return res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    error: "Something went wrong.",
  });
});

module.exports = app;
