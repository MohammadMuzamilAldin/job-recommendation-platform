import spacy
from spacy.matcher import PhraseMatcher
import logging

logger = logging.getLogger(__name__)

# Common tech skills for pattern matching
SKILL_PATTERNS = [
    "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "Go", "Rust", "Ruby", "PHP",
    "Swift", "Kotlin", "Scala", "R", "MATLAB", "Perl", "Shell", "Bash",
    "React", "Angular", "Vue", "Next.js", "Node.js", "Express", "Django", "Flask",
    "Spring Boot", "FastAPI", "Rails", "Laravel",
    "HTML", "CSS", "Tailwind CSS", "Bootstrap", "SASS", "LESS",
    "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "Cassandra",
    "DynamoDB", "Firebase", "SQLite", "Oracle", "SQL Server",
    "AWS", "Azure", "GCP", "Google Cloud", "Heroku", "DigitalOcean", "Vercel",
    "Docker", "Kubernetes", "Terraform", "Ansible", "Jenkins", "GitHub Actions",
    "CI/CD", "DevOps", "Linux", "Git", "GitHub", "GitLab", "Bitbucket",
    "Machine Learning", "Deep Learning", "NLP", "Natural Language Processing",
    "Computer Vision", "TensorFlow", "PyTorch", "Keras", "scikit-learn",
    "Pandas", "NumPy", "Matplotlib", "Jupyter", "OpenCV",
    "BERT", "GPT", "Transformer", "Neural Network", "Random Forest",
    "REST API", "GraphQL", "gRPC", "WebSocket", "Microservices",
    "Agile", "Scrum", "Kanban", "Jira", "Confluence",
    "Data Analysis", "Data Engineering", "Data Science", "ETL",
    "Apache Spark", "Apache Kafka", "Hadoop", "Airflow", "Snowflake",
    "Power BI", "Tableau", "Looker",
    "Figma", "Sketch", "Adobe XD", "UI/UX", "User Research",
    "OAuth", "JWT", "SAML", "SSO", "Cybersecurity", "Penetration Testing",
    "Unit Testing", "Integration Testing", "Selenium", "Cypress", "Jest", "pytest",
    "Communication", "Leadership", "Problem Solving", "Teamwork", "Project Management",
]

_nlp = None
_matcher = None


def _init_nlp():
    global _nlp, _matcher
    if _nlp is None:
        logger.info("Loading spaCy model...")
        _nlp = spacy.load("en_core_web_sm")
        _matcher = PhraseMatcher(_nlp.vocab, attr="LOWER")
        patterns = [_nlp.make_doc(skill) for skill in SKILL_PATTERNS]
        _matcher.add("SKILLS", patterns)
        logger.info(f"Loaded {len(SKILL_PATTERNS)} skill patterns")
    return _nlp, _matcher


def extract_skills(text: str) -> list[str]:
    """Extract and deduplicate skills from text using spaCy NER + pattern matching."""
    nlp, matcher = _init_nlp()
    doc = nlp(text[:10000])  # Limit input length

    skills = set()

    # PhraseMatcher-based extraction
    matches = matcher(doc)
    for match_id, start, end in matches:
        span = doc[start:end]
        # Normalize to title case for consistency
        skill = span.text.strip()
        skills.add(skill.lower())

    # Also check NER for ORG/PRODUCT entities that might be tech names
    for ent in doc.ents:
        if ent.label_ in ('ORG', 'PRODUCT') and len(ent.text) > 1:
            lower = ent.text.lower()
            # Only add if it matches a known skill pattern
            for pattern in SKILL_PATTERNS:
                if pattern.lower() == lower:
                    skills.add(lower)
                    break

    # Map back to canonical casing
    skill_map = {s.lower(): s for s in SKILL_PATTERNS}
    canonical = []
    for s in sorted(skills):
        canonical.append(skill_map.get(s, s.title()))

    return canonical
