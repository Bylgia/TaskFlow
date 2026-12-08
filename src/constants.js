const STATUSES = Object.freeze(["pending", "in_progress", "completed"]);
const PRIORITIES = Object.freeze(["low", "medium", "high"]);
const TASK_FIELDS = Object.freeze(["title", "description", "priority", "assignee", "status"]);

module.exports = { STATUSES, PRIORITIES, TASK_FIELDS };
