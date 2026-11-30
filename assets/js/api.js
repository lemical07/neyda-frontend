// NEYDA — Cliente de la API REST (fetch + token JWT).
import { API_BASE_URL, CLAVE_TOKEN, CLAVE_USUARIO, RUTAS } from './config.js';

export class ErrorApi extends Error {
  constructor(mensaje, estado, detalles, codigo) {
    super(mensaje);
    this.estado = estado;
    this.detalles = detalles;
    this.codigo = codigo;
  }
}

function cerrarSesionLocal() {
  sessionStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem(CLAVE_USUARIO);
}

// Convierte un objeto en query string ignorando valores vacíos
export function armarQuery(parametros = {}) {
  const query = new URLSearchParams();
  Object.entries(parametros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') query.set(clave, valor);
  });
  const texto = query.toString();
  return texto ? `?${texto}` : '';
}

async function peticion(metodo, ruta, cuerpo) {
  const token = sessionStorage.getItem(CLAVE_TOKEN);
  const encabezados = { Accept: 'application/json' };
  if (cuerpo !== undefined) encabezados['Content-Type'] = 'application/json';
  if (token) encabezados.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
      method: metodo,
      headers: encabezados,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined
    });
  } catch (error) {
    throw new ErrorApi('No se pudo conectar con el servidor. Revise su conexión e intente de nuevo.', 0);
  }

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch (error) {
    /* respuesta sin cuerpo JSON */
  }

  if (!respuesta.ok) {
    // Sesión vencida o cerrada: volver al inicio de sesión
    if (respuesta.status === 403 && datos?.codigo === 'SESION_INVALIDA') {
      cerrarSesionLocal();
      if (!window.location.pathname.endsWith(RUTAS.login)) {
        window.location.href = `${RUTAS.login}?motivo=sesion`;
      }
    }
    throw new ErrorApi(
      datos?.mensaje || 'No se pudo completar la acción',
      respuesta.status,
      datos?.detalles,
      datos?.codigo
    );
  }
  return datos;
}

export const api = {
  get: (ruta, parametros) => peticion('GET', `${ruta}${armarQuery(parametros)}`),
  post: (ruta, cuerpo = {}) => peticion('POST', ruta, cuerpo),
  put: (ruta, cuerpo = {}) => peticion('PUT', ruta, cuerpo),
  patch: (ruta, cuerpo = {}) => peticion('PATCH', ruta, cuerpo),
  delete: (ruta) => peticion('DELETE', ruta)
};
