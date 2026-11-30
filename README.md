# NEYDA — Frontend (Aplicación Web)

Interfaz web de **NEYDA — Sistema de Gestión Clínica (SGC)** para la enfermera administradora y los médicos de la clínica. Construida en HTML5, CSS3 y JavaScript modular vanilla (sin frameworks ni pasos de compilación).

> ¿Buscas la guía de uso diario para la enfermera y los médicos? Consulta el **[Manual de Usuario](MANUAL_USUARIO.md)**.

---

## Stack tecnológico

- **Frontend:** HTML5 + CSS3 + JavaScript ES Modules (vanilla)
- **Comunicación:** Fetch API con autenticación Bearer JWT (`sessionStorage`)
- **Deploy:** Netlify (`neyda-clinic.app`) con cabeceras de seguridad en [`netlify.toml`](netlify.toml)

---

## Guía del desarrollador: cómo abrir y probar en local

### 1. Levantar primero el backend (`neyda-backend`)

Antes de iniciar sesión en el frontend, el backend debe estar corriendo en `http://localhost:3000`:

1. En la carpeta `neyda-backend`, asegúrate de haber ejecutado `npm install`, configurado `.env` (a partir de `.env.example`) e importado `database/schema.sql` y `database/seed.sql`.
2. Ejecuta `npm run dev` en `neyda-backend`.
3. Comprueba en tu navegador que **`http://localhost:3000/neyda/health`** responda:
   ```json
   { "ok": true, "servicio": "neyda-backend", "baseDatos": "conectada" }
   ```

> **Si ves *"No se pudo conectar con el servidor"*:** revisa que `npm run dev` esté corriendo en `neyda-backend` y que en `neyda-backend/.env` exista `FRONTEND_URL=http://127.0.0.1:5500,http://localhost:5500,https://neyda-clinic.app` (si acabas de editar `.env`, reinicia `npm run dev`).

### 2. Abrir la página en local (sin `npm install`)

> **Importante:** No abras `index.html` con doble clic (`file://`), porque los módulos ES (`type="module"`) y las rutas absolutas (`/assets/...`, `/pages/...`) requieren un servidor HTTP local.

Elige cualquiera de estas opciones desde la carpeta raíz `neyda-frontend`:

- **Opción A — VS Code (Go Live / Live Server):**
  1. Abre la carpeta `neyda-frontend` en VS Code.
  2. Abre `index.html` y haz clic en **Go Live** (o clic derecho → **Open with Live Server**).
  3. Se abrirá en **`http://127.0.0.1:5500`**.
- **Opción B — Con Node.js:**
  ```bash
  npx serve -l 5500 .
  ```
  Luego abre **`http://localhost:5500`**.
- **Opción C — Con Python:**
  ```bash
  python -m http.server 5500
  ```
  Luego abre **`http://localhost:5500`**.

### 3. Iniciar sesión para probar en local

Usa cualquiera de las cuentas de demostración cargadas con `database/seed.sql`:

| Perfil | Correo | Contraseña (solo desarrollo) |
|---|---|---|
| Enfermera (`admin`) | `enfermera@neyda.test` | `Neyda2026!` |
| Médico 1 (`medico`) | `medico1@neyda.test` | `Neyda2026!` |
| Médico 2 (`medico`) | `medico2@neyda.test` | `Neyda2026!` |

---

## Conexión con el backend (`assets/js/config.js`)

En [`assets/js/config.js`](assets/js/config.js) se define automáticamente qué API usar:

```js
const URL_API_PRODUCCION = 'https://neyda-backend.onrender.com/neyda';
const URL_API_LOCAL = 'http://localhost:3000/neyda';
```

- En `localhost` o `127.0.0.1` usa `URL_API_LOCAL` (`http://localhost:3000/neyda`).
- En producción (Netlify) usa `URL_API_PRODUCCION`. **Antes de desplegar**, reemplaza `URL_API_PRODUCCION` por la URL real de tu servicio en Render si es distinta (siempre terminando en `/neyda`).

---

## Estructura del proyecto

```text
neyda-frontend/
├── index.html                   # Pantalla de inicio de sesión (Login)
├── netlify.toml                 # Cabeceras de seguridad, caché y redirección raíz
├── MANUAL_USUARIO.md            # Guía para enfermera y médicos
├── assets/
│   ├── css/                     # variables.css · main.css · components.css
│   ├── img/                     # Logo SVG e imágenes/íconos clínicos en PNG
│   └── js/
│       ├── config.js            # URL de la API, roles y rutas
│       ├── api.js               # Cliente fetch con token JWT y manejo de 403
│       ├── auth.js              # Login, logout y protección de vistas por rol
│       ├── layout.js            # Menú lateral dinámico según rol
│       ├── utils.js             # Formatos, escape XSS, diálogos y notificaciones
│       └── pages/               # Lógica modular de cada vista
└── pages/
    ├── dashboard.html           # Resumen diario con métricas reales
    ├── pacientes/               # lista · nuevo · editar · detalle
    ├── citas/                   # agenda · nueva · editar
    └── historial/               # paciente · consulta-nueva · consulta-detalle
```

---

## Despliegue en Netlify

1. Verifica en local que login, CRUD de pacientes, agenda de citas, consultas con medicamentos, dashboard y logout funcionan correctamente.
2. Confirma que `URL_API_PRODUCCION` en [`assets/js/config.js`](assets/js/config.js) apunte a tu backend desplegado en Render.
3. Integra `dev` en `main` y sube a GitHub (`git push origin dev` y `git push origin main`).
4. En **Netlify**, conecta `lemical07/neyda-frontend` en la rama **`main`**:
   - **Build command:** *(vacío)*
   - **Publish directory:** `.` (configurado en [`netlify.toml`](netlify.toml))
5. Asegúrate de que en Render la variable `FRONTEND_URL` contenga el dominio de Netlify (`https://neyda-clinic.app`).

---

## Flujo de ramas

- `main` → producción
- `dev` → desarrollo e integración
- `feature/*` → desarrollo por módulo integrado hacia `dev`
