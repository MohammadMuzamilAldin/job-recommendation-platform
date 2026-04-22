from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()


class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    skills = relationship('UserSkill', back_populates='user', cascade='all, delete-orphan')
    saved_jobs = relationship('SavedJob', back_populates='user', cascade='all, delete-orphan')
    applications = relationship('JobApplication', back_populates='user', cascade='all, delete-orphan')


class UserSkill(Base):
    __tablename__ = 'user_skills'
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    skill_name = Column(String(255), nullable=False)
    proficiency_level = Column(String(50), default='intermediate')
    user = relationship('User', back_populates='skills')


class Job(Base):
    __tablename__ = 'jobs'
    id = Column(Integer, primary_key=True)
    external_id = Column(String(255), unique=True, index=True)
    title = Column(String(500), nullable=False)
    company = Column(String(255))
    location = Column(String(255))
    salary_min = Column(Float)
    salary_max = Column(Float)
    experience_level = Column(String(100))
    url = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    skills = relationship('JobSkill', back_populates='job', cascade='all, delete-orphan')


class JobSkill(Base):
    __tablename__ = 'job_skills'
    id = Column(Integer, primary_key=True)
    job_id = Column(Integer, ForeignKey('jobs.id'), nullable=False)
    skill_name = Column(String(255), nullable=False)
    is_required = Column(Boolean, default=True)
    job = relationship('Job', back_populates='skills')


class SavedJob(Base):
    __tablename__ = 'saved_jobs'
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    job_id = Column(Integer, ForeignKey('jobs.id'), nullable=False)
    saved_at = Column(DateTime, default=datetime.utcnow)
    application_status = Column(String(50), default='saved')
    user = relationship('User', back_populates='saved_jobs')
    job = relationship('Job')


class JobApplication(Base):
    __tablename__ = 'job_applications'
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    job_id = Column(Integer, ForeignKey('jobs.id'), nullable=False)
    status = Column(String(50), default='applied')  # applied, interview, offer, rejected
    cover_note = Column(Text, default='')
    response_note = Column(Text, default='')
    applied_at = Column(DateTime, default=datetime.utcnow)
    user = relationship('User', back_populates='applications')
    job = relationship('Job')
