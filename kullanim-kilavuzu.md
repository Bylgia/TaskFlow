# TaskFlow Kullanım Kılavuzu

## 1. Sunucuyu Hazırlama

README'deki kurulumdan sonra proje klasöründe `npm start` çalıştırın. Sunucu açıkken Postman masaüstü uygulamasını açın. Yeni bir HTTP isteğinde metodu ve adresi seçebilirsiniz.

## 2. Görev Oluşturma

Metot POST, adres [http://localhost:3000/tasks](http://localhost:3000/tasks). **Body → raw → JSON** seçin:

```json
{
  "title": "Yeni sürüm hatasını düzelt",
  "description": "Hatanın adımlarını incele ve düzeltmeyi doğrula.",
  "priority": "high"
}
```

**Send** sonrası 201 Created dönmelidir. Dönen id değerini sonraki işlemlerde kullanın. Göndermezseniz sorumlu null, durum pending olur. Sorumlu ve geçerli durum isteğe eklenebilir.

## 3. Görevi Üstlenme ve İlerletme

Örneğin id 1 için metot PATCH, adres [http://localhost:3000/tasks/1](http://localhost:3000/tasks/1):

```json
{
  "assignee": "Emirhan",
  "status": "in_progress"
}
```

Görev başarıyla güncellenince 200 OK döner. Diğer alanları yeniden göndermeniz gerekmez. `{"status":"completed"}` göndererek tamamlandı durumuna geçebilirsiniz.

Atamayı kaldırmak için `{"assignee":null}` gönderin. Boş metin göndermek atamayı kaldırmaz; 400 hatası üretir.

## 4. Görevleri Bulma

Aşağıdaki adreslere GET isteği gönderin:

| İhtiyaç | Yol |
| --- | --- |
| Tüm görevler | /tasks |
| Tek görev | /tasks/1 |
| Bekleyenler | /tasks?status=pending |
| Yüksek öncelikliler | /tasks?priority=high |
| Emirhan'ın görevleri | /tasks/assignee/Emirhan |
| Metin araması | /tasks/search?keyword=backend |
| Birleşik filtre | /tasks?status=in_progress&priority=high |
| Yeni kayıtlar önce | /tasks?sort=-createdAt |
| İlk 10 kayıt | /tasks?page=1&limit=10 |

Yolun başına `http://localhost:3000` ekleyin. GET isteklerinde Body içeriği gönderilmesi gerekmez. Params sekmesiyle query parametrelerini girebilirsiniz.

Sayfalama açıldığında kayıtlar data içinde, sayfa bilgisi pagination içinde bulunur. Normal listelemede doğrudan JSON listesi gelir. Eşleşme bulunmaması boş sonuç döndürür.

## 5. Raporları Görme

GET metodu ile `/reports/completed`, `/reports/pending` veya `/reports/summary` yolunu çağırın. Özet, toplam ve durum sayılarının yanında öncelik dağılımı, sorumlu dağılımı, atanmamış görev sayısı ve tamamlanma yüzdesini gösterir.

## 6. Görev Silme

Silmek istediğiniz id için DELETE `/tasks/1` isteği gönderin. 200 OK ve Görev silindi mesajı döner. Sonrasında aynı görev için GET 404 döndürür. Test verisi dışındaki bir görevi silmeden önce doğru numarayı seçtiğinizi kontrol edin.

## 7. Hata Mesajlarını Okuma

400 yanıtında message alanını okuyup gönderdiğiniz değeri düzeltin. title/description boş olmamalı, priority ve status belgelenen değerlerden seçilmelidir. 404, belirtilen numarada görev bulunmadığı anlamına gelir. 413 durumunda JSON gövdesini küçültün.

Sunucuya bağlanamıyorsanız terminalde sunucunun açık olduğunu ve doğru portu kullandığınızı kontrol edin. Sunucu yeniden başlatıldıysa önceki görev numaraları artık bulunmayabilir.

## 8. Postman Koleksiyonunu Çalıştırma

1. [Koleksiyon dosyasını](postman/TaskFlow.postman_collection.json) indirin veya yerel proje klasöründen bulun.
2. Postman'da **Import → Files** ile içe aktarın.
3. Koleksiyonun Variables bölümünde baseUrl değerini çalışan sunucu adresiyle eşleştirin.
4. Koleksiyonun **Run collection** seçeneğinde bütün istekleri sırayla seçip tek iterasyon çalıştırın.
5. Test Results bölümünde başarılı ve başarısız kontrolleri inceleyin.

Koleksiyon taskId değerini ilk oluşturma yanıtından otomatik alır. Testler örnek görevler oluşturur; son silme adımı koleksiyonun oluşturduğu ana görevi kaldırır. Diğer örnek görevler, rapor ve filtre denemeleri için bellekte kalır. Mevcut veri üzerinde çalıştırıldığında rapor kontrolleri güncel toplamı görev listesinden hesaplar.
