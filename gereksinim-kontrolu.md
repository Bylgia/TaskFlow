# Yönerge Kapsam Kontrolü

Kaynak: 15 sayfalık Backend Geliştirme Proje Yönergesi.1.pdf. Zorunlu ve isteğe bağlı bölümler aşağıda ayrı izlenir. PDF'in kendisi proje deposuna eklenmemiştir.

## Zorunlu Aşamalar

| Yönerge | Gereklilik | Karşılık |
| --- | --- | --- |
| Sayfa 5, Aşama 1 | Senaryo, veri modeli, API mimarisi ve endpoint listesi | proje-tanitimi.md, veri-modeli.md, api-tasarimi.md |
| Sayfa 5, Aşama 2 | Node.js, Express, klasör ve routing altyapısı | package.json, src/app.js, src/server.js, src/routes |
| Sayfa 6, Aşama 3 | Beş görev CRUD işlemi | POST/GET /tasks; GET/PATCH/DELETE /tasks/:id |
| Sayfa 6 | Metot, endpoint ve zaman kaydı | src/middlewares/logger.js |
| Sayfa 7 | Beş CRUD işleminin Postman testi | Beş temel test ekran görüntüsü |
| Sayfa 12 | Tanıtım, README, görüntüler, kaynak kod ve package.json | Depodaki belgeler, test-ekran-goruntuleri, src ve paket dosyaları |
| Sayfa 14 | Tek public GitHub deposu | [Bylgia/TaskFlow](https://github.com/Bylgia/TaskFlow) |

## İsteğe Bağlı Ekler

Sude bu bölümlerin de eklenmesini ayrıca istedi. Bunlar yönergede zorunlu teslim ve değerlendirme kapsamında değildir.

| Yönerge | Özellik | Karşılık |
| --- | --- | --- |
| Sayfa 8 | Duruma/önceliğe göre filtreleme | GET /tasks?status=completed ve priority=high |
| Sayfa 8 | Arama | GET /tasks/search?keyword=backend |
| Sayfa 8 | Kişiye göre listeleme | GET /tasks/assignee/:assignee |
| Sayfa 8 | Sayfalama | GET /tasks?page=1&limit=10 |
| Sayfa 8 | Sıralama | GET /tasks?sort=createdAt |
| Sayfa 9 | Alan doğrulama ve 400 yanıtları | validateTask middleware ve sorgu kontrolleri |
| Sayfa 10 | Tamamlanan, bekleyen, özet raporları | GET /reports/completed, /reports/pending, /reports/summary |
| Sayfa 11 | Request/response API belgesi | api-tasarimi.md |
| Sayfa 11 | Yazılı test senaryoları | test-dokumantasyonu.md ve tests/api.test.js |
| Sayfa 11 | Kullanım kılavuzu | kullanim-kilavuzu.md |

## Değerlendirme Başlıkları

Yönergedeki dağılım: CRUD 30, routing 15, Logger 15, kod kalitesi 15, temel dokümantasyon 15, Postman testleri 10; toplam 100 puan. Bu tablo özelliklerin kanıtlarını gösterir, bir puan garantisi değildir.

Görevler bellekte tutulur; yönergede veritabanı veya kalıcı saklama zorunluluğu belirtilmemiştir. Görev atamasının otomatik olması kararlaştırılmadı; atama istemcinin gönderdiği sorumlu kişiyle yapılır.
