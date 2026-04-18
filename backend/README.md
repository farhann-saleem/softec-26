# Runway Copilot Backend

FastAPI backend for the Runway Copilot - a Pakistani-student opportunity-email parser and ranker.

## Quick Start

```bash
cd runway-copilot-backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Health Check

```bash
curl http://localhost:8000/health
```

## API Endpoints

- `GET /health` - Health check
- `GET /inbox` - Load all .eml files from inbox/
- `POST /rank` - Rank opportunities against a student profile
- `POST /abba_brief` - Generate Urdu brief for parents

## Environment Variables

Copy `.env.example` to `.env` and fill in your Featherless API keys.

## Test Emails

13 test emails in `inbox/` - see `inbox/README.md` for ground truth.

## Run Tests

```bash
pytest tests/ -v
```
