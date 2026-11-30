// NEYDA — Utilidades compartidas (formato, seguridad de texto, mensajes en pantalla).
import { ZONA_HORARIA } from './config.js';

// Escapa texto antes de insertarlo como HTML (evita XSS con datos de pacientes)
export function escapar(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Fecha de hoy (AAAA-MM-DD) en la zona horaria de la clínica
export function hoyIso() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

// "2026-11-29" → "29/11/2026"
export function formatearFecha(fechaIso) {
  if (!fechaIso) return '—';
  const [anio, mes, dia] = String(fechaIso).slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

// "2026-11-29" → "domingo, 29 de noviembre de 2026"
export function formatearFechaLarga(fechaIso) {
  if (!fechaIso) return '—';
  const [anio, mes, dia] = String(fechaIso).slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('es-GT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(anio, mes - 1, dia)));
}

// "09:30:00" → "09:30"
export function formatearHora(hora) {
  return hora ? String(hora).slice(0, 5) : '—';
}

export function calcularEdad(fechaNacimiento) {
  if (!fechaNacimiento) return '';
  const [anio, mes, dia] = String(fechaNacimiento).slice(0, 10).split('-').map(Number);
  const [anioHoy, mesHoy, diaHoy] = hoyIso().split('-').map(Number);
  let edad = anioHoy - anio;
  if (mesHoy < mes || (mesHoy === mes && diaHoy < dia)) edad -= 1;
  return edad;
}

export function etiquetaEstado(estado) {
  return `<span class="etiqueta etiqueta-${escapar(estado)}">${escapar(estado)}</span>`;
}

export function etiquetaActivo(activo) {
  return activo
    ? '<span class="etiqueta etiqueta-activo">Activo</span>'
    : '<span class="etiqueta etiqueta-inactivo">Inactivo</span>';
}

export const NOMBRE_SEXO = { M: 'Masculino', F: 'Femenino', otro: 'Otro' };

export function leerParametro(nombre) {
  return new URLSearchParams(window.location.search).get(nombre);
}

export function debounce(funcion, espera = 350) {
  let temporizador;
  return (...argumentos) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => funcion(...argumentos), espera);
  };
}

// ===== Mensajes en pantalla =====
function obtenerContenedorNotificaciones() {
  let contenedor = document.getElementById('notificaciones');
  if (!contenedor) {
    contenedor = document.createElement('div');
    contenedor.id = 'notificaciones';
    contenedor.className = 'notificaciones';
    contenedor.setAttribute('role', 'status');
    contenedor.setAttribute('aria-live', 'polite');
    document.body.appendChild(contenedor);
  }
  return contenedor;
}

export function notificar(mensaje, tipo = 'exito') {
  const aviso = document.createElement('div');
  aviso.className = `notificacion ${tipo === 'error' ? 'notificacion-error' : ''}`;
  aviso.textContent = mensaje;
  obtenerContenedorNotificaciones().appendChild(aviso);
  setTimeout(() => aviso.remove(), 4500);
}

// Muestra un error de la API (con su lista de detalles) dentro de un contenedor
export function mostrarError(contenedor, error) {
  const detalles = Array.isArray(error?.detalles) ? error.detalles : [];
  const lista = detalles.length
    ? `<ul>${detalles.map((d) => `<li>${escapar(d)}</li>`).join('')}</ul>`
    : '';
  contenedor.innerHTML = `<div class="aviso aviso-error" role="alert"><strong>${escapar(
    error?.message || 'Ocurrió un error inesperado'
  )}</strong>${lista}</div>`;
  contenedor.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

export function limpiarMensaje(contenedor) {
  contenedor.innerHTML = '';
}

export function mostrarCargando(contenedor, texto = 'Cargando…') {
  contenedor.innerHTML = `<div class="cargando">${escapar(texto)}</div>`;
}

// Diálogo de confirmación accesible. Devuelve una promesa con true/false.
export function confirmar({ titulo, mensaje, textoConfirmar = 'Confirmar', peligro = false }) {
  return new Promise((resolver) => {
    const fondo = document.createElement('div');
    fondo.className = 'dialogo-fondo';
    fondo.innerHTML = `
      <div class="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="dialogo-titulo">
        <h2 id="dialogo-titulo">${escapar(titulo)}</h2>
        <p>${escapar(mensaje)}</p>
        <div class="acciones">
          <button type="button" class="boton boton-secundario" data-accion="cancelar">Volver</button>
          <button type="button" class="boton ${peligro ? 'boton-peligro' : ''}" data-accion="confirmar">${escapar(
            textoConfirmar
          )}</button>
        </div>
      </div>`;
    const cerrar = (resultado) => {
      document.removeEventListener('keydown', alTeclear);
      fondo.remove();
      resolver(resultado);
    };
    const alTeclear = (evento) => {
      if (evento.key === 'Escape') cerrar(false);
    };
    fondo.addEventListener('click', (evento) => {
      const accion = evento.target.dataset?.accion;
      if (accion === 'confirmar') cerrar(true);
      else if (accion === 'cancelar' || evento.target === fondo) cerrar(false);
    });
    document.addEventListener('keydown', alTeclear);
    document.body.appendChild(fondo);
    fondo.querySelector('[data-accion="cancelar"]').focus();
  });
}

// Bloquea un botón mientras se ejecuta una acción asíncrona
export async function conBotonOcupado(boton, textoOcupado, accion) {
  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = textoOcupado;
  try {
    return await accion();
  } finally {
    boton.disabled = false;
    boton.textContent = textoOriginal;
  }
}
