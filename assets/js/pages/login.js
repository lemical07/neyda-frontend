// NEYDA — Pantalla de inicio de sesión.
import { iniciarSesion, haySesion } from '../auth.js';
import { RUTAS } from '../config.js';
import { mostrarError, conBotonOcupado, leerParametro, escapar } from '../utils.js';

if (haySesion()) {
  window.location.replace(RUTAS.dashboard);
}

const formulario = document.getElementById('formulario-login');
const mensaje = document.getElementById('mensaje');
const botonEnviar = document.getElementById('boton-ingresar');
const campoClave = document.getElementById('password');
const verClave = document.getElementById('ver-clave');

if (leerParametro('motivo') === 'sesion') {
  mensaje.innerHTML = `<div class="aviso aviso-info" role="status">${escapar(
    'Su sesión terminó o venció. Ingrese de nuevo para continuar.'
  )}</div>`;
}

verClave.addEventListener('change', () => {
  campoClave.type = verClave.checked ? 'text' : 'password';
});

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensaje.innerHTML = '';
  const email = document.getElementById('email').value.trim();
  const password = campoClave.value;

  try {
    await conBotonOcupado(botonEnviar, 'Ingresando…', () => iniciarSesion(email, password));
    window.location.href = RUTAS.dashboard;
  } catch (error) {
    mostrarError(mensaje, error);
    campoClave.value = '';
    campoClave.focus();
  }
});
