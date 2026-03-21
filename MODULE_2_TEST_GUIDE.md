# MODULE 2 TEST GUIDE (Inventory & Procurement)

## FEATURE 1: Görsel & Barkod Arama (Visual / Barcode Search)
- **Test Senaryosu:** `Stok` sekmesine gidin. Arama çubuğuna bir parça numarası (örneğin PN- veya isim) girin. Sonuçların <500ms içinde filtrelendiğini doğrulayın. (Konsolda `searchByText` süresini kontrol edebilirsiniz).
- **Test Senaryosu:** `QR Tara` butonuna tıklayın (Kamera izni isteyecektir). Kamera açıldığında bir örnek barkod okutursanız, tarama sonucu sizi doğrudan o parçanın detay sayfasına yönlendirecektir. (Not: Expo Go'da / cihaz üzerinde test edilmelidir).
- **Test Senaryosu:** `Fotoğrafla Bul` butonuna tıklayın. Görüntü işleme mock edildiği için 500ms sonra rastgele 5 parçalık bir liste gösterecektir.

## FEATURE 2: Kritik Stok Uyarısı & Otomatik Requisition
- **Beklenen Davranış:** Bir parçanın detay sayfasına girin (`Stok` -> listeden bir parçaya basın). "Mevcut Stok" kısmından `-` (Eksi) butonuna basarak stok miktarını azaltın.
- **Tetikleyici:** Stok miktarı, parçanın kritik seviyesinin altına düştüğünde sistem otomatik olarak "Stok kritik seviyenin altına düştü. Otomatik requisition oluşturuluyor." uyarısı verir ve ekranda (KRİTİK) etiketi ile mevcut stok kırmızı olur. Sizi `Talepler` ekranına yönlendirir.
- **Onay Süreci:** `Talepler` sekmesinde `Bekleyen` tabı altında oluşturulan taslakları görebilirsiniz. `Onaya Gönder` diyerek statüsünü değiştirebilir, `CHIEF_ENGINEER` rolündeyseniz `Onayla` veya `Reddet` yapabilirsiniz.

## FEATURE 3: Talep Senkronizasyonu & Kargo Takip
- **Test Senaryosu (Offline Mod):** Cihazın internetini kapatın (veya `NetInfo` mock). İnternet yokken ekranların üst kısmında "Çevrimdışı mod — değişiklikler senkronize edilecek" yazılı sarı bir OfflineBanner çıkacaktır. İnternet bağlı değilken sipariş durumunu ilerlettiğinizde statü `PENDING_SYNC` olarak işaretlenir. İnterneti geri açtığınızda otomatik senkronizasyon tetiklenir ve yeşil onay banner'ı görünür.
- **Test Senaryosu (Procurement Flow):** `Satın Alma` sekmesine gidin. Aktif siparişlerden birine tıklayın. Sipariş Detay sayfasında Sipariş Durumu zaman çizelgesini (Timeline) görebilirsiniz. `Durumu İlerlet` butonuna basarak statüyü ilerletebilirsiniz. Rol bazlı yetkilendirme (örn: onaylanmış siparişi sadece ofis "Sipariş Verildi" yapabilir) kural dışı işlemde hata verecektir. (Rolü test etmek için `constants/roles.ts` dosyasındaki `USER_ROLE` değerini değiştirebilirsiniz).
