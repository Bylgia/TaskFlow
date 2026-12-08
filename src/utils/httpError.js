class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function parseTaskId(value) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new HttpError(400, "Görev numarası pozitif bir tam sayı olmalıdır.");
  }
  return Number(value);
}

module.exports = { HttpError, parseTaskId };
