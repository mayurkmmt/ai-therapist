# Ava — AI Wellness Companion 🌿

> **An empathetic, real-time voice-activated AI companion built for mental wellness and session tracking.**

![Ava Hero Banner](screenshots/03-session-active.png)

---

## 📸 Screenshots Showcase

Here is a visual walk-through of the Ava AI Therapist application:

### 1. Authentication & Welcome
Sleek, secure sign-in experience with dark mode UI aesthetics.

![Welcome & Authentication](screenshots/01-login.png)

---

### 2. Pre-Session Room
Prepare for your session in a calm, ambient workspace.

![Pre-Session Landing](screenshots/02-session-start.png)

---

### 3. Real-Time Voice Session with Interactive Orb
Live speech interaction with dynamic audio visualizer and real-time response latency tracking.

![Active Session](screenshots/03-session-active.png)

---

### 4. Session Completion Summary
Clear session statistics, active talk-time tracking, and options to review history.

![Session Summary](screenshots/04-session-complete.png)

---

### 5. Session History & Logs
View detailed past therapy logs, completion status, and session metrics.

![Session History](screenshots/05-session-history.png)

---

## ✨ Features

- **🎙️ Real-Time Voice Interaction**: Low-latency voice streaming via LiveKit Agents, Deepgram Speech-to-Text, and ElevenLabs Speech Synthesis.
- **🔵 Interactive Ava Orb Visualizer**: Fluid visual feedback reacting to user speech and AI responses.
- **🔒 Secure Authentication**: Built-in authentication powered by JWT tokens & password hashing.
- **📊 Session Analytics & History**: Tracks conversation durations, session completion metrics, and history logs.
- **⚡ Modern Dark UI**: Optimized with React 19, Next.js 16 (Turbopack), Tailwind CSS, and Zustand state management.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: [Next.js 16](https://nextjs.org/) (Turbopack) & [React 19](https://react.dev/)
- **Voice / Streaming SDK**: [@livekit/components-react](https://livekit.io/) & `livekit-client`
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: Tailwind CSS & Lucide Icons

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Async Python)
- **Real-time Agents**: [LiveKit Agents SDK](https://docs.livekit.io/agents/)
- **AI Models & Pipeline**:
  - Speech-to-Text: **Deepgram Nova 2**
  - Text-to-Speech: **ElevenLabs**
  - LLM Reasoning: **OpenAI GPT-4o**
  - Voice Activity Detection: **Silero VAD**
- **Database & ORM**: SQLite, [SQLAlchemy AsyncIO](https://www.sqlalchemy.org/), Alembic Migrations
- **Package Manager**: [uv](https://astral.sh/uv)

---

## 🚀 Quick Start

### 1. Prerequisites
Ensure you have the following tools installed:
- [Python 3.11+](https://www.python.org/)
- [`uv`](https://astral.sh/uv) package manager: `curl -LsSf https://astral.sh/uv/install.sh | sh`
- [Node.js 18+](https://nodejs.org/) & `npm`

### 2. Setup Environment

Run the automated setup script from the root directory:

```bash
chmod +x setup.sh
./setup.sh
```

Configure your environment variables in `backend/.env`:

```env
LIVEKIT_URL=wss://your-livekit-server-url
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret

OPENAI_API_KEY=your_openai_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_VOICE_ID=your_voice_id
DEEPGRAM_API_KEY=your_deepgram_api_key

AUTH_SECRET_KEY=your_secure_jwt_secret
```

### 3. Run Development Servers

**Option A: Single Command Startup**
```bash
cd backend
chmod +x start_servers.sh
./start_servers.sh
```

**Option B: Manual Startup**
- **Backend API**: `cd backend && uv run uvicorn api.app:app --reload`
- **LiveKit Agent**: `cd backend && uv run python main.py dev`
- **Frontend App**: `cd frontend && npm run dev`

Open your browser at `http://localhost:3000` (or `http://localhost:3001`).

---

## 🐳 Docker Deployment

To build and run the application via Docker:

```bash
docker build -t ai-therapist .
docker run --env-file backend/.env -p 8000:8000 -p 8081:8081 ai-therapist
```

---

## 📄 License & Disclaimer

*Disclaimer: Ava is an AI wellness tool designed to support personal well-being and is not a replacement for professional medical advice, diagnosis, or treatment. If you are experiencing a crisis, please reach out to professional emergency services.*
