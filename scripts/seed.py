"""Carga datos de demostración en auth.db y booking.db.

Uso (desde la raíz del repositorio, con las dependencias de ambos servicios instaladas):
    python scripts/seed.py
Crea las tablas si no existen (equivale a `alembic upgrade head` en cada servicio).
"""
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def cargar(servicio: str):
    """Importa el paquete `app` de un servicio con su propio .env y cwd."""
    for m in [k for k in sys.modules if k == "app" or k.startswith("app.")]:
        del sys.modules[m]
    os.chdir(RAIZ / servicio)
    sys.path.insert(0, str(RAIZ / servicio))
    import importlib

    return importlib.import_module("app")


# ---- auth_service ----
auth = cargar("auth_service")
from app import models as am  # noqa: E402
from app.database import Base as ABase, SessionLocal as ASession, engine as aengine  # noqa: E402
from app.security import hash_password  # noqa: E402

ABase.metadata.create_all(aengine)
USUARIOS = [
    ("Ana Admin", "admin@barberia.cl", "admin123", "admin"),
    ("Marcelo Báez", "cliente@correo.cl", "cliente123", "cliente"),
    ("Pedro Pérez", "pedro@correo.cl", "cliente123", "cliente"),
]
ids = {}
with ASession() as db:
    for nombre, email, clave, rol in USUARIOS:
        u = db.query(am.Usuario).filter_by(email=email).first()
        if not u:
            u = am.Usuario(nombre=nombre, email=email, password_hash=hash_password(clave), rol=rol)
            db.add(u)
            db.commit()
            db.refresh(u)
        ids[email] = u.id
    print(f"auth_service: {len(ids)} usuarios")

# ---- booking_service ----
sys.path.pop(0)
booking = cargar("booking_service")
from app import models as bm  # noqa: E402
from app.database import Base as BBase, SessionLocal as BSession, engine as bengine  # noqa: E402

BBase.metadata.create_all(bengine)
with BSession() as db:
    if db.query(bm.Servicio).count() == 0:
        servicios = [bm.Servicio(nombre="Corte clásico", duracion_min=30, precio=12000),
                     bm.Servicio(nombre="Corte + barba", duracion_min=45, precio=18000),
                     bm.Servicio(nombre="Afeitado", duracion_min=20, precio=8000)]
        profesionales = [bm.Profesional(nombre="Diego Rojas"), bm.Profesional(nombre="Camila Soto")]
        db.add_all(servicios + profesionales)
        db.commit()
        base = (datetime.now() + timedelta(days=2)).replace(minute=0, second=0, microsecond=0)
        pasado = datetime.now() - timedelta(days=14)
        reservas = [
            (ids["cliente@correo.cl"], servicios[0], profesionales[0], base.replace(hour=16), "confirmada", "Degradado bajo"),
            (ids["cliente@correo.cl"], servicios[1], profesionales[1], (base + timedelta(days=3)).replace(hour=11), "pendiente", None),
            (ids["pedro@correo.cl"], servicios[2], profesionales[0], base.replace(hour=17), "pendiente", None),
            (ids["cliente@correo.cl"], servicios[2], profesionales[0], pasado.replace(hour=18, minute=0), "atendida", None),
            (ids["cliente@correo.cl"], servicios[0], profesionales[1], (pasado - timedelta(days=10)).replace(hour=10, minute=0), "cancelada", None),
        ]
        for cliente_id, s, p, inicio, estado, notas in reservas:
            db.add(bm.Reserva(cliente_id=cliente_id, servicio_id=s.id, profesional_id=p.id, inicio=inicio,
                              fin=inicio + timedelta(minutes=s.duracion_min), estado=estado, notas=notas))
        db.commit()
        print(f"booking_service: {len(servicios)} servicios, {len(profesionales)} profesionales, {len(reservas)} reservas")
    else:
        print("booking_service: ya tiene datos, no se modifica")

print("Usuarios de prueba: admin@barberia.cl / admin123 · cliente@correo.cl / cliente123 · pedro@correo.cl / cliente123")
