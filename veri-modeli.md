# Görev Veri Modeli

| Alan | Veri türü | Açıklama |
| --- | --- | --- |
| id | Pozitif tam sayı | Sunucunun verdiği, değişmeyen görev numarası |
| title | Metin | Boş olmayan görev başlığı |
| description | Metin | Boş olmayan görev açıklaması |
| priority | Metin | low, medium veya high |
| assignee | Metin veya null | Görevi üstlenen geliştirici; atanmamışsa null |
| status | Metin | pending, in_progress veya completed |
| createdAt | ISO 8601 tarih metni | Sunucunun verdiği UTC oluşturma zamanı |
| updatedAt | ISO 8601 tarih metni | Son başarılı güncellemenin UTC zamanı |

## Öncelik ve Durum Değerleri

| Alan | API değeri | Anlamı |
| --- | --- | --- |
| priority | low | Düşük |
| priority | medium | Orta |
| priority | high | Yüksek |
| status | pending | Bekliyor |
| status | in_progress | Devam ediyor |
| status | completed | Tamamlandı |

## Oluşturma Kuralları

POST isteğinde `title`, `description` ve `priority` zorunludur. Sorumlu kişi gönderilmezse `null`, durum gönderilmezse `pending` kullanılır. Gönderilen geçerli sorumlu/durum değerleri saklanır. Metin alanlarının baş ve son boşlukları temizlenir.

`id`, `createdAt` ve `updatedAt` istemciden alınmaz; sunucu tarafından üretilir. Görev numarası aynı sunucu çalışmasında silme sonrasında yeniden kullanılmaz.

## Güncelleme Kuralları

PATCH gövdesinde en az bir düzenlenebilir alan bulunmalıdır: title, description, priority, assignee veya status. Yalnızca gönderilen alanlar değiştirilir; diğerleri korunur. `assignee: null` atamayı kaldırır. Başarılı güncellemede updatedAt yenilenir; createdAt ve id korunur.

## Doğrulama Kuralları

- POST ve PATCH gövdesi bir JSON nesnesi olmalıdır; liste, null ve gövdesiz istek reddedilir.
- Başlık ve açıklama boş olmayan metinler olmalıdır; yalnızca boşluk kabul edilmez.
- Öncelik ve durum, yukarıdaki listelerden biri olmalıdır.
- Sorumlu kişi boş olmayan metin veya null olabilir.
- Bilinmeyen ve sunucunun yönettiği alanların gönderilmesi 400 yanıtıyla reddedilir.
- Geçersiz güncelleme, mevcut görevin herhangi bir alanını değiştirmez.
- Hatalar açıklayıcı bir message alanıyla 400 Bad Request olarak döner.
- Geçerli numaraya sahip fakat bulunamayan görev için 404 Not Found döner.

## Örnek Görev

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

## Saklama

Görev deposu bellektedir. Uygulama yeniden başladığında görevler, numara sayacı ve bunlara bağlı raporlar sıfırlanır. Filtreleme/sıralama işlemleri depodaki asıl dizinin sırasını değiştirmez.
