# API Tasarımı

Temel adres: [http://localhost:3000](http://localhost:3000). İstek gövdeleri için `Content-Type: application/json` kullanılır. Başarı ve hata yanıtları JSON biçimindedir.

## Endpoint Listesi

| Metot | Adres | İşlem | Başarılı durum |
| --- | --- | --- | --- |
| GET | / | Servis mesajı | 200 |
| POST | /tasks | Görev oluşturma | 201 |
| GET | /tasks | Listeleme, filtreleme, arama, sayfalama ve sıralama | 200 |
| GET | /tasks/search?keyword=backend | Başlık/açıklamada arama | 200 |
| GET | /tasks/assignee/Emirhan | Kişinin görevlerini listeleme | 200 |
| GET | /tasks/:id | Görev detayı | 200 |
| PATCH | /tasks/:id | Gönderilen alanları güncelleme | 200 |
| DELETE | /tasks/:id | Görev silme | 200 |
| GET | /reports/completed | Tamamlanan görev sayısı | 200 |
| GET | /reports/pending | Bekleyen görev sayısı | 200 |
| GET | /reports/summary | Genel sistem özeti | 200 |

## POST /tasks

Zorunlu alanlar: title, description, priority. İsteğe bağlı alanlar: assignee, status. Varsayılanlar: assignee null, status pending.

İstek:

```http
POST /tasks
Content-Type: application/json
```
```json
{
  "title": "Sürüm notlarını hazırla",
  "description": "Yeni sürümdeki değişiklikleri yaz.",
  "priority": "high"
}
```

Örnek 201 Created yanıtı; tarihler sunucu tarafından üretilir:

```json
{
  "id": 1,
  "title": "Sürüm notlarını hazırla",
  "description": "Yeni sürümdeki değişiklikleri yaz.",
  "priority": "high",
  "assignee": null,
  "status": "pending",
  "createdAt": "2026-12-08T12:00:00.000Z",
  "updatedAt": "2026-12-08T12:00:00.000Z"
}
```

## GET /tasks

Parametre olmadan görevler numara sırasıyla bir JSON listesi olarak döner. Boş depoda yanıt `[]` olur.

```http
GET /tasks
```
```json
[
  {
    "id": 1,
    "title": "Sürüm notlarını hazırla",
    "description": "Yeni sürümdeki değişiklikleri yaz.",
    "priority": "high",
    "assignee": null,
    "status": "pending",
    "createdAt": "2026-12-08T12:00:00.000Z",
    "updatedAt": "2026-12-08T12:00:00.000Z"
  }
]
```

### Filtreler ve Arama

| Parametre | Geçerli değer / anlam | Örnek |
| --- | --- | --- |
| status | pending, in_progress, completed | /tasks?status=completed |
| priority | low, medium, high | /tasks?priority=high |
| assignee | Sorumlu kişinin adı; büyük/küçük harf duyarsız | /tasks?assignee=Emirhan |
| keyword | Başlık veya açıklama içinde aranan metin | /tasks?keyword=backend |
| sort | id, title, priority, status, createdAt, updatedAt | /tasks?sort=createdAt |
| page | Pozitif tam sayı | /tasks?page=1 |
| limit | 1–100 arası tam sayı | /tasks?page=1&limit=10 |

Filtreler birlikte kullanılır ve bütün koşulların sağlanması gerekir:

```http
GET /tasks?status=in_progress&priority=high&assignee=Emirhan
```

Eşleşme yoksa 200 ve boş liste döner. Kişi ve metin aramasında Türkçe büyük/küçük harf dönüşümü kullanılır. Parametreler boş bırakılamaz, tekrarlanamaz veya bilinmeyen adlarla gönderilemez; bu durumlarda 400 döner. Sorumlu adı içindeki boşluk ve özel karakterler URL kodlamasıyla gönderilmelidir.

### Sayfalama

page veya limit gönderildiğinde yanıt `data` ve `pagination` alanlarına dönüşür. Bu parametreler yoksa yukarıdaki liste biçimi korunur. Varsayılan sayfa 1, varsayılan limit 10'dur. total, filtreler ve arama uygulandıktan sonraki kayıt sayısıdır.

```http
GET /tasks?status=pending&page=1&limit=1
```
```json
{
  "data": [
    {
      "id": 1,
      "title": "Sürüm notlarını hazırla",
      "description": "Yeni sürümdeki değişiklikleri yaz.",
      "priority": "high",
      "assignee": null,
      "status": "pending",
      "createdAt": "2026-12-08T12:00:00.000Z",
      "updatedAt": "2026-12-08T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 1,
    "total": 1,
    "totalPages": 1
  }
}
```

Aralığın dışındaki bir sayfada data boş döner; total değişmez. Hiç eşleşme yoksa total ve totalPages sıfırdır. Sıfır, negatif, ondalıklı, güvenli tam sayı sınırını aşan veya harf içeren sayfalama değerleri 400 ile reddedilir.

### Sıralama

`sort=createdAt` eskiden yeniye, `sort=-createdAt` yeniden eskiye sıralar. Diğer alanlarda da baştaki eksi işareti azalan sıralamayı seçer. Öncelik sırası low → medium → high; durum sırası pending → in_progress → completed şeklindedir. Eşit değerlerde id aynı yönde ikinci anahtardır.

```http
GET /tasks?sort=-createdAt&page=1&limit=10
```

## GET /tasks/search

keyword zorunludur. Başlık ve açıklamada kısmi metin eşleşmesi aranır. Diğer listeleme parametreleri de kullanılabilir.

```http
GET /tasks/search?keyword=backend&priority=high
```

Yanıt, GET /tasks ile aynı liste veya sayfalama biçimindedir. Arama kelimesi eksikse 400; eşleşme yoksa 200 ve boş sonuç döner. Bu rota, görev numarası rotasından önce tanımlanmıştır.

## GET /tasks/assignee/:assignee

```http
GET /tasks/assignee/Emirhan?status=in_progress
```

Adı eşleşen kişinin görevlerini döndürür; atanmamış görevleri içermez. Sorumlu adında büyük/küçük harf duyarsız eşleşme yapılır. Diğer filtreler ve sayfalama uygulanabilir. İsim eşleşmezse 200 ve boş sonuç döner.

## GET /tasks/:id

```http
GET /tasks/1
```

200 yanıtı, yukarıdaki tek görev nesnesidir. Numara pozitif ve güvenli bir tam sayı olmalıdır; geçersiz biçimde 400, geçerli fakat bulunamayan numarada 404 döner.

```json
{
  "message": "Görev bulunamadı."
}
```

## PATCH /tasks/:id

En az bir düzenlenebilir alan gönderilir. Gönderilmeyen alanlar korunur; id ve tarihler doğrudan değiştirilemez.

```http
PATCH /tasks/1
Content-Type: application/json
```
```json
{
  "priority": "low",
  "assignee": "Emirhan",
  "status": "in_progress"
}
```

Örnek 200 yanıtı:

```json
{
  "id": 1,
  "title": "Sürüm notlarını hazırla",
  "description": "Yeni sürümdeki değişiklikleri yaz.",
  "priority": "low",
  "assignee": "Emirhan",
  "status": "in_progress",
  "createdAt": "2026-12-08T12:00:00.000Z",
  "updatedAt": "2026-12-08T12:05:00.000Z"
}
```

Atamayı kaldırma:

```json
{
  "assignee": null
}
```

Boş güncelleme gövdesi, bilinmeyen alan veya herhangi bir geçersiz değer 400 döndürür. Doğrulama görev değişmeden önce yapılır.

## DELETE /tasks/:id

```http
DELETE /tasks/1
```
```json
{
  "message": "Görev silindi."
}
```

Başarı durumu 200'dür. Görev silindikten sonra detay isteği 404 döndürür. Aynı numarayı tekrar silme isteği de 404 döndürür.

## Raporlama

### GET /reports/completed

```json
{
  "status": "completed",
  "count": 1
}
```

### GET /reports/pending

```json
{
  "status": "pending",
  "count": 1
}
```

pending yalnızca bekliyor durumunu sayar; in_progress ayrı bir durumdur.

### GET /reports/summary

İki örnek kayıt için yanıt:

```json
{
  "total": 2,
  "pending": 1,
  "in_progress": 0,
  "completed": 1,
  "unassigned": 1,
  "completionRate": 50,
  "byPriority": {
    "low": 1,
    "medium": 0,
    "high": 1
  },
  "byAssignee": [
    {
      "assignee": null,
      "count": 1
    },
    {
      "assignee": "Emirhan",
      "count": 1
    }
  ]
}
```

Raporlar görev rotalarıyla aynı güncel veriyi kullanır. completionRate yüzde cinsindedir ve iki ondalığa kadar yuvarlanır. Boş depoda bütün sayılar ve completionRate sıfır, byAssignee boş listedir. İsim dağılımında saklanan sorumlu adları gruplanır.

## Hata Yanıtları

| Durum | Kullanım |
| --- | --- |
| 400 | Geçersiz alan, sorgu parametresi, numara, eksik veri veya bozuk JSON |
| 404 | Bulunamayan görev veya endpoint |
| 413 | 100 KB gövde sınırının aşılması |
| 415 | Desteklenmeyen JSON karakter kodlaması |
| 500 | Beklenmeyen sunucu hatası |

```json
{
  "message": "Öncelik low, medium veya high olmalıdır."
}
```

## Temel Mimari

İstek → Logger → JSON okuma → ilgili rota → gerekiyorsa validation → görev deposu/sorgu işlemi → JSON yanıtı.

Logger, hatalı istekler dahil gelen isteklerin metot, originalUrl ve UTC zamanını terminale yazar. Beklenmeyen hatalar ortak hata işleyicisinde ele alınır. Görev deposu uygulama belleğindedir; yeniden başlatmada sıfırlanır.
