const express = require("express");
const logger = require("./middlewares/logger");
const errorHandler = require("./middlewares/errorHandler");
const createTaskStore = require("./data/taskStore");
const createTaskRouter = require("./routes/taskRoutes");
const createReportRouter = require("./routes/reportRoutes");

function createApp({ logRequests = true } = {}) {
  const app = express();
  const store = createTaskStore();

  if (logRequests) app.use(logger);
  app.use(express.json({ limit: "100kb" }));

  app.get("/", (req, res) => res.json({ message: "TaskFlow API çalışıyor." }));
  app.use("/tasks", createTaskRouter(store));
  app.use("/reports", createReportRouter(store));
  app.use((req, res) => res.status(404).json({ message: "Endpoint bulunamadı." }));
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
