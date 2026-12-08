const express = require("express");
const { STATUSES, PRIORITIES } = require("../constants");

function createReportRouter(store) {
  const router = express.Router();

  for (const status of ["completed", "pending"]) {
    router.get("/" + status, (req, res) => {
      res.json({ status, count: store.all().filter((task) => task.status === status).length });
    });
  }

  router.get("/summary", (req, res) => {
    const tasks = store.all();
    const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
    const byPriority = Object.fromEntries(PRIORITIES.map((priority) => [priority, 0]));
    const assignees = new Map();
    let unassigned = 0;

    for (const task of tasks) {
      counts[task.status]++;
      byPriority[task.priority]++;
      if (task.assignee === null) unassigned++;
      assignees.set(task.assignee, (assignees.get(task.assignee) ?? 0) + 1);
    }

    res.json({
      total: tasks.length,
      ...counts,
      unassigned,
      completionRate: tasks.length ? Number((counts.completed * 100 / tasks.length).toFixed(2)) : 0,
      byPriority,
      byAssignee: Array.from(assignees, ([assignee, count]) => ({ assignee, count }))
    });
  });

  return router;
}

module.exports = createReportRouter;
