import bcrypt
from app.models import User
from app import SessionLocal


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(rounds=12)).decode('utf-8')


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))


def register_user(email: str, password: str, name: str) -> dict:
    session = SessionLocal()
    try:
        existing = session.query(User).filter_by(email=email).first()
        if existing:
            return {'error': 'Email already registered', 'status': 409}

        user = User(email=email, password_hash=hash_password(password), name=name)
        session.add(user)
        session.commit()
        return {'id': user.id, 'email': user.email, 'name': user.name, 'status': 201}
    finally:
        session.close()


def authenticate_user(email: str, password: str) -> dict:
    session = SessionLocal()
    try:
        user = session.query(User).filter_by(email=email).first()
        if not user or not verify_password(password, user.password_hash):
            return {'error': 'Invalid credentials', 'status': 401}
        return {'id': user.id, 'email': user.email, 'name': user.name, 'status': 200}
    finally:
        session.close()
