"""Patrón Service Layer: aquí viven las reglas de negocio. Los routers solo delegan."""
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from .models import Reserva
from .repositories import ProfesionalRepository, ReservaRepository, ServicioRepository
from .schemas import ReservaIn, ReservaReagendar, UsuarioToken


def ahora() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def naive(dt: datetime) -> datetime:
    """Los horarios se manejan como hora local sin zona (misma convención que la base)."""
    return dt.replace(tzinfo=None) if dt.tzinfo is None else dt.astimezone(timezone.utc).replace(tzinfo=None)


class ReservaService:
    def __init__(self, db: Session):
        self.reservas = ReservaRepository(db)
        self.servicios = ServicioRepository(db)
        self.profesionales = ProfesionalRepository(db)

    # ---- consultas ----
    def listar(self, usuario: UsuarioToken, estado: str | None = None):
        cliente_id = None if usuario.rol == "admin" else usuario.id
        return self.reservas.listar(cliente_id=cliente_id, estado=estado)

    def obtener(self, id_: int, usuario: UsuarioToken) -> Reserva:
        reserva = self.reservas.obtener(id_)
        if not reserva:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Reserva no encontrada")
        if usuario.rol != "admin" and reserva.cliente_id != usuario.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "No puedes ver reservas de otro cliente")
        return reserva

    # ---- reglas ----
    def _validar_horario(self, servicio_id: int, profesional_id: int, inicio: datetime, excluir_id: int | None = None):
        inicio = naive(inicio)
        if inicio <= ahora():
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "La reserva debe ser en el futuro")
        servicio = self.servicios.obtener(servicio_id)
        if not servicio or not servicio.activo:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Servicio no disponible")
        profesional = self.profesionales.obtener(profesional_id)
        if not profesional or not profesional.activo:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Profesional no disponible")
        fin = inicio + timedelta(minutes=servicio.duracion_min)
        if self.reservas.solapadas(profesional_id, inicio, fin, excluir_id):
            raise HTTPException(status.HTTP_409_CONFLICT, "El profesional ya tiene una reserva en ese horario")
        return inicio, fin

    def crear(self, data: ReservaIn, usuario: UsuarioToken) -> Reserva:
        inicio, fin = self._validar_horario(data.servicio_id, data.profesional_id, data.inicio)
        reserva = Reserva(cliente_id=usuario.id, servicio_id=data.servicio_id, profesional_id=data.profesional_id,
                          inicio=inicio, fin=fin, notas=data.notas)
        return self.reservas.guardar(reserva)

    def reagendar(self, id_: int, data: ReservaReagendar, usuario: UsuarioToken) -> Reserva:
        reserva = self.obtener(id_, usuario)
        if reserva.estado not in ("pendiente", "confirmada"):
            raise HTTPException(status.HTTP_409_CONFLICT, "Solo se reagendan reservas pendientes o confirmadas")
        inicio, fin = self._validar_horario(reserva.servicio_id, reserva.profesional_id, data.inicio, excluir_id=id_)
        reserva.inicio, reserva.fin = inicio, fin
        if data.notas is not None:
            reserva.notas = data.notas
        return self.reservas.guardar(reserva)

    def cancelar(self, id_: int, usuario: UsuarioToken) -> None:
        """DELETE lógico: la reserva queda cancelada y libera el horario; el historial se conserva."""
        reserva = self.obtener(id_, usuario)
        reserva.estado = "cancelada"
        self.reservas.guardar(reserva)

    def cambiar_estado(self, id_: int, estado: str, usuario: UsuarioToken) -> Reserva:
        reserva = self.obtener(id_, usuario)
        reserva.estado = estado
        return self.reservas.guardar(reserva)
