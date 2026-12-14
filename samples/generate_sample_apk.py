import zipfile
import os
from pathlib import Path

def generate_test_apk(output_path: str, is_malicious: bool = False):
    """
    Generates a synthetically crafted, structural APK archive with valid
    AndroidManifest.xml, classes.dex, and META-INF certificates for end-to-end testing.
    """
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    
    with zipfile.ZipFile(output_path, "w", zipfile.ZIP_DEFLATED) as z:
        if is_malicious:
            # Craft an APK with dangerous permissions, hardcoded IPs, debug flags, and C2 indicators
            manifest_xml = """<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.evilcorp.trojan.bankbot"
    android:versionCode="2"
    android:versionName="2.0.0">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.READ_SMS" />
    <uses-permission android:name="android.permission.SEND_SMS" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.BIND_ACCESSIBILITY_SERVICE" />
    <application
        android:debuggable="true"
        android:allowBackup="true"
        android:usesCleartextTraffic="true">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>"""
            z.writestr("AndroidManifest.xml", manifest_xml.encode("utf-8"))

            # Bytecode containing DCL, shell exec, hardcoded IPs, and bot strings
            dex_content = (
                b"dex\n035\x00" +
                b"Ldalvik/system/DexClassLoader;\x00" +
                b"Ljava/lang/Runtime;->exec\x00" +
                b"/system/bin/su\x00" +
                b"http://185.220.101.5:4444/c2/beacon\x00" +
                b"https://evil-c2-domain.com/drop\x00" +
                b"startOverlayService\x00sendKeystrokesToC2\x00" +
                b"dummy padding bytecode data \x00" * 100
            )
            z.writestr("classes.dex", dex_content)

            # Debug signature in META-INF
            cert_content = b"0\x82\x02\x40...Android Debug...CN=Android Debug,O=Android,C=US"
            z.writestr("META-INF/CERT.RSA", cert_content)

        else:
            # Clean Benign App
            manifest_xml = """<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="org.finsecure.app"
    android:versionCode="42"
    android:versionName="4.2.0">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <application
        android:debuggable="false"
        android:allowBackup="false"
        android:usesCleartextTraffic="false">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>"""
            z.writestr("AndroidManifest.xml", manifest_xml.encode("utf-8"))

            dex_content = (
                b"dex\n035\x00" +
                b"https://api.finsecure.org/v1/accounts\x00" +
                b"https://auth.finsecure.org/oauth/token\x00" +
                b"clean standard code bytecodes \x00" * 100
            )
            z.writestr("classes.dex", dex_content)

            cert_content = b"0\x82\x03\x10...DigiCert Global CA...CN=FinSecure Production,O=FinSecure Inc"
            z.writestr("META-INF/CERT.RSA", cert_content)

if __name__ == "__main__":
    generate_test_apk("samples/clean_banking_app.apk", is_malicious=False)
    generate_test_apk("samples/malicious_bankbot_sample.apk", is_malicious=True)
    print("Generated sample test APKs in samples/")
