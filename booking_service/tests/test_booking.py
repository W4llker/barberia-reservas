from datetime import datetime, timedelta

from .conftest import auth

ADMIN, CLIENTE, OTRO = auth("tok-admin"), auth("tok-cliente"), auth("tok-otro")


def manana(hora: int, minuto: int = 0) -> str:
    d = (datetime.now() + timedelta(days=1)).replace(hour=hora, minute=minuto, second=0, microsecond=0)
    return d.isoformat()


def reservar(client, headers, hora, minuto=0, servicio=1, profesional=1):
    return client.post("/api/reservas", json={"servicio_id": servicio, "profesional_id": profesional,
                                               "inicio": manana(hora, minuto)}, headers=headers)


def test_sin_token_o_token_invalido_responde_401(client):
    assert client.get("/api/reservas").status_code == 401
    assert client.get("/api/reservas", headers=auth("tok-falso")).status_code == 401


def test_cliente_no_puede_modificar_el_catalogo(client):
    r = client.post("/api/servicios", json={"nombre": "Afeitado", "duracion_min": 20, "precio": 8000}, headers=CLIENTE)
    assert r.status_code == 403
    assert client.delete("/api/servicios/1", headers=CLIENTE).status_code == 403


def test_crud_de_servicios_para_admin(client):
    r = client.post("/api/servicios", json={"nombre": "Afeitado", "duracion_min": 20, "precio": 8000}, headers=ADMIN)
    assert r.status_code == 201
    sid = r.json()["id"]
    assert client.get(f"/api/servicios/{sid}", headers=CLIENTE).json()["nombre"] == "Afeitado"
    r = client.put(f"/api/servicios/{sid}", json={"nombre": "Afeitado clásico", "duracion_min": 25, "precio": 9000},
                   headers=ADMIN)
    assert r.status_code == 200 and r.json()["duracion_min"] == 25
    assert client.delete(f"/api/servicios/{sid}", headers=ADMIN).status_code == 204
    assert all(s["id"] != sid for s in client.get("/api/servicios", headers=CLIENTE).json())
    assert client.get("/api/servicios/999", headers=ADMIN).status_code == 404


def test_fin_se_calcula_con_la_duracion_del_servicio(client):
    r = reservar(client, CLIENTE, 16, servicio=2)
    assert r.status_code == 201
    inicio, fin = datetime.fromisoformat(r.json()["inicio"]), datetime.fromisoformat(r.json()["fin"])
    assert fin - inicio == timedelta(minutes=45)
    assert r.json()["cliente_id"] == 2  # sale del token, no del body


def test_fecha_pasada_responde_422(client):
    ayer = (datetime.now() - timedelta(days=1)).isoformat()
    r = client.post("/api/reservas", json={"servicio_id": 1, "profesional_id": 1, "inicio": ayer}, headers=CLIENTE)
    assert r.status_code == 422


def test_solape_responde_409_y_horario_contiguo_se_permite(client):
    assert reservar(client, CLIENTE, 16).status_code == 201          # 16:00 - 16:30
    assert reservar(client, OTRO, 16, 15).status_code == 409          # 16:15 choca
    assert reservar(client, OTRO, 16, 30).status_code == 201          # 16:30 contiguo
    assert reservar(client, OTRO, 16, 15, profesional=2).status_code == 201  # otro profesional


def test_cancelar_libera_el_horario_y_conserva_la_reserva(client):
    rid = reservar(client, CLIENTE, 10).json()["id"]
    assert client.delete(f"/api/reservas/{rid}", headers=CLIENTE).status_code == 204
    assert client.get(f"/api/reservas/{rid}", headers=CLIENTE).json()["estado"] == "cancelada"
    assert reservar(client, OTRO, 10).status_code == 201


def test_cada_cliente_ve_solo_sus_reservas_y_admin_ve_todas(client):
    reservar(client, CLIENTE, 10)
    reservar(client, OTRO, 11)
    assert {r["cliente_id"] for r in client.get("/api/reservas", headers=CLIENTE).json()} == {2}
    assert {r["cliente_id"] for r in client.get("/api/reservas", headers=OTRO).json()} == {3}
    assert len(client.get("/api/reservas", headers=ADMIN).json()) == 2
    rid = client.get("/api/reservas", headers=CLIENTE).json()[0]["id"]
    assert client.get(f"/api/reservas/{rid}", headers=OTRO).status_code == 403


def test_desactivar_servicio_conserva_el_historial(client):
    rid = reservar(client, CLIENTE, 12).json()["id"]
    assert client.delete("/api/servicios/1", headers=ADMIN).status_code == 204
    r = client.get(f"/api/reservas/{rid}", headers=CLIENTE)
    assert r.status_code == 200 and r.json()["servicio"]["nombre"] == "Corte clásico"
    assert reservar(client, OTRO, 13).status_code == 422  # no se puede reservar un servicio inactivo


def test_reagendar_y_cambiar_estado(client):
    rid = reservar(client, CLIENTE, 10).json()["id"]
    r = client.patch(f"/api/reservas/{rid}", json={"inicio": manana(11)}, headers=CLIENTE)
    assert r.status_code == 200 and r.json()["inicio"].endswith("11:00:00")
    assert client.patch(f"/api/reservas/{rid}/estado", json={"estado": "confirmada"}, headers=CLIENTE).status_code == 403
    r = client.patch(f"/api/reservas/{rid}/estado", json={"estado": "confirmada"}, headers=ADMIN)
    assert r.json()["estado"] == "confirmada"
