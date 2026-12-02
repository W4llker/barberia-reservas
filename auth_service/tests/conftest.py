import os

os.environ["DATABASE_URL"] = "sqlite:///./test_auth.db"
os.environ["SERVICE_KEY"] = "test-service-key"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import Usuario
from app.security import hash_password


@pytest.fixture()
def client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        db.add(Usuario(nombre="Ana Admin", email="admin@barberia.cl", password_hash=hash_password("admin123"), rol="admin"))
        db.commit()
    with TestClient(app) as c:
        yield c
    engine.dispose()
    if os.path.exists("test_auth.db"):
        os.remove("test_auth.db")
