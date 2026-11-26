from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.models import Cargo, Estado


class UsuarioCreate(BaseModel):
    identificacion: str = Field(min_length=5, max_length=15, pattern=r"^\d{5,15}$")
    nombre: str = Field(min_length=1, max_length=80)
    apellido: str = Field(min_length=1, max_length=80)
    email: EmailStr = Field(max_length=120)
    cargo: Cargo
    telefono: str = Field(min_length=7, max_length=15, pattern=r"^\d{7,15}$")
    nombre_usuario: str = Field(min_length=4, max_length=50)
    contrasena: str = Field(min_length=8)
    estado: Estado = Estado.ACTIVADO

    @field_validator("contrasena")
    @classmethod
    def validate_password_length(cls, password: str) -> str:
        if len(password.encode("utf-8")) > 72:
            raise ValueError("La contraseña no puede superar 72 bytes para bcrypt")
        return password


class UsuarioUpdate(BaseModel):
    identificacion: str | None = Field(
        default=None, min_length=5, max_length=15, pattern=r"^\d{5,15}$"
    )
    nombre: str | None = Field(default=None, min_length=1, max_length=80)
    apellido: str | None = Field(default=None, min_length=1, max_length=80)
    email: EmailStr | None = Field(default=None, max_length=120)
    cargo: Cargo | None = None
    telefono: str | None = Field(
        default=None, min_length=7, max_length=15, pattern=r"^\d{7,15}$"
    )
    nombre_usuario: str | None = Field(default=None, min_length=4, max_length=50)
    contrasena: str | None = Field(default=None, min_length=8)
    estado: Estado | None = None

    @field_validator("contrasena")
    @classmethod
    def validate_password_length(cls, password: str | None) -> str | None:
        if password is not None and len(password.encode("utf-8")) > 72:
            raise ValueError("La contraseña no puede superar 72 bytes para bcrypt")
        return password

    @model_validator(mode="after")
    def reject_explicit_nulls(self) -> "UsuarioUpdate":
        null_fields = [
            field for field in self.model_fields_set if getattr(self, field) is None
        ]
        if null_fields:
            raise ValueError(f"Los campos no pueden ser null: {', '.join(null_fields)}")
        return self


class UsuarioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    identificacion: str
    nombre: str
    apellido: str
    email: EmailStr
    cargo: Cargo
    telefono: str
    nombre_usuario: str
    estado: Estado
    fecha_creacion: datetime | None


class LoginRequest(BaseModel):
    identificacion: str = Field(min_length=5, max_length=15, pattern=r"^\d{5,15}$")
    contrasena: str = Field(min_length=1)

    @field_validator("contrasena")
    @classmethod
    def validate_password_length(cls, password: str) -> str:
        if len(password.encode("utf-8")) > 72:
            raise ValueError("La contraseña no puede superar 72 bytes para bcrypt")
        return password


class CambioEstado(BaseModel):
    estado: Estado | None = None
