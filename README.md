# EduAid Real-Time Collaborative Quiz PoC

Proof-of-concept demonstrating the integration of a real-time, event-driven live quiz session into the existing EduAid platform without modifying the core AI question generation logic.

## What This Demonstrates
* **Real-Time Bidirectional Communication:** Using Flask-SocketIO to enable low-latency event broadcasting between the host and participants.
* **Isolated Session Management:** Creating and handling unique, in-memory live quiz sessions via a 6-digit access code without needing persistent databases.
* **Synchronized State & Gamification:** Broadcasting current questions, evaluating instantaneous answers, and managing real-time dynamic leaderboards.
* **Non-Destructive Extension:** Proving that the new WebSocket layer seamlessly coexists with the existing REST API (T5-based AI generation) without breaking legacy workflows.

## Architecture & Data Flow

```text
┌──────────────────────────────────────────────────────────────────┐
│                      EduAid Ecosystem                            │
│                                                                  │
│  ┌───────────────────┐    HTTP POST /get_mcq                     │
│  │ Teacher / Host    │ ─────────────────────────────┐            │
│  │ (React Frontend)  │                              ▼            │
│  └────────┬──────────┘                 ┌───────────────────────┐ │
│           │                            │  Flask REST API       │ │
│           │ WebSocket /session         │  (AI Models)          │ │
│           ▼                            └──────────┬────────────┘ │
│  ┌──────────────────┐                             │              │
│  │ Flask-SocketIO   │ ◄───────────────────────────┘              │
│  │ (Layer 2 Server) │        Returns Generated Quiz              │
│  │                  │                                            │
│  │ • broadcast()    │ ◄──────────┐                               │
│  │ • evaluate()     │            │                               │
│  └────────┬─────────┘            │ WebSocket submit_answer       │
│           │                      │                               │
│           │ WebSocket            │                               │
│           │ question_broadcast   │                               │
│           ▼                      │                               │
│  ┌──────────────────┐            │                               │
│  │ Student / Player │ ───────────┘                               │
│  │ (React Frontend) │                                            │
│  └──────────────────┘                                            │
└──────────────────────────────────────────────────────────────────┘
```

**Key flow:**

1. The Teacher requests a quiz to be generated using the existing AI REST endpoints (`/get_mcq`). 
2. The Teacher creates a live session. A unique 6-digit `session_code` and an isolated, in-memory session object are initialized using Flask-SocketIO.
3. Students navigate to the join screen, entering the 6-digit code. The WebSocket layer validates the session and maps the user's `socket_id`.
4. The Teacher triggers the `start_quiz` event. As students submit their answers via WebSockets, the server rapidly evaluates them in-memory and immediately broadcasts a `leaderboard_update` back to all connected clients.

## Detailed Walkthrough
1. **REST Endpoints (Session Management)**
Handles the `/session` REST API (Create, Get, Delete) located in the backend controllers.

2. **WebSocket Communication (Host & Participant Actions)**
Handles events (`join_session`, `submit_answer`, `start_quiz`) located in the Flask-SocketIO event handlers.

3. **In-Memory State & Scoring**
Evaluates incoming student answers and dynamically computes the live leaderboard.

4. **Frontend Integration**
Next.js/React components utilizing `socket.io-client` to seamlessly render live state changes without reloading UI.

## Project Structure would look like
It is basically a micro-version of what the final interactive EduAid architecture will look like.

```text
src/
├── app/                        # Next.js / React Frontend
│   ├── (public)/               # Public routes (Join Session)
│   ├── host/                   # Protected: Teacher Dashboard & Quiz Controls
│   └── play/                   # Active Live Quiz interface for students
├── components/                 # Shared UI
│   ├── live/                   # Leaderboard, Timer, Question displays
│   └── forms/                  # Session code entry
├── core/                       # Core Logic & WebSockets
│   ├── socket/                 # socket.io-client initialization and event hooks
│   └── store/                  # Client-side state for active session data
server/
├── api/                        # Existing REST integration
├── sockets/                    # Flask-SocketIO event handlers
└── services/                   # In-memory session and scoring managers
```

## Strategy for Completing the Interactive Quiz Migration (12 Weeks)
The real-time extension requires a systematic approach, carefully maintaining isolation from EduAid's extensive core AI logic:

1. **Phase 1: Backend Infrastructure (Weeks 1-4)**
Setup the Flask-SocketIO server, establish the event-driven architecture, and implement the initial in-memory session management system. Construct the essential APIs for session creation, question broadcasting, and basic scoring.

2. **Phase 2: Real-time Features & Frontend Integration (Weeks 5-8)**
Develop the live leaderboard logic, question timers, and gamification elements (speed bonuses). Build out the Host Dashboard and Participant interfaces using React and `socket.io-client`, ensuring instant UI reactivity.

3. **Phase 3: Optimization & Production (Weeks 9-12)**
Conduct aggressive load testing to guarantee that concurrent WebSocket connections perform flawlessly across many classrooms. Add efficient memory management, robust error/reconnection mechanisms, and deploy the fully documented MVP.

## Relevance to GSoC 2026
This PoC directly addresses the requirements outlined in my proposal for extending EduAid. By migrating from static, solitary document-based interactions to a highly collaborative, event-driven multiplayer architecture (via `Flask-SocketIO` and `React`), EduAid's educational impact scales significantly. It becomes a versatile, real-time teaching tool for modern classrooms without compromising its core, offline-first generation mechanisms.

**Author**: Aditya Agrawal  
GSoC 2026 applicant, EduAid project