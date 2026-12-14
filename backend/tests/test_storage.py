import pytest
import os
import tempfile
from pathlib import Path
from app.core.storage import StorageService

def test_storage_hash_calculation():
    with tempfile.TemporaryDirectory() as tmpdir:
        storage = StorageService(base_dir=tmpdir)
        test_content = b"SENTINEL_TEST_MALWARE_ANALYSIS_PAYLOAD"
        path, sha256, sha1, md5, size = storage.store_uploaded_file(test_content, "sample.apk")
        
        assert os.path.exists(path)
        assert size == len(test_content)
        assert len(sha256) == 64
        assert len(sha1) == 40
        assert len(md5) == 32

def test_signed_urls():
    with tempfile.TemporaryDirectory() as tmpdir:
        storage = StorageService(base_dir=tmpdir)
        signed_url = storage.generate_signed_url("/reports/test.pdf", expires_in_seconds=300)
        assert "signature=" in signed_url
        assert "expires=" in signed_url
