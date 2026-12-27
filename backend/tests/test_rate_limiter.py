from types import SimpleNamespace

import pytest

from app.core import rate_limiter


class FakeRedisClient:
    def __init__(self):
        self.counts = {}
        self.ttls = {}
        self.last_script = None

    def eval(self, script, numkeys, key, window_seconds):
        self.last_script = script
        assert numkeys == 1
        count = self.counts.get(key, 0) + 1
        self.counts[key] = count
        if count == 1:
            self.ttls[key] = int(window_seconds)
        return count, self.ttls[key]


def test_redis_rate_limiter_uses_atomic_increment_and_expiry(monkeypatch):
    fake_client = FakeRedisClient()
    monkeypatch.setattr(
        rate_limiter,
        "redis",
        SimpleNamespace(Redis=SimpleNamespace(from_url=lambda *_args, **_kwargs: fake_client)),
    )

    limiter = rate_limiter.RedisRateLimiter(
        redis_url="rediss://redis.example/0",
        window_seconds=60,
        max_requests=2,
    )

    first = limiter.check("203.0.113.10")
    second = limiter.check("203.0.113.10")
    third = limiter.check("203.0.113.10")

    assert first.allowed and first.remaining == 1 and first.retry_after == 60
    assert second.allowed and second.remaining == 0
    assert not third.allowed and third.remaining == 0
    assert "redis.call('INCR'" in fake_client.last_script
    assert "redis.call('EXPIRE'" in fake_client.last_script
    assert "redis.call('TTL'" in fake_client.last_script


def test_redis_rate_limiter_uses_separate_keys_per_client(monkeypatch):
    fake_client = FakeRedisClient()
    monkeypatch.setattr(
        rate_limiter,
        "redis",
        SimpleNamespace(Redis=SimpleNamespace(from_url=lambda *_args, **_kwargs: fake_client)),
    )
    limiter = rate_limiter.RedisRateLimiter("redis://localhost", 30, 1)

    assert limiter.check("client-a").allowed
    assert limiter.check("client-b").allowed
    assert not limiter.check("client-a").allowed
    assert fake_client.counts == {"pf:rl:client-a": 2, "pf:rl:client-b": 1}


@pytest.mark.parametrize(
    ("window_seconds", "max_requests"),
    [(0, 1), (60, 0), (-1, 5), (10, -1)],
)
def test_redis_rate_limiter_rejects_invalid_limits(monkeypatch, window_seconds, max_requests):
    monkeypatch.setattr(
        rate_limiter,
        "redis",
        SimpleNamespace(Redis=SimpleNamespace(from_url=lambda *_args, **_kwargs: None)),
    )
    with pytest.raises(ValueError, match="must be positive"):
        rate_limiter.RedisRateLimiter("redis://localhost", window_seconds, max_requests)


def test_memory_rate_limiter_enforces_limit():
    limiter = rate_limiter.MemoryRateLimiter(60, 2, {})

    assert limiter.check("client").allowed
    assert limiter.check("client").allowed
    blocked = limiter.check("client")

    assert not blocked.allowed
    assert blocked.remaining == 0
    assert blocked.retry_after > 0
