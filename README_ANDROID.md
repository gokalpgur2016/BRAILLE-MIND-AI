# BRAILLE MIND AI — Yerel Android (Java/XML, Android 7.0+ / API 24+) Derleme Rehberi

Samsung Galaxy Tab E (SM-T560, ViperOS Android 7.1.2 / API 25, WebView 59) cihazında görülen Capacitor WebView 59 ve EGL beyaz ekran hatasını kalıcı olarak çözmek için `android/` klasörü **tamamen yerel Java + XML Android uygulamasına** dönüştürülmüştür.

## Neden Beyaz Ekran Oluşuyordu?
1. **WebView 59 Uyumsuzluğu:** Cihazdaki `com.android.webview 59.0.3071.92` sürümü Chromium 60+ isteyen Capacitor köprüsünü (`E/Capacitor: System WebView is not supported`) ve `<script type="module">` / ES2022 / Tailwind v4 CSS kurallarını desteklemez.
2. **EGL / Yüzey Hatası:** Eski Mali-400 GPU ve Android 7.1.2 üzerinde Chromium WebView donanım hızlandırması `EGL_BAD_ATTRIBUTE` hatasıyla beyaz ekranda kalır.
3. **Çözüm:** `android/` projesi artık WebView veya `https://localhost` kullanmaz; doğrudan Android `View`/`Canvas`, `Camera1` NV21 parlaklık tabanlı hafif CV (`~86 KB` tampon), `TextToSpeech (tr-TR)` ve `PdfDocument` API'leri ile çalışır.

## Android Studio'da APK Oluşturma
1. Android Studio'yu açın ve **Open** seçeneğiyle doğrudan proje içindeki `android` klasörünü seçin (`npx cap sync` çalıştırmanıza gerek yoktur).
2. Gradle senkronizasyonunun tamamlanmasını bekleyin (`minSdk 24` / Android 7.0+, `targetSdk 34`).
3. Üst menüden **Build > Build Bundle(s) / APK(s) > Build APK(s)** seçerek kurulabilir APK üretin.
4. Üretilen `android/app/build/outputs/apk/debug/app-debug.apk` dosyasını cihaza yükleyin.
