"""Cache abstraction layer — swap between Redis and local cache transparently."""

from __future__ import annotations

import functools
from collections.abc import Callable
from typing import Any

from django.core.cache import cache

class CacheService:
    """Thin wrapper over Django's cache framework."""

    def get(self, key: str, default: Any = None) -> Any:
        return cache.get(key, default)

    def set(self, key: str, value: Any, timeout: int = 300) -> None:
        cache.set(key, value, timeout)

    def delete(self, key: str) -> None:
        cache.delete(key)

    def get_or_set(self, key: str, callable_: Callable, timeout: int = 300) -> Any:
        return cache.get_or_set(key, callable_, timeout)

    def invalidate_pattern(self, pattern: str) -> None:
        """Delete all keys matching a pattern (Redis-only; no-op for local cache)."""
        try:
            from django_redis import get_redis_connection

            conn = get_redis_connection("default")
            keys = conn.keys(pattern)
            if keys:
                conn.delete(*keys)
        except ImportError:
            pass


cache_service = CacheService()


def cached(key_prefix: str, timeout: int = 300) -> Callable:
    """Decorator — cache the return value of a function."""

    def decorator(func: Callable) -> Callable:
        @functools.wraps(func)
        def wrapper(*args: Any, **kwargs: Any) -> Any:
            cache_key = f"{key_prefix}:{':'.join(str(a) for a in args)}"
            result = cache.get(cache_key)
            if result is None:
                result = func(*args, **kwargs)
                cache.set(cache_key, result, timeout)
            return result

        return wrapper

    return decorator
