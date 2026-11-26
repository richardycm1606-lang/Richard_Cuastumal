import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL

ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_FILE)

REQUIRED_ENV_VARS = ("DB_HOST", "DB_PORT", "DB_USER", "DB_PASSWORD", "DB_NAME")
missing_env_vars = [name for name in REQUIRED_ENV_VARS if os.getenv(name) is None]
if missing_env_vars:
    raise RuntimeError(
        "Faltan variables de entorno en backend/.env: "
        + ", ".join(missing_env_vars)
    )

empty_env_vars = [
    name
    for name in ("DB_HOST", "DB_USER", "DB_NAME")
    if not os.environ[name].strip()
]
if empty_env_vars:
    raise RuntimeError(
        "Estas variables de entorno no pueden estar vacías: "
        + ", ".join(empty_env_vars)
    )

try:
    db_port = int(os.environ["DB_PORT"])
except ValueError as exc:
    raise RuntimeError("DB_PORT debe ser un número entero.") from exc

if not 1 <= db_port <= 65535:
    raise RuntimeError("DB_PORT debe estar entre 1 y 65535.")

DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=os.environ["DB_USER"],
    password=os.environ["DB_PASSWORD"],
    host=os.environ["DB_HOST"],
    port=db_port,
    database=os.environ["DB_NAME"],
    query={"charset": "utf8mb4"},
)
