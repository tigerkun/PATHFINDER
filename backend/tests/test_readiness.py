import os

from fastapi.testclient import TestClient

os.environ.setdefault("API_AUTH_KEY", "test-key-123456789")
os.environ.setdefault("JWT_SECRET_KEY", "jwt-secret-for-tests")

from app.main import app  # noqa: E402

client = TestClient(app)


def test_role_review_explains_matches_and_missing_skills():
    response = client.post(
        "/api/v1/readiness/review",
        json={
            "role": "Backend developer",
            "requirements": ["Python", "SQL", " python ", "Docker"],
            "evidence": [
                {"skill": "PYTHON", "description": "Built a FastAPI project"},
                {"skill": "Python", "description": "Built a FastAPI project"},
                {"skill": "SQL", "description": "Designed a PostgreSQL schema"},
                {"skill": "Java", "description": "Coursework"},
            ],
        },
    )
    assert response.status_code == 200
    result = response.json()
    assert result["rubric_version"] == "explicit-skill-coverage-v1"
    assert result["matched_count"] == 2
    assert result["requirement_count"] == 3
    assert result["matched"][0] == {
        "requirement": "Python",
        "evidence": ["Built a FastAPI project"],
    }
    assert result["missing"] == ["Docker"]
    assert "probability" not in result


def test_no_evidence_is_reported_as_missing():
    response = client.post(
        "/api/v1/readiness/review",
        json={"role": "Analyst", "requirements": ["SQL", "Excel"]},
    )
    assert response.status_code == 200
    assert response.json()["missing"] == ["SQL", "Excel"]
    assert response.json()["matched_count"] == 0


def test_skill_names_are_not_inferred_from_unrelated_evidence():
    response = client.post(
        "/api/v1/readiness/review",
        json={
            "role": "Engineer",
            "requirements": ["SQL"],
            "evidence": [{"skill": "PostgreSQL", "description": "Used SQL in a project"}],
        },
    )
    assert response.json()["missing"] == ["SQL"]


def test_invalid_or_unbounded_inputs_are_rejected():
    for payload in (
        {"role": " ", "requirements": ["SQL"]},
        {"role": "Engineer", "requirements": []},
        {"role": "Engineer", "requirements": [" "]},
        {"role": "Engineer", "requirements": ["SQL"] * 31},
        {
            "role": "Engineer",
            "requirements": ["SQL"],
            "evidence": [{"skill": "SQL", "description": " "}],
        },
    ):
        assert client.post("/api/v1/readiness/review", json=payload).status_code == 422
