const { TASK_FIELDS } = require("../constants");

function createTaskStore() {
  const tasks = [];
  let nextId = 1;

  function create(input) {
    const now = new Date().toISOString();
    const task = {
      id: nextId++,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      assignee: input.assignee == null ? null : input.assignee.trim(),
      status: input.status ?? "pending",
      createdAt: now,
      updatedAt: now
    };
    tasks.push(task);
    return task;
  }

  function find(id) {
    return tasks.find((task) => task.id === id);
  }

  function update(task, input) {
    for (const field of TASK_FIELDS) {
      if (Object.hasOwn(input, field)) {
        task[field] = typeof input[field] === "string" ? input[field].trim() : input[field];
      }
    }
    task.updatedAt = new Date().toISOString();
    return task;
  }

  function remove(id) {
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) return false;
    tasks.splice(index, 1);
    return true;
  }

  return { all: () => tasks, create, find, update, remove };
}

module.exports = createTaskStore;
