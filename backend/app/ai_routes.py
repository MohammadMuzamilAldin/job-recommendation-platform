"""
AI Routes — Add these to your existing routes.py

Copy the imports and route functions into routes.py,
or save this as app/ai_routes.py and register it separately.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.ai_service import generate_cover_letter, analyze_resume, generate_interview_questions, get_career_advice
from app.models import Job, JobSkill, User
from app import SessionLocal, mongo_db

ai_bp = Blueprint('ai', __name__)


@ai_bp.route('/ai/cover-letter', methods=['POST'])
@jwt_required()
def cover_letter():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    job_id = data.get('job_id')
    if not job_id:
        return jsonify({'error': 'Missing job_id'}), 400

    session = SessionLocal()
    try:
        user = session.query(User).filter_by(id=user_id).first()
        job = session.query(Job).filter_by(id=job_id).first()
        if not job:
            return jsonify({'error': 'Job not found'}), 404

        profile = mongo_db.user_profiles.find_one({'user_id': user_id}) or {}
        skills = profile.get('skills', [])

        # Get job description from MongoDB
        desc_doc = mongo_db.job_descriptions.find_one({'job_id': job_id})
        description = desc_doc.get('description', '') if desc_doc else job.title

        letter = generate_cover_letter(
            user_name=user.name, user_email=user.email,
            user_skills=skills, job_title=job.title,
            company=job.company, job_description=description
        )
        return jsonify({'cover_letter': letter, 'job_title': job.title, 'company': job.company}), 200
    finally:
        session.close()


@ai_bp.route('/ai/analyze-resume', methods=['POST'])
@jwt_required()
def resume_analysis():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    target_role = data.get('target_role', '')

    profile = mongo_db.user_profiles.find_one({'user_id': user_id}) or {}
    resume_text = profile.get('resume_text', '')
    skills = profile.get('skills', [])

    if not resume_text:
        return jsonify({'error': 'No resume uploaded yet. Please upload your resume first.'}), 400

    analysis = analyze_resume(resume_text, skills, target_role)
    return jsonify(analysis), 200


@ai_bp.route('/ai/interview-prep', methods=['POST'])
@jwt_required()
def interview_prep():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    job_id = data.get('job_id')
    if not job_id:
        return jsonify({'error': 'Missing job_id'}), 400

    session = SessionLocal()
    try:
        job = session.query(Job).filter_by(id=job_id).first()
        if not job:
            return jsonify({'error': 'Job not found'}), 404

        profile = mongo_db.user_profiles.find_one({'user_id': user_id}) or {}
        skills = profile.get('skills', [])

        desc_doc = mongo_db.job_descriptions.find_one({'job_id': job_id})
        description = desc_doc.get('description', '') if desc_doc else job.title

        questions = generate_interview_questions(
            job_title=job.title, company=job.company,
            job_description=description, user_skills=skills
        )
        return jsonify({**questions, 'job_title': job.title, 'company': job.company}), 200
    finally:
        session.close()


@ai_bp.route('/ai/career-advice', methods=['POST'])
@jwt_required()
def career_advice():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    profile = mongo_db.user_profiles.find_one({'user_id': user_id}) or {}
    skills = profile.get('skills', [])

    session = SessionLocal()
    try:
        user = session.query(User).filter_by(id=user_id).first()
        advice = get_career_advice(
            user_skills=skills,
            experience=data.get('experience', profile.get('experience', '')),
            education=data.get('education', profile.get('education', '')),
            interests=data.get('interests', '')
        )
        return jsonify(advice), 200
    finally:
        session.close()
