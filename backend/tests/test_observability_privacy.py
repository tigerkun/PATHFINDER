import logging

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core import middleware


def test_metrics_and_logs_use_route_templates(monkeypatch, caplog):
    metrics = {
        "requests_total": 0,
        "latency_ms_total": 0.0,
        "requests_by_status": {},
        "requests_by_path": {},
        "usage_daily": {},
    }
    monkeypatch.setattr(middleware, "runtime_metrics", metrics)
    app = FastAPI()
    app.middleware("http")(middleware.observability_middleware)

    @app.get("/records/{record_id}")
    def record(record_id: str):
        return {"ok": True}

    with caplog.at_level(logging.INFO, logger="pathfinder.api"):
        client = TestClient(app)
        assert client.get("/records/private-identifier").status_code == 200
        assert client.get("/unknown/private-identifier").status_code == 404

    assert metrics["requests_by_path"] == {"/records/{record_id}": 1, "<unmatched>": 1}
    assert all("private-identifier" not in key for day in metrics["usage_daily"].values() for key in day["paths"])
    assert "private-identifier" not in caplog.text
