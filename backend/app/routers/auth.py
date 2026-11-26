from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.routers.common import commit_user_changes, ensure_unique_user_fields
from app.models import Estado, Usuario
from app.schemas import LoginRequest, UsuarioCreate, UsuarioOut
from app.security import hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])


@router.post(
    "/login",
    response_model=UsuarioOut,
    summary="Iniciar sesión",
)
def login(credentials: LoginRequest, db: Session = Depends(get_db)) -> Usuario:
    usuario = db.scalar(
        select(Usuario).where(Usuario.identificacion == credentials.identificacion)
    )
    if usuario is None or not verify_password(
        credentials.contrasena, usuario.contrasena
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario o contraseña inválidos",
        )
    if usuario.estado == Estado.DESACTIVADO:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario desactivado. Contacte al administrador",
        )
    return usuario


@router.post(
    "/registro",
    response_model=UsuarioOut,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar usuario",
)
def register(user_data: UsuarioCreate, db: Session = Depends(get_db)) -> Usuario:
    values = user_data.model_dump()
    ensure_unique_user_fields(db, values)

    values["contrasena"] = hash_password(values["contrasena"])
    usuario = Usuario(**values)
    db.add(usuario)
    commit_user_changes(db)
    db.refresh(usuario)
    return usuario
