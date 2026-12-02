from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Token, Usuario
from ..schemas import IntrospectIn, IntrospectOut, LoginIn, LoginOut, RegistroIn, UsuarioOut
from ..security import hash_password, nuevo_token, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


def ahora() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


CREDENCIALES_INVALIDAS = HTTPException(status.HTTP_401_UNAUTHORIZED, "Usuario o contraseña incorrectos")


def token_activo(db: Session, valor: str) -> Token | None:
    token = db.scalar(select(Token).where(Token.valor == valor))
    if not token or token.revocado or token.expira <= ahora() or not token.usuario.activo:
        return None
    return token


def usuario_actual(db: Session = Depends(get_db), authorization: str = Header(default="")) -> Usuario:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token requerido")
    token = token_activo(db, authorization.removeprefix("Bearer ").strip())
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token inválido o expirado")
    return token.usuario


@router.post("/registro", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)
def registro(data: RegistroIn, db: Session = Depends(get_db)):
    if db.scalar(select(Usuario).where(Usuario.email == data.email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "El correo ya está registrado")
    usuario = Usuario(nombre=data.nombre, email=data.email, password_hash=hash_password(data.password), rol="cliente")
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return usuario


@router.post("/login", response_model=LoginOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    usuario = db.scalar(select(Usuario).where(Usuario.email == data.email))
    ahora_ = ahora()
    if usuario and usuario.bloqueado_hasta and usuario.bloqueado_hasta > ahora_:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Demasiados intentos. Intenta más tarde")
    if not usuario or not usuario.activo or not verify_password(data.password, usuario.password_hash):
        if usuario:
            usuario.intentos_fallidos += 1
            if usuario.intentos_fallidos >= settings.login_max_intentos:
                usuario.bloqueado_hasta = ahora_ + timedelta(minutes=settings.login_bloqueo_minutos)
                usuario.intentos_fallidos = 0
            db.commit()
        raise CREDENCIALES_INVALIDAS
    usuario.intentos_fallidos = 0
    usuario.bloqueado_hasta = None
    token = Token(valor=nuevo_token(), usuario=usuario, expira=ahora_ + timedelta(minutes=settings.token_minutes))
    db.add(token)
    db.commit()
    return LoginOut(token=token.valor, expira_en=settings.token_minutes * 60, usuario=UsuarioOut.model_validate(usuario))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(db: Session = Depends(get_db), authorization: str = Header(default="")):
    token = token_activo(db, authorization.removeprefix("Bearer ").strip())
    if token:
        token.revocado = True
        db.commit()


@router.get("/me", response_model=UsuarioOut)
def me(usuario: Usuario = Depends(usuario_actual)):
    return usuario


@router.post("/introspect", response_model=IntrospectOut)
def introspect(data: IntrospectIn, db: Session = Depends(get_db), x_service_key: str = Header(default="")):
    # Solo los servicios internos pueden consultar la validez de un token.
    if x_service_key != settings.service_key:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Credencial de servicio inválida")
    token = token_activo(db, data.token)
    if not token:
        return IntrospectOut(active=False)
    u = token.usuario
    return IntrospectOut(active=True, sub=u.id, nombre=u.nombre, rol=u.rol, exp=int(token.expira.timestamp()))
