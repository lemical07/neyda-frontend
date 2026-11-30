# NEYDA — Frontend (Aplicación Web)

Interfaz web de **NEYDA — Sistema de Gestión Clínica (SGC)** para la enfermera administradora y los médicos de la clínica. Construida en HTML5, CSS3 y JavaScript modular vanilla (sin frameworks ni pasos de compilación).

> ¿Buscas la guía de uso diario para la enfermera y los médicos? Consulta el **[Manual de Usuario](MANUAL_USUARIO.md)**.

---

## Stack tecnológico

- **Frontend:** HTML5 + CSS3 + JavaScript ES Modules (vanilla)
- **Comunicación:** Fetch API con autenticación Bearer JWT (`sessionStorage`)
- **Deploy:** Netlify (`neyda-clinic.app`) con cabeceras de seguridad en [`netlify.toml`](netlify.toml)

---

## Requisitos previos

- Tener el backend (`neyda-backend`) corriendo en local (`http://localhost:3000`) o desplegado en Render.
- Un servidor web estático local (por ejemplo, **Live Server** en VS Code, `npx serve` o Python).

> **Importante:** No abras `index.html` con doble clic (`file://`), porque los módulos ES (`type="module"`) y las rutas absolutas (`/assets/...`, `/pages/...`) requieren servirse desde un servidor HTTP.

---

## Configuración antes de levantar

### 1. Verificar la URL del backend (`assets/js/config.js`)

Abre [`assets/js/config.js`](assets/js/config.js):

```js
const URL_API_PRODUCCION = 'https://neyda-backend.onrender.com/neyda';
const URL_API_LOCAL = 'http://localhost:3000/neyda';
```

- Cuando abres el frontend en `localhost` o `127.0.0.1`, usa automáticamente `URL_API_LOCAL` (`http://localhost:3000/neyda`).
- Cuando se publica en Netlify, usa `URL_API_PRODUCCION`. **Cambia `URL_API_PRODUCCION`** por la URL real de tu servicio en Render si tiene otro nombre.

### 2. Verificar CORS en el backend

En el archivo `.env` de `neyda-backend`, asegúrate de que `FRONTEND_URL` incluya la dirección donde levantarás el frontend local (por ejemplo `http://localhost:5500` o `http://127.0.0.1:5500`):

```env
FRONTEND_URL=http://localhost:5500,http://127.0.0.1:5500
```

---

## Cómo levantar el frontend en local

No requiere `npm install` ni proceso de build. Elige cualquiera de estas opciones desde la carpeta raíz `neyda-frontend`:

### Opción A — Con Node.js (`npx serve`)

```bash
npx serve -l 5500 .
```

### Opción B — Con VS Code (Live Server)

1. Abre la carpeta `neyda-frontend` en VS Code.
2. Haz clic derecho en `index.html` → **Open with Live Server** (puerto `5500`).

### Opción C — Con Python

```bash
python -m http.server 5500
```

Luego abre en tu navegador:

```text
http://localhost:5500
```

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

1. Conecta este repositorio en Netlify apuntando a la rama de producción (`main`).
2. **Build command:** dejar vacío (sitio estático).
3. **Publish directory:** `.` (ya definido en [`netlify.toml`](netlify.toml)).
4. Verifica que `URL_API_PRODUCCION` en [`assets/js/config.js`](assets/js/config.js) apunte a tu backend en Render y que `FRONTEND_URL` en Render tenga tu dominio de Netlify (`https://neyda-clinic.app`).

---

## Flujo de ramas

- `main` → producción
- `dev` → desarrollo e integración
- `feature/*` → desarrollo por módulo integrado hacia `dev`
