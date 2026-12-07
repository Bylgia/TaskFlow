const express = require("express");
const logger = require("./middlewares/logger");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(logger);
app.use(express.json());
app.use("/tasks", taskRoutes);

app.get("/", (req, res) => {
    res.json({ message: "TaskFlow API calisiyor" });
});

app.listen(3000, () => {
   console.log("TaskFlow sunucusu 3000 portunda çalışıyor.");
});
