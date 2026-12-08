"""FastAPI app factory."""

from __future__ import annotations

import logging
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.routing import APIRoute
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .api import meta, sessions
from .config import Settings, get_settings
from .db import Database
from .llm.registry import all_providers, load_extra_providers

log = logging.getLogger("app")


def operation_id(route: APIRoute) -> str:
    """Stable, readable OpenAPI operation ids: the route handler's name (e.g. `list_sessions`)."""
    return route.name


def check_production(settings: Settings) -> None:
    if settings.env != "production":
        return
    problems = []
    if settings.auth_mode == "none":
        problems.append("AUTH_MODE=none is not allowed in production")
    if settings.sandbox_mode == "local":
        problems.append("SANDBOX_MODE=local is not allowed in production (use remote or off)")
    if problems:
        raise RuntimeError("; ".join(problems))


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    check_production(settings)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        all_providers()
        load_extra_providers(settings.llm_extra_providers)
        db = Database(settings.database_url)
        await db.init(auto_migrate=settings.auto_migrate)
        app.state.db = db
        yield
        await db.close()

    app = FastAPI(
        title="Interview Practice Agent API",
        version="0.1.0",
        lifespan=lifespan,
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
        generate_unique_id_function=operation_id,
    )
    app.dependency_overrides[get_settings] = lambda: settings

    origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
    if origins:
        app.add_middleware(
            CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET", "POST", "PUT", "DELETE"],
            allow_headers=["Authorization", "Content-Type"],
        )

    @app.middleware("http")
    async def request_id(request: Request, call_next):
        rid = request.headers.get("x-request-id") or uuid.uuid4().hex[:12]
        response = await call_next(request)
        response.headers["X-Request-ID"] = rid
        return response

    @app.exception_handler(HTTPException)
    async def http_error(_: Request, exc: HTTPException):
        detail = exc.detail if isinstance(exc.detail, dict) else {"code": "error", "message": str(exc.detail)}
        return JSONResponse({"error": detail}, status_code=exc.status_code, headers=getattr(exc, "headers", None))

    @app.exception_handler(RequestValidationError)
    async def validation_error(_: Request, exc: RequestValidationError):
        first = exc.errors()[0] if exc.errors() else {}
        where = ".".join(str(p) for p in first.get("loc", [])[1:])
        return JSONResponse({"error": {"code": "invalid_request", "message": f"{where}: {first.get('msg', 'invalid')}".strip(": ")}}, status_code=422)

    app.include_router(meta.router, prefix="/api/v1")
    app.include_router(sessions.router, prefix="/api/v1")
    return app


app = create_app()
