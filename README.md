# Intelligent Job Recommendation and Skill-Gap Analysis Platform

A full-stack career intelligence tool that provides semantic job recommendations and structured skill-gap analysis using Sentence-BERT, spaCy, and real job posting data.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  PRESENTATION TIER  │  React 18 + Tailwind CSS      │
├─────────────────────────────────────────────────────┤
│  BUSINESS LOGIC     │  Flask 3.0 REST API + JWT     │
├─────────────────────────────────────────────────────┤
│  ML PIPELINE        │  Sentence-BERT + spaCy 3.7    │
├─────────────────────────────────────────────────────┤
│  DATA STORAGE       │  PostgreSQL + MongoDB + Pinecone│
└─────────────────────────────────────────────────────┘
```

## Prerequisites

- Python 3.11+
- Node.js 20 LTS+
- Docker & Docker Compose (for databases)
- Pinecone account (free tier): https://www.pinecone.io/
- Adzuna API key (free): https://developer.adzuna.com/

## Quick Start

### 1. Clone & Setup Environment

```bash
git clone https://github.com/MohammadMuzamilAldin/job-recommendation-platform.git
cd job-recommendation-platform
cp .env.example .env
# Edit .env with your API keys (see below)
```

### 2. Start Databases (Docker)

```bash
docker-compose up -d
```

This starts PostgreSQL 16 and MongoDB 7 locally.

### 3. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm

# Initialize database tables
flask db-init

# Ingest jobs from Adzuna (first run)
python scripts/job_ingestor.py

# Start the API server
flask run --port 5000
```

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Environment Variables (.env)

```
# Database
DATABASE_URL=postgresql://jobplatform:jobplatform@localhost:5432/jobplatform
MONGODB_URI=mongodb://localhost:27017/jobplatform

# Pinecone
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX=job-embeddings

# Adzuna
ADZUNA_APP_ID=your_adzuna_app_id_here
ADZUNA_APP_KEY=your_adzuna_app_key_here

# JWT
JWT_SECRET_KEY=change-this-to-a-random-secret-string

# Flask
FLASK_APP=app
FLASK_ENV=development
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/v1/auth/register | No | Register new user |
| POST | /api/v1/auth/login | No | Login, returns JWT |
| POST | /api/v1/recommendations | JWT | Get top-10 job matches |
| POST | /api/v1/skill-gap | JWT | Analyze skill gaps for a job |
| GET  | /api/v1/jobs/:id | JWT | Get job details |

## Project Structure

```
job-recommendation-platform/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # Flask app factory
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── auth_service.py      # JWT authentication
│   │   ├── skill_extractor.py   # spaCy NER skill extraction
│   │   ├── embedding_service.py # Sentence-BERT wrapper
│   │   ├── recommendation_engine.py  # Pinecone query + MMR
│   │   └── routes.py            # API route handlers
│   ├── scripts/
│   │   └── job_ingestor.py      # Adzuna batch ingestion
│   ├── tests/
│   │   ├── test_auth.py
│   │   ├── test_skill_extractor.py
│   │   ├── test_embedding.py
│   │   └── test_recommendations.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/               # Page-level components
│   │   ├── services/            # API client (Axios)
│   │   └── context/             # Auth context
│   ├── package.json
│   └── tailwind.config.js
├── docker-compose.yml
├── .env.example
└── README.md
```

## Team

- **Varun Sai Dasari** — Data engineering, Flask API, database design, Pinecone integration, deployment
- **Muzamil Aldin Mohammad** — ML pipeline, Sentence-BERT, spaCy, recommendation engine
- **Subramanyam Reddy Kalpeti** — React frontend, dashboard, skill-gap visualization

## License

Graduate Capstone Project — Governors State University, Spring 2026
