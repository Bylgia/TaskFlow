# TaskFlow

## Proje Senaryosu

Bir yazılım ekibi yeni sürümü test ederken birden fazla hata buluyor. Hangi hatanın önce giderilmesi gerektiği ve düzeltmeyi kimin üstlendiği net olmayınca ekip sürüme hazırlıkta zorlanıyor.

## Projenin Amacı

TaskFlow’un amacı, yazılım ekibindeki görevlerin sorumlusunu, önceliğini ve ilerleme durumunu takip ederek işlerin düzenli yürütülmesini sağlamak ve sorumluluk karışıklığını azaltmaktır.

## Sistem Özeti

TaskFlow, Node.js ve Express ile geliştirilen bir REST API'dir. Ekip, her hata veya çalışma için bir görev oluşturabilir; açıklama, öncelik, sorumlu kişi ve durum bilgilerini aynı kayıt üzerinde takip edebilir. Örneğin bir sürüm hatası yüksek öncelikle kaydedilip bir geliştiriciye atanabilir; çalışma başladığında görev durumu güncellenebilir.

Her görevin sunucunun verdiği bir numarası vardır. Başlık değişse de bu numara değişmez. Görev oluşturulurken sorumlu atanması zorunlu değildir; ekip görüşüp sonradan atama yapabilir. Başlangıç durumu bekliyor, başlangıç sorumlusu atanmamış değeridir. İstenirse oluşturma sırasında geçerli bir sorumlu ve durum da gönderilebilir.

## Temel Sistem Özellikleri

- Görev oluşturma, listeleme, detayını görüntüleme, güncelleme ve silme.
- Görevleri geliştiricilere atama ve mevcut atamayı kaldırabilme.
- Düşük, orta ve yüksek öncelikleri takip etme.
- Bekliyor, devam ediyor ve tamamlandı durumlarını takip etme.
- Her API isteğinin metodunu, adresini ve zamanını Logger ile terminale kaydetme.
- CRUD işlemlerini Postman üzerinden test etme ve görüntülerini saklama.

## İsteğe Bağlı Olarak Eklenen Özellikler

- Durum, öncelik ve sorumluya göre birlikte kullanılabilen filtreler.
- Başlık ve açıklamada metin araması; kişiye göre ayrı listeleme adresi.
- Sayfa ve kayıt sayısı üzerinden sayfalama.
- Tarih, öncelik, durum, başlık ve numaraya göre sıralama.
- Oluşturma ve güncellemede veri doğrulama; geçersiz veride açıklayıcı hata yanıtı.
- Tamamlanan/bekleyen görev sayıları ve genel sistem özeti.
- API örnekleri, yazılı test senaryoları, kullanım kılavuzu ve çalıştırılabilir Postman koleksiyonu.

## Veri ve Teknik Yapı

İstekler Express rotalarıyla karşılanır. Görev rotaları ve rapor rotaları aynı görev deposunu kullanır; böylece raporlar güncellenmiş veriyi gösterir. Geçersiz istekler görev değiştirilmeden reddedilir. Veri içeren yanıtlar ve hata yanıtları JSON biçimindedir.

Görevler uygulamanın belleğinde saklanır. Sunucu yeniden başlatıldığında kayıtlar sıfırlanır. Bu davranış kurulum ve kullanım belgelerinde açıklanmıştır. Veri erişimi ayrı bir dosyada tutulduğundan, daha sonra kalıcı depolama eklemek mümkündür.

## Teslim

Kaynak kod, paket tanımları, proje belgeleri ve Postman ekran görüntüleri [tek bir public GitHub deposunda](https://github.com/Bylgia/TaskFlow) birlikte sunulur. İsteğe bağlı ekler, yönergenin zorunlu bölümünden ayrı olarak belgelenmiştir.
