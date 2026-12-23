# 🇨🇦 Canada NOC & Credential Alignment Mapper

An end-to-end AI career and immigration intelligence platform that benchmarks candidate resumes against **all 516 official Government of Canada NOC 2021 unit groups**. Built with **Python (FastAPI)**, **PostgreSQL (`pgvector`)**, **Google Gemini**, and **Next.js (TypeScript)**, the system performs semantic vector retrieval, line-by-line official duty verification, Express Entry TEER checks, and provincial regulatory guidance (Alberta APEGA, CRNA, CPA, and AAIP).

🔗 **Live Demo:** _(Add your Vercel URL here)_
👤 **Portfolio:** [samirkarki675.com.np](https://samirkarki675.com.np)

---

## ✨ Key Features

- **516 Official ESDC NOC 2021 Profiles Indexed:** Ingests and merges Statistics Canada's _Classification Structure_ and _Elements_ datasets (including official main duties and employment requirements) into PostgreSQL with `pgvector` HNSW indexing.
- **PDF & Raw Text Resume Parsing:** Extracts structured text from uploaded PDF resumes server-side using `PyMuPDF` (`fitz`) or accepts raw text / one-click sample candidate profiles.
- **Semantic Vector Retrieval (`pgvector`):** Generates 768-dimensional embeddings (`gemini-embedding-001`) and executes cosine similarity search to retrieve the top 3 matching 5-digit NOC occupations.
- **Deterministic Structured Gap Audit:** Uses Pydantic schemas with `gemini-3.5-flash-lite` to audit candidate experience against official ESDC main duties (`[PASS]` vs. `[GAP]`), flag missing Canadian keywords, and generate copy-ready resume bullet rewrites.
- **Provincial Licensing & Pathway Intelligence:** Automatically surfaces jurisdiction-specific regulatory requirements (e.g., **APEGA** P.Eng. licensing in Alberta, **CRNA** for nursing, **CPA Alberta**, and **AAIP** pathways).
- **Editorial Dark / Light Mode UI:** Built with Next.js App Router, TypeScript, and Tailwind CSS with instant theme switching.

---

## 🏗️ System Architecture

```text
┌──────────────────────┐       POST /api/analyze        ┌──────────────────────────┐
│   Next.js Frontend   │ ─────────────────────────────▶ │   Python FastAPI Server  │
│ (TypeScript/Tailwind)│   (PDF File / Text + Province) │  (PyMuPDF + Pydantic)    │
└──────────────────────┘                                └────────────┬─────────────┘
           ▲                                                         │
           │                                        1. Embed Resume  │  2. Cosine Search
           │ Structured JSON Report                                  ▼
           │ (TEER, Duty Audit, Rewrites)               ┌──────────────────────────┐
           └────────────────────────────────────────────│   Supabase PostgreSQL    │
                                                        │   pgvector (HNSW Index)  │
                                                        │  516 NOC 2021 Profiles   │
                                                        └──────────────────────────┘
```

---

## 🛠️ Tech Stack

- **Backend:** Python 3.11, FastAPI, Uvicorn, Pydantic v2, PyMuPDF (`fitz`), Pandas
- **AI & Embeddings:** Google GenAI SDK (`gemini-embedding-001` @ 768 dims, `gemini-3.5-flash-lite` with structured JSON outputs)
- **Database & Vector Search:** PostgreSQL with `pgvector` (`HNSW` cosine distance index) hosted on Supabase
- **Frontend:** Next.js 16 (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
- **Deployment:** Render (FastAPI backend) & Vercel (Next.js frontend)

---

## 📂 Project Structure

```text
canada-noc-mapper/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py         # PostgreSQL + pgvector connection helper
│   │   ├── schemas.py          # Strict Pydantic response & LLM output models
│   │   └── main.py             # FastAPI endpoints (/health, /api/analyze)
│   ├── data/                   # Official Statistics Canada NOC 2021 CSVs
│   ├── scripts/
│   │   └── ingest_noc.py       # ETL pipeline: merges CSVs, embeds, & upserts to DB
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css     # Dark/Light theme CSS custom properties
│   │   │   └── page.tsx        # Main landing & audit page
│   │   └── components/
│   │       ├── AnalyzerForm.tsx    # PDF/Text input workbench & sample presets
│   │       ├── ResultsSection.tsx  # Numbered NOC match cards & duty audit UI
│   │       └── ThemeToggle.tsx     # Persistent Dark/Light mode switcher
│   └── package.json
└── README.md
```

---

## 🚀 Local Setup & Installation

### 1. Database Setup (PostgreSQL + `pgvector`)

Run the following SQL in your PostgreSQL / Supabase SQL Editor:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS noc_occupations (
    id SERIAL PRIMARY KEY,
    noc_code VARCHAR(10) UNIQUE NOT NULL,
    teer_level VARCHAR(5) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    main_duties TEXT,
    employment_requirements TEXT,
    alberta_licensing_notes TEXT,
    embedding vector(768)
);
```

### 2. Backend Setup & Data Ingestion

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `backend/.env` file:

```env
DATABASE_URL=postgresql://user:password@host:6543/postgres
GEMINI_API_KEY=your_gemini_api_key
```

Run the ETL ingestion script to embed and load all 516 NOC occupations, then build the HNSW vector index:

```bash
python scripts/ingest_noc.py
```

```sql
CREATE INDEX ON noc_occupations USING hnsw (embedding vector_cosine_ops);
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Interactive API docs will be available at `http://127.0.0`.

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `frontend/.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the Next.js development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 🌐 Deployment

- **Backend (Render):** Deployed as a Python Web Service with root directory `backend`, build command `pip install -r requirements.txt`, and start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- **Frontend (Vercel):** Deployed with root directory `frontend` and `NEXT_PUBLIC_API_URL` pointing to the live Render service URL.

---

## 📄 Data Attribution

Occupation classifications, unit group definitions, main duties, and employment requirements are sourced from **Statistics Canada / Employment and Social Development Canada (ESDC) — National Occupational Classification (NOC) 2021 Version 1.0** via the Government of Canada Open Government Portal.
