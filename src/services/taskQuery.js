const { STATUSES, PRIORITIES } = require("../constants");
const { HttpError } = require("../utils/httpError");

const QUERY_FIELDS = ["status", "priority", "assignee", "keyword", "page", "limit", "sort"];
const SORT_FIELDS = ["id", "title", "priority", "status", "createdAt", "updatedAt"];
const fold = (text) => text.toLocaleLowerCase("tr-TR");

function textParameter(query, name) {
  if (query[name] === undefined) return undefined;
  if (typeof query[name] !== "string" || query[name].trim() === "") {
    throw new HttpError(400, name + " parametresi boş olmayan tek bir metin olmalıdır.");
  }
  return query[name].trim();
}

function positiveInteger(query, name, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  const value = textParameter(query, name);
  if (value === undefined) return fallback;
  const number = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(number) || number > maximum) {
    throw new HttpError(400, name + " pozitif bir tam sayı olmalıdır; üst sınır " + maximum + ".");
  }
  return number;
}

function queryTasks(tasks, query, { requireKeyword = false } = {}) {
  for (const field of Object.keys(query)) {
    if (!QUERY_FIELDS.includes(field)) {
      throw new HttpError(400, "Desteklenmeyen sorgu parametresi: " + field + ".");
    }
  }
  const status = textParameter(query, "status");
  const priority = textParameter(query, "priority");
  const assignee = textParameter(query, "assignee");
  const keyword = textParameter(query, "keyword");
  const sort = textParameter(query, "sort") ?? "id";

  if (status !== undefined && !STATUSES.includes(status)) {
    throw new HttpError(400, "Durum pending, in_progress veya completed olmalıdır.");
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    throw new HttpError(400, "Öncelik low, medium veya high olmalıdır.");
  }
  if (requireKeyword && keyword === undefined) {
    throw new HttpError(400, "Arama için keyword parametresi gereklidir.");
  }

  const descending = sort.startsWith("-");
  const sortField = descending ? sort.slice(1) : sort;
  if (!SORT_FIELDS.includes(sortField)) {
    throw new HttpError(400, "Sıralama alanı " + SORT_FIELDS.join(", ") + " olabilir.");
  }

  const result = tasks.filter((task) =>
    (status === undefined || task.status === status) &&
    (priority === undefined || task.priority === priority) &&
    (assignee === undefined || (task.assignee !== null && fold(task.assignee) === fold(assignee))) &&
    (keyword === undefined || fold(task.title + " " + task.description).includes(fold(keyword)))
  );

  result.sort((a, b) => {
    let comparison;
    if (sortField === "id") comparison = a.id - b.id;
    else if (sortField === "priority") comparison = PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority);
    else if (sortField === "status") comparison = STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status);
    else comparison = a[sortField].localeCompare(b[sortField], "tr-TR");
    return (comparison || a.id - b.id) * (descending ? -1 : 1);
  });

  if (query.page !== undefined || query.limit !== undefined) {
    const page = positiveInteger(query, "page", 1);
    const limit = positiveInteger(query, "limit", 10, 100);
    const offset = (page - 1) * limit;
    if (!Number.isSafeInteger(offset)) throw new HttpError(400, "Sayfa numarası çok büyük.");
    return {
      data: result.slice(offset, offset + limit),
      pagination: { page, limit, total: result.length, totalPages: Math.ceil(result.length / limit) }
    };
  }
  return result;
}

module.exports = { queryTasks, fold };
