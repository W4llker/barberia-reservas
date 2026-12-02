from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from ..deps import get_db, solo_admin, usuario_actual
from ..schemas import ReservaEstado, ReservaIn, ReservaOut, ReservaReagendar, UsuarioToken
from ..services import ReservaService

router = APIRouter(prefix="/api/reservas", tags=["reservas"])


@router.get("", response_model=list[ReservaOut])
def listar(estado: str | None = None, db: Session = Depends(get_db), usuario: UsuarioToken = Depends(usuario_actual)):
    return ReservaService(db).listar(usuario, estado)


@router.post("", response_model=ReservaOut, status_code=status.HTTP_201_CREATED)
def crear(data: ReservaIn, db: Session = Depends(get_db), usuario: UsuarioToken = Depends(usuario_actual)):
    return ReservaService(db).crear(data, usuario)


@router.get("/{id_}", response_model=ReservaOut)
def detalle(id_: int, db: Session = Depends(get_db), usuario: UsuarioToken = Depends(usuario_actual)):
    return ReservaService(db).obtener(id_, usuario)


@router.patch("/{id_}", response_model=ReservaOut)
def reagendar(id_: int, data: ReservaReagendar, db: Session = Depends(get_db),
              usuario: UsuarioToken = Depends(usuario_actual)):
    return ReservaService(db).reagendar(id_, data, usuario)


@router.patch("/{id_}/estado", response_model=ReservaOut)
def cambiar_estado(id_: int, data: ReservaEstado, db: Session = Depends(get_db),
                   usuario: UsuarioToken = Depends(solo_admin)):
    return ReservaService(db).cambiar_estado(id_, data.estado, usuario)


@router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT)
def cancelar(id_: int, db: Session = Depends(get_db), usuario: UsuarioToken = Depends(usuario_actual)):
    ReservaService(db).cancelar(id_, usuario)
