"""Patrón Repository: todo acceso al ORM vive aquí."""
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import ESTADOS_ACTIVOS, Profesional, Reserva, Servicio


class CatalogoRepository:
    def __init__(self, db: Session, modelo):
        self.db, self.modelo = db, modelo

    def listar(self, solo_activos: bool = True):
        q = select(self.modelo)
        if solo_activos:
            q = q.where(self.modelo.activo.is_(True))
        return self.db.scalars(q.order_by(self.modelo.nombre)).all()

    def obtener(self, id_: int):
        return self.db.get(self.modelo, id_)

    def guardar(self, obj):
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return obj


class ServicioRepository(CatalogoRepository):
    def __init__(self, db: Session):
        super().__init__(db, Servicio)


class ProfesionalRepository(CatalogoRepository):
    def __init__(self, db: Session):
        super().__init__(db, Profesional)


class ReservaRepository:
    def __init__(self, db: Session):
        self.db = db

    def listar(self, cliente_id: int | None = None, estado: str | None = None):
        q = select(Reserva)
        if cliente_id is not None:
            q = q.where(Reserva.cliente_id == cliente_id)
        if estado:
            q = q.where(Reserva.estado == estado)
        return self.db.scalars(q.order_by(Reserva.inicio.desc())).all()

    def obtener(self, id_: int) -> Reserva | None:
        return self.db.get(Reserva, id_)

    def solapadas(self, profesional_id: int, inicio: datetime, fin: datetime, excluir_id: int | None = None):
        """Reservas activas del profesional que se cruzan con [inicio, fin). Un bloque contiguo no se cruza."""
        q = select(Reserva).where(
            Reserva.profesional_id == profesional_id,
            Reserva.estado.in_(ESTADOS_ACTIVOS),
            Reserva.inicio < fin,
            Reserva.fin > inicio,
        )
        if excluir_id is not None:
            q = q.where(Reserva.id != excluir_id)
        return self.db.scalars(q).all()

    def guardar(self, reserva: Reserva) -> Reserva:
        self.db.add(reserva)
        self.db.commit()
        self.db.refresh(reserva)
        return reserva
