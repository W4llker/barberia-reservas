from app.database import SessionLocal
from app.models import Usuario

SERVICE = {"X-Service-Key": "test-service-key"}


def login(client, email="admin@barberia.cl", password="admin123"):
    return client.post("/auth/login", json={"email": email, "password": password})


def test_login_correcto_entrega_token(client):
    r = login(client)
    assert r.status_code == 200
    body = r.json()
    assert len(body["token"]) >= 40
    assert body["usuario"]["rol"] == "admin"


def test_mismo_mensaje_para_email_o_clave_incorrectos(client):
    r1 = login(client, email="nadie@x.cl")
    r2 = login(client, password="mala")
    assert r1.status_code == r2.status_code == 401
    assert r1.json()["detail"] == r2.json()["detail"]


def test_registro_crea_cliente_y_valida_datos(client):
    r = client.post("/auth/registro", json={"nombre": "Pedro", "email": "pedro@correo.cl", "password": "secreto1"})
    assert r.status_code == 201 and r.json()["rol"] == "cliente"
    assert client.post("/auth/registro", json={"nombre": "P", "email": "no-es-correo", "password": "1"}).status_code == 422
    assert client.post("/auth/registro", json={"nombre": "Pedro", "email": "pedro@correo.cl", "password": "secreto1"}).status_code == 409


def test_contrasena_guardada_como_hash(client):
    with SessionLocal() as db:
        u = db.query(Usuario).filter_by(email="admin@barberia.cl").one()
        assert u.password_hash != "admin123" and u.password_hash.startswith("$2b$")


def test_introspeccion_token_valido_e_invalido(client):
    token = login(client).json()["token"]
    ok = client.post("/auth/introspect", json={"token": token}, headers=SERVICE).json()
    assert ok["active"] is True and ok["rol"] == "admin" and ok["sub"] == 1
    assert client.post("/auth/introspect", json={"token": "x" * 43}, headers=SERVICE).json() == {
        "active": False, "sub": None, "nombre": None, "rol": None, "exp": None}
    # Sin credencial de servicio no se puede introspectar
    assert client.post("/auth/introspect", json={"token": token}).status_code == 401


def test_logout_revoca_el_token(client):
    token = login(client).json()["token"]
    h = {"Authorization": f"Bearer {token}"}
    assert client.get("/auth/me", headers=h).status_code == 200
    assert client.post("/auth/logout", headers=h).status_code == 204
    assert client.get("/auth/me", headers=h).status_code == 401
    assert client.post("/auth/introspect", json={"token": token}, headers=SERVICE).json()["active"] is False


def test_bloqueo_tras_intentos_fallidos(client):
    for _ in range(5):
        assert login(client, password="mala").status_code == 401
    assert login(client).status_code == 429
