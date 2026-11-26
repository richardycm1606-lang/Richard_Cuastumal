from datetime import datetime
from enum import Enum

from sqlalchemy import Enum as SQLAlchemyEnum, Integer, String, TIMESTAMP, UniqueConstraint, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Cargo(str, Enum):
    DOCTOR = "Doctor"
    ESPECIALISTA = "Especialista"
    ADMINISTRATIVO = "Administrativo"


class Estado(str, Enum):
    ACTIVADO = "Activado"
    DESACTIVADO = "Desactivado"


class Base(DeclarativeBase):
    pass


class Usuario(Base):
    __tablename__ = "usuarios"
    __table_args__ = (
        UniqueConstraint("identificacion", name="idx_usuarios_identificacion"),
        UniqueConstraint("email", name="idx_usuarios_email"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    identificacion: Mapped[str] = mapped_column(String(20), nullable=False)
    nombre: Mapped[str] = mapped_column(String(80), nullable=False)
    apellido: Mapped[str] = mapped_column(String(80), nullable=False)
    email: Mapped[str] = mapped_column(String(120), nullable=False)
    cargo: Mapped[Cargo] = mapped_column(
        SQLAlchemyEnum(
            Cargo,
            name="cargo",
            values_callable=lambda enum_type: [member.value for member in enum_type],
        ),
        nullable=False,
    )
    telefono: Mapped[str] = mapped_column(String(20), nullable=False)
    nombre_usuario: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    contrasena: Mapped[str] = mapped_column(String(255), nullable=False)
    estado: Mapped[Estado] = mapped_column(
        SQLAlchemyEnum(
            Estado,
            name="estado",
            values_callable=lambda enum_type: [member.value for member in enum_type],
        ),
        nullable=False,
        default=Estado.ACTIVADO,
        server_default=Estado.ACTIVADO.value,
    )
    fecha_creacion: Mapped[datetime | None] = mapped_column(
        TIMESTAMP,
        server_default=func.current_timestamp(),
    )
