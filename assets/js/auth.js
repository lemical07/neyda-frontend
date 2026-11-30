// NEYDA — Sesión del usuario: iniciar, cerrar y proteger páginas según el rol.
import { api } from './api.js';
import {
  CLAVE_TOKEN,
  CLAVE_USUARIO,
  RUTAS,
  ROL_ADMIN,
  ROL_MEDICO
} from './config.js';

export function obtenerToken() {
  return sessionStorage.getItem(CLAVE_TOKEN);
}

export function obtenerUsuario() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_USUARIO));
  } catch (error) {
    return null;
  }
}

export function haySesion() {
  return Boolean(obtenerToken() && obtenerUsuario());
}

export const esAdmin = () => obtenerUsuario()?.rol === ROL_ADMIN;
export const esMedico = () => obtenerUsuario()?.rol === ROL_MEDICO;

function limpiarSesion() {
  sessionStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem(CLAVE_USUARIO);
}

export async function iniciarSesion(email, password) {
  const respuesta = await api.post('/auth/login', { email, password });
  sessionStorage.setItem(CLAVE_TOKEN, respuesta.token);
  sessionStorage.setItem(CLAVE_USUARIO, JSON.stringify(respuesta.usuario));
  return respuesta.usuario;
}

// Cierra la sesión en el servidor (invalida el token) y en el navegador
export async function cerrarSesion() {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    /* aunque falle el servidor, la sesión local se cierra igual */
  }
  limpiarSesion();
  window.location.href = RUTAS.login;
}

// Protege una página. Sin sesión → login. Rol no permitido → inicio con aviso.
export function exigirSesion(rolesPermitidos = [ROL_ADMIN, ROL_MEDICO]) {
  if (!haySesion()) {
    window.location.replace(`${RUTAS.login}?motivo=sesion`);
    return null;
  }
  const usuario = obtenerUsuario();
  if (!rolesPermitidos.includes(usuario.rol)) {
    window.location.replace(`${RUTAS.dashboard}?acceso=denegado`);
    return null;
  }
  return usuario;
}
