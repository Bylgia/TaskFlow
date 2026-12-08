function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Geçerli bir JSON gövdesi gönderilmelidir." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "İstek gövdesi 100 KB sınırını aşıyor." });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  return res.status(500).json({ message: "Beklenmeyen bir sunucu hatası oluştu." });
}

module.exports = errorHandler;
