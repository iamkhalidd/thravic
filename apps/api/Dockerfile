# Thravic API image, used by Dokploy (build type: Dockerfile, build path: apps/api).
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PORT=3001

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

# Avatars are written here; mount a volume at /app/uploads so they survive redeploys.
RUN mkdir -p /app/uploads

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD python -c "import os,urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.environ.get(\"PORT\",\"3001\")}/health', timeout=4)" || exit 1

# Apply migrations, then serve. Run ONE replica: the scheduled jobs run in-process.
CMD ["sh", "-c", "alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --proxy-headers --forwarded-allow-ips='*'"]
