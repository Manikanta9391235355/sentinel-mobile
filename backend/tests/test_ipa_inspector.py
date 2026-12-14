import pytest
from app.services.static_analysis.binary_inspector import binary_inspector


def test_inspect_clean_ipa():
    res = binary_inspector.inspect_ipa("samples/clean_ios_sample.ipa")
    assert res["platform"] == "ios"
    assert res["package_name"] == "org.finsecure.iosbank"
    assert res["app_name"] == "SecureBank iOS"
    assert res["version_name"] == "3.2.1"
    assert res["manifest_flags"].get("allows_arbitrary_loads") is False
    assert len(res["hardcoded_ips"]) == 0


def test_inspect_suspicious_ipa():
    res = binary_inspector.inspect_ipa("samples/suspicious_ios_sample.ipa")
    assert res["platform"] == "ios"
    assert res["package_name"] == "com.evilcorp.trojanspy.ios"
    assert res["app_name"] == "TrojanSpy iOS"
    assert res["manifest_flags"].get("allows_arbitrary_loads") is True
    assert len(res["permissions"]) >= 3
    assert len(res["hardcoded_ips"]) >= 1
    assert "198.51.100.99" in res["hardcoded_ips"]
