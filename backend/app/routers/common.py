from collections.abc import Mapping
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Usuario

UNIQUE_USER_FIELDS = {
    "identificacion": "La identificación ya está registrada.",
    "email": "El email ya está registrado.",
    "nombre_usuario": "El nombre de usuario ya está registrado.",
}


def ensure_unique_user_fields(
    db: Session,
    values: Mapping[str, Any],
    exclude_user_id: int | None = None,
) -> None:
    for field, message in UNIQUE_USER_FIELDS.items():
        value = values.get(field)
        if value is None:
            continue

        statement = select(Usuario.id).where(getattr(Usuario, field) == value)
        if exclude_user_id is not None:
            statement = statement.where(Usuario.id != exclude_user_id)
        if db.scalar(statement) is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=message)


def commit_user_changes(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        if exc.orig.args and exc.orig.args[0] == 1062:
            message = str(exc.orig)
            for field, detail in UNIQUE_USER_FIELDS.items():
                index_name = f"idx_usuarios_{field}"
                if index_name in message or f"usuarios.{field}" in message:
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail=detail,
                    ) from exc
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="La identificación, el email o el nombre de usuario ya están registrados.",
            ) from exc
        raise
