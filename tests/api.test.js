const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const createApp = require("../src/app");
const logger = require("../src/middlewares/logger");

async function apiFor(t) {
  const server = createApp({ logRequests: false }).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.closeAllConnections();
    server.close((error) => error ? reject(error) : resolve());
  }));
  const base = "http://127.0.0.1:" + server.address().port;
  return async (method, path, body, raw = false) => {
    const response = await fetch(base + path, {
      method,
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body)
    });
    assert.match(response.headers.get("content-type"), /application\/json/);
    return { status: response.status, body: await response.json() };
  };
}

const valid = { title: "Sürüm notlarını hazırla", description: "Backend değişikliklerini yaz.", priority: "high" };

async function seed(api) {
  const inputs = [
    { ...valid, status: "pending" },
    { ...valid, title: "Backend hatasını düzelt", priority: "medium", status: "in_progress", assignee: "Emirhan" },
    { ...valid, title: "Test raporunu paylaş", description: "Sonuçları ekibe ilet.", priority: "high", status: "completed", assignee: "Emirhan" },
    { ...valid, title: "API açıklamasını güncelle", description: "Kullanım kılavuzunu kontrol et.", priority: "low", status: "completed", assignee: "Sude" }
  ];
  for (const input of inputs) assert.equal((await api("POST", "/tasks", input)).status, 201);
}

test("CRUD: kayıt oluşturulur, detay bulunur, kısmi güncellenir ve gerçekten silinir", async (t) => {
  const api = await apiFor(t);
  const created = await api("POST", "/tasks", valid);
  assert.equal(created.status, 201);
  assert.equal(created.body.id, 1);
  assert.equal(created.body.status, "pending");
  assert.equal(created.body.assignee, null);
  assert.equal(new Date(created.body.createdAt).toISOString(), created.body.createdAt);
  assert.deepEqual((await api("GET", "/tasks/1")).body, created.body);
  const updated = await api("PATCH", "/tasks/1", { priority: "low", assignee: "Emirhan", status: "in_progress" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.title, valid.title);
  assert.equal(updated.body.description, valid.description);
  assert.equal(updated.body.createdAt, created.body.createdAt);
  assert.equal(updated.body.priority, "low");
  assert.equal(updated.body.assignee, "Emirhan");
  assert.equal(updated.body.status, "in_progress");
  assert.ok(updated.body.updatedAt >= updated.body.createdAt);
  assert.equal((await api("PATCH", "/tasks/1", { assignee: null })).body.assignee, null);
  assert.equal((await api("DELETE", "/tasks/1")).status, 200);
  assert.equal((await api("GET", "/tasks/1")).status, 404);
  assert.deepEqual((await api("GET", "/tasks")).body, []);
  assert.equal((await api("POST", "/tasks", valid)).body.id, 2);
});

test("Oluşturmada gönderilen sorumlu/durum saklanır ve metin kenarları temizlenir", async (t) => {
  const api = await apiFor(t);
  const result = await api("POST", "/tasks", { ...valid, title: "  Başlık  ", assignee: "  Emirhan  ", status: "completed" });
  assert.equal(result.status, 201);
  assert.equal(result.body.title, "Başlık");
  assert.equal(result.body.assignee, "Emirhan");
  assert.equal(result.body.status, "completed");
});

const invalidBodies = [
  ["gövde yok", undefined], ["null gövde", null], ["liste gövdesi", []],
  ["başlık yok", { description: "Açıklama", priority: "high" }],
  ["boş başlık", { ...valid, title: "" }], ["yalnızca boşluk", { ...valid, title: "   " }],
  ["sayısal başlık", { ...valid, title: 123 }],
  ["açıklama yok", { title: "Başlık", priority: "high" }],
  ["boş açıklama", { ...valid, description: "" }], ["nesne açıklama", { ...valid, description: {} }],
  ["öncelik yok", { title: "Başlık", description: "Açıklama" }],
  ["geçersiz öncelik", { ...valid, priority: "urgent" }],
  ["sayısal sorumlu", { ...valid, assignee: 123 }], ["boş sorumlu", { ...valid, assignee: " " }],
  ["geçersiz durum", { ...valid, status: "finished" }], ["null durum", { ...valid, status: null }],
  ["istemciden id", { ...valid, id: 55 }], ["bilinmeyen alan", { ...valid, extra: true }],
  ["salt okunur tarih", { ...valid, createdAt: "2020-01-01" }]
];

for (const [name, input] of invalidBodies) {
  test("POST doğrulama: " + name, async (t) => {
    const api = await apiFor(t);
    const result = await api("POST", "/tasks", input);
    assert.equal(result.status, 400);
    assert.equal(typeof result.body.message, "string");
    assert.deepEqual((await api("GET", "/tasks")).body, []);
  });
}

test("PATCH hatalı gövdeyi reddeder, görev ve kimliği korunur", async (t) => {
  const api = await apiFor(t);
  const original = (await api("POST", "/tasks", valid)).body;
  for (const body of [{}, [], null, { id: 10 }, { title: "Yeni", priority: "urgent" }, { status: "finished" }, { assignee: 123 }]) {
    assert.equal((await api("PATCH", "/tasks/1", body)).status, 400);
    assert.deepEqual((await api("GET", "/tasks/1")).body, original);
  }
});

test("Bozuk JSON ve büyük gövde JSON hata yanıtıyla reddedilir", async (t) => {
  const api = await apiFor(t);
  assert.equal((await api("POST", "/tasks", '{"title":', true)).status, 400);
  assert.equal((await api("POST", "/tasks", { ...valid, description: "x".repeat(110000) })).status, 413);
});

test("Bilinmeyen kaynaklar 404, geçersiz görev numaraları 400 döndürür", async (t) => {
  const api = await apiFor(t);
  assert.equal((await api("GET", "/unknown")).status, 404);
  for (const method of ["GET", "PATCH", "DELETE"]) {
    const body = method === "PATCH" ? { status: "completed" } : undefined;
    assert.equal((await api(method, "/tasks/999", body)).status, 404);
    assert.equal((await api(method, "/tasks/1abc", body)).status, 400);
    assert.equal((await api(method, "/tasks/0", body)).status, 400);
  }
});

test("Durum, öncelik ve sorumlu filtreleri tek tek ve birlikte çalışır", async (t) => {
  const api = await apiFor(t);
  await seed(api);
  assert.equal((await api("GET", "/tasks?status=completed")).body.length, 2);
  assert.equal((await api("GET", "/tasks?priority=high")).body.length, 2);
  assert.deepEqual((await api("GET", "/tasks?status=completed&priority=high&assignee=Emirhan")).body.map((x) => x.id), [3]);
  assert.deepEqual((await api("GET", "/tasks/assignee/emirhan?status=completed")).body.map((x) => x.id), [3]);
  assert.deepEqual((await api("GET", "/tasks?assignee=Kimse")).body, []);
});

test("Arama başlık/açıklamada Türkçe harfleri ve diğer filtreleri destekler", async (t) => {
  const api = await apiFor(t);
  await seed(api);
  assert.deepEqual((await api("GET", "/tasks/search?keyword=" + encodeURIComponent("SÜRÜM"))).body.map((x) => x.id), [1]);
  assert.deepEqual((await api("GET", "/tasks/search?keyword=backend&priority=medium")).body.map((x) => x.id), [2]);
  assert.deepEqual((await api("GET", "/tasks?keyword=" + encodeURIComponent("KULLANIM"))).body.map((x) => x.id), [4]);
  assert.deepEqual((await api("GET", "/tasks/search?keyword=bulunamaz")).body, []);
  assert.equal((await api("GET", "/tasks/search")).status, 400);
});

test("Sıralama kaynak listeyi değiştirmez; öncelik ve tarih anlamlı sıradadır", async (t) => {
  const api = await apiFor(t);
  await seed(api);
  assert.deepEqual((await api("GET", "/tasks?sort=-createdAt")).body.map((x) => x.id), [4, 3, 2, 1]);
  assert.deepEqual((await api("GET", "/tasks?sort=priority")).body.map((x) => x.priority), ["low", "medium", "high", "high"]);
  assert.deepEqual((await api("GET", "/tasks")).body.map((x) => x.id), [1, 2, 3, 4]);
});

test("Sayfalama filtrelenmiş toplamı verir; sayfa dışında boş sonuç döner", async (t) => {
  const api = await apiFor(t);
  await seed(api);
  const page = (await api("GET", "/tasks?status=completed&page=2&limit=1&sort=-id")).body;
  assert.deepEqual(page.data.map((x) => x.id), [3]);
  assert.deepEqual(page.pagination, { page: 2, limit: 1, total: 2, totalPages: 2 });
  assert.deepEqual((await api("GET", "/tasks?page=99&limit=2")).body.data, []);
  assert.equal((await api("GET", "/tasks?limit=2")).body.pagination.page, 1);
  assert.equal((await api("GET", "/tasks?page=1")).body.pagination.limit, 10);
});

const invalidQueries = [
  "status=finished", "priority=urgent", "status=pending&status=completed", "status=", "assignee=", "keyword=",
  "page=0", "page=-1", "page=1.5", "page=2abc", "limit=101", "limit=0", "limit=2&limit=3",
  "sort=password", "sort=", "page=9007199254740992", "page=9007199254740991&limit=100", "unknown=x"
];

for (const query of invalidQueries) {
  test("Sorgu doğrulama: " + query, async (t) => {
    const api = await apiFor(t);
    const result = await api("GET", "/tasks?" + query);
    assert.equal(result.status, 400);
    assert.equal(typeof result.body.message, "string");
  });
}

test("Raporlar boş veride ve güncelleme/silme sonrasında aynı güncel veriyi kullanır", async (t) => {
  const api = await apiFor(t);
  const empty = (await api("GET", "/reports/summary")).body;
  assert.equal(empty.total, 0);
  assert.equal(empty.completionRate, 0);
  await seed(api);
  assert.deepEqual((await api("GET", "/reports/completed")).body, { status: "completed", count: 2 });
  assert.deepEqual((await api("GET", "/reports/pending")).body, { status: "pending", count: 1 });
  const summary = (await api("GET", "/reports/summary")).body;
  assert.equal(summary.total, 4);
  assert.equal(summary.in_progress, 1);
  assert.equal(summary.unassigned, 1);
  assert.equal(summary.completionRate, 50);
  assert.deepEqual(summary.byPriority, { low: 1, medium: 1, high: 2 });
  assert.equal(summary.byAssignee.find((x) => x.assignee === "Emirhan").count, 2);
  await api("PATCH", "/tasks/1", { status: "completed" });
  await api("DELETE", "/tasks/3");
  const changed = (await api("GET", "/reports/summary")).body;
  assert.equal(changed.total, 3);
  assert.equal(changed.completed, 2);
  assert.equal(changed.pending, 0);
});

test("Logger metot, tam yol ve geçerli zaman damgasını kaydeder; next çalışır", (t) => {
  const entries = [];
  t.mock.method(console, "log", (...args) => entries.push(args));
  let continued = false;
  logger({ method: "GET", originalUrl: "/tasks?status=pending" }, {}, () => { continued = true; });
  assert.equal(continued, true);
  assert.equal(entries.length, 1);
  assert.equal(entries[0][0], "GET");
  assert.equal(entries[0][1], "/tasks?status=pending");
  assert.equal(new Date(entries[0][2]).toISOString(), entries[0][2]);
});
