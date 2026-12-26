from pathlib import Path

from fastapi import FastAPI
from fastapi.templating import Jinja2Templates
from fastapi.testclient import TestClient

from app.routers.web import router


def create_test_client() -> TestClient:
    app = FastAPI()
    templates_dir = Path(__file__).resolve().parents[1] / "templates"
    app.state.templates = Jinja2Templates(directory=str(templates_dir))
    app.include_router(router)
    return TestClient(app)


def test_homepage_renders_template():
    response = create_test_client().get("/")

    assert response.status_code == 200
    assert "Career Intelligence Engine" in response.text


def test_result_page_renders_template_for_username():
    response = create_test_client().get("/result", params={"username": "octocat"})

    assert response.status_code == 200
    assert "Report — Career Intelligence Engine" in response.text


def test_result_page_requires_username():
    response = create_test_client().get("/result")

    assert response.status_code == 400
    assert "No username provided" in response.text
