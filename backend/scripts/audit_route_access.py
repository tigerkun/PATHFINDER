"""Inventory router guard references without importing the app or opening a database.

This is a source inspection aid, not proof of authorization. Router mount prefixes,
middleware, indirect checks and dynamic routes require separate review.
"""

import argparse
import ast
from dataclasses import dataclass
from pathlib import Path

METHODS = {"get", "post", "put", "patch", "delete", "head", "options"}
GUARD_NAMES = {"require_api_key", "_require_jwt", "_require_api_key"}


@dataclass(frozen=True)
class RouteHint:
    module: str
    method: str
    path: str
    handler: str
    guard_reference: bool


def _literal_string(node: ast.AST | None) -> str | None:
    return node.value if isinstance(node, ast.Constant) and isinstance(node.value, str) else None


def audit_router_source(source: str, module: str) -> list[RouteHint]:
    tree = ast.parse(source)
    prefixes: dict[str, str] = {}
    for node in tree.body:
        if (
            isinstance(node, ast.Assign)
            and isinstance(node.value, ast.Call)
            and isinstance(node.value.func, ast.Name)
            and node.value.func.id == "APIRouter"
        ):
            prefix = next((_literal_string(k.value) for k in node.value.keywords if k.arg == "prefix"), "")
            for target in node.targets:
                if isinstance(target, ast.Name):
                    prefixes[target.id] = prefix or ""

    rows = []
    for handler in tree.body:
        if not isinstance(handler, (ast.FunctionDef, ast.AsyncFunctionDef)):
            continue
        guarded = any(isinstance(n, ast.Name) and n.id in GUARD_NAMES for n in ast.walk(handler))
        for decorator in handler.decorator_list:
            if not isinstance(decorator, ast.Call) or not isinstance(decorator.func, ast.Attribute):
                continue
            method = decorator.func.attr
            router = decorator.func.value
            if method not in METHODS or not isinstance(router, ast.Name) or router.id not in prefixes:
                continue
            path = _literal_string(decorator.args[0]) if decorator.args else None
            if path is not None:
                rows.append(RouteHint(module, method.upper(), prefixes[router.id] + path, handler.name, guarded))
    return rows


def audit_routers(directory: Path) -> list[RouteHint]:
    return [
        row
        for path in sorted(directory.glob("*.py"))
        for row in audit_router_source(path.read_text(encoding="utf-8-sig"), path.name)
    ]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--routers", type=Path, default=Path(__file__).resolve().parents[1] / "app" / "routers")
    args = parser.parse_args()
    print("module\tmethod\trouter-relative path\thandler\tguard reference")
    for row in audit_routers(args.routers):
        print(f"{row.module}\t{row.method}\t{row.path}\t{row.handler}\t{row.guard_reference}")


if __name__ == "__main__":
    main()
