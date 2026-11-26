# NexusAI — Autonomous Multi-Agent AI Platform

A production-grade, containerized full-stack multi-agent AI workspace built on a clean Microservices architecture orchestrated via Docker Compose.

NexusAI coordinates specialized agents (General Chat, Full-Stack Coding & Sandbox, Tavily Real-time Web Search, and PDFKit Deep Research) using `@langchain/langgraph` behind an Express/Redis API Gateway, backed by Firebase Auth, Razorpay Pro subscriptions, MongoDB, and Qdrant Vector DB.

---

## 1. System Architecture

```text
                                  [ Client Browser ]
                                          |
                              (Port 5173 / React + Vite)
                                          |
                                          v
                              +-----------------------+
                              |   API Gateway (:8000)  | <---> [ Redis (:6379) ]
                              |  (Proxy + Rate Limit) |      (Session Cache)
                              +-----------------------+
                                   |      |      |
             +---------------------+      |      +---------------------+
             |                            |                            |
             v                            v                            v
   +--------------------+      +--------------------+      +-----------------------+
   | Auth Service       |      | Payment Service    |      | AI Orchestrator       |
   | (Port 4001)        |      | (Port 4002)        |      | (Port 4003)           |
   | Firebase + JWT     |      | Razorpay Test SDK  |      | LangGraph Supervisor  |
   +--------------------+      +--------------------+      +-----------------------+
             |                            |                            |      |
             +------------+---------------+                            |      |
                          |                                            |      |
                          v                                            |      |
               +----------------------+                                |      |
               |   MongoDB (:27017)   | <------------------------------+      |
               | (Users, Orders,      |                                       |
               |  Conversations)      |                                       v
               +----------------------+                          +----------------------+
                                                                 |    Qdrant (:6333)    |
                                                                 |  (Vector Embeddings) |
                                                                 +----------------------+
```

---

## 2. Service Catalog & Port Mappings

| Service | Internal Port | External Port | Technology Stack | Responsibility |
| :--- | :---: | :---: | :--- | :--- |
| **`frontend`** | 5173 | 5173 | React 18, Vite, Tailwind CSS, Framer Motion | Linear/Perplexity dark UI, live pipeline pill, code sandbox |
| **`api-gateway`** | 8000 | 8000 | Node.js, Express, `http-proxy-middleware`, Redis | Reverse proxy routing, rate limiting, centralized error handling |
| **`auth-service`** | 4001 | 4001 | Node.js, Express, Mongoose, Firebase Admin | Token verification, guest demo fallback, user profiles & credits |
| **`payment-service`** | 4002 | 4002 | Node.js, Express, Razorpay SDK, Mongoose | Order creation, HMAC SHA256 signature verification, Pro upgrades |
| **`ai-orchestrator`** | 4003 | 4003 | Node.js, `@langchain/langgraph`, Gemini, Tavily, PDFKit | Supervisor router graph, specialized agents, PDF compiler |
| **`mongodb`** | 27017 | 27017 | MongoDB 7.0 | Persistent collections: `users`, `orders`, `conversations` |
| **`redis`** | 6379 | 6379 | Redis 7 Alpine | Session caching, rate limiting sliding window |
| **`qdrant`** | 6333 | 6333 | Qdrant Vector Engine | Semantic search and RAG embedding points |

---

## 3. Specialized Multi-Agent Swarm

The **AI Orchestrator** uses `@langchain/langgraph` to construct a stateful router graph:

```text
               +---------------------------+
               | User Prompt Submission    |
               +---------------------------+
                             |
                             v
               +---------------------------+
               | Supervisor Router Node    |
               +---------------------------+
                 /        |        |        \
                /         |        |         \
               v          v        v          v
   +---------------+ +-----------+ +------------+ +-------------+
   |  Chat Agent   | |  Coding   | |   Search   | | Media Agent |
   |  (Reasoning)  | |  (Sandbox)| |  (Tavily)  | |  (PDFKit)   |
   +---------------+ +-----------+ +------------+ +-------------+
               \          |        |          /
                \         |        |         /
                 v        v        v        v
               +---------------------------+
               | LangGraph State Synthesis |
               +---------------------------+
```

1. **`chat_agent`**: Delivers structured reasoning, conceptual analogies, and multi-turn dialogue.
2. **`coding_agent`**: Generates production-ready code with syntax highlighting and outputs an interactive HTML/CSS/JS payload rendered live in the frontend's sandboxed iframe tab.
3. **`search_agent`**: Executes real-time web queries through Tavily Search API, returning synthesized findings with clickable citation cards.
4. **`media_agent`**: Synthesizes a formal research dossier and compiles a publication-styled PDF document via `pdfkit` with a 1-click download button.

---

## 4. API Endpoints Table

### API Gateway (`http://localhost:8000`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Gateway status, Redis connection, and target health |
| `ALL` | `/api/auth/*` | Proxied to `auth-service:4001` |
| `ALL` | `/api/payments/*` | Proxied to `payment-service:4002` |
| `ALL` | `/api/ai/*` | Proxied to `ai-orchestrator:4003` |

### Auth Service (`http://localhost:4001` or `/api/auth`)
| Method | Endpoint | Payload / Params | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/verify-token` | `{ idToken, user }` | Verifies Firebase token, upserts User, caches in Redis |
| `POST` | `/guest-login` | None | Generates instant demo guest user with 50 credits |
| `GET` | `/profile/:uid` | `uid` (path param) | Returns user profile (Redis cache $\rightarrow$ MongoDB) |
| `POST` | `/deduct-credit` | `{ uid }` | Decrements credit balance for free users |
| `POST` | `/update-plan` | `{ uid, plan: 'pro' }` | Upgrades user to Pro plan |

### Payment Service (`http://localhost:4002` or `/api/payments`)
| Method | Endpoint | Payload | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/create-order` | `{ userId, amount, currency }` | Creates Razorpay order (₹499) with test fallback |
| `POST` | `/verify` | `{ razorpay_order_id, razorpay_payment_id, razorpay_signature, userId }` | Verifies HMAC SHA256 signature, upgrades user to Pro, clears Redis cache |
| `GET` | `/history/:userId`| None | Retrieves transaction audit history |

### AI Orchestrator (`http://localhost:4003` or `/api/ai`)
| Method | Endpoint | Payload / Params | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/execute` | `{ prompt, userId }` | Runs LangGraph supervisor graph, records to Mongo, returns agent response + artifacts |
| `GET` | `/conversations/:userId` | `userId` (path param) | Retrieves past multi-agent conversation history |
| `GET` | `/download-pdf/:reportId`| `reportId` (path param) | Streams generated PDFKit research dossier |

---

## 5. Quick Start Guide

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
- Node.js 18+ (optional, only if running outside Docker).

### Step 1: Clone & Configure Environment
The repository includes a ready-to-use `.env` file pre-configured with keys. You can also view the documented template:
```bash
cp .env.example .env
```

### Step 2: Launch Full Stack with Docker Compose
From the root directory:
```bash
docker compose up --build
```

Docker will build all microservices and start the full network:
- **Frontend Workspace:** `http://localhost:5173`
- **API Gateway:** `http://localhost:8000`
- **Auth Service:** `http://localhost:4001`
- **Payment Service:** `http://localhost:4002`
- **AI Orchestrator:** `http://localhost:4003`
- **Qdrant Dashboard:** `http://localhost:6333/dashboard`

---

## 6. End-to-End Walkthrough

1. **Instant Access:**
   - Open `http://localhost:5173`.
   - Click **"Instant Demo Guest Login (50 Credits)"** to start immediately without any setup steps.
2. **Coding Agent Demo:**
   - Prompt: *"Build an interactive dark-mode stopwatch component in HTML and JavaScript."*
   - Observe the **Live Agent Router Visualizer** route to `Coding Agent`.
   - Click the **"Live Sandbox Preview"** tab to interact with the rendered stopwatch in real-time.
3. **Search Agent Demo:**
   - Prompt: *"Search the web for latest AI agent frameworks and benchmarks."*
   - Observe routing to `Search Agent (Tavily)` and explore the clickable source cards.
4. **Media Agent & PDF Export Demo:**
   - Prompt: *"Generate an executive research dossier on microservices vs monolith architecture and compile a downloadable PDF."*
   - Observe routing to `Media Agent` and click **"Download PDF Report"** to receive the formatted PDF document.
5. **Razorpay Test Mode Upgrade:**
   - Click **"Upgrade to Pro"** in the sidebar.
   - Click **"Unlock Pro with Razorpay"** to complete the test payment and receive unlimited credits.
