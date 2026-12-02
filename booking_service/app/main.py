from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .repositories import ProfesionalRepository, ServicioRepository
from .routers import reservas
from .routers.catalogo import crear_router
from .schemas import ProfesionalIn, ProfesionalOut, ServicioIn, ServicioOut

app = FastAPI(title="Barbería Reservas - booking_service", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","), allow_methods=["*"],
                   allow_headers=["*"])

app.include_router(crear_router("/api/servicios", "servicios", ServicioRepository, ServicioIn, ServicioOut))
app.include_router(crear_router("/api/profesionales", "profesionales", ProfesionalRepository, ProfesionalIn,
                                ProfesionalOut))
app.include_router(reservas.router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "booking_service"}
