from fastapi import FastAPI

from .routers import auth

app = FastAPI(title="Barbería Reservas - auth_service", version="0.1.0")
app.include_router(auth.router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "auth_service"}
