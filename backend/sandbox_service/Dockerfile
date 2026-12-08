# Code execution sandbox image.
# Build from the backend/ directory:
#   docker build -f sandbox_service/Dockerfile -t interview-sandbox .
# Run it only with the hardening flags in sandbox_service/README.md.

FROM node:22-bookworm-slim AS node
FROM eclipse-temurin:21-jdk-noble AS jdk
FROM golang:1.23-bookworm AS go

FROM python:3.12-slim-trixie

# C++ toolchain + tini (PID 1 that reaps orphaned processes).
RUN apt-get update \
 && apt-get install -y --no-install-recommends g++ libc6-dev tini \
 && rm -rf /var/lib/apt/lists/*

# Node 22 (+ tsx/typescript for TypeScript runs; npm is removed afterwards).
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules/npm /tmp/npm
RUN node /tmp/npm/bin/npm-cli.js install -g --no-fund --no-audit tsx@4.19.2 typescript@5.6.3 \
 && rm -rf /tmp/npm /root/.npm

# Java 21 and Go 1.23.
COPY --from=jdk /opt/java/openjdk /opt/java/openjdk
COPY --from=go /usr/local/go /usr/local/go
ENV JAVA_HOME=/opt/java/openjdk \
    PATH=/opt/java/openjdk/bin:/usr/local/go/bin:$PATH

WORKDIR /srv
COPY sandbox_service/requirements.txt sandbox_service/requirements.txt
RUN pip install --no-cache-dir -r sandbox_service/requirements.txt
COPY sandbox_service/__init__.py sandbox_service/runner.py sandbox_service/service.py sandbox_service/

RUN useradd --uid 10000 --no-create-home --shell /usr/sbin/nologin sandbox
USER sandbox

ENV SANDBOX_PYTHON=/usr/local/bin/python3.12 \
    SANDBOX_WORKERS=4 \
    SANDBOX_NPROC=512 \
    TMPDIR=/tmp \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

EXPOSE 8100
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.environ.get(\"PORT\", \"8100\")}/health', timeout=3)"
ENTRYPOINT ["/usr/bin/tini", "--"]
# Railway injects $PORT; listen on "::" so Railway's IPv6 private network can reach it.
CMD ["sh", "-c", "exec uvicorn sandbox_service.service:app --host :: --port ${PORT:-8100} --no-access-log"]
