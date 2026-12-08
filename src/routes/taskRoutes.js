const express = require("express");
const validateTask = require("../middlewares/validateTask");
const { HttpError, parseTaskId } = require("../utils/httpError");
const { queryTasks, fold } = require("../services/taskQuery");

function createTaskRouter(store) {
  const router = express.Router();

  router.get("/", (req, res) => {
    res.json(queryTasks(store.all(), req.query));
  });

  router.get("/search", (req, res) => {
    res.json(queryTasks(store.all(), req.query, { requireKeyword: true }));
  });

  router.get("/assignee/:assignee", (req, res) => {
    const name = req.params.assignee.trim();
    if (!name) throw new HttpError(400, "Sorumlu kişi adı boş olamaz.");
    const tasks = store.all().filter((task) => task.assignee !== null && fold(task.assignee) === fold(name));
    res.json(queryTasks(tasks, req.query));
  });

  router.post("/", validateTask, (req, res) => {
    res.status(201).json(store.create(req.body));
  });

  router.get("/:id", (req, res) => {
    const task = store.find(parseTaskId(req.params.id));
    if (!task) throw new HttpError(404, "Görev bulunamadı.");
    res.json(task);
  });

  router.patch("/:id", validateTask, (req, res) => {
    const task = store.find(parseTaskId(req.params.id));
    if (!task) throw new HttpError(404, "Görev bulunamadı.");
    res.json(store.update(task, req.body));
  });

  router.delete("/:id", (req, res) => {
    if (!store.remove(parseTaskId(req.params.id))) throw new HttpError(404, "Görev bulunamadı.");
    res.json({ message: "Görev silindi." });
  });

  return router;
}

module.exports = createTaskRouter;
