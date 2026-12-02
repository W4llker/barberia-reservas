"""Inyección de dependencias: sesión de base de datos y usuario autenticado (vía introspección)."""
import time

import httpx
from fastapi import Depends, Header, HTTPException, status

from .config import settings
from .database import get_db  # noqa: F401  (reexportado para los routers)
from .schemas import UsuarioToken

# Caché breve de introspección: (usuario, vence_en) por token.
_cache: dict[str, tuple[UsuarioToken | None, float]] = {}


def introspectar(token: str) -> UsuarioToken | None:
    """Consulta /auth/introspect en el auth_service (RFC 7662). Se reemplaza en las pruebas."""
    try:
        r = httpx.post(f"{settings.auth_url}/auth/introspect", json={"token": token},
                       headers={"X-Service-Key": settings.service_key}, timeout=3.0)
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Servicio de autenticación no disponible")
    if r.status_code != 200:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Servicio de autenticación rechazó la consulta")
    data = r.json()
    if not data.get("active"):
        return None
    return UsuarioToken(id=data["sub"], nombre=data["nombre"], rol=data["rol"])


def limpiar_cache() -> None:
    _cache.clear()


def usuario_actual(authorization: str = Header(default="")) -> UsuarioToken:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token requerido")
    token = authorization.removeprefix("Bearer ").strip()
    hit = _cache.get(token)
    if hit and hit[1] > time.monotonic():
        usuario = hit[0]
    else:
        usuario = introspectar(token)
        _cache[token] = (usuario, time.monotonic() + settings.introspect_cache_segundos)
    if usuario is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token inválido o expirado")
    return usuario


def solo_admin(usuario: UsuarioToken = Depends(usuario_actual)) -> UsuarioToken:
    if usuario.rol != "admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Requiere rol administrador")
    return usuario
