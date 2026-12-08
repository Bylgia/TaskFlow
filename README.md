# TaskFlow

TaskFlow, yazılım ekibindeki görevlerin sorumlusunu, önceliğini ve durumunu takip eden Node.js ve Express tabanlı bir REST API'dir.

Görev oluşturma, listeleme, detay, kısmi güncelleme ve silme işlemlerinin yanında durum/öncelik filtresi, metin araması, kişiye göre listeleme, sayfalama, sıralama, veri doğrulama ve raporlama sunar.

## Gereksinimler

- Node.js 22 veya daha yeni bir sürüm ve npm
- Manuel API testleri için Postman masaüstü uygulaması

Geliştirme ve otomatik testler Node.js v22.15.1 ve npm 10.9.2 ile yapıldı.

## Kurulum

1. [GitHub deposunda](https://github.com/Bylgia/TaskFlow) **Code → Download ZIP** ile projeyi indirin.
2. ZIP dosyasını çıkarıp proje klasörünü VS Code ile açın.
3. Terminalin `package.json` dosyasının bulunduğu klasörde olduğundan emin olun.
4. Bağımlılıkları kurun:

```powershell
npm install
```

Git kullananlar projeyi aşağıdaki komutla da indirebilir:

```powershell
git clone https://github.com/Bylgia/TaskFlow.git
cd TaskFlow
npm install
```

## Çalıştırma

```powershell
npm start
```

Ana adres: [http://localhost:3000](http://localhost:3000)
Görev listesi: [http://localhost:3000/tasks](http://localhost:3000/tasks)

Sunucuyu durdurmak için terminalde **Ctrl + C** tuşlarına basın. Başka port kullanmak için PowerShell'de:

```powershell
$env:PORT = "3001"
npm start
```

Yeni terminalde varsayılan port 3000'dir. API ayrı bir kullanıcı arayüzü yerine HTTP istekleri ve JSON yanıtlarıyla kullanılır.

## Hızlı deneme

Postman'da **POST** [http://localhost:3000/tasks](http://localhost:3000/tasks) isteği oluşturun. **Body → raw → JSON** içine şunu yazıp **Send** düğmesine basın:

```json
{
  "title": "Sürüm notlarını hazırla",
  "description": "Yeni sürümdeki değişiklikleri yaz.",
  "priority": "high"
}
```

Başarıda **201 Created** ve görevin sunucu tarafından verilen numarası döner. Ardından **GET** [http://localhost:3000/tasks/1](http://localhost:3000/tasks/1) ile ilk görevi görüntüleyebilirsiniz.

## Testler

```powershell
npm test
```

Bu komut, Node.js'in yerleşik test çalıştırıcısıyla gerçek HTTP istekleri kullanan 48 testi çalıştırır. Testler kendi geçici portlarında çalışır ve uygulamadaki kullanıcı verilerini kullanmaz.

[Postman koleksiyonunu](postman/TaskFlow.postman_collection.json) **Import → Files** ile içe aktarın. Koleksiyondaki `baseUrl` değişkeni varsayılan olarak `http://localhost:3000` değerindedir. Sunucu çalışırken koleksiyonun **Run collection** seçeneğiyle CRUD, gelişmiş sorgular, doğrulama ve raporları sırayla test edebilirsiniz. Koleksiyon test amacıyla görev oluşturur, günceller ve oluşturduğu ana görevi siler.

## Veri saklama ve çalışma kuralları

- Görevler bellekte tutulur. Sunucu durduğunda veriler kaybolur; yeniden başlatıldığında boş liste ve 1'den başlayan numara sayacı oluşur.
- Görev numarası bir sunucu çalışması boyunca benzersizdir, değiştirilmez ve silinen numara aynı çalışma içinde yeniden kullanılmaz.
- Görev atanmamış olabilir: `assignee: null`. Otomatik atama yapılmaz.
- Varsayılan durum `pending`, varsayılan sorumlu `null` değeridir. Geçerli bir durum veya sorumlu gönderilirse oluşturma sırasında saklanır.
- Kimlik doğrulama ve veritabanı bu eğitim projesinin kapsamına alınmamıştır.

## Proje yapısı

```text
src/
  app.js
  server.js
  constants.js
  data/taskStore.js
  routes/taskRoutes.js
  routes/reportRoutes.js
  services/taskQuery.js
  middlewares/logger.js
  middlewares/validateTask.js
  middlewares/errorHandler.js
  utils/httpError.js
tests/api.test.js
postman/TaskFlow.postman_collection.json
test-ekran-goruntuleri/
```

## Proje belgeleri

- [Proje Tanıtımı](proje-tanitimi.md)
- [Görev Veri Modeli](veri-modeli.md)
- [API Tasarımı ve Örnekler](api-tasarimi.md)
- [Kullanım Kılavuzu](kullanim-kilavuzu.md)
- [Test Senaryoları ve Sonuçları](test-dokumantasyonu.md)
- [Yönerge Kapsam Kontrolü](gereksinim-kontrolu.md)
- [Postman Test Ekran Görüntüleri](test-ekran-goruntuleri/)
