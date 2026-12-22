# Backend API image. Build from backend/:  docker build -t interview-backend .
FROM python:3.12-slim-trixie

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
WORKDIR /srv

# Which LLM SDK extras to install (comma-separated): anthropic,openai
ARG PROVIDERS=anthropic,openai
COPY pyproject.toml ./
COPY app ./app
COPY sandbox_service/__init__.py sandbox_service/runner.py ./sandbox_service/
COPY alembic.ini ./
COPY migrations ./migrations
RUN pip install ".[${PROVIDERS}]"

RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin app
USER app

ENV ENV=production SANDBOX_MODE=remote
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.environ.get(\"PORT\", \"8000\")}/api/v1/health', timeout=3)"
# Railway injects $PORT. "::" is IPv6 only (Railway private networking); set HOST=0.0.0.0 for IPv4 (Compose, docker run -p).
CMD ["sh", "-c", "exec uvicorn app.main:app --host ${HOST:-::} --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
