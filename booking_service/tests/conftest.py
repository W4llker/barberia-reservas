import os

os.environ["DATABASE_URL"] = "sqlite:///./test_booking.db"

import pytest
from fastapi.testclient import TestClient

from app import deps
from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import Profesional, Servicio
from app.schemas import UsuarioToken

# Introspección simulada: el token es el nombre del usuario de prueba.
USUARIOS = {
    "tok-admin": UsuarioToken(id=1, nombre="Ana Admin", rol="admin"),
    "tok-cliente": UsuarioToken(id=2, nombre="Pedro Cliente", rol="cliente"),
    "tok-otro": UsuarioToken(id=3, nombre="Otra Cliente", rol="cliente"),
}


def introspectar_falso(token: str):
    return USUARIOS.get(token)


@pytest.fixture()
def client(monkeypatch):
    monkeypatch.setattr(deps, "introspectar", introspectar_falso)
    deps.limpiar_cache()
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        db.add_all([
            Servicio(id=1, nombre="Corte clásico", duracion_min=30, precio=12000),
            Servicio(id=2, nombre="Corte + barba", duracion_min=45, precio=18000),
            Profesional(id=1, nombre="Diego Rojas"),
            Profesional(id=2, nombre="Camila Soto"),
        ])
        db.commit()
    with TestClient(app) as c:
        yield c
    engine.dispose()
    if os.path.exists("test_booking.db"):
        os.remove("test_booking.db")


def auth(token: str):
    return {"Authorization": f"Bearer {token}"}
