// NEYDA — Formulario de paciente (modo "nuevo" y "editar"). Solo para la enfermera (admin).
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { RUTAS, ROL_ADMIN } from '../config.js';
import {
  hoyIso,
  leerParametro,
  mostrarError,
  limpiarMensaje,
  conBotonOcupado,
  notificar
} from '../utils.js';

// El médico no puede crear ni editar pacientes: la página lo devuelve al inicio
if (montarEstructura({ activo: 'pacientes', roles: [ROL_ADMIN] })) iniciar();

async function iniciar() {
  const modo = document.body.dataset.modo;
  const idPaciente = leerParametro('id');
  const formulario = document.getElementById('formulario-paciente');
  const mensaje = document.getElementById('mensaje');
  const boton = document.getElementById('boton-guardar');

  const CAMPOS = [
    'nombre_completo',
    'dpi',
    'fecha_nacimiento',
    'sexo',
    'telefono',
    'direccion',
    'contacto_emergencia_nombre',
    'contacto_emergencia_telefono'
  ];

  document.getElementById('fecha_nacimiento').max = hoyIso();

  if (modo === 'editar') {
    if (!idPaciente) {
      window.location.replace(RUTAS.pacientes);
      return;
    }
    try {
      const { datos } = await api.get(`/pacientes/${idPaciente}`);
      CAMPOS.forEach((campo) => {
        const valor = datos[campo] ?? '';
        document.getElementById(campo).value = campo === 'fecha_nacimiento' ? String(valor).slice(0, 10) : valor;
      });
    } catch (error) {
      mostrarError(mensaje, error);
      formulario.classList.add('oculto');
      return;
    }
  }

  function leerFormulario() {
    const datos = {};
    CAMPOS.forEach((campo) => {
      datos[campo] = document.getElementById(campo).value.trim();
    });
    return datos;
  }

  // Validación previa en el navegador (el servidor la repite)
  function validar(datos) {
    const errores = [];
    if (datos.nombre_completo.length < 3) errores.push('Escriba el nombre completo del paciente');
    if (!/^\d{13}$/.test(datos.dpi.replace(/[\s-]/g, ''))) errores.push('El DPI debe tener exactamente 13 números');
    if (!datos.fecha_nacimiento) errores.push('Indique la fecha de nacimiento');
    if (!datos.sexo) errores.push('Seleccione el sexo del paciente');
    return errores;
  }

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarMensaje(mensaje);

    const datos = leerFormulario();
    const errores = validar(datos);
    if (errores.length) {
      mostrarError(mensaje, { message: 'Revise los datos del formulario', detalles: errores });
      return;
    }

    try {
      const respuesta = await conBotonOcupado(boton, 'Guardando…', () =>
        modo === 'editar' ? api.put(`/pacientes/${idPaciente}`, datos) : api.post('/pacientes', datos)
      );
      notificar(respuesta.mensaje);
      window.location.href = `${RUTAS.pacienteDetalle}?id=${respuesta.datos.id}`;
    } catch (error) {
      mostrarError(mensaje, error);
    }
  });
}
