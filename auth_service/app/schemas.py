from pydantic import BaseModel, EmailStr, Field


class RegistroIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UsuarioOut(BaseModel):
    id: int
    nombre: str
    email: EmailStr
    rol: str

    model_config = {"from_attributes": True}


class LoginOut(BaseModel):
    token: str
    expira_en: int
    usuario: UsuarioOut


class IntrospectIn(BaseModel):
    token: str


class IntrospectOut(BaseModel):
    """Respuesta basada en RFC 7662: active y, si corresponde, datos del usuario."""

    active: bool
    sub: int | None = None
    nombre: str | None = None
    rol: str | None = None
    exp: int | None = None
