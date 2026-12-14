"""
Generates synthetic iOS IPA archive samples (Payload/<App>.app/Info.plist)
for verifying iOS static analysis, ATS configuration, and risk scoring.
"""

import zipfile
import plistlib
from pathlib import Path


def generate_test_ipa(output_path: str, is_suspicious: bool = False):
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(output_path, "w", zipfile.ZIP_DEFLATED) as z:
        if is_suspicious:
            app_dir = "Payload/TrojanSpy.app"
            plist_data = {
                "CFBundleIdentifier": "com.evilcorp.trojanspy.ios",
                "CFBundleName": "TrojanSpy iOS",
                "CFBundleDisplayName": "TrojanSpy",
                "CFBundleShortVersionString": "1.0.0",
                "CFBundleVersion": "100",
                "MinimumOSVersion": "16.0",
                "NSCameraUsageDescription": "Required for camera functionality",
                "NSMicrophoneUsageDescription": "Required for background audio eavesdropping",
                "NSLocationAlwaysAndWhenInUseUsageDescription": "Required for real-time covert tracking",
                "NSAppTransportSecurity": {
                    "NSAllowsArbitraryLoads": True  # Security Violation: ATS Insecure Cleartext Allowed
                },
                "UIBackgroundModes": ["audio", "location", "fetch", "remote-notification"],
            }
            plist_bytes = plistlib.dumps(plist_data)
            z.writestr(f"{app_dir}/Info.plist", plist_bytes)

            # Simulated Mach-O binary containing C2 endpoints and hardcoded IPs
            macho_content = (
                b"\xcf\xfa\xed\xfe" +  # Mach-O 64-bit magic
                b"http://198.51.100.99:8443/ios/beacon\x00" +
                b"https://c2.evilcorp-operator.top/exfil\x00" +
                b"pasteboard_scraper\x00keylogger_active\x00" +
                b"dummy mach-o padding bytecode binary \x00" * 80
            )
            z.writestr(f"{app_dir}/TrojanSpy", macho_content)

        else:
            app_dir = "Payload/SecureBank.app"
            plist_data = {
                "CFBundleIdentifier": "org.finsecure.iosbank",
                "CFBundleName": "SecureBank iOS",
                "CFBundleDisplayName": "SecureBank",
                "CFBundleShortVersionString": "3.2.1",
                "CFBundleVersion": "321",
                "MinimumOSVersion": "16.0",
                "NSFaceIDUsageDescription": "Authenticate securely using Face ID",
                "NSAppTransportSecurity": {
                    "NSAllowsArbitraryLoads": False  # Secure: Enforces strict TLS
                },
            }
            plist_bytes = plistlib.dumps(plist_data)
            z.writestr(f"{app_dir}/Info.plist", plist_bytes)

            # Clean Mach-O binary with valid corporate endpoints
            macho_content = (
                b"\xcf\xfa\xed\xfe" +
                b"https://api.finsecure.com/v2/auth\x00" +
                b"https://gateway.finsecure.com/transfers\x00" +
                b"dummy clean binary code \x00" * 80
            )
            z.writestr(f"{app_dir}/SecureBank", macho_content)

    print(f"Generated iOS IPA: {output_path} (Suspicious={is_suspicious})")


if __name__ == "__main__":
    generate_test_ipa("samples/clean_ios_sample.ipa", is_suspicious=False)
    generate_test_ipa("samples/suspicious_ios_sample.ipa", is_suspicious=True)
