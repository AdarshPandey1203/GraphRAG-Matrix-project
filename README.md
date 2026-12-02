<div align="center">

# Enterprise GraphRAG Matrix

**Multi-Agent Hybrid Retrieval Platform: Vector + BM25 + Knowledge Graph + Claim-by-Claim Verification**

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Free Tier AI](https://img.shields.io/badge/Free_Tier_AI-Gemini_%7C_Groq_%7C_OpenRouter_%7C_Local-6366f1?style=for-the-badge)](https://aistudio.google.com/apikey)
[![Docker Ready](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](./Dockerfile)

*Upload enterprise documents, automatically build a Hybrid Vector + Knowledge Graph index, stream multi-agent reasoning in real time, and verify every claim against source citations — with 100% Free-Tier AI models and zero-downtime local fallbacks.*

</div>

---

## Key Capabilities

- **Parallel Multi-Agent Orchestration (SSE Streaming):** Combines Domain Routing, Task Planning, Keyword Extraction, and Query Embedding in parallel for low-latency responses.
- **True Hybrid Retrieval (Vector + BM25 + Knowledge Graph):**
  - Dense semantic embeddings paired with lexical **BM25** scoring so exact IDs, figures, codes, and semantic concepts are retrieved accurately.
  - Multi-hop **Knowledge Graph** entity-relationship extraction and traversal via **Neo4j AuraDB** (with automatic local graph persistence fallback).
- **100% Free-Tier Multi-Provider Model Router:**
  - **Google Gemini Free Tier:** `gemini-2.5-flash`, `gemini-2.5-flash-lite`, `gemini-2.0-flash`
  - **Groq Free Tier (Optional):** `llama-3.3-70b-versatile`, `llama-3.1-8b-instant`
  - **OpenRouter `:free` (Optional):** `meta-llama/llama-3.3-70b-instruct:free`, `google/gemma-3-27b-it:free`
  - **Offline Local Engine:** Built-in deterministic hash-embeddings + BM25 + extractive synthesis & heuristic graph extraction — works even with **no external API keys or databases**.
- **Claim-by-Claim Hallucination Checker & RAGAS Telemetry:** Verifies generated statements against retrieved chunks, displays confidence scores, exact source citations, real latency (`ms`), token usage, and interactive SVG Knowledge Graph exploration.
- **Multi-Format Ingestion:** Drag-and-drop multi-file upload for **PDF** (with multimodal OCR fallback), **DOCX**, **XLSX/XLS**, **PPTX/PPT**, **CSV**, **JSON**, **Markdown**, **TXT**, and **Images** (`PNG/JPG/WEBP`), plus a **1-click Sample Enterprise Dataset**.

---

## Architecture

```mermaid
flowchart LR
    U[User Query + History] --> P1[Parallel Pre-Processor<br/>Router + Planner + Embedding]
    P1 --> V[Hybrid Vector + BM25 Search<br/>ChromaDB / Local Store]
    P1 --> G[Knowledge Graph Traversal<br/>Neo4j / Local Graph]
    V --> R[Grounded Reasoning Agent<br/>Auto Free Model Router]
    G --> R
    R --> C[Hallucination Checker<br/>Claim & Citation Verification]
    C --> UI[Live SSE Stream + SVG Graph + RAGAS Eval]
```

---

## Free Tools & Models Matrix

| Component | Primary (Free Tier) | Automatic Fallback (Zero Cost) |
| :--- | :--- | :--- |
| **LLM Reasoning** | Gemini 2.5 Flash / Groq Llama 3.3 70B / OpenRouter `:free` | Gemini 2.0 Flash → Local Extractive BM25 Engine |
| **Fast Routing & Planning** | Gemini 2.5 Flash-Lite / Groq Llama 3.1 8B | Deterministic Heuristic Router + Tokenizer |
| **Embeddings** | Gemini Embedding (`gemini-embedding-001`) | Deterministic Sparse-Hash Embeddings + BM25 |
| **Vector Store** | ChromaDB (`CHROMA_URL`) | Local Hybrid Vector + BM25 Store (`.local_store`) |
| **Knowledge Graph** | Neo4j AuraDB Free (`NEO4J_URI`) | Persistent Local Graph Store (`.local_store`) |
| **Guest Telemetry** | Firebase Firestore (Optional) | Ephemeral Local Session |

---

## Quick Start (Local)

### Prerequisites
- **Node.js 20+** and **npm**

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and add your free-tier API key(s):
```bash
cp .env.example .env.local
```

Minimum recommended configuration in `.env.local`:
```env
GEMINI_API_KEY="your_free_gemini_api_key"
# Optional extra free providers:
GROQ_API_KEY=""
OPENROUTER_API_KEY=""
```
> **Note:** Even without any API keys, the built-in **Local Extractive + BM25 + Graph Engine** works out of the box!

### 3. Run Development Server
```bash
npm run dev
```
Open **http://localhost:3000**, click **Quick Launch Demo Workspace**, and click **Load Sample Enterprise Docs** in the sidebar to test immediately.

### 4. Production Build & Start
```bash
npm run build
npm start
```

---

## Live Deployment (Free Cloud Hosting)

### Option A: Render (Free Web Service via `render.yaml`)
1. Push this repository to GitHub.
2. In [Render](https://render.com), click **New → Blueprint** (or **New → Web Service**) and connect your GitHub repo.
3. Render automatically reads `render.yaml`, builds with `npm ci && npm run build`, and starts `npm start`.
4. Add `GEMINI_API_KEY` (and optionally `GROQ_API_KEY`, `OPENROUTER_API_KEY`) in Render's **Environment** settings.

### Option B: Railway / Fly.io / Docker
Build and run anywhere using the included [`Dockerfile`](./Dockerfile):
```bash
docker build -t enterprise-graphrag-matrix .
docker run -p 3000:3000 -e GEMINI_API_KEY="your_key" enterprise-graphrag-matrix
```

---

## Security & Privacy Checklist

- All credentials, API keys, and Firebase configs are loaded exclusively via environment variables.
- `.gitignore` excludes `.env`, `.env.*`, `firebase-applet-config.json`, `*-credentials.json`, `.local_store/`, and `dist/`.
- Admin mode is disabled unless both `VITE_ADMIN_USERNAME` and `VITE_ADMIN_PASSWORD` are explicitly configured in your environment.

---

## Project Structure

```text
├── server.ts                          # Express API, SSE pipeline, Hybrid BM25+Vector & Graph engine
├── src/
│   ├── App.tsx                        # Responsive workspace, model state & SSE stream handler
│   ├── types.ts                       # Shared TypeScript interfaces
│   ├── lib/firebase.ts                # Optional env-driven Firestore client
│   └── components/
│       ├── Sidebar.tsx                # Drag-drop uploader, sample dataset loader & live infra status
│       ├── Chat.tsx                   # Free model selector, Fast Mode toggle, citations & markdown chat
│       ├── RightPanel.tsx             # Telemetry, Interactive Graph & RAGAS Evaluation tabs
│       ├── AgentMatrix.tsx            # Real-time agent log timeline
│       ├── GraphVisualization.tsx     # Interactive SVG entity-relationship graph
│       └── EvaluationPanel.tsx        # RAGAS metrics, latency, cost & retrieved chunks inspector
├── Dockerfile                         # Production container image
├── render.yaml                        # Render free-tier deployment blueprint
└── .env.example                       # Environment template (no secrets)
```
