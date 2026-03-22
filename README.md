# MaintX - Industrial Maintenance & Maritime ERP Suite

Bu proje, denizcilik ve endüstriyel bakım yönetim sistemleri (PMS) için tasarlanmış kapsamlı, mobil ve web uyumlu bir **React Native (Expo Router)** uygulamasıdır. Gelişmiş durum yönetimi (Zustand) ve platformlar arası UI/UX (Gesture Handler root entegrasyonları) stabilizasyonları ile geliştirilmiştir.

## 🚀 Proje Geliştirme Özeti ve Öne Çıkan Özellikler

Uygulamanın mimarisi modüler bir yaklaşımla, ölçeklenebilir ve stabil bir şekilde iki ana aşamada (Module 1 & Module 2) tamamlanmıştır:

### 🛠️ Modül 1: Akıllı Bakım & İş Emri Yönetimi (Smart Maintenance)
Bu modül, makine çalışma saatlerini okuma ve otomatik iş emirleri oluşturma süreçlerini yönetir.
- **Makine Sayacı (Machine Counters) Validasyonu**: Kullanıcının girdiği saat verileri, bir önceki sayaç verilerinden küçük olamayacak şekilde valide edilir. 
- **Platform Bağımsız QR Barkod Okuyucu**: `expo-camera` entegrasyonu ile fiziksel barkod okuma sağlanmıştır. Mobil (Kamera) ve Tarayıcı (Simülasyon) senaryoları hatasız ayrıştırılmıştır.
- **Otomatik İş Emri (Job Order) Tetikleyicileri**: Belirli bakım süresi (veya tarihi) geçen makineler sisteme tanımlandığında otomatik iş emirleri üretilir.
- **Hardware Back Interception**: Android "Geri (Back)" tuşu veya Web "Tarayıcı Geri" butonu (`beforeRemove` & `BackHandler`) ile kamera gibi modalların sekmeleri (tabs) bozmadan güvenle kapatılması mimariye işlenmiştir.

### 📦 Modül 2: Envanter & Satın Alma Yönetimi (Inventory & Procurement)
Bu modül, parçaların stok durumunu, kritik stok uyarılarını ve satın alma döngüsünü (Procurement Lifecycle) pürüzsüz bir şekilde işler.
- **Merkezi Durum Yönetimi (Centralized Store)**: `Zustand` kullanılarak `inventoryStore` oluşturulmuştur. Stok sayıları ve Siparişler (Requisitions) prop drilling olmadan global olarak yönetilir.
- **Dinamik Stok Uyarıları (Low Stock Alerts)**: Minimum stok (`minQuantity`) seviyesinin altına inen ürünler arayüzde dinamik olarak "Kritik" (Kırmızı) işaretlenir.
- **Satın Alma Akışı (Procurement Pipeline)**: Kritik ürünler tek tuşla "Satın Alma Talebi"ne dönüştürülür. Siparişler "Taslak -> Onaylandı -> Sipariş Verildi -> Kargoda -> Teslim Alındı" döngüsünden geçer.
- **Stok Otomasyonu**: Sipariş edilen bir ürün "Teslim Alındı" (Delivered) olarak işaretlendiği anda, `Zustand` aksiyonu ile o ürünün miktarı ana stoklara **otomatik senkronize** edilir.

### 🐞 Çözülen Kritik Mimari Sorunlar
1. **Web Touch (Gesture) Sorunu**: React Navigation Tabs ve React Native Web'in bilinen "tıklanmama/donma" problemi, uygulamanın kök (root) dizininin `<GestureHandlerRootView>` ile sarılmasıyla küresel olarak onarılmıştır.
2. **Animasyon Çakışmaları**: Özel form butonlarındaki `Animated.View` scaling özelliklerinin Web tarayıcılarında click event`lerini (onPress) iptal etme (swallow) sorunu saptanmış ve arayüz tepkileri %100 istikrarlı hale getirilmiştir.
3. **Senkronizasyon (Offline Sync) Problemleri**: Modül 2'deki veritabanı yorucu gecikmeler, tamamen in-memory çalışan ve anında UI tepkisi veren temiz bir State metodolojisiyle (Clean UI) yeniden yazılmıştır.

## 💻 Kurulum ve Çalıştırma

Projenin paketlerini yükleyip çalıştırmak için:

```bash
npm install
npx expo start -c
```

- **Web üzerinde test için:** Tarayıcı açıldıktan sonra sayfayı yenileyerek deneyimleyebilirsiniz.
- **Mobil test için (Tavsiye edilen):** Telefonunuzda Expo Go ile konsoldaki QR kodunu okutarak uygulamanın gerçek kamera ve haptic tepkimelerini test edebilirsiniz.

---
*Geliştirme notu: Mimari; modern bir SaaS ERP örneği olarak hızlı tepki veren (instant feedback) yetenekler etrafında, Expo'nun getirdiği en güncel Navigation prensipleri (expo-router) kullanılarak kurgulanmıştır.*
