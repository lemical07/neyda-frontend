// NEYDA — Configuración del frontend.
// En producción, cambiar URL_API_PRODUCCION por la URL del servicio en Render (termina en /neyda).
const URL_API_PRODUCCION = 'https://neyda-backend.onrender.com/neyda';
const URL_API_LOCAL = 'http://localhost:3000/neyda';

const ES_LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const API_BASE_URL = ES_LOCAL ? URL_API_LOCAL : URL_API_PRODUCCION;

// La sesión vive en sessionStorage: se borra al cerrar la pestaña del navegador
export const CLAVE_TOKEN = 'neyda_token';
export const CLAVE_USUARIO = 'neyda_usuario';

export const ZONA_HORARIA = 'America/Guatemala';

export const ROL_ADMIN = 'admin';
export const ROL_MEDICO = 'medico';

export const NOMBRE_ROL = {
  admin: 'Enfermera administradora',
  medico: 'Médico'
};

// Rutas de las páginas (absolutas desde la raíz del sitio)
export const RUTAS = {
  login: '/index.html',
  dashboard: '/pages/dashboard.html',
  pacientes: '/pages/pacientes/lista.html',
  pacienteNuevo: '/pages/pacientes/nuevo.html',
  pacienteEditar: '/pages/pacientes/editar.html',
  pacienteDetalle: '/pages/pacientes/detalle.html',
  agenda: '/pages/citas/agenda.html',
  citaNueva: '/pages/citas/nueva.html',
  citaEditar: '/pages/citas/editar.html',
  historialPaciente: '/pages/historial/paciente.html',
  consultaNueva: '/pages/historial/consulta-nueva.html',
  consultaDetalle: '/pages/historial/consulta-detalle.html'
};
