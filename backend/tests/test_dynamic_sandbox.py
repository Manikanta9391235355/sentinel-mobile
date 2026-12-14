import pytest
from app.services.dynamic_analysis.sandbox import DynamicSandboxWorker, SandboxConfig


def test_android_dynamic_sandbox_execution():
    worker = DynamicSandboxWorker(
        config=SandboxConfig(
            cpu_limit=2.0,
            memory_limit_mb=2048,
            timeout_seconds=60,
            network_restricted=True
        )
    )

    test_dex_strings = [
        "dalvik.system.DexClassLoader",
        "https://darkc2.botnet-operator.top/beacon",
        "android.accessibilityservice.AccessibilityService",
        "http://cleartext.insecure-traffic.com/upload",
        "SmsManager.sendTextMessage"
    ]
    test_permissions = [
        "android.permission.INTERNET",
        "android.permission.BIND_ACCESSIBILITY_SERVICE",
        "android.permission.SEND_SMS"
    ]

    result = worker.analyze_android_sample(
        apk_path="samples/malicious_bankbot_sample.apk",
        package_name="com.evilcorp.trojan.bankbot",
        sha256="e9946f40cc2c0000000000000000000000000000000000000000000000000000",
        dex_strings=test_dex_strings,
        permissions=test_permissions
    )

    assert result.status == "completed"
    assert result.platform == "android"
    assert len(result.observations) >= 4
    assert len(result.network_observations) >= 1
    assert len(result.dynamic_findings) >= 2

    # Verify DCL and C2 rule flags
    rule_ids = [f["rule_id"] for f in result.dynamic_findings]
    assert "DYN-CODE-001" in rule_ids
    assert "DYN-NET-001" in rule_ids

    # Verify sandbox metrics
    assert "cpu_peak_percent" in result.sandbox_metrics
    assert "memory_peak_mb" in result.sandbox_metrics


def test_ios_dynamic_sandbox_gated_status():
    worker = DynamicSandboxWorker()
    result = worker.analyze_ios_sample(
        ipa_path="samples/test_app.ipa",
        bundle_id="com.example.iosapp",
        sha256="abc1234567890000000000000000000000000000000000000000000000000000"
    )

    assert result.status == "gated_unsupported"
    assert result.platform == "ios"
    assert len(result.observations) == 1
    assert "Corellium" in result.observations[0].description
