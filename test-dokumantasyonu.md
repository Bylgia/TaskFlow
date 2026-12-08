# Test Senaryoları ve Sonuçları

## Doğrulanan son sürüm

8 Aralık 2026 tarihinde gerçek HTTP istekleriyle çalışan **48 Node.js testi geçti**. Postman koleksiyonu ayrıca resmî Newman çalıştırıcısıyla çalıştırıldı: **31 istek, 48 başarılı kontrol, 0 hata**. Newman sonucu [JSON raporunda](test-sonuclari/postman-sonuc.json) bulunur. Bu sonuç Postman masaüstü arayüzünde çalıştırılmış bir koleksiyon sonucu değildir; aynı koleksiyonun Newman ile yürütülmesidir.

## Otomatik HTTP testleri

Proje klasöründe çalıştırın:

```powershell
npm test
```

[Test dosyası](tests/api.test.js), her test için bağımsız uygulama ve geçici port kullanır. Çalışan normal sunucunun görevlerini değiştirmez. Başarı ölçütü, 48 testin tamamının geçmesi ve başarısız test sayısının sıfır olmasıdır.

| Senaryo | Beklenen sonuç |
| --- | --- |
| Geçerli görev oluşturma | 201; kimlik, tarihler ve varsayılan durum/sorumlu üretilir |
| Durum ve sorumlu göndererek oluşturma | Geçerli değerler korunur, metin kenarlarındaki boşluklar temizlenir |
| Listeleme ve kimlikle detay | 200; doğru görev ve alanları döner |
| Kısmi güncelleme | Yalnızca gönderilen alanlar değişir, kimlik ve oluşturulma tarihi korunur |
| Atamayı kaldırma | `assignee: null` kabul edilir |
| Görev silme ve yeniden sorgulama | Önce 200, ardından 404; silinen kimlik aynı çalışmada tekrar verilmez |
| Eksik, boş veya yanlış türde alan | 400 ve açıklayıcı JSON mesajı |
| Yanlış öncelik/durum, bilinmeyen veya salt okunur alan | 400; kayıt değiştirilmez |
| Boş PATCH veya geçersiz güncelleme | 400; önceki görev alanları korunur |
| Hatalı JSON ve aşırı büyük gövde | Sırasıyla 400 ve 413 |
| Geçersiz görev numarası / bulunamayan görev | Sırasıyla 400 ve 404 |
| Durum, öncelik ve sorumlu filtrelerini birleştirme | Bütün koşulları sağlayan görevler döner |
| Başlık ve açıklamada Türkçe metin arama | Büyük/küçük harf farkı gözetmeden eşleşir |
| Kişinin görevlerini listeleme | Yalnızca ilgili kişinin görevleri döner |
| Arama ve sorumlu yollarının kimlik yolundan ayrılması | Sabit yollar doğru işlenir |
| Sıralama | Seçilen alan ve yönde sonuç döner; saklanan görev sırası bozulmaz |
| Sayfalama | `data` ve doğru `pagination` bilgileri döner |
| Hatalı sorgu parametreleri | Boş, tekrarlı, bilinmeyen, geçersiz veya sınırı aşan değerlerde 400 |
| Boş sistem raporları | Sayılar ve tamamlanma oranı sıfırdır |
| Oluşturma, güncelleme ve silme sonrası raporlar | Güncel görev listesiyle tutarlı sayılar döner |
| Logger | Metot, tam istek yolu ve zaman kaydedilir; sonraki middleware çağrılır |

## Postman koleksiyonu

[Koleksiyonu](postman/TaskFlow.postman_collection.json) Postman'a içe aktarın. `baseUrl` varsayılan olarak `http://localhost:3000` değerindedir. Sunucu çalışırken klasörleri verilen sırada yürütün. `taskId`, oluşturma yanıtından otomatik alınır; rapor beklentileri güncel listeden hesaplanır.

Koleksiyon temel CRUD, gelişmiş sorgular, olumsuz doğrulama durumları, raporlar ve silme sonrası kontrol olmak üzere beş klasör içerir. İstekler test görevi oluşturur ve günceller. Ana test görevi sonunda silinir; iki yardımcı örnek görev bellekte kalır. Bu nedenle koleksiyonu test amacıyla açılan ayrı sunucuda çalıştırmak uygundur.

Newman ile çalıştırmak için önce sunucuyu başlatın; ayrı terminalde aşağıdaki komutu kullanın. İlk kullanımda npm, Newman paketini indirir; proje bağımlılıklarına eklemez.

```powershell
npx --yes newman run postman/TaskFlow.postman_collection.json --reporters 'cli,json' --reporter-json-export test-sonuclari/postman-sonuc.json
```

Kaydedilen son rapor, normal çalışma sunucusundan ayrı olarak 3001 portunda alındı. Başka port için komuta `--env-var baseUrl=http://localhost:3001` eklenebilir. Tekrarlı çalıştırmalarda kimlikler ve toplam görev sayıları değişebilir; kontroller bu değerlere sabitlenmemiştir.

## Manuel test ekran görüntüleri

Aşağıdaki görüntüler, Sude'nin önceki temel CRUD ve doğrulama aşamalarında Postman'da aldığı sonuçları gösterir. Son sürümde eklenen tarih alanları bu eski görüntülerde bulunmayabilir. Son sürümün genişletilmiş davranışı yukarıdaki otomatik testlerle ve Newman raporuyla doğrulanmıştır.

| İşlem | Beklenen HTTP sonucu | Kanıt |
| --- | --- | --- |
| Görev oluşturma | 201 | [Görüntü](test-ekran-goruntuleri/gorev-ekleme.png) |
| Görev listeleme | 200 | [Görüntü](test-ekran-goruntuleri/gorev-listeleme.png) |
| Görev detayı | 200 | [Görüntü](test-ekran-goruntuleri/gorev-detaylari.png) |
| Görev güncelleme | 200 | [Görüntü](test-ekran-goruntuleri/gorev-guncelleme.png) |
| Görev silme | 200 | [Görüntü](test-ekran-goruntuleri/gorev-silme.png) |
| Boş başlık | 400 | [Görüntü](test-ekran-goruntuleri/validation-bos-baslik.png) |
| Boş açıklama | 400 | [Görüntü](test-ekran-goruntuleri/validation-bos-aciklama.png) |
| Geçersiz öncelik | 400 | [Görüntü](test-ekran-goruntuleri/validation-gecersiz-oncelik.png) |
| Geçersiz sorumlu türü | 400 | [Görüntü](test-ekran-goruntuleri/validation-gecersiz-sorumlu.png) |
| Geçersiz durum | 400 | [Görüntü](test-ekran-goruntuleri/validation-gecersiz-durum.png) |
| Geçerli görev | 201 | [Görüntü](test-ekran-goruntuleri/validation-gecerli-gorev.png) |
| Geçersiz PATCH önceliği | 400 | [Görüntü](test-ekran-goruntuleri/validation-patch-gecersiz-oncelik.png) |
| Geçerli PATCH önceliği | 200 | [Görüntü](test-ekran-goruntuleri/validation-patch-gecerli.png) |

## Test sınırları

Bu kontroller eğitim projesindeki işlevsel davranışı doğrular. Yük testi veya üretim güvenliği denetimi yapılmadı. Görevler bellektedir; sunucu yeniden başlatıldığında silinir. Veritabanı ve kullanıcı kimlik doğrulaması projenin mevcut kapsamında değildir.
