"""
Multi-Source Job Ingestion Pipeline

Sources:
  1. Adzuna API (free) — primary source
  2. JSearch API via RapidAPI (free tier) — aggregates LinkedIn, Indeed, Glassdoor

Usage:
    python scripts/job_ingestor.py [--pages 10] [--source all]
    
For scheduled auto-refresh (every 24 hours):
    python scripts/job_ingestor.py --schedule
"""

import os
import sys
import logging
import argparse
import requests
import time
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from pinecone import Pinecone, ServerlessSpec
from app import SessionLocal, mongo_db
from app.models import Base, Job, JobSkill
from app import engine
from app.skill_extractor import extract_skills
from app.embedding_service import encode_skills, EMBEDDING_DIM

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')
logger = logging.getLogger(__name__)


# ═══════════════════════════════════════════════════════════════════
# ADZUNA SOURCE
# ═══════════════════════════════════════════════════════════════════
def fetch_adzuna_jobs(country='us', category='it-jobs', page=1, results_per_page=50):
    app_id = os.getenv('ADZUNA_APP_ID')
    app_key = os.getenv('ADZUNA_APP_KEY')
    if not app_id or not app_key:
        logger.warning("Adzuna API keys not set, skipping Adzuna source")
        return []

    url = f"https://api.adzuna.com/v1/api/jobs/{country}/search/{page}"
    params = {
        'app_id': app_id, 'app_key': app_key,
        'results_per_page': results_per_page,
        'category': category, 'content-type': 'application/json',
    }
    try:
        response = requests.get(url, params=params, timeout=30)
        response.raise_for_status()
        return response.json().get('results', [])
    except Exception as e:
        logger.error(f"Adzuna fetch error (page {page}): {e}")
        return []


def parse_adzuna_job(job_data):
    return {
        'external_id': f"adzuna_{job_data.get('id', '')}",
        'title': job_data.get('title', 'Untitled'),
        'company': job_data.get('company', {}).get('display_name', 'Unknown'),
        'location': job_data.get('location', {}).get('display_name', 'Unknown'),
        'description': job_data.get('description', ''),
        'salary_min': job_data.get('salary_min'),
        'salary_max': job_data.get('salary_max'),
        'url': job_data.get('redirect_url', ''),
        'source': 'Adzuna',
    }


# ═══════════════════════════════════════════════════════════════════
# JSEARCH SOURCE (RapidAPI - aggregates LinkedIn, Indeed, Glassdoor)
# ═══════════════════════════════════════════════════════════════════
def fetch_jsearch_jobs(query='software developer', page=1, num_pages=1):
    api_key = os.getenv('RAPIDAPI_KEY')
    if not api_key:
        logger.warning("RapidAPI key not set, skipping JSearch source")
        return []

    url = "https://jsearch.p.rapidapi.com/search"
    headers = {
        'X-RapidAPI-Key': api_key,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
    }
    params = {
        'query': query, 'page': str(page),
        'num_pages': str(num_pages), 'country': 'us',
    }
    try:
        response = requests.get(url, headers=headers, params=params, timeout=30)
        response.raise_for_status()
        return response.json().get('data', [])
    except Exception as e:
        logger.error(f"JSearch fetch error (page {page}): {e}")
        return []


def parse_jsearch_job(job_data):
    source = 'JSearch'
    employer = job_data.get('employer_name', 'Unknown')
    # Detect original source
    via = job_data.get('job_posted_at_datetime_utc', '')
    if job_data.get('job_apply_link', ''):
        link = job_data['job_apply_link'].lower()
        if 'linkedin' in link: source = 'LinkedIn'
        elif 'indeed' in link: source = 'Indeed'
        elif 'glassdoor' in link: source = 'Glassdoor'
        elif 'dice' in link: source = 'Dice'
        elif 'ziprecruiter' in link: source = 'ZipRecruiter'

    city = job_data.get('job_city', '')
    state = job_data.get('job_state', '')
    location = f"{city}, {state}" if city else state or 'Remote'

    return {
        'external_id': f"jsearch_{job_data.get('job_id', '')}",
        'title': job_data.get('job_title', 'Untitled'),
        'company': employer,
        'location': location,
        'description': job_data.get('job_description', ''),
        'salary_min': job_data.get('job_min_salary'),
        'salary_max': job_data.get('job_max_salary'),
        'url': job_data.get('job_apply_link', ''),
        'source': source,
    }


# ═══════════════════════════════════════════════════════════════════
# COMMON INGESTION LOGIC
# ═══════════════════════════════════════════════════════════════════
def init_pinecone_index():
    pc = Pinecone(api_key=os.getenv('PINECONE_API_KEY'))
    index_name = os.getenv('PINECONE_INDEX', 'job-embeddings')
    existing = [idx.name for idx in pc.list_indexes()]
    if index_name not in existing:
        logger.info(f"Creating Pinecone index: {index_name}")
        pc.create_index(name=index_name, dimension=EMBEDDING_DIM, metric='cosine',
                        spec=ServerlessSpec(cloud='aws', region='us-east-1'))
    return pc.Index(index_name)


def ingest_parsed_jobs(parsed_jobs, pinecone_index, session):
    """Ingest a list of parsed job dicts into PostgreSQL + MongoDB + Pinecone."""
    ingested = 0
    skipped = 0
    batch_vectors = []

    for job_data in parsed_jobs:
        external_id = job_data['external_id']

        # Skip duplicates
        existing = session.query(Job).filter_by(external_id=external_id).first()
        if existing:
            skipped += 1
            continue

        description = job_data.get('description', '')
        skills = extract_skills(f"{job_data['title']} {description}")

        if not skills:
            skipped += 1
            continue

        # PostgreSQL
        job = Job(
            external_id=external_id, title=job_data['title'],
            company=job_data['company'], location=job_data['location'],
            salary_min=job_data.get('salary_min'), salary_max=job_data.get('salary_max'),
            url=job_data.get('url', ''),
        )
        session.add(job)
        session.flush()

        for skill in skills:
            session.add(JobSkill(job_id=job.id, skill_name=skill, is_required=True))

        # MongoDB
        mongo_db.job_descriptions.insert_one({
            'job_id': job.id, 'external_id': external_id,
            'description': description, 'source': job_data.get('source', 'Unknown'),
            'ingested_at': datetime.utcnow(),
        })

        # Pinecone vector
        embedding = encode_skills(skills)
        batch_vectors.append({
            'id': str(job.id), 'values': embedding,
            'metadata': {
                'title': job_data['title'][:200], 'company': job_data['company'][:100],
                'location': job_data['location'][:100], 'skills': ','.join(skills[:20]),
                'source': job_data.get('source', 'Unknown'),
            }
        })
        ingested += 1

    # Batch upsert to Pinecone
    if batch_vectors:
        # Pinecone allows max 100 vectors per upsert
        for i in range(0, len(batch_vectors), 100):
            batch = batch_vectors[i:i+100]
            pinecone_index.upsert(vectors=batch)
        logger.info(f"Upserted {len(batch_vectors)} vectors to Pinecone")

    session.commit()
    return ingested, skipped


def run_ingestion(pages=10, source='all'):
    """Run full ingestion from all configured sources."""
    Base.metadata.create_all(engine)
    pinecone_index = init_pinecone_index()
    session = SessionLocal()

    total_ingested = 0
    total_skipped = 0

    try:
        # ── ADZUNA ──
        if source in ('all', 'adzuna'):
            logger.info("=== Fetching from Adzuna ===")
            for page in range(1, pages + 1):
                logger.info(f"  Adzuna page {page}/{pages}...")
                raw_jobs = fetch_adzuna_jobs(page=page)
                if not raw_jobs:
                    break
                parsed = [parse_adzuna_job(j) for j in raw_jobs]
                ing, skip = ingest_parsed_jobs(parsed, pinecone_index, session)
                total_ingested += ing
                total_skipped += skip
                logger.info(f"  Page {page}: +{ing} ingested, {skip} skipped")
                time.sleep(0.5)  # Rate limit courtesy

        # ── JSEARCH (LinkedIn, Indeed, Glassdoor) ──
        if source in ('all', 'jsearch'):
            logger.info("=== Fetching from JSearch (LinkedIn/Indeed/Glassdoor) ===")
            search_queries = [
                'software developer', 'data engineer', 'frontend developer',
                'backend developer', 'machine learning engineer', 'devops engineer',
                'full stack developer', 'python developer', 'cloud engineer',
                'data analyst', 'cybersecurity analyst',
            ]
            for query in search_queries:
                logger.info(f"  JSearch query: '{query}'...")
                raw_jobs = fetch_jsearch_jobs(query=query, page=1, num_pages=1)
                if not raw_jobs:
                    continue
                parsed = [parse_jsearch_job(j) for j in raw_jobs]
                ing, skip = ingest_parsed_jobs(parsed, pinecone_index, session)
                total_ingested += ing
                total_skipped += skip
                logger.info(f"  '{query}': +{ing} ingested, {skip} skipped")
                time.sleep(1)  # Rate limit for free tier

    except Exception as e:
        session.rollback()
        logger.error(f"Ingestion error: {e}")
        raise
    finally:
        session.close()

    logger.info(f"\n{'='*50}")
    logger.info(f"INGESTION COMPLETE: {total_ingested} ingested, {total_skipped} skipped")
    logger.info(f"{'='*50}")

    # Log to MongoDB for tracking
    mongo_db.ingestion_logs.insert_one({
        'total_ingested': total_ingested, 'total_skipped': total_skipped,
        'source': source, 'pages': pages, 'completed_at': datetime.utcnow(),
    })

    return total_ingested


def run_scheduled(interval_hours=24):
    """Run ingestion on a schedule."""
    logger.info(f"Starting scheduled ingestion every {interval_hours} hours")
    while True:
        try:
            logger.info(f"\n--- Scheduled run at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} ---")
            run_ingestion(pages=10, source='all')
        except Exception as e:
            logger.error(f"Scheduled run failed: {e}")
        logger.info(f"Next run in {interval_hours} hours...")
        time.sleep(interval_hours * 3600)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Multi-source job ingestion')
    parser.add_argument('--pages', type=int, default=10, help='Pages to fetch per source')
    parser.add_argument('--source', default='all', choices=['all', 'adzuna', 'jsearch'], help='Which source to ingest from')
    parser.add_argument('--schedule', action='store_true', help='Run on a 24-hour schedule')
    args = parser.parse_args()

    if args.schedule:
        run_scheduled(interval_hours=24)
    else:
        run_ingestion(pages=args.pages, source=args.source)
