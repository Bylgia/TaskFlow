# API Tasarımı

## Görev Endpointleri

| Metot | Adres | İşlem |
| --- | --- | --- |
| POST | /tasks | Yeni görev oluşturur |
| GET | /tasks | Bütün görevleri listeler |
| GET | /tasks/:id | Bir görevin detayını getirir |
| PATCH | /tasks/:id | Bir görevin belirtilen alanlarını günceller |
| DELETE | /tasks/:id | Bir görevi siler |

## Temel Mimari

- Backend, Node.js ve Express kullanılarak geliştirilecektir.
- Görev işlemleri, /tasks adresi altındaki rotalarda yürütülecektir.
- Logger middleware, her API isteğinin metodunu, adresini ve zaman damgasını kaydedecektir.
- API, veri içeren yanıtlarını JSON biçiminde döndürecektir.
