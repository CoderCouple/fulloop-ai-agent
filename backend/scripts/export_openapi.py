"""Write the OpenAPI schema to frontend/src/api/openapi.json (run from backend/).

    .venv/bin/python scripts/export_openapi.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.config import Settings  # noqa: E402
from app.main import create_app  # noqa: E402

OUT = ROOT.parent / "frontend" / "src" / "api" / "openapi.json"


def main() -> None:
    app = create_app(Settings(env="test", auth_mode="none", database_url="sqlite+aiosqlite:///:memory:"))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(app.openapi(), indent=2, sort_keys=False) + "\n")
    print(f"wrote {OUT.relative_to(ROOT.parent)}")


if __name__ == "__main__":
    main()
