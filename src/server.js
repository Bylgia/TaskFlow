const createApp = require("./app");

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT, 1 ile 65535 arasında bir tam sayı olmalıdır.");
}

createApp().listen(port, () => {
  console.log("TaskFlow sunucusu " + port + " portunda çalışıyor.");
});
