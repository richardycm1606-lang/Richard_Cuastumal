from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Estado, Usuario
from app.routers.common import commit_user_changes, ensure_unique_user_fields
from app.schemas import CambioEstado, UsuarioCreate, UsuarioOut, UsuarioUpdate
from app.security import hash_password

router = APIRouter(prefix="/api/usuarios", tags=["Usuarios"])


@router.get(
    "",
    response_model=list[UsuarioOut],
    summary="Listar usuarios",
)
def list_users(
    buscar: str | None = Query(default=None, description="Texto para filtrar usuarios"),
    db: Session = Depends(get_db),
) -> list[Usuario]:
    statement = select(Usuario)
    if buscar:
        pattern = f"%{buscar}%"
        statement = statement.where(
            or_(
                Usuario.identificacion.ilike(pattern),
                Usuario.nombre.ilike(pattern),
                Usuario.apellido.ilike(pattern),
                Usuario.email.ilike(pattern),
                Usuario.cargo.ilike(pattern),
                Usuario.telefono.ilike(pattern),
                Usuario.nombre_usuario.ilike(pattern),
                Usuario.estado.ilike(pattern),
            )
        )
    return list(db.scalars(statement.order_by(Usuario.id)).all())


@router.get(
    "/{id}",
    response_model=UsuarioOut,
    summary="Obtener usuario",
)
def get_user(id: int, db: Session = Depends(get_db)) -> Usuario:
    usuario = db.get(Usuario, id)
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )
    return usuario


@router.post(
    "",
    response_model=UsuarioOut,
    status_code=status.HTTP_201_CREATED,
    summary="Crear usuario",
)
def create_user(user_data: UsuarioCreate, db: Session = Depends(get_db)) -> Usuario:
    values = user_data.model_dump()
    ensure_unique_user_fields(db, values)

    values["contrasena"] = hash_password(values["contrasena"])
    usuario = Usuario(**values)
    db.add(usuario)
    commit_user_changes(db)
    db.refresh(usuario)
    return usuario


@router.put(
    "/{id}",
    response_model=UsuarioOut,
    summary="Actualizar usuario",
)
def update_user(
    id: int,
    user_data: UsuarioUpdate,
    db: Session = Depends(get_db),
) -> Usuario:
    usuario = db.get(Usuario, id)
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )

    values = user_data.model_dump(exclude_unset=True)
    ensure_unique_user_fields(db, values, exclude_user_id=id)
    if "contrasena" in values:
        values["contrasena"] = hash_password(values["contrasena"])
    for field, value in values.items():
        setattr(usuario, field, value)

    commit_user_changes(db)
    db.refresh(usuario)
    return usuario


@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Eliminar usuario",
)
def delete_user(id: int, db: Session = Depends(get_db)) -> Response:
    usuario = db.get(Usuario, id)
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )
    db.delete(usuario)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch(
    "/{id}/estado",
    response_model=UsuarioOut,
    summary="Cambiar estado del usuario",
)
def change_user_state(
    id: int,
    state_change: CambioEstado,
    db: Session = Depends(get_db),
) -> Usuario:
    usuario = db.get(Usuario, id)
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )

    if state_change.estado is None:
        usuario.estado = (
            Estado.DESACTIVADO
            if usuario.estado == Estado.ACTIVADO
            else Estado.ACTIVADO
        )
    else:
        usuario.estado = state_change.estado
    db.commit()
    db.refresh(usuario)
    return usuario
