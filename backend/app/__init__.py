import os
import logging
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from pymongo import MongoClient

load_dotenv()

engine = create_engine(os.getenv('DATABASE_URL'))
SessionLocal = sessionmaker(bind=engine)
mongo_client = MongoClient(os.getenv('MONGODB_URI'))
mongo_db = mongo_client.get_default_database()


def create_app():
    app = Flask(__name__)
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'dev-secret')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 3600  # 1 hour (increased from 15 min)
    app.config['JWT_REFRESH_TOKEN_EXPIRES'] = 604800

    CORS(app, origins=[os.getenv('FRONTEND_ORIGIN', 'http://localhost:5173')])
    JWTManager(app)
    Limiter(app=app, key_func=get_remote_address, default_limits=["60/minute"])

    logging.basicConfig(level=os.getenv('LOG_LEVEL', 'INFO'))

    # Register main routes
    from app.routes import api_bp
    app.register_blueprint(api_bp, url_prefix='/api/v1')

    # Register AI routes
    from app.ai_routes import ai_bp
    app.register_blueprint(ai_bp, url_prefix='/api/v1')

    @app.cli.command('db-init')
    def db_init():
        from app.models import Base
        Base.metadata.create_all(engine)
        app.logger.info('Database tables created.')

    return app
