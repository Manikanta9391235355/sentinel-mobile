import re
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class YaraScanner:
    """
    Signature-based scanner for known malware indicators, C2 beacon strings,
    cryptominer signatures, and mobile banking bot markers.
    """

    SIGNATURES = [
        {
            "signature_id": "YARA-MAL-FLUBOT",
            "name": "FluBot Android Banking Bot Indicators",
            "threat_family": "FluBot",
            "severity": "critical",
            "description": "Matched known FluBot domain generation algorithm seeds and injection strings.",
            "patterns": [
                re.compile(rb"dl\.dropboxusercontent\.com/s/[a-zA-Z0-9_-]+/update\.apk"),
                re.compile(rb"/api/bot/socks5"),
                re.compile(rb"snd_sms_cmd"),
                re.compile(rb"intercept_sms_otp")
            ]
        },
        {
            "signature_id": "YARA-MAL-CERBERUS",
            "name": "Cerberus / Alien Banking Trojan Signatures",
            "threat_family": "Cerberus",
            "severity": "critical",
            "description": "Contains Cerberus banking overlay modules and automated 2FA interception tokens.",
            "patterns": [
                re.compile(rb"startOverlayService"),
                re.compile(rb"sendKeystrokesToC2"),
                re.compile(rb"accessibility_block_uninstall"),
                re.compile(rb"bot_secret_ping")
            ]
        },
        {
            "signature_id": "YARA-MAL-COINMINER",
            "name": "Embedded Cryptocurrency Miner",
            "threat_family": "Coinminer",
            "severity": "high",
            "description": "Contains stratum mining protocol endpoints or Monero mining libraries.",
            "patterns": [
                re.compile(rb"stratum\+tcp://"),
                re.compile(rb"rx\.monero\.hash"),
                re.compile(rb"cryptonight"),
                re.compile(rb"minergate")
            ]
        },
        {
            "signature_id": "YARA-MAL-SPYWARE",
            "name": "Commercial Spyware / Stalkerware Footprint",
            "threat_family": "Stalkerware",
            "severity": "high",
            "description": "Detected hidden stealth recording and surveillance endpoints.",
            "patterns": [
                re.compile(rb"recordSurroundingAudioSilently"),
                re.compile(rb"hideAppIconFromLauncher"),
                re.compile(rb"stealth_call_record"),
                re.compile(rb"exfiltrateWhatsAppDatabase")
            ]
        }
    ]

    def scan_bytes(self, content: bytes) -> List[Dict[str, Any]]:
        matches = []
        for sig in self.SIGNATURES:
            matched_patterns = []
            for pat in sig["patterns"]:
                if pat.search(content):
                    matched_patterns.append(pat.pattern.decode("utf-8", errors="ignore"))
            
            if matched_patterns:
                matches.append({
                    "rule_id": sig["signature_id"],
                    "title": sig["name"],
                    "category": "malware_signature",
                    "severity": sig["severity"],
                    "confidence": "confirmed",
                    "description": sig["description"],
                    "evidence": {
                        "threat_family": sig["threat_family"],
                        "matched_patterns": matched_patterns
                    },
                    "remediation": f"Sample matches signature for {sig['threat_family']}. Block binary immediately from fleet devices."
                })
        return matches

yara_scanner = YaraScanner()
