"""
AI Service — Powers four AI features using the Anthropic Claude API:
  1. Cover Letter Generator
  2. Resume Analyzer & Scorer
  3. Interview Prep Question Generator
  4. Career Path Advisor
"""

import os
import json
import logging
import requests

logger = logging.getLogger(__name__)

ANTHROPIC_API_KEY = os.getenv('ANTHROPIC_API_KEY', '')
ANTHROPIC_URL = "https://api.anthropic.com/v1/messages"
MODEL = "claude-sonnet-4-20250514"


def _call_claude(system_prompt: str, user_prompt: str, max_tokens: int = 2000) -> str:
    """Make a request to the Anthropic Claude API."""
    if not ANTHROPIC_API_KEY:
        return "Error: ANTHROPIC_API_KEY not set in .env file."

    headers = {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
    }
    payload = {
        "model": MODEL,
        "max_tokens": max_tokens,
        "system": system_prompt,
        "messages": [{"role": "user", "content": user_prompt}],
    }

    try:
        response = requests.post(ANTHROPIC_URL, headers=headers, json=payload, timeout=60)
        response.raise_for_status()
        data = response.json()
        return data['content'][0]['text']
    except Exception as e:
        logger.error(f"Claude API error: {e}")
        return f"AI service temporarily unavailable. Please try again later."


def generate_cover_letter(user_name: str, user_email: str, user_skills: list,
                           job_title: str, company: str, job_description: str) -> str:
    """Generate a personalized cover letter for a specific job."""
    system = """You are an expert career coach and professional writer. 
    Generate a compelling, personalized cover letter. 
    The letter should be professional but warm, highlight relevant skills, 
    and show genuine enthusiasm for the role. 
    Format it as a proper business letter with paragraphs.
    Keep it to 3-4 paragraphs, about 300 words."""

    prompt = f"""Write a cover letter for:

Applicant: {user_name} ({user_email})
Skills: {', '.join(user_skills[:15])}

Job: {job_title} at {company}
Job Description: {job_description[:1500]}

Write a professional, compelling cover letter that:
1. Opens with enthusiasm for the specific role and company
2. Highlights the most relevant skills from the applicant's profile
3. Connects their experience to the job requirements
4. Closes with a strong call to action"""

    return _call_claude(system, prompt)


def analyze_resume(resume_text: str, user_skills: list, target_role: str = "") -> dict:
    """Analyze a resume and provide score, strengths, and improvements."""
    system = """You are an expert resume reviewer and career consultant.
    Analyze the resume and provide actionable feedback.
    Respond ONLY in valid JSON format with no markdown or extra text.
    Use this exact structure:
    {
        "score": <number 1-100>,
        "summary": "<one sentence overall assessment>",
        "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
        "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>", "<improvement 4>"],
        "missing_keywords": ["<keyword 1>", "<keyword 2>", "<keyword 3>"],
        "formatting_tips": ["<tip 1>", "<tip 2>"],
        "ats_score": <number 1-100>,
        "ats_tips": ["<tip for ATS optimization 1>", "<tip 2>"]
    }"""

    prompt = f"""Analyze this resume:

Resume Text:
{resume_text[:3000]}

Extracted Skills: {', '.join(user_skills[:20])}
Target Role: {target_role or 'General tech roles'}

Provide a detailed analysis with score, strengths, improvements needed, 
missing keywords for ATS systems, and formatting tips."""

    result = _call_claude(system, prompt)
    try:
        # Try to parse JSON
        cleaned = result.strip()
        if cleaned.startswith('```'):
            cleaned = cleaned.split('\n', 1)[1].rsplit('```', 1)[0]
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return {
            "score": 70,
            "summary": result[:200],
            "strengths": ["Could not parse detailed analysis"],
            "improvements": ["Please try again"],
            "missing_keywords": [],
            "formatting_tips": [],
            "ats_score": 65,
            "ats_tips": []
        }


def generate_interview_questions(job_title: str, company: str,
                                  job_description: str, user_skills: list) -> dict:
    """Generate likely interview questions for a specific job."""
    system = """You are an expert technical interviewer and career coach.
    Generate realistic interview questions for the given job.
    Respond ONLY in valid JSON format with no markdown or extra text.
    Use this exact structure:
    {
        "technical": [
            {"question": "<q>", "tip": "<how to answer>", "difficulty": "easy|medium|hard"}
        ],
        "behavioral": [
            {"question": "<q>", "tip": "<how to answer>"}
        ],
        "situational": [
            {"question": "<q>", "tip": "<how to answer>"}
        ],
        "questions_to_ask": [
            "<question the candidate should ask the interviewer>"
        ]
    }"""

    prompt = f"""Generate interview questions for:

Job: {job_title} at {company}
Description: {job_description[:1500]}
Candidate Skills: {', '.join(user_skills[:15])}

Generate:
- 5 technical questions (mix of easy, medium, hard) relevant to the job
- 3 behavioral questions (STAR format)
- 2 situational questions
- 3 smart questions the candidate should ask the interviewer

Include tips on how to answer each question well."""

    result = _call_claude(system, prompt, max_tokens=3000)
    try:
        cleaned = result.strip()
        if cleaned.startswith('```'):
            cleaned = cleaned.split('\n', 1)[1].rsplit('```', 1)[0]
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return {
            "technical": [{"question": "Tell me about your experience with the technologies listed.", "tip": "Be specific with examples.", "difficulty": "medium"}],
            "behavioral": [{"question": "Tell me about a challenging project.", "tip": "Use STAR format."}],
            "situational": [{"question": "How would you handle a tight deadline?", "tip": "Show prioritization skills."}],
            "questions_to_ask": ["What does success look like in this role?"],
            "raw_response": result
        }


def get_career_advice(user_skills: list, experience: str = "",
                       education: str = "", interests: str = "") -> dict:
    """Provide personalized career path advice."""
    system = """You are a senior career advisor specializing in tech careers.
    Provide personalized career path guidance.
    Respond ONLY in valid JSON format with no markdown or extra text.
    Use this exact structure:
    {
        "current_level": "<junior|mid|senior|lead>",
        "recommended_paths": [
            {
                "title": "<career path title>",
                "description": "<why this path suits them>",
                "timeline": "<estimated timeline>",
                "skills_to_add": ["<skill 1>", "<skill 2>"],
                "salary_range": "<estimated range>"
            }
        ],
        "immediate_actions": ["<action 1>", "<action 2>", "<action 3>"],
        "skills_assessment": {
            "strong": ["<skill>"],
            "developing": ["<skill>"],
            "gaps": ["<skill>"]
        },
        "industry_trends": ["<trend 1>", "<trend 2>"]
    }"""

    prompt = f"""Provide career path advice for:

Current Skills: {', '.join(user_skills[:20])}
Experience: {experience or 'Not specified'}
Education: {education or 'Not specified'}
Interests: {interests or 'Technology and software development'}

Suggest 3 realistic career paths, immediate actions they should take,
assess their skills, and highlight relevant industry trends for 2025-2026."""

    result = _call_claude(system, prompt, max_tokens=3000)
    try:
        cleaned = result.strip()
        if cleaned.startswith('```'):
            cleaned = cleaned.split('\n', 1)[1].rsplit('```', 1)[0]
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return {
            "current_level": "mid",
            "recommended_paths": [{"title": "Software Developer", "description": result[:300], "timeline": "1-2 years", "skills_to_add": [], "salary_range": "$70k-$120k"}],
            "immediate_actions": ["Build a portfolio", "Contribute to open source", "Get certified"],
            "skills_assessment": {"strong": user_skills[:5], "developing": [], "gaps": []},
            "industry_trends": ["AI/ML integration", "Cloud-native development"]
        }
