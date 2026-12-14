import pytest
import os
from app.services.static_analysis.binary_inspector import binary_inspector

def test_inspect_clean_apk():
    apk_path = "samples/clean_banking_app.apk"
    if not os.path.exists(apk_path):
        pytest.skip("Sample APK not present")

    res = binary_inspector.inspect_apk(apk_path)
    assert res["platform"] == "android"
    assert res["package_name"] == "org.finsecure.app"
    assert "android.permission.INTERNET" in res["permissions"]
    assert res["manifest_flags"]["debuggable"] is False
    assert res["certificates"]["is_debug_cert"] is False

def test_inspect_malicious_apk():
    apk_path = "samples/malicious_bankbot_sample.apk"
    if not os.path.exists(apk_path):
        pytest.skip("Sample APK not present")

    res = binary_inspector.inspect_apk(apk_path)
    assert res["package_name"] == "com.evilcorp.trojan.bankbot"
    assert "android.permission.READ_SMS" in res["permissions"]
    assert "android.permission.SYSTEM_ALERT_WINDOW" in res["permissions"]
    assert res["manifest_flags"]["debuggable"] is True
    assert res["certificates"]["is_debug_cert"] is True
    assert "185.220.101.5" in res["hardcoded_ips"]
