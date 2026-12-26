from pathlib import Path

from scripts.audit_route_access import audit_router_source, audit_routers


def test_inventory_reports_guard_references_without_claiming_authentication():
    source = '''
router = APIRouter(prefix="/example")
@router.get("/public")
async def public(): pass
@router.post("/private")
async def private(request):
    return require_api_key(request)
'''
    rows = audit_router_source(source, "example.py")
    assert [(row.method, row.path, row.guard_reference) for row in rows] == [
        ("GET", "/example/public", False),
        ("POST", "/example/private", True),
    ]


def test_inventory_identifies_reset_and_existing_guarded_routes():
    routers = Path(__file__).resolve().parents[1] / "app" / "routers"
    rows = audit_routers(routers)
    reset = next(row for row in rows if row.module == "config.py" and row.path.endswith("/reset"))
    assert reset.method == "POST"
    assert not reset.guard_reference
    assert any(row.module == "prediction.py" and row.guard_reference for row in rows)
