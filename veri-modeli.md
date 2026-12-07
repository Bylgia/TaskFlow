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
