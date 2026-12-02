from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Timestamps:
    """Equivalente al BaseName del CRUD de ejemplo: fechas de creación y actualización."""

    created: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class Servicio(Timestamps, Base):
    __tablename__ = "servicios"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(120))
    duracion_min: Mapped[int] = mapped_column(Integer)
    precio: Mapped[int] = mapped_column(Integer)  # CLP
    activo: Mapped[bool] = mapped_column(Boolean, default=True)


class Profesional(Timestamps, Base):
    __tablename__ = "profesionales"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(120))
    activo: Mapped[bool] = mapped_column(Boolean, default=True)


ESTADOS = ("pendiente", "confirmada", "atendida", "cancelada")
ESTADOS_ACTIVOS = ("pendiente", "confirmada")


class Reserva(Timestamps, Base):
    __tablename__ = "reservas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    cliente_id: Mapped[int] = mapped_column(Integer, index=True)  # id del usuario en auth_service
    # RESTRICT en lugar del CASCADE del ejemplo: borrar un servicio no borra el historial.
    servicio_id: Mapped[int] = mapped_column(ForeignKey("servicios.id", ondelete="RESTRICT"))
    profesional_id: Mapped[int] = mapped_column(ForeignKey("profesionales.id", ondelete="RESTRICT"), index=True)
    inicio: Mapped[datetime] = mapped_column(DateTime, index=True)
    fin: Mapped[datetime] = mapped_column(DateTime)
    estado: Mapped[str] = mapped_column(String(20), default="pendiente")
    notas: Mapped[str | None] = mapped_column(Text, nullable=True)

    servicio: Mapped[Servicio] = relationship(lazy="joined")
    profesional: Mapped[Profesional] = relationship(lazy="joined")
