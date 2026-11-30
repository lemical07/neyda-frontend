// NEYDA — Agenda de citas. La enfermera agenda/edita/cancela; el médico ve la suya y la completa.
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { esAdmin, esMedico } from '../auth.js';
import { RUTAS } from '../config.js';
import {
  escapar,
  hoyIso,
  formatearFecha,
  formatearFechaLarga,
  formatearHora,
  etiquetaEstado,
  mostrarError,
  limpiarMensaje,
  confirmar,
  notificar
} from '../utils.js';

if (montarEstructura({ activo: 'agenda' })) iniciar();

function sumarDias(fechaIso, dias) {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

async function iniciar() {
  const campoFecha = document.getElementById('filtro-fecha');
  const filtroEstado = document.getElementById('filtro-estado');
  const filtroMedico = document.getElementById('filtro-medico');
  const todasFechas = document.getElementById('todas-fechas');
  const tabla = document.getElementById('tabla-citas');
  const mensaje = document.getElementById('mensaje');
  const resumen = document.getElementById('resumen-citas');
  const fechaLarga = document.getElementById('fecha-larga');

  campoFecha.value = hoyIso();

  if (esMedico()) {
    document.getElementById('titulo-agenda').textContent = 'Mi agenda';
    document.getElementById('subtitulo-agenda').textContent =
      'Sus citas del día. Al terminar la atención, registre la consulta.';
  }
  if (esAdmin()) {
    document.getElementById('boton-nueva-cita').classList.remove('oculto');
    document.getElementById('campo-medico').classList.remove('oculto');
    try {
      const { datos } = await api.get('/usuarios/medicos');
      filtroMedico.insertAdjacentHTML(
        'beforeend',
        datos.map((m) => `<option value="${m.id}">${escapar(m.nombre)}</option>`).join('')
      );
    } catch (error) {
      mostrarError(mensaje, error);
    }
  }

  function acciones(cita) {
    const botones = [
      `<a class="boton boton-secundario boton-pequeno" href="${RUTAS.pacienteDetalle}?id=${cita.paciente_id}">Paciente</a>`
    ];
    if (cita.estado === 'pendiente') {
      if (esAdmin()) {
        botones.push(
          `<a class="boton boton-secundario boton-pequeno" href="${RUTAS.citaEditar}?id=${cita.id}">Editar</a>`,
          `<button type="button" class="boton boton-peligro boton-pequeno" data-accion="cancelar" data-id="${cita.id}" data-paciente="${escapar(cita.paciente_nombre)}">Cancelar cita</button>`
        );
      }
      if (esMedico()) {
        botones.push(
          `<a class="boton boton-pequeno" href="${RUTAS.consultaNueva}?paciente_id=${cita.paciente_id}&cita_id=${cita.id}">Registrar consulta</a>`,
          `<button type="button" class="boton boton-secundario boton-pequeno" data-accion="completar" data-id="${cita.id}">Marcar completada</button>`
        );
      }
    }
    return `<div class="celda-acciones">${botones.join('')}</div>`;
  }

  async function cargar() {
    limpiarMensaje(mensaje);
    tabla.innerHTML = '<tr class="fila-vacia"><td colspan="7">Cargando citas…</td></tr>';
    fechaLarga.textContent = todasFechas.checked ? 'Todas las fechas' : formatearFechaLarga(campoFecha.value);
    campoFecha.disabled = todasFechas.checked;

    try {
      const { datos, total } = await api.get('/citas', {
        fecha: todasFechas.checked ? '' : campoFecha.value,
        estado: filtroEstado.value,
        medico_id: filtroMedico.value,
        limite: 200
      });
      tabla.innerHTML = datos.length
        ? datos
            .map(
              (c) => `<tr>
                <td><strong>${escapar(formatearHora(c.hora))}</strong></td>
                <td>${escapar(formatearFecha(c.fecha))}</td>
                <td>${escapar(c.paciente_nombre)}</td>
                <td>${escapar(c.medico_nombre)}</td>
                <td>${escapar(c.motivo || '—')}</td>
                <td>${etiquetaEstado(c.estado)}</td>
                <td>${acciones(c)}</td>
              </tr>`
            )
            .join('')
        : '<tr class="fila-vacia"><td colspan="7">No hay citas para esta búsqueda.</td></tr>';
      resumen.textContent = `${total} cita(s) encontrada(s)`;
    } catch (error) {
      tabla.innerHTML = '';
      mostrarError(mensaje, error);
    }
  }

  [campoFecha, filtroEstado, filtroMedico, todasFechas].forEach((el) => el.addEventListener('change', cargar));
  document.getElementById('dia-anterior').addEventListener('click', () => {
    campoFecha.value = sumarDias(campoFecha.value, -1);
    cargar();
  });
  document.getElementById('dia-siguiente').addEventListener('click', () => {
    campoFecha.value = sumarDias(campoFecha.value, 1);
    cargar();
  });
  document.getElementById('boton-hoy').addEventListener('click', () => {
    campoFecha.value = hoyIso();
    todasFechas.checked = false;
    cargar();
  });

  tabla.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    const { accion, id, paciente } = boton.dataset;
    try {
      if (accion === 'cancelar') {
        const acepta = await confirmar({
          titulo: 'Cancelar cita',
          mensaje: `¿Desea cancelar la cita de ${paciente}? El horario quedará libre para otro paciente.`,
          textoConfirmar: 'Sí, cancelar cita',
          peligro: true
        });
        if (!acepta) return;
        await api.patch(`/citas/${id}/cancelar`);
        notificar('Cita cancelada');
      } else if (accion === 'completar') {
        await api.patch(`/citas/${id}/completar`);
        notificar('Cita marcada como completada');
      }
      cargar();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  cargar();
}
