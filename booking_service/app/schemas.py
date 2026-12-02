"""DTO (esquemas Pydantic). Los de entrada no incluyen cliente_id: ese valor sale del token."""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ServicioIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=120)
    duracion_min: int = Field(gt=0, le=480)
    precio: int = Field(ge=0)


class ServicioOut(ServicioIn):
    id: int
    activo: bool
    model_config = {"from_attributes": True}


class ProfesionalIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=120)


class ProfesionalOut(ProfesionalIn):
    id: int
    activo: bool
    model_config = {"from_attributes": True}


class ReservaIn(BaseModel):
    servicio_id: int
    profesional_id: int
    inicio: datetime
    notas: str | None = Field(default=None, max_length=500)


class ReservaReagendar(BaseModel):
    inicio: datetime
    notas: str | None = Field(default=None, max_length=500)


class ReservaEstado(BaseModel):
    estado: Literal["pendiente", "confirmada", "atendida", "cancelada"]


class ReservaOut(BaseModel):
    id: int
    cliente_id: int
    servicio: ServicioOut
    profesional: ProfesionalOut
    inicio: datetime
    fin: datetime
    estado: str
    notas: str | None
    model_config = {"from_attributes": True}


class UsuarioToken(BaseModel):
    """Datos que entrega la introspección del auth_service."""

    id: int
    nombre: str
    rol: str
