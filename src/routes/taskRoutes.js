const express = require('express');
const router = express.Router();
const validateTask = require("../middlewares/validateTask");
module.exports = router;
const tasks = [];
let nextId = 1;

router.get('/', (req, res) => {
    res.json(tasks);
});

router.post("/", validateTask, (req, res) => {
    const task = {
        id: nextId,
        title: req.body.title,
        description: req.body.description,
        priority: req.body.priority,
        assignee: null,
        status: "pending"
    };

    tasks.push(task);
    nextId += 1;
    res.status(201).json(task);

});

router.get("/", (req, res) => {
    const status = req.query.status;
    let filteredTasks = tasks;

    if (status !== undefined) {
        filteredTasks = filteredTasks.filter((task) => task.status === status);
    }

    res.json(filteredTasks);
});

router.patch("/:id", validateTask, (req, res) => {
    const id = Number(req.params.id);
    const task = tasks.find((item) => item.id === id);

    if (!task) {
        return res.status(404).json({ message: "Görev bulunamadı." });
    }
    if (req.body.status !== undefined) {
        task.status = req.body.status;
    }
    if (req.body.priority !== undefined) {
        task.priority = req.body.priority;
    }
    if (req.body.title !== undefined) {
        task.title = req.body.title;
    }

    if (req.body.description !== undefined) {
        task.description = req.body.description;
    }

    if (req.body.assignee !== undefined) {
        task.assignee = req.body.assignee;
    }
    res.json(task);
});

router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = tasks.findIndex((item) => item.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Görev bulunamadı." });
    }
    tasks.splice(index, 1);
    res.json({ message: "Görev silindi." });
});