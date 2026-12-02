import secrets

import bcrypt


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode(), password_hash.encode())


def nuevo_token() -> str:
    """Cadena aleatoria de 43 caracteres; no contiene datos del usuario."""
    return secrets.token_urlsafe(32)
