import logging
import os
import base64
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename

from app.auth_service import register_user, authenticate_user
from app.skill_extractor import extract_skills
from app.recommendation_engine import get_recommendations, compute_skill_gap
from app.models import Job, JobSkill, UserSkill, SavedJob, User, JobApplication
from app import SessionLocal, mongo_db

logger = logging.getLogger(__name__)
api_bp = Blueprint('api', __name__)

UPLOAD_FOLDER = '/tmp/resume_uploads'
ALLOWED_EXTENSIONS = {'pdf', 'docx', 'txt'}
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ─── Learning Resources Database ──────────────────────────────────
LEARNING_RESOURCES = {
    "python": {
        "youtube": ["https://www.youtube.com/watch?v=_uQrJ0TkZlc", "https://www.youtube.com/watch?v=rfscVS0vtbw"],
        "courses": ["https://www.coursera.org/specializations/python", "https://www.udemy.com/course/complete-python-bootcamp/"],
        "books": ["Automate the Boring Stuff with Python by Al Sweigart", "Python Crash Course by Eric Matthes"]
    },
    "java": {
        "youtube": ["https://www.youtube.com/watch?v=eIrMbAQSU34", "https://www.youtube.com/watch?v=grEKMHGYyns"],
        "courses": ["https://www.coursera.org/specializations/java-programming", "https://www.udemy.com/course/java-the-complete-java-developer-course/"],
        "books": ["Head First Java by Kathy Sierra", "Effective Java by Joshua Bloch"]
    },
    "javascript": {
        "youtube": ["https://www.youtube.com/watch?v=PkZNo7MFNFg", "https://www.youtube.com/watch?v=W6NZfCO5SIk"],
        "courses": ["https://www.udemy.com/course/the-complete-javascript-course/", "https://www.coursera.org/learn/javascript"],
        "books": ["Eloquent JavaScript by Marijn Haverbeke", "You Don't Know JS by Kyle Simpson"]
    },
    "react": {
        "youtube": ["https://www.youtube.com/watch?v=bMknfKXIFA8", "https://www.youtube.com/watch?v=w7ejDZ8SWv8"],
        "courses": ["https://www.udemy.com/course/react-the-complete-guide/", "https://www.coursera.org/learn/react-basics"],
        "books": ["Learning React by Alex Banks", "React Up and Running by Stoyan Stefanov"]
    },
    "sql": {
        "youtube": ["https://www.youtube.com/watch?v=HXV3zeQKqGY", "https://www.youtube.com/watch?v=7S_tz1z_5bA"],
        "courses": ["https://www.coursera.org/learn/sql-for-data-science", "https://www.udemy.com/course/the-complete-sql-bootcamp/"],
        "books": ["Learning SQL by Alan Beaulieu", "SQL in 10 Minutes by Ben Forta"]
    },
    "machine learning": {
        "youtube": ["https://www.youtube.com/watch?v=Gv9_4yMHFhI", "https://www.youtube.com/watch?v=7eh4d6sabA0"],
        "courses": ["https://www.coursera.org/learn/machine-learning", "https://www.udemy.com/course/machinelearning/"],
        "books": ["Hands-On Machine Learning by Aurelien Geron", "Pattern Recognition by Christopher Bishop"]
    },
    "docker": {
        "youtube": ["https://www.youtube.com/watch?v=fqMOX6JJhGo", "https://www.youtube.com/watch?v=3c-iBn73dDE"],
        "courses": ["https://www.udemy.com/course/docker-mastery/", "https://www.coursera.org/learn/docker-containers"],
        "books": ["Docker Deep Dive by Nigel Poulton", "Docker in Action by Jeff Nickoloff"]
    },
    "aws": {
        "youtube": ["https://www.youtube.com/watch?v=k1RI5locZE4", "https://www.youtube.com/watch?v=SOTamWNgDKc"],
        "courses": ["https://www.coursera.org/professional-certificates/aws-cloud-solutions-architect", "https://www.udemy.com/course/aws-certified-solutions-architect-associate/"],
        "books": ["AWS Certified Solutions Architect Study Guide", "Amazon Web Services in Action"]
    },
    "kubernetes": {
        "youtube": ["https://www.youtube.com/watch?v=X48VuDVv0do", "https://www.youtube.com/watch?v=s_o8dwzRlu4"],
        "courses": ["https://www.udemy.com/course/certified-kubernetes-administrator/", "https://www.coursera.org/learn/google-kubernetes-engine"],
        "books": ["Kubernetes in Action by Marko Luksa", "The Kubernetes Book by Nigel Poulton"]
    },
    "typescript": {
        "youtube": ["https://www.youtube.com/watch?v=BwuLxPH8IDs", "https://www.youtube.com/watch?v=30LWjhZzg50"],
        "courses": ["https://www.udemy.com/course/understanding-typescript/", "https://www.coursera.org/learn/typescript"],
        "books": ["Programming TypeScript by Boris Cherny", "Effective TypeScript by Dan Vanderkam"]
    },
    "git": {
        "youtube": ["https://www.youtube.com/watch?v=RGOj5yH7evk", "https://www.youtube.com/watch?v=8JJ101D3knE"],
        "courses": ["https://www.coursera.org/learn/version-control-with-git", "https://www.udemy.com/course/git-complete/"],
        "books": ["Pro Git by Scott Chacon", "Version Control with Git by Jon Loeliger"]
    },
    "tensorflow": {
        "youtube": ["https://www.youtube.com/watch?v=tPYj3fFJGjk", "https://www.youtube.com/watch?v=6g4O5UOH304"],
        "courses": ["https://www.coursera.org/professional-certificates/tensorflow-in-practice", "https://www.udemy.com/course/tensorflow-developer-certificate/"],
        "books": ["Deep Learning with Python by Francois Chollet", "Hands-On ML with Scikit-Learn and TensorFlow"]
    },
    "deep learning": {
        "youtube": ["https://www.youtube.com/watch?v=aircAruvnKk", "https://www.youtube.com/watch?v=VyWAvY2CF9c"],
        "courses": ["https://www.coursera.org/specializations/deep-learning", "https://www.udemy.com/course/deeplearning/"],
        "books": ["Deep Learning by Ian Goodfellow", "Neural Networks and Deep Learning by Michael Nielsen"]
    },
    "data analysis": {
        "youtube": ["https://www.youtube.com/watch?v=r-uOLxNrNk8", "https://www.youtube.com/watch?v=GPVsHOlRBBI"],
        "courses": ["https://www.coursera.org/professional-certificates/google-data-analytics", "https://www.udemy.com/course/the-data-analyst-course/"],
        "books": ["Python for Data Analysis by Wes McKinney", "Storytelling with Data by Cole Nussbaumer"]
    },
    "angular": {
        "youtube": ["https://www.youtube.com/watch?v=3qBXWUpoPHo", "https://www.youtube.com/watch?v=k5E2AVpwsko"],
        "courses": ["https://www.udemy.com/course/the-complete-guide-to-angular-2/", "https://www.coursera.org/learn/angular"],
        "books": ["Angular Development with TypeScript by Yakov Fain", "ng-book: The Complete Guide to Angular"]
    },
    "flask": {
        "youtube": ["https://www.youtube.com/watch?v=Z1RJmh_OqeA", "https://www.youtube.com/watch?v=dam0GPOAvVI"],
        "courses": ["https://www.udemy.com/course/rest-api-flask-and-python/", "https://www.coursera.org/learn/python-flask"],
        "books": ["Flask Web Development by Miguel Grinberg", "Building Web APIs with Flask"]
    },
    "mongodb": {
        "youtube": ["https://www.youtube.com/watch?v=ExcRbA7fy_A", "https://www.youtube.com/watch?v=ofme2o29ngU"],
        "courses": ["https://www.coursera.org/learn/introduction-mongodb", "https://www.udemy.com/course/mongodb-the-complete-developers-guide/"],
        "books": ["MongoDB: The Definitive Guide by Shannon Bradshaw", "MongoDB in Action by Kyle Banker"]
    },
    "postgresql": {
        "youtube": ["https://www.youtube.com/watch?v=qw--VYLpxG4", "https://www.youtube.com/watch?v=85pG_pDkITY"],
        "courses": ["https://www.udemy.com/course/the-complete-python-postgresql-developer-course/", "https://www.coursera.org/learn/postgresql"],
        "books": ["PostgreSQL Up and Running by Regina Obe", "Mastering PostgreSQL by Hans-Jurgen Schonig"]
    },
}

def get_learning_resources(skill_name):
    key = skill_name.lower().strip()
    if key in LEARNING_RESOURCES:
        return LEARNING_RESOURCES[key]
    # Partial match
    for k, v in LEARNING_RESOURCES.items():
        if k in key or key in k:
            return v
    # Generic fallback
    return {
        "youtube": [f"https://www.youtube.com/results?search_query={skill_name.replace(' ', '+')}+tutorial"],
        "courses": [f"https://www.coursera.org/search?query={skill_name.replace(' ', '+')}", f"https://www.udemy.com/courses/search/?q={skill_name.replace(' ', '+')}"],
        "books": [f"Search for '{skill_name}' books on Amazon or O'Reilly"]
    }


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_text_from_file(filepath):
    ext = filepath.rsplit('.', 1)[1].lower()
    if ext == 'txt':
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    elif ext == 'pdf':
        try:
            import PyPDF2
            text = ''
            with open(filepath, 'rb') as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    text += page.extract_text() or ''
            return text
        except ImportError:
            return ''
    elif ext == 'docx':
        try:
            import docx
            doc = docx.Document(filepath)
            return '\n'.join([para.text for para in doc.paragraphs])
        except ImportError:
            return ''
    return ''


# ─── Auth ──────────────────────────────────────────────────────────
@api_bp.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data or not all(k in data for k in ('email', 'password', 'name')):
        return jsonify({'error': 'Missing email, password, or name'}), 422
    result = register_user(data['email'], data['password'], data['name'])
    if 'error' in result:
        return jsonify({'error': result['error']}), result['status']
    access_token = create_access_token(identity=str(result['id']))
    refresh_token = create_refresh_token(identity=str(result['id']))
    return jsonify({'access_token': access_token, 'refresh_token': refresh_token, 'user': {'id': result['id'], 'email': result['email'], 'name': result['name']}}), 201


@api_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not all(k in data for k in ('email', 'password')):
        return jsonify({'error': 'Missing email or password'}), 422
    result = authenticate_user(data['email'], data['password'])
    if 'error' in result:
        return jsonify({'error': result['error']}), result['status']
    access_token = create_access_token(identity=str(result['id']))
    refresh_token = create_refresh_token(identity=str(result['id']))
    return jsonify({'access_token': access_token, 'refresh_token': refresh_token, 'user': {'id': result['id'], 'email': result['email'], 'name': result['name']}}), 200


# ─── User Profile ─────────────────────────────────────────────────
@api_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())
    session = SessionLocal()
    try:
        user = session.query(User).filter_by(id=user_id).first()
        if not user:
            return jsonify({'error': 'User not found'}), 404
        profile = mongo_db.user_profiles.find_one({'user_id': user_id}) or {}
        resumes = list(mongo_db.user_resumes.find({'user_id': user_id}, {'_id': 0, 'file_data': 0}).sort('uploaded_at', -1))
        return jsonify({
            'id': user.id, 'email': user.email, 'name': user.name,
            'phone': profile.get('phone', ''), 'location': profile.get('location', ''),
            'experience': profile.get('experience', ''), 'education': profile.get('education', ''),
            'resume_text': profile.get('resume_text', ''), 'skills': profile.get('skills', []),
            'resume_filename': profile.get('resume_filename', ''),
            'resumes': resumes,
        }), 200
    finally:
        session.close()


@api_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    mongo_db.user_profiles.update_one(
        {'user_id': user_id},
        {'$set': {'user_id': user_id, 'phone': data.get('phone', ''), 'location': data.get('location', ''),
                  'experience': data.get('experience', ''), 'education': data.get('education', ''),
                  'skills': data.get('skills', []), 'updated_at': datetime.utcnow()}},
        upsert=True)
    return jsonify({'message': 'Profile updated'}), 200


# ─── Resume Upload (stores in MongoDB) ─────────────────────────────
@api_bp.route('/upload-resume', methods=['POST'])
@jwt_required()
def upload_resume():
    user_id = int(get_jwt_identity())
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file. Use PDF, DOCX, or TXT'}), 400

    filename = secure_filename(file.filename)
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    try:
        text = extract_text_from_file(filepath)
        if not text.strip():
            return jsonify({'error': 'Could not extract text from file'}), 400
        skills = extract_skills(text)

        # Read file bytes for storage
        with open(filepath, 'rb') as f:
            file_data = base64.b64encode(f.read()).decode('utf-8')

        # Store resume in MongoDB
        resume_doc = {
            'user_id': user_id, 'filename': filename,
            'file_data': file_data, 'file_type': filename.rsplit('.', 1)[1].lower(),
            'skills_extracted': skills, 'uploaded_at': datetime.utcnow(),
        }
        mongo_db.user_resumes.insert_one(resume_doc)

        # Update profile with latest skills
        mongo_db.user_profiles.update_one(
            {'user_id': user_id},
            {'$set': {'user_id': user_id, 'resume_text': text[:5000], 'skills': skills,
                      'resume_filename': filename, 'updated_at': datetime.utcnow()}},
            upsert=True)

        return jsonify({'skills': skills, 'count': len(skills), 'filename': filename}), 200
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)


@api_bp.route('/resumes', methods=['GET'])
@jwt_required()
def get_resumes():
    user_id = int(get_jwt_identity())
    resumes = list(mongo_db.user_resumes.find({'user_id': user_id}, {'_id': 0, 'file_data': 0}).sort('uploaded_at', -1))
    for r in resumes:
        r['uploaded_at'] = r['uploaded_at'].isoformat() if r.get('uploaded_at') else ''
    return jsonify({'resumes': resumes, 'count': len(resumes)}), 200


@api_bp.route('/resumes/<filename>', methods=['DELETE'])
@jwt_required()
def delete_resume(filename):
    user_id = int(get_jwt_identity())
    mongo_db.user_resumes.delete_one({'user_id': user_id, 'filename': filename})
    return jsonify({'message': 'Resume deleted'}), 200


# ─── Learning Resources ───────────────────────────────────────────
@api_bp.route('/learning-resources', methods=['POST'])
@jwt_required()
def learning_resources():
    data = request.get_json()
    skills = data.get('skills', [])
    if isinstance(skills, str):
        skills = [s.strip() for s in skills.split(',') if s.strip()]
    result = []
    for skill in skills[:10]:
        resources = get_learning_resources(skill)
        result.append({'skill': skill, **resources})
    return jsonify({'resources': result, 'count': len(result)}), 200


# ─── Recommendations ───────────────────────────────────────────────
@api_bp.route('/recommendations', methods=['POST'])
@jwt_required()
def recommendations():
    data = request.get_json()
    if not data or 'skills' not in data:
        return jsonify({'error': 'Missing skills field'}), 400
    skills_input = data['skills']
    if isinstance(skills_input, str):
        skills_list = [s.strip() for s in skills_input.split(',') if s.strip()]
    else:
        skills_list = skills_input
    if not skills_list:
        return jsonify({'error': 'No skills provided'}), 400
    try:
        results = get_recommendations(skills_list, top_k=10)
        return jsonify({'recommendations': results, 'count': len(results)}), 200
    except Exception as e:
        logger.error(f"Recommendation error: {e}")
        return jsonify({'error': 'Failed to generate recommendations'}), 500


# ─── Skill Gap ─────────────────────────────────────────────────────
@api_bp.route('/skill-gap', methods=['POST'])
@jwt_required()
def skill_gap():
    data = request.get_json()
    if not data or 'user_skills' not in data or 'job_id' not in data:
        return jsonify({'error': 'Missing user_skills or job_id'}), 400
    user_skills = data['user_skills']
    if isinstance(user_skills, str):
        user_skills = [s.strip() for s in user_skills.split(',') if s.strip()]
    job_id = data['job_id']
    session = SessionLocal()
    try:
        job = session.query(Job).filter_by(id=job_id).first()
        if not job:
            return jsonify({'error': 'Job not found'}), 404
        job_skills = session.query(JobSkill).filter_by(job_id=job_id).all()
        job_skill_dicts = [{'skill_name': js.skill_name, 'is_required': js.is_required} for js in job_skills]
        missing = compute_skill_gap(user_skills, job_skill_dicts)
        # Add learning resources for each missing skill
        for m in missing:
            m['resources'] = get_learning_resources(m['skill'])
        return jsonify({
            'job_id': job_id, 'job_title': job.title,
            'missing_skills': missing, 'gap_count': len(missing),
            'matched_count': len(job_skill_dicts) - len(missing),
            'total_required': len(job_skill_dicts),
        }), 200
    finally:
        session.close()


# ─── Save / Unsave Job ─────────────────────────────────────────────
@api_bp.route('/saved-jobs', methods=['POST'])
@jwt_required()
def save_job():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    job_id = data.get('job_id')
    if not job_id:
        return jsonify({'error': 'Missing job_id'}), 400
    session = SessionLocal()
    try:
        existing = session.query(SavedJob).filter_by(user_id=user_id, job_id=job_id).first()
        if existing:
            return jsonify({'message': 'Already saved', 'saved_job_id': existing.id}), 200
        saved = SavedJob(user_id=user_id, job_id=job_id)
        session.add(saved); session.commit()
        return jsonify({'message': 'Job saved', 'saved_job_id': saved.id}), 201
    finally:
        session.close()


@api_bp.route('/saved-jobs/<int:job_id>', methods=['DELETE'])
@jwt_required()
def unsave_job(job_id):
    user_id = int(get_jwt_identity())
    session = SessionLocal()
    try:
        saved = session.query(SavedJob).filter_by(user_id=user_id, job_id=job_id).first()
        if saved:
            session.delete(saved); session.commit()
        return jsonify({'message': 'Unsaved'}), 200
    finally:
        session.close()


@api_bp.route('/saved-jobs', methods=['GET'])
@jwt_required()
def get_saved_jobs():
    user_id = int(get_jwt_identity())
    session = SessionLocal()
    try:
        saved = session.query(SavedJob).filter_by(user_id=user_id).all()
        result = []
        for s in saved:
            job = session.query(Job).filter_by(id=s.job_id).first()
            if job:
                result.append({'saved_id': s.id, 'job_id': job.id, 'title': job.title,
                               'company': job.company, 'location': job.location,
                               'saved_at': s.saved_at.isoformat() if s.saved_at else ''})
        return jsonify({'saved_jobs': result, 'count': len(result)}), 200
    finally:
        session.close()


# ─── Job Applications ──────────────────────────────────────────────
@api_bp.route('/applications', methods=['POST'])
@jwt_required()
def apply_to_job():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    job_id = data.get('job_id')
    if not job_id:
        return jsonify({'error': 'Missing job_id'}), 400
    session = SessionLocal()
    try:
        existing = session.query(JobApplication).filter_by(user_id=user_id, job_id=job_id).first()
        if existing:
            return jsonify({'error': 'Already applied', 'application_id': existing.id}), 409
        job = session.query(Job).filter_by(id=job_id).first()
        if not job:
            return jsonify({'error': 'Job not found'}), 404
        app_record = JobApplication(user_id=user_id, job_id=job_id, status='applied', cover_note=data.get('cover_note', ''))
        session.add(app_record); session.commit()
        return jsonify({'message': f'Applied to {job.title} at {job.company}', 'application_id': app_record.id,
                        'status': 'applied', 'applied_at': app_record.applied_at.isoformat()}), 201
    finally:
        session.close()


@api_bp.route('/applications', methods=['GET'])
@jwt_required()
def get_applications():
    user_id = int(get_jwt_identity())
    session = SessionLocal()
    try:
        apps = session.query(JobApplication).filter_by(user_id=user_id).order_by(JobApplication.applied_at.desc()).all()
        result = []
        for a in apps:
            job = session.query(Job).filter_by(id=a.job_id).first()
            if job:
                result.append({'application_id': a.id, 'job_id': job.id, 'title': job.title,
                               'company': job.company, 'location': job.location, 'status': a.status,
                               'applied_at': a.applied_at.isoformat(), 'response_note': a.response_note or ''})
        return jsonify({'applications': result, 'count': len(result)}), 200
    finally:
        session.close()


@api_bp.route('/applications/<int:app_id>', methods=['PUT'])
@jwt_required()
def update_application(app_id):
    user_id = int(get_jwt_identity())
    data = request.get_json()
    session = SessionLocal()
    try:
        app_record = session.query(JobApplication).filter_by(id=app_id, user_id=user_id).first()
        if not app_record:
            return jsonify({'error': 'Not found'}), 404
        if 'status' in data: app_record.status = data['status']
        if 'response_note' in data: app_record.response_note = data['response_note']
        session.commit()
        return jsonify({'message': 'Updated', 'status': app_record.status}), 200
    finally:
        session.close()


# ─── Skill Extraction & Job Details ────────────────────────────────
@api_bp.route('/extract-skills', methods=['POST'])
@jwt_required()
def extract():
    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({'error': 'Missing text'}), 400
    skills = extract_skills(data['text'][:10000])
    return jsonify({'skills': skills, 'count': len(skills)}), 200


@api_bp.route('/jobs/<int:job_id>', methods=['GET'])
@jwt_required()
def get_job(job_id):
    session = SessionLocal()
    try:
        job = session.query(Job).filter_by(id=job_id).first()
        if not job:
            return jsonify({'error': 'Not found'}), 404
        job_skills = session.query(JobSkill).filter_by(job_id=job_id).all()
        description = ''
        mongo_doc = mongo_db.job_descriptions.find_one({'job_id': job_id})
        if mongo_doc: description = mongo_doc.get('description', '')
        return jsonify({'id': job.id, 'title': job.title, 'company': job.company,
                        'location': job.location, 'salary_min': job.salary_min, 'salary_max': job.salary_max,
                        'url': job.url, 'description': description,
                        'skills': [{'name': js.skill_name, 'required': js.is_required} for js in job_skills]}), 200
    finally:
        session.close()


@api_bp.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'}), 200
