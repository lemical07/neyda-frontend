// NEYDA — Ficha de un paciente con accesos rápidos según el rol.
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { esAdmin, esMedico } from '../auth.js';
import { RUTAS } from '../config.js';
import {
  escapar,
  formatearFecha,
  calcularEdad,
  etiquetaActivo,
  NOMBRE_SEXO,
  leerParametro,
  mostrarError,
  mostrarCargando,
  confirmar,
  notificar
} from '../utils.js';

if (montarEstructura({ activo: 'pacientes' })) iniciar();

async function iniciar() {
  const id = leerParametro('id');
  const mensaje = document.getElementById('mensaje');
  const ficha = document.getElementById('ficha');
  const acciones = document.getElementById('acciones-paciente');

  if (!id) {
    window.location.replace(RUTAS.pacientes);
    return;
  }

  mostrarCargando(ficha, 'Cargando ficha…');
  let paciente;
  try {
    paciente = (await api.get(`/pacientes/${id}`)).datos;
  } catch (error) {
    ficha.innerHTML = '';
    mostrarError(mensaje, error);
    return;
  }

  document.title = `${paciente.nombre_completo} — NEYDA`;
  document.getElementById('titulo-paciente').textContent = paciente.nombre_completo;
  document.getElementById('subtitulo-paciente').innerHTML =
    `${escapar(calcularEdad(paciente.fecha_nacimiento))} años · ${escapar(NOMBRE_SEXO[paciente.sexo])} · ${etiquetaActivo(paciente.activo)}`;

  // Botones de acción: cada rol ve solo lo que puede hacer
  const botones = [
    `<a class="boton" href="${RUTAS.historialPaciente}?id=${paciente.id}">Ver historial clínico</a>`
  ];
  if (esMedico() && paciente.activo) {
    botones.push(
      `<a class="boton" href="${RUTAS.consultaNueva}?paciente_id=${paciente.id}">Registrar consulta</a>`
    );
  }
  if (esAdmin()) {
    if (paciente.activo) {
      botones.push(`<a class="boton" href="${RUTAS.citaNueva}?paciente_id=${paciente.id}">Agendar cita</a>`);
    }
    botones.push(`<a class="boton boton-secundario" href="${RUTAS.pacienteEditar}?id=${paciente.id}">Editar datos</a>`);
    botones.push(
      paciente.activo
        ? '<button type="button" class="boton boton-peligro" id="boton-estado">Desactivar</button>'
        : '<button type="button" class="boton" id="boton-estado">Reactivar</button>'
    );
  }
  acciones.insertAdjacentHTML('afterbegin', botones.join(''));

  ficha.innerHTML = `
    <div class="cuadricula cuadricula-2">
      <section class="tarjeta">
        <h2>Datos personales</h2>
        <dl class="dato-par">
          <div><dt>DPI</dt><dd>${escapar(paciente.dpi)}</dd></div>
          <div><dt>Fecha de nacimiento</dt><dd>${escapar(formatearFecha(paciente.fecha_nacimiento))}</dd></div>
          <div><dt>Teléfono</dt><dd>${escapar(paciente.telefono || '—')}</dd></div>
          <div style="grid-column: 1 / -1"><dt>Dirección</dt><dd>${escapar(paciente.direccion || '—')}</dd></div>
        </dl>
      </section>
      <section class="tarjeta">
        <h2>Contacto de emergencia</h2>
        <dl class="dato-par">
          <div><dt>Nombre</dt><dd>${escapar(paciente.contacto_emergencia_nombre || '—')}</dd></div>
          <div><dt>Teléfono</dt><dd>${escapar(paciente.contacto_emergencia_telefono || '—')}</dd></div>
        </dl>
        <p style="margin-top:1rem;color:var(--color-texto-suave);font-size:.85rem">
          Registrado el ${escapar(formatearFecha(paciente.created_at))}
        </p>
      </section>
    </div>`;

  const botonEstado = document.getElementById('boton-estado');
  if (botonEstado) {
    botonEstado.addEventListener('click', async () => {
      try {
        if (paciente.activo) {
          const acepta = await confirmar({
            titulo: 'Desactivar paciente',
            mensaje: `¿Desea desactivar a ${paciente.nombre_completo}? Su historial clínico se conserva.`,
            textoConfirmar: 'Sí, desactivar',
            peligro: true
          });
          if (!acepta) return;
          await api.delete(`/pacientes/${id}`);
          notificar('Paciente desactivado');
        } else {
          await api.patch(`/pacientes/${id}/reactivar`);
          notificar('Paciente reactivado');
        }
        window.location.reload();
      } catch (error) {
        notificar(error.message, 'error');
      }
    });
  }
}
