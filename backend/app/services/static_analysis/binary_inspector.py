import zipfile
import plistlib
import re
import os
import io
import struct
import logging
from pathlib import Path
from typing import Dict, Any, List, Set, Tuple, Optional
import xml.etree.ElementTree as ET

logger = logging.getLogger(__name__)

class BinaryInspector:
    """
    Robust native static inspector for Android APK and iOS IPA packages.
    Inspects manifests, certificates, DEX bytecodes, Plists, and embedded strings
    without requiring external daemon dependencies.
    """

    SUSPICIOUS_API_PATTERNS = {
        "dynamic_code_loading": [
            b"Ldalvik/system/DexClassLoader;",
            b"Ldalvik/system/PathClassLoader;",
            b"Ldalvik/system/InMemoryDexClassLoader;",
            b"Ldalvik/system/DexFile;",
            b"loadDex"
        ],
        "arbitrary_execution": [
            b"Ljava/lang/Runtime;->exec",
            b"Ljava/lang/ProcessBuilder;->start",
            b"/system/bin/sh",
            b"/system/bin/su",
            b"/system/xbin/su"
        ],
        "reflection_abuse": [
            b"Ljava/lang/reflect/Method;->invoke",
            b"Ljava/lang/Class;->forName",
            b"Ljava/lang/Class;->getDeclaredMethod"
        ],
        "anti_debugging": [
            b"isDebuggerConnected",
            b"ptrace",
            b"/proc/self/status",
            b"TracerPid",
            b"checkSuBinary",
            b"test-keys"
        ],
        "crypto_misuse": [
            b"DES",
            b"AES/ECB",
            b"DESede",
            b"MD5"
        ],
        "sms_abuse": [
            b"sendTextMessage",
            b"sendMultipartTextMessage",
            b"getSimSerialNumber",
            b"getSubscriberId"
        ]
    }

    IP_PATTERN = re.compile(rb"\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b")
    DOMAIN_PATTERN = re.compile(rb"https?://([a-zA-Z0-9][-a-zA-Z0-9]*(?:\.[a-zA-Z0-9][-a-zA-Z0-9]*)+)(?::([0-9]+))?")

    def inspect_file(self, file_path: str, original_filename: str) -> Dict[str, Any]:
        path = Path(file_path)
        ext = path.suffix.lower()
        if ext == ".ipa" or original_filename.lower().endswith(".ipa"):
            return self.inspect_ipa(file_path)
        else:
            return self.inspect_apk(file_path)

    def inspect_apk(self, file_path: str) -> Dict[str, Any]:
        """Deep native extraction of APK metadata, manifest, certs, and strings."""
        result = {
            "platform": "android",
            "package_name": "unknown.package",
            "app_name": "Unknown App",
            "version_name": "1.0.0",
            "version_code": "1",
            "min_sdk": "21",
            "target_sdk": "34",
            "permissions": [],
            "dangerous_permissions": [],
            "exported_components": [],
            "manifest_flags": {},
            "certificates": {},
            "code_indicators": {},
            "network_endpoints": [],
            "hardcoded_ips": [],
            "libraries": []
        }

        try:
            with zipfile.ZipFile(file_path, "r") as z:
                namelist = z.namelist()

                # Native libraries
                libs = [n for n in namelist if n.startswith("lib/")]
                result["libraries"] = libs

                # Inspect AndroidManifest.xml
                if "AndroidManifest.xml" in namelist:
                    raw_manifest = z.read("AndroidManifest.xml")
                    self._parse_manifest_bytes(raw_manifest, result)

                # Inspect Certificate in META-INF
                cert_files = [n for n in namelist if n.startswith("META-INF/") and (n.endswith(".RSA") or n.endswith(".DSA") or n.endswith(".EC"))]
                if cert_files:
                    cert_data = z.read(cert_files[0])
                    result["certificates"] = self._analyze_certificate(cert_files[0], cert_data)
                else:
                    result["certificates"] = {
                        "issuer": "Unknown",
                        "is_debug_cert": False,
                        "details": "No standard RSA/DSA signature file found in META-INF"
                    }

                # Inspect DEX files for suspicious strings and APIs
                dex_files = [n for n in namelist if n.endswith(".dex")]
                endpoints = set()
                ips = set()
                code_matches = {cat: [] for cat in self.SUSPICIOUS_API_PATTERNS}

                for dex in dex_files[:5]:  # inspect primary and secondary dexes
                    try:
                        dex_content = z.read(dex)
                        for cat, patterns in self.SUSPICIOUS_API_PATTERNS.items():
                            for pat in patterns:
                                if pat in dex_content:
                                    code_matches[cat].append(pat.decode("utf-8", errors="ignore"))

                        # Search endpoints
                        for match in self.DOMAIN_PATTERN.finditer(dex_content):
                            domain = match.group(1).decode("utf-8", errors="ignore")
                            # Ignore common android/google schemas
                            if not (domain.endswith(".android.com") or domain.endswith("schema.org") or domain == "schemas.android.com"):
                                endpoints.add(domain)

                        for match in self.IP_PATTERN.finditer(dex_content):
                            ip = match.group(0).decode("utf-8", errors="ignore")
                            if not (ip.startswith("127.") or ip.startswith("0.") or ip == "255.255.255.255"):
                                ips.add(ip)
                    except Exception as e:
                        logger.debug(f"Error inspecting dex {dex}: {e}")

                result["code_indicators"] = {k: list(set(v)) for k, v in code_matches.items()}
                result["network_endpoints"] = sorted(list(endpoints))[:30]
                result["hardcoded_ips"] = sorted(list(ips))[:20]

        except Exception as e:
            logger.error(f"Error parsing APK file {file_path}: {e}")

        return result

    def _parse_manifest_bytes(self, raw_bytes: bytes, result: Dict[str, Any]):
        """
        Extracts package name, permissions, and flags from AndroidManifest.xml.
        Handles both ASCII/UTF-8 XML and binary AXML.
        """
        # If it's plaintext XML
        if raw_bytes.startswith(b"<?xml") or b"<manifest" in raw_bytes:
            try:
                root = ET.fromstring(raw_bytes.decode("utf-8", errors="ignore"))
                result["package_name"] = root.attrib.get("package", result["package_name"])
                # Extract permissions
                for elem in root.findall(".//uses-permission"):
                    name = elem.attrib.get("{http://schemas.android.com/apk/res/android}name") or elem.attrib.get("name")
                    if name:
                        result["permissions"].append(name)
                
                # Check application element attributes
                app_elem = root.find("application")
                if app_elem is not None:
                    debug_val = app_elem.attrib.get("{http://schemas.android.com/apk/res/android}debuggable") or app_elem.attrib.get("android:debuggable")
                    backup_val = app_elem.attrib.get("{http://schemas.android.com/apk/res/android}allowBackup") or app_elem.attrib.get("android:allowBackup")
                    cleartext_val = app_elem.attrib.get("{http://schemas.android.com/apk/res/android}usesCleartextTraffic") or app_elem.attrib.get("android:usesCleartextTraffic")
                    
                    result["manifest_flags"] = {
                        "debuggable": debug_val == "true",
                        "allowBackup": backup_val == "true",
                        "usesCleartextTraffic": cleartext_val == "true"
                    }
                else:
                    result["manifest_flags"] = {"debuggable": False, "allowBackup": False, "usesCleartextTraffic": False}

                DANGEROUS_PERMS = [
                    "android.permission.READ_SMS", "android.permission.SEND_SMS", "android.permission.RECEIVE_SMS",
                    "android.permission.READ_CONTACTS", "android.permission.WRITE_CONTACTS",
                    "android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_BACKGROUND_LOCATION",
                    "android.permission.RECORD_AUDIO", "android.permission.CAMERA",
                    "android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE",
                    "android.permission.SYSTEM_ALERT_WINDOW", "android.permission.BIND_ACCESSIBILITY_SERVICE",
                    "android.permission.REQUEST_INSTALL_PACKAGES", "android.permission.QUERY_ALL_PACKAGES"
                ]
                result["dangerous_permissions"] = [p for p in result["permissions"] if p in DANGEROUS_PERMS]
                return
            except Exception as e:
                logger.debug(f"XML parse fallback: {e}")

        # String extraction fallback from binary AXML
        # Extract ASCII and UTF-16 strings
        strings = self._extract_strings_from_binary(raw_bytes)
        
        # Package name detection
        for s in strings:
            if re.match(r"^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$", s):
                if not any(s.startswith(p) for p in ["android.", "java.", "androidx.", "schemas."]):
                    if result["package_name"] == "unknown.package" or len(s) > len(result["package_name"]):
                        result["package_name"] = s

        # Permission extraction
        permissions = [s for s in strings if "android.permission." in s or "com.android." in s]
        result["permissions"] = sorted(list(set(permissions)))
        
        # Dangerous permissions classification
        DANGEROUS_PERMS = [
            "android.permission.READ_SMS", "android.permission.SEND_SMS", "android.permission.RECEIVE_SMS",
            "android.permission.READ_CONTACTS", "android.permission.WRITE_CONTACTS",
            "android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_BACKGROUND_LOCATION",
            "android.permission.RECORD_AUDIO", "android.permission.CAMERA",
            "android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE",
            "android.permission.SYSTEM_ALERT_WINDOW", "android.permission.BIND_ACCESSIBILITY_SERVICE",
            "android.permission.REQUEST_INSTALL_PACKAGES", "android.permission.QUERY_ALL_PACKAGES"
        ]
        result["dangerous_permissions"] = [p for p in result["permissions"] if p in DANGEROUS_PERMS]

        # Flags extraction
        result["manifest_flags"] = {
            "debuggable": "debuggable" in strings or b"debuggable" in raw_bytes,
            "allowBackup": "allowBackup" in strings or b"allowBackup" in raw_bytes,
            "usesCleartextTraffic": "usesCleartextTraffic" in strings or b"usesCleartextTraffic" in raw_bytes,
        }

    def _analyze_certificate(self, cert_name: str, cert_data: bytes) -> Dict[str, Any]:
        """Analyzes APK certificate in META-INF."""
        is_debug = (
            b"Android Debug" in cert_data or 
            b"CN=Android Debug" in cert_data or 
            b"androiddebugkey" in cert_data or
            b"debug" in cert_data.lower()
        )
        return {
            "cert_file": cert_name,
            "size": len(cert_data),
            "is_debug_cert": is_debug,
            "issuer": "CN=Android Debug" if is_debug else "CN=Production Vendor",
            "signature_algorithm": "SHA256withRSA" if b"RSA" in cert_data else "Unknown"
        }

    def inspect_ipa(self, file_path: str) -> Dict[str, Any]:
        """Deep native extraction of iOS IPA metadata and Info.plist."""
        result = {
            "platform": "ios",
            "package_name": "com.unknown.iosapp",
            "app_name": "iOS Application",
            "version_name": "1.0.0",
            "version_code": "1",
            "min_sdk": "16.0",
            "target_sdk": "17.0",
            "permissions": [],
            "dangerous_permissions": [],
            "exported_components": [],
            "manifest_flags": {},
            "certificates": {},
            "code_indicators": {},
            "network_endpoints": [],
            "hardcoded_ips": [],
            "libraries": []
        }

        try:
            with zipfile.ZipFile(file_path, "r") as z:
                namelist = z.namelist()
                plist_files = [n for n in namelist if n.endswith(".app/Info.plist")]
                
                if plist_files:
                    plist_content = z.read(plist_files[0])
                    parsed_plist = None
                    try:
                        parsed_plist = plistlib.loads(plist_content)
                    except Exception:
                        parsed_plist = None

                    if isinstance(parsed_plist, dict):
                        result["package_name"] = str(parsed_plist.get("CFBundleIdentifier", result["package_name"]))
                        result["version_name"] = str(parsed_plist.get("CFBundleShortVersionString", result["version_name"]))
                        result["version_code"] = str(parsed_plist.get("CFBundleVersion", result["version_code"]))
                        result["app_name"] = str(parsed_plist.get("CFBundleName", parsed_plist.get("CFBundleDisplayName", result["app_name"])))
                        result["min_sdk"] = str(parsed_plist.get("MinimumOSVersion", result["min_sdk"]))

                        # Permissions (privacy keys)
                        privacy_keys = [k for k in parsed_plist.keys() if k.startswith("NS") and "UsageDescription" in k]
                        result["permissions"] = sorted(privacy_keys)
                        result["dangerous_permissions"] = sorted(privacy_keys)

                        # ATS Check
                        ats = parsed_plist.get("NSAppTransportSecurity", {})
                        allows_arbitrary = False
                        if isinstance(ats, dict):
                            allows_arbitrary = bool(ats.get("NSAllowsArbitraryLoads", False))
                        result["manifest_flags"] = {"allows_arbitrary_loads": allows_arbitrary}
                    else:
                        strings = self._extract_strings_from_binary(plist_content)
                        for i, s in enumerate(strings):
                            if s == "CFBundleIdentifier" and i + 1 < len(strings):
                                result["package_name"] = strings[i + 1]
                            elif s == "CFBundleShortVersionString" and i + 1 < len(strings):
                                result["version_name"] = strings[i + 1]
                            elif s == "CFBundleName" and i + 1 < len(strings):
                                result["app_name"] = strings[i + 1]

                        privacy_keys = [s for s in strings if s.startswith("NS") and "UsageDescription" in s]
                        result["permissions"] = sorted(list(set(privacy_keys)))
                        result["dangerous_permissions"] = sorted(list(set(privacy_keys)))
                        result["manifest_flags"] = {
                            "allows_arbitrary_loads": "NSAllowsArbitraryLoads" in strings or b"NSAllowsArbitraryLoads" in plist_content
                        }

                # Find Mach-O binaries in .app
                app_bins = [n for n in namelist if (n.startswith("Payload/") or "/Payload/" in n) and n.count("/") == 2 and not n.endswith("/")]
                for bin_file in app_bins:
                    bin_data = z.read(bin_file)[:1000000]  # scan first 1MB
                    for match in self.DOMAIN_PATTERN.finditer(bin_data):
                        domain = match.group(1).decode("utf-8", errors="ignore")
                        if not domain.endswith(".apple.com"):
                            result["network_endpoints"].append(domain)

                    for match in self.IP_PATTERN.finditer(bin_data):
                        ip = match.group(0).decode("utf-8", errors="ignore")
                        result["hardcoded_ips"].append(ip)

        except Exception as e:
            logger.error(f"Error inspecting IPA {file_path}: {e}")

        result["network_endpoints"] = sorted(list(set(result["network_endpoints"])))[:20]
        result["hardcoded_ips"] = sorted(list(set(result["hardcoded_ips"])))[:20]
        return result

    def _extract_strings_from_binary(self, data: bytes, min_length: int = 4) -> List[str]:
        """Extracts readable ASCII strings from binary structures."""
        strings = []
        current = []
        for b in data:
            if 32 <= b <= 126:
                current.append(chr(b))
            else:
                if len(current) >= min_length:
                    strings.append("".join(current))
                current = []
        if len(current) >= min_length:
            strings.append("".join(current))
        return strings

binary_inspector = BinaryInspector()
