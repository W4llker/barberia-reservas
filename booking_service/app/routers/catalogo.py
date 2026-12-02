"""Constructor de rutas compartido por servicios y profesionales (misma estructura CRUD)."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..deps import get_db, solo_admin, usuario_actual


def crear_router(prefix: str, tag: str, Repo, SchemaIn, SchemaOut) -> APIRouter:
    router = APIRouter(prefix=prefix, tags=[tag])

    @router.get("", response_model=list[SchemaOut])
    def listar(todos: bool = False, db: Session = Depends(get_db), usuario=Depends(usuario_actual)):
        return Repo(db).listar(solo_activos=not (todos and usuario.rol == "admin"))

    @router.get("/{id_}", response_model=SchemaOut)
    def detalle(id_: int, db: Session = Depends(get_db), _=Depends(usuario_actual)):
        obj = Repo(db).obtener(id_)
        if not obj:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "No encontrado")
        return obj

    @router.post("", response_model=SchemaOut, status_code=status.HTTP_201_CREATED)
    def crear(data: SchemaIn, db: Session = Depends(get_db), _=Depends(solo_admin)):
        repo = Repo(db)
        return repo.guardar(repo.modelo(**data.model_dump()))

    @router.put("/{id_}", response_model=SchemaOut)
    def editar(id_: int, data: SchemaIn, db: Session = Depends(get_db), _=Depends(solo_admin)):
        repo = Repo(db)
        obj = repo.obtener(id_)
        if not obj:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "No encontrado")
        for k, v in data.model_dump().items():
            setattr(obj, k, v)
        return repo.guardar(obj)

    @router.delete("/{id_}", status_code=status.HTTP_204_NO_CONTENT)
    def desactivar(id_: int, db: Session = Depends(get_db), _=Depends(solo_admin)):
        """Soft delete: se desactiva; las reservas históricas siguen apuntando al registro."""
        repo = Repo(db)
        obj = repo.obtener(id_)
        if not obj:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "No encontrado")
        obj.activo = False
        repo.guardar(obj)

    return router
