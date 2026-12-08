# Görev Veri Modeli

| Alan | Veri türü | Anlamı |
| --- | --- | --- |
| id | Tam sayı | Görevin değişmeyen, benzersiz numarası |
| title | Metin | Görevin başlığı |
| description | Metin | Görevin açıklaması |
| priority | Metin | Görevin önceliği |
| assignee | Metin veya null | Görevi üstlenen geliştirici |
| status | Metin | Bekliyor, Devam ediyor veya Tamamlandı |

## Öncelik Değerleri

- low: Düşük öncelik
- medium: Orta öncelik
- high: Yüksek öncelik

## Durum Değerleri

- pending: Bekliyor
- in_progress: Devam ediyor
- completed: Tamamlandı

## Doğrulama Kuralları

- POST ve PATCH isteklerinin gövdesi bir JSON nesnesi olmalıdır.
- POST isteklerinde title, description ve priority zorunludur.
- title ve description boş olmayan metinler olmalıdır; yalnızca boşluk kabul edilmez.
- priority yalnızca low, medium veya high olabilir.
- assignee gönderilirse null veya boş olmayan bir metin olmalıdır.
- status gönderilirse pending, in_progress veya completed olmalıdır.
- PATCH isteklerinde yalnızca gönderilen alanlar kontrol edilir.
- Geçersiz veri için açıklayıcı mesajla 400 Bad Request döndürülür.
