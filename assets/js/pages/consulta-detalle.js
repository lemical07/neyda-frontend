// NEYDA — Detalle imprimible de una consulta y sus medicamentos recetados.
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { RUTAS } from '../config.js';
import {
  escapar,
  formatearFecha,
  leerParametro,
  mostrarError,
  mostrarCargando
} from '../utils.js';

if (montarEstructura({ activo: 'historial' })) iniciar();

async function iniciar() {
  const id = leerParametro('id');
  const mensaje = document.getElementById('mensaje');
  const detalle = document.getElementById('detalle-consulta');

  if (!id) {
    window.location.replace(RUTAS.historialPaciente);
    return;
  }

  document.getElementById('boton-imprimir').addEventListener('click', () => window.print());
  mostrarCargando(detalle, 'Cargando consulta…');

  try {
    const { datos: c } = await api.get(`/consultas/${id}`);
    document.title = `Consulta #${c.id} — NEYDA`;
    document.getElementById('subtitulo-consulta').textContent =
      `Fecha: ${formatearFecha(c.fecha)} · Médico: ${c.medico_nombre}`;
    document.getElementById('enlace-historial').href = `${RUTAS.historialPaciente}?id=${c.paciente_id}`;

    const tablaMeds = c.medicamentos?.length
      ? `<div class="tabla-contenedor" style="box-shadow:none">
          <table>
            <thead>
              <tr>
                <th>Medicamento</th>
                <th>Dosis</th>
                <th>Frecuencia</th>
                <th>Duración</th>
                <th>Indicaciones</th>
              </tr>
            </thead>
            <tbody>
              ${c.medicamentos
                .map(
                  (m) => `<tr>
                    <td><strong>${escapar(m.nombre)}</strong></td>
                    <td>${escapar(m.dosis || '—')}</td>
                    <td>${escapar(m.frecuencia || '—')}</td>
                    <td>${m.duracion_dias ? `${escapar(m.duracion_dias)} día(s)` : '—'}</td>
                    <td>${escapar(m.notas || '—')}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`
      : '<p style="color:var(--color-texto-suave);margin:0">No se recetaron medicamentos en esta consulta.</p>';

    detalle.innerHTML = `
      <div class="cuadricula" style="gap:1.1rem">
        <section class="tarjeta">
          <h2>Información general</h2>
          <dl class="dato-par">
            <div><dt>Paciente</dt><dd>${escapar(c.paciente_nombre)}</dd></div>
            <div><dt>Médico</dt><dd>${escapar(c.medico_nombre)}</dd></div>
            <div><dt>Fecha</dt><dd>${escapar(formatearFecha(c.fecha))}</dd></div>
            <div><dt>Cita asociada</dt><dd>${c.cita_id ? `Cita #${escapar(c.cita_id)}` : 'Consulta directa'}</dd></div>
          </dl>
        </section>

        <section class="tarjeta">
          <h2>Evaluación médica</h2>
          <p><strong>Diagnóstico:</strong><br />${escapar(c.diagnostico)}</p>
          <p><strong>Tratamiento e indicaciones:</strong><br />${escapar(c.tratamiento || 'Sin indicaciones adicionales.')}</p>
          ${c.notas ? `<p style="margin-bottom:0"><strong>Notas:</strong><br />${escapar(c.notas)}</p>` : ''}
        </section>

        <section class="tarjeta">
          <h2>Medicamentos recetados</h2>
          ${tablaMeds}
        </section>
      </div>`;
  } catch (error) {
    detalle.innerHTML = '';
    mostrarError(mensaje, error);
  }
}
