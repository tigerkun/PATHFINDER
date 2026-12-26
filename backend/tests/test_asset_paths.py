from app.config import STATIC_DIR, TEMPLATES_DIR


def test_backend_assets_resolve_from_package_location():
    assert (STATIC_DIR / "style.css").is_file()
    assert (TEMPLATES_DIR / "index.html").is_file()
    assert STATIC_DIR.parent == TEMPLATES_DIR.parent
