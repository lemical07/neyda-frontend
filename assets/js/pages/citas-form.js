// NEYDA — Formulario de cita (agendar y editar). Solo para la enfermera (admin).
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { RUTAS, ROL_ADMIN } from '../config.js';
import {
  escapar,
  hoyIso,
  leerParametro,
  debounce,
  formatearHora,
  mostrarError,
  limpiarMensaje,
  conBotonOcupado,
  notificar
} from '../utils.js';

// Solo la enfermera agenda y edita citas; el médico es devuelto al inicio
if (montarEstructura({ activo: 'agenda', roles: [ROL_ADMIN] })) iniciar();

async function iniciar() {
  const modo = document.body.dataset.modo;
  const idCita = leerParametro('id');
  const mensaje = document.getElementById('mensaje');
  const formulario = document.getElementById('formulario-cita');
  const boton = document.getElementById('boton-guardar');

  const buscar = document.getElementById('buscar-paciente');
  const campoPaciente = document.getElementById('paciente_id');
  const elegido = document.getElementById('paciente-elegido');
  const sugerencias = document.getElementById('sugerencias');
  const campoMedico = document.getElementById('medico_id');
  const campoFecha = document.getElementById('fecha');
  const campoHora = document.getElementById('hora');
  const campoMotivo = document.getElementById('motivo');

  campoFecha.min = hoyIso();

  function elegirPaciente(paciente) {
    campoPaciente.value = paciente.id;
    elegido.innerHTML = `Paciente seleccionado: <strong>${escapar(paciente.nombre_completo)}</strong> · DPI ${escapar(paciente.dpi || '')}`;
    elegido.classList.remove('oculto');
    sugerencias.classList.add('oculto');
    buscar.value = '';
  }

  // Médicos activos para el selector
  try {
    const { datos } = await api.get('/usuarios/medicos');
    campoMedico.insertAdjacentHTML(
      'beforeend',
      datos.map((m) => `<option value="${m.id}">${escapar(m.nombre)}</option>`).join('')
    );
  } catch (error) {
    mostrarError(mensaje, error);
  }

  // Búsqueda de pacientes mientras se escribe
  buscar.addEventListener(
    'input',
    debounce(async () => {
      const texto = buscar.value.trim();
      if (texto.length < 2) {
        sugerencias.classList.add('oculto');
        return;
      }
      try {
        const { datos } = await api.get('/pacientes', { q: texto, limite: 8 });
        sugerencias.innerHTML = datos.length
          ? datos
              .map(
                (p) =>
                  `<li><button type="button" data-id="${p.id}">${escapar(p.nombre_completo)} — DPI ${escapar(p.dpi)}</button></li>`
              )
              .join('')
          : '<li><span style="padding:.55rem .8rem;display:block;color:var(--color-texto-suave)">Sin resultados</span></li>';
        sugerencias.classList.remove('oculto');
        sugerencias._datos = datos;
      } catch (error) {
        mostrarError(mensaje, error);
      }
    }, 300)
  );
  sugerencias.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-id]');
    if (!boton) return;
    const paciente = sugerencias._datos.find((p) => String(p.id) === boton.dataset.id);
    if (paciente) elegirPaciente(paciente);
  });

  // Paciente preseleccionado desde su ficha
  const pacientePrevio = leerParametro('paciente_id');
  if (modo === 'nueva' && pacientePrevio) {
    try {
      elegirPaciente((await api.get(`/pacientes/${pacientePrevio}`)).datos);
    } catch (error) {
      mostrarError(mensaje, error);
    }
  }

  // Edición: cargar la cita
  if (modo === 'editar') {
    if (!idCita) {
      window.location.replace(RUTAS.agenda);
      return;
    }
    try {
      const { datos: cita } = await api.get(`/citas/${idCita}`);
      if (cita.estado !== 'pendiente') {
        mostrarError(mensaje, { message: `Esta cita está ${cita.estado} y ya no se puede editar.` });
        formulario.classList.add('oculto');
        return;
      }
      elegirPaciente({ id: cita.paciente_id, nombre_completo: cita.paciente_nombre, dpi: cita.paciente_dpi });
      campoMedico.value = cita.medico_id;
      campoFecha.value = String(cita.fecha).slice(0, 10);
      campoFecha.min = '';
      campoHora.value = formatearHora(cita.hora);
      campoMotivo.value = cita.motivo || '';
    } catch (error) {
      mostrarError(mensaje, error);
      formulario.classList.add('oculto');
      return;
    }
  }

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarMensaje(mensaje);

    const errores = [];
    if (!campoPaciente.value) errores.push('Busque y seleccione al paciente');
    if (!campoMedico.value) errores.push('Seleccione el médico');
    if (!campoFecha.value) errores.push('Indique la fecha de la cita');
    if (!campoHora.value) errores.push('Indique la hora de la cita');
    if (errores.length) {
      mostrarError(mensaje, { message: 'Revise los datos de la cita', detalles: errores });
      return;
    }

    const datos = {
      paciente_id: Number(campoPaciente.value),
      medico_id: Number(campoMedico.value),
      fecha: campoFecha.value,
      hora: campoHora.value,
      motivo: campoMotivo.value.trim()
    };

    try {
      const respuesta = await conBotonOcupado(boton, 'Guardando…', () =>
        modo === 'editar' ? api.put(`/citas/${idCita}`, datos) : api.post('/citas', datos)
      );
      notificar(respuesta.mensaje);
      window.location.href = `${RUTAS.agenda}`;
    } catch (error) {
      mostrarError(mensaje, error);
    }
  });
}
