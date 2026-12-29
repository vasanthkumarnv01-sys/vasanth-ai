# Vasanth AI

A ChatGPT-style conversational AI assistant built with React, Vite, Django and the OpenAI API.

## Features in this starter
- Responsive ChatGPT-inspired chat interface
- New chat and recent conversation UI
- Django chat API with the model API key kept server-side
- Dark/light theme toggle
- Suggested prompts and typing indicator

## Project structure
- `frontend/` — React + Vite
- `backend/` — Django API

## Run locally
### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # add your API key
python manage.py migrate
python manage.py runserver
```

### 2. Frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173). The Vite dev server proxies `/api` requests to Django at `http://127.0.0.1:8000`.

## Environment variables
Set these in your backend environment (or load them from `backend/.env` using your preferred local environment loader):
- `OPENAI_API_KEY` — required for AI responses
- `OPENAI_MODEL` — optional; defaults to `gpt-4o-mini`
- `OPENAI_API_BASE_URL` — optional OpenAI-compatible API base URL
- `DJANGO_SECRET_KEY` — set a private production secret
- `DJANGO_DEBUG` — `False` in production

Never expose API keys in React code or commit secrets to GitHub. This is a starter: chat history is currently held in browser memory and persistence, authentication, streaming and file uploads are planned next.
