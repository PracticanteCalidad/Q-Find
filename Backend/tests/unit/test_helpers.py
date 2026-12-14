"""Unit tests for core utility helpers."""

import pytest

from core.utils.helpers import extract_bearer_token, mask_sensitive, slugify


@pytest.mark.unit
class TestExtractBearerToken:
    def test_valid_bearer(self):
        assert extract_bearer_token("Bearer abc123") == "abc123"

    def test_missing_prefix(self):
        assert extract_bearer_token("abc123") is None

    def test_empty_string(self):
        assert extract_bearer_token("") is None

    def test_bearer_only(self):
        assert extract_bearer_token("Bearer ") is None


@pytest.mark.unit
class TestMaskSensitive:
    def test_masks_long_value(self):
        masked = mask_sensitive("supersecretkey", visible=4)
        assert masked.endswith("rkey")
        assert masked.startswith("**")

    def test_short_value(self):
        assert mask_sensitive("ab") == "****"


@pytest.mark.unit
class TestSlugify:
    def test_basic(self):
        assert slugify("Hello World") == "hello-world"

    def test_special_chars(self):
        assert slugify("Hello, World!") == "hello-world"
