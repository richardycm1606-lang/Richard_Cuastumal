# Hospital - Gestión de usuarios

Aplicación web para registrar y administrar usuarios del personal de un hospital. Incluye inicio de sesión, registro, búsqueda, edición, cambio de estado y eliminación de usuarios.

> **Uso previsto:** proyecto de desarrollo y demostración. Antes de desplegarlo en producción, hay que añadir autenticación/autorización real en la API, protección contra CSRF según el mecanismo de sesión elegido, HTTPS, gestión segura de secretos y pruebas de seguridad. El guard de Angular solo controla la navegación del navegador y no protege los endpoints FastAPI.

## Checklist de verificación

- [x] **Arquitectura de tres capas:** Angular consume la API FastAPI mediante HTTP; FastAPI consulta MySQL mediante SQLAlchemy. El frontend no se conecta directamente a MySQL.
- [x] **Inicio de sesión:** identificación numérica y contraseña.
- [x] **Credenciales inválidas:** la API responde `401` con `Usuario o contraseña inválidos`; el frontend muestra un mensaje indicando que se puede registrar.
- [x] **Registro:** enlace desde login y formulario con los ocho campos requeridos: identificación, nombre, apellido, email, cargo, teléfono, nombre de usuario y contraseña. La confirmación de contraseña se valida en el navegador y no se envía al API.
- [x] **CRUD:** listado y filtro, consulta por ID, creación, actualización y eliminación.
- [x] **Estado:** se puede activar o desactivar un usuario; el login devuelve `403` para usuarios desactivados.
- [x] **Contraseñas:** el API guarda hashes bcrypt, no texto plano; los esquemas de salida no exponen el hash.
- [x] **Contratos de datos:** la identificación y el teléfono numéricos, longitudes, nombres de campos y valores de `cargo`/`estado` están alineados entre Angular, Pydantic y la tabla.
- [x] **CORS:** FastAPI acepta el origen local `localhost:4200` y `127.0.0.1:4200`.
- [x] **Configuración:** FastAPI carga `backend/.env` de forma explícita y falla con un mensaje claro si faltan variables requeridas. `DB_PASSWORD` puede ser una cadena vacía para instalaciones locales que así lo necesiten.

Las contraseñas de demostración y los datos de ejemplo son públicos por diseño; no los reutilices fuera de desarrollo.

## Arquitectura

```text
Navegador
  Angular + PrimeNG (http://localhost:4200)
          │ HTTP/JSON
          ▼
  FastAPI + Pydantic + SQLAlchemy (http://localhost:8000)
          │ PyMySQL
          ▼
       MySQL 8 (richard_kelly.usuarios)
```

## Tecnologías

- **Frontend:** Angular standalone, TypeScript, SCSS, PrimeNG, PrimeFlex y PrimeIcons.
- **Backend:** Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy 2.x, PyMySQL, bcrypt y python-dotenv.
- **Base de datos:** MySQL 8, charset `utf8mb4`.

## Estructura

```text
Hospital/
├── DB/
│   └── script.sql
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── main.py
│       ├── config.py
│       ├── database.py
│       ├── models.py
│       ├── schemas.py
│       ├── security.py
│       └── routers/
│           ├── auth.py
│           ├── common.py
│           └── usuarios.py
└── frontend/
    ├── package.json
    ├── package-lock.json
    └── src/
        ├── environments/
        └── app/
            ├── guards/
            ├── models/
            ├── pages/
            └── services/
```

## Requisitos previos

- Node.js **22.22.3 o posterior de la rama 22**, o **24.15.0 o posterior de la rama 24**; npm.
- Angular CLI 22 (opcional si se usa `npx ng`, que emplea el CLI local instalado con el proyecto).
- Python 3.11 o posterior.
- MySQL Server y cliente MySQL 8.

## Instalación y ejecución

Los siguientes pasos usan PowerShell y se ejecutan desde la carpeta raíz del proyecto.

### 1. Crear la base de datos

Inicia MySQL y, desde la raíz del proyecto, ejecuta el script con el cliente:

```powershell
mysql -u root -p -e "source DB/script.sql"
```

El script crea `richard_kelly` y la tabla `usuarios`, e inserta tres cuentas de demostración. **Advertencia:** el script ejecuta `DROP TABLE IF EXISTS usuarios`; volver a importarlo elimina y recrea esa tabla, incluidos sus datos actuales.

### 2. Configurar y ejecutar FastAPI

Abre una terminal en PowerShell:

```powershell
Set-Location .\backend
Copy-Item .env.example .env
```

Edita `backend/.env` con el host, puerto, usuario y contraseña de MySQL de tu equipo. Después crea el entorno virtual e instala dependencias:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

La documentación interactiva de la API estará en <http://localhost:8000/docs>.

Si PowerShell bloquea la activación del entorno virtual, puedes invocar sus ejecutables directamente:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Instalar y ejecutar Angular

Abre una segunda terminal:

```powershell
Set-Location .\frontend
npm install
npx ng serve --host 127.0.0.1 --port 4200
```

Abre <http://localhost:4200>. El frontend apunta a `http://localhost:8000/api`, definido en `frontend/src/environments/environment.ts`.

## Usuarios de prueba

Los tres usuarios usan la contraseña de demostración **`password`**. El tercero está desactivado y debe ser rechazado con `403`.

| Identificación | Usuario | Cargo | Estado | Contraseña |
|---|---|---|---|---|
| `10001` | `richard.doctor` | Doctor | Activado | `password` |
| `10002` | `elena.especialista` | Especialista | Activado | `password` |
| `10003` | `marco.administrativo` | Administrativo | Desactivado | `password` |

Las contraseñas se almacenan en SQL como hashes bcrypt. Estas credenciales son únicamente para probar la aplicación local.

## Endpoints

Todas las rutas usan el prefijo `/api`.

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/auth/login` | Inicia sesión con identificación y contraseña; responde `401` si las credenciales son inválidas y `403` si el usuario está desactivado. |
| `POST` | `/api/auth/registro` | Registra un usuario con contraseña hasheada; responde `409` si identificación, email o nombre de usuario están duplicados. |
| `GET` | `/api/usuarios?buscar=` | Lista usuarios; filtro opcional por texto. |
| `GET` | `/api/usuarios/{id}` | Obtiene un usuario por ID. |
| `POST` | `/api/usuarios` | Crea un usuario. |
| `PUT` | `/api/usuarios/{id}` | Actualiza los campos enviados; una contraseña nueva se vuelve a hashear. |
| `PATCH` | `/api/usuarios/{id}/estado` | Fija el estado con `{"estado":"Activado"}` o `{"estado":"Desactivado"}`; con `{}` alterna el estado. |
| `DELETE` | `/api/usuarios/{id}` | Elimina un usuario; responde `204` si se completó. |
