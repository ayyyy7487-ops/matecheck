# MateCheck — حكم ومحلل ومدرب الشطرنج (PWA + Android APK)

تطبيق شطرنج متكامل (Mobile-First) باللغتين العربية (RTL افتراضياً) والإنجليزية (LTR)، يجمع بين التحكيم الذكي، محرك Stockfish الفعلي، اللعب ضد المحرك، الألغاز، الافتتاحيات، القوانين، ساعة المباريات، واستوديو بطاقات المشاركة PNG.

---

## التشغيل المحلي السريع (PWA)
```bash
python -m http.server 8080 -d www
```
ثم افتح المتصفح على `http://localhost:8080`.

---

## بناء حزمة Android APK عبر Capacitor

### المتطلبات
- Node.js 18+
- Android Studio + Android SDK + Java 17

### الخطوات
1. تثبيت الاعتماديات وإضافة منصة Android:
```bash
npm install
npx cap add android
```
2. نسخ إعدادات الشبكة والأذونات (`Stockfish CDN`, `Lichess`, `Chess.com`):
```bash
mkdir -p android/app/src/main/res/xml
cp android-templates/network_security_config.xml android/app/src/main/res/xml/network_security_config.xml
cp android-templates/AndroidManifest.xml android/app/src/main/AndroidManifest.xml
npx cap sync android
```
3. بناء ملف APK للتجربة (Debug APK):
```bash
cd android
./gradlew assembleDebug
```
سيتم إنتاج الملف في:
`android/app/build/outputs/apk/debug/app-debug.apk`

4. بناء نسخة النشر (Release APK):
```bash
cd android
./gradlew assembleRelease
```

### البناء التلقائي عبر GitHub Actions
يحتوي المشروع على ملف `.github/workflows/android-apk.yml` الذي يقوم تلقائياً ببناء ملف `app-debug.apk` ورفعه كـ Artifact جاهز للتحميل عند كل Push أو تشغيل يدوي (`workflow_dispatch`).
