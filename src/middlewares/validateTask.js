const { STATUSES, PRIORITIES, TASK_FIELDS } = require("../constants");

function validateTask(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ message: "İstek gövdesi bir JSON nesnesi olmalıdır." });
  }

  const unknownFields = Object.keys(body).filter((field) => !TASK_FIELDS.includes(field));
  if (unknownFields.length > 0) {
    return res.status(400).json({
      message: "Desteklenmeyen veya değiştirilemeyen alanlar: " + unknownFields.join(", ") + "."
    });
  }
  if (req.method === "PATCH" && Object.keys(body).length === 0) {
    return res.status(400).json({ message: "Güncellemek için en az bir görev alanı gönderilmelidir." });
  }

  const labels = { title: "Görev başlığı", description: "Görev açıklaması" };
  for (const field of ["title", "description"]) {
    if (req.method === "POST" || Object.hasOwn(body, field)) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        return res.status(400).json({ message: labels[field] + " boş olmayan bir metin olmalıdır." });
      }
    }
  }
  if (req.method === "POST" || Object.hasOwn(body, "priority")) {
    if (!PRIORITIES.includes(body.priority)) {
      return res.status(400).json({ message: "Öncelik low, medium veya high olmalıdır." });
    }
  }
  if (Object.hasOwn(body, "assignee") && body.assignee !== null) {
    if (typeof body.assignee !== "string" || body.assignee.trim() === "") {
      return res.status(400).json({ message: "Sorumlu kişi boş olmayan bir metin veya null olmalıdır." });
    }
  }
  if (Object.hasOwn(body, "status") && !STATUSES.includes(body.status)) {
    return res.status(400).json({ message: "Durum pending, in_progress veya completed olmalıdır." });
  }
  next();
}

module.exports = validateTask;
