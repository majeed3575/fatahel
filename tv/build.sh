#!/bin/bash
# يبني fatahel-tv.apk. يحتاج من أوبونتو: aapt apksigner zipalign dalvik-exchange libandroid-23-java android-framework-res، وجافا 11 أو أحدث
set -euo pipefail
cd "$(dirname "$0")"; GAME=${1:-../game}; JAR=/usr/lib/android-sdk/platforms/android-23/android.jar; RES=/usr/share/android-framework-res/framework-res.apk
# رقم التطبيق يزيد بس إذا تغيّر التطبيق نفسه (مو الأسئلة)، ورابط التحديثات لازم https
APP=$(cat app-version.txt); URL=$(cat update-url.txt); VER=$(grep -oE 'GAME_VERSION = [0-9]+' "$GAME/version.js" | grep -oE '[0-9]+')
# ملف فاضي = تطبيق بدون تحديث تلقائي. الرابط المثال مرفوض، لأن OWNER/REPO ممكن يكون مستودع حقيقي لشخص ثاني
[[ -z "$URL" || ( "$URL" == https://*/ && "$URL" != *OWNER* ) ]] || { echo "update-url.txt: حط رابط مستودعك (يبدأ بـhttps وينتهي بـ/) أو خله فاضي"; exit 1; }
[ -n "$URL" ] || echo "تنبيه: هذا التطبيق بدون تحديث تلقائي (update-url.txt فاضي)"
node tools/check.js "$GAME"
rm -rf build; mkdir -p build/{gen,classes,dex,res/values}
echo "<resources><string name=\"update_url\" translatable=\"false\">$URL</string><integer name=\"game_version\">$VER</integer><integer name=\"app_version\">$APP</integer></resources>" > build/res/values/build.xml
python3 tools/assets.py "$GAME" build/assets fonts; cp -r licenses build/assets/licenses
aapt package -f -m -J build/gen -M AndroidManifest.xml -S build/res -S res --auto-add-overlay --version-code "$APP" --version-name "1.$APP" -I "$RES"
javac -nowarn --release 8 -encoding UTF-8 -Xlint:-options -cp "$JAR" -d build/classes build/gen/com/fatahel/game/R.java src/com/fatahel/game/*.java
dalvik-exchange --dex --min-sdk-version=21 --output=build/dex/classes.dex build/classes
aapt package -f -0 arsc -M AndroidManifest.xml -S build/res -S res --auto-add-overlay --version-code "$APP" --version-name "1.$APP" -A build/assets -I "$RES" -F build/raw.apk
(cd build/dex && zip -q ../raw.apk classes.dex)
zipalign -f -p 4 build/raw.apk build/aligned.apk
# مفتاح التوقيع: نفسه لازم ينستخدم في كل تحديث، وإلا التلفزيون يرفض يركّب النسخة الجديدة فوق القديمة
if [ ! -f signing/fatahel.p12 ]; then mkdir -p signing; (umask 077; head -c 24 /dev/urandom | base64 | tr -d '/+=' > signing/password.txt)
  keytool -genkeypair -keystore signing/fatahel.p12 -storetype PKCS12 -storepass:file signing/password.txt -alias fatahel -keyalg RSA -keysize 2048 -sigalg SHA256withRSA -validity 10950 -dname "CN=Fatahel"; fi
apksigner sign --ks signing/fatahel.p12 --ks-type PKCS12 --ks-key-alias fatahel --ks-pass file:signing/password.txt --min-sdk-version 21 --out fatahel-tv.apk build/aligned.apk
rm -f fatahel-tv.apk.idsig; apksigner verify --verbose --min-sdk-version 21 fatahel-tv.apk | head -5; ls -l fatahel-tv.apk
