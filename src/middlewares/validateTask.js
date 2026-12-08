function validateTask(req, res, next) {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            message: "İstek gövdesi bir JSON nesnesi olmalıdır."
        });
    }

    const title = req.body.title;

    if (req.method === "POST" || title !== undefined) {
        if (typeof title !== "string" || title.trim() === "") {
            return res.status(400).json({
                message: "Görev başlığı boş olmayan bir metin olmalıdır."
            });
        }
    }
    const description = req.body.description;

    if (req.method === "POST" || description !== undefined) {
        if (typeof description !== "string" || description.trim() === "") {
            return res.status(400).json({
                message: "Görev açıklaması boş olmayan bir metin olmalıdır."
            });
        }
    }
    const priority = req.body.priority;
    const priorities = ["low", "medium", "high"];

    if (req.method === "POST" || priority !== undefined) {
        if (!priorities.includes(priority)) {
            return res.status(400).json({
                message: "Öncelik low, medium veya high olmalıdır."
            });
        }
    }
    const assignee = req.body.assignee;

    if (assignee !== undefined && assignee !== null) {
        if (typeof assignee !== "string" || assignee.trim() === "") {
            return res.status(400).json({
                message: "Sorumlu kişi boş olmayan bir metin veya null olmalıdır."
            });
        }
    }
    const status = req.body.status;
    const statuses = ["pending", "in_progress", "completed"];

    if (status !== undefined) {
        if (!statuses.includes(status)) {
            return res.status(400).json({
                message: "Durum pending, in_progress veya completed olmalıdır."
            });
        }
    }
    next();
}

module.exports = validateTask;