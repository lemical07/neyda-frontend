// NEYDA — Historial clínico de un paciente (consultas y medicamentos recetados).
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
  debounce,
  mostrarError,
  limpiarMensaje,
  mostrarCargando
} from '../utils.js';

if (montarEstructura({ activo: 'historial' })) iniciar();

function tarjetaConsulta(c) {
  const medicamentosHtml = c.medicamentos?.length
    ? `<div style="margin-top:.8rem">
        <strong style="font-size:.88rem;color:var(--color-primario-oscuro)">Medicamentos recetados (${c.medicamentos.length}):</strong>
        <div class="lista-medicamentos">
          ${c.medicamentos
            .map((m) => {
              const partes = [
                m.dosis ? `Dosis: ${m.dosis}` : '',
                m.frecuencia ? `Frecuencia: ${m.frecuencia}` : '',
                m.duracion_dias ? `Duración: ${m.duracion_dias} día(s)` : ''
              ].filter(Boolean);
              return `<div class="medicamento-item">
                <strong>${escapar(m.nombre)}</strong>
                ${partes.length ? `<span>${escapar(partes.join(' · '))}</span>` : ''}
                ${m.notas ? `<span style="color:var(--color-texto-suave);flex-basis:100%">Nota: ${escapar(m.notas)}</span>` : ''}
              </div>`;
            })
            .join('')}
        </div>
      </div>`
    : '<p style="margin-top:.6rem;color:var(--color-texto-suave);font-size:.88rem">Sin medicamentos recetados en esta consulta.</p>';

  return `<li>
    <article class="tarjeta">
      <div class="cabecera-pagina" style="margin-bottom:.75rem">
        <div>
          <h3>${escapar(formatearFecha(c.fecha))}</h3>
          <p style="font-size:.88rem">Atendido por <strong>${escapar(c.medico_nombre || 'Médico')}</strong>${
            c.cita_id ? ` · Cita #${escapar(c.cita_id)}` : ''
          }</p>
        </div>
        <a class="boton boton-secundario boton-pequeno" href="${RUTAS.consultaDetalle}?id=${c.id}">Ver detalle</a>
      </div>
      <p><strong>Diagnóstico:</strong> ${escapar(c.diagnostico)}</p>
      ${c.tratamiento ? `<p><strong>Tratamiento:</strong> ${escapar(c.tratamiento)}</p>` : ''}
      ${c.notas ? `<p><strong>Notas:</strong> ${escapar(c.notas)}</p>` : ''}
      ${medicamentosHtml}
    </article>
  </li>`;
}

function iniciar() {
  const buscar = document.getElementById('buscar-paciente');
  const sugerencias = document.getElementById('sugerencias');
  const mensaje = document.getElementById('mensaje');
  const contenedor = document.getElementById('contenedor-historial');
  const nombrePaciente = document.getElementById('nombre-paciente');
  const datosPaciente = document.getElementById('datos-paciente');
  const acciones = document.getElementById('acciones-historial');
  const lista = document.getElementById('lista-consultas');
  const resumen = document.getElementById('resumen-expediente');
  const avisoRol = document.getElementById('aviso-rol');

  if (esAdmin()) {
    avisoRol.textContent = 'Modo solo lectura: la enfermera puede consultar el historial completo, pero solo los médicos registran consultas y recetas.';
    avisoRol.classList.remove('oculto');
  }

  async function cargarHistorial(idPaciente) {
    limpiarMensaje(mensaje);
    contenedor.classList.remove('oculto');
    mostrarCargando(lista, 'Cargando historial del paciente…');

    try {
      const { paciente, datos, total } = await api.get(`/pacientes/${idPaciente}/historial`);
      document.title = `Historial de ${paciente.nombre_completo} — NEYDA`;
      nombrePaciente.textContent = paciente.nombre_completo;
      datosPaciente.innerHTML =
        `DPI ${escapar(paciente.dpi)} · ${escapar(calcularEdad(paciente.fecha_nacimiento))} años · ` +
        `${escapar(NOMBRE_SEXO[paciente.sexo] || paciente.sexo)} · ${etiquetaActivo(paciente.activo)}`;

      const botones = [
        `<a class="boton boton-secundario" href="${RUTAS.pacienteDetalle}?id=${paciente.id}">Ver ficha</a>`
      ];
      if (esMedico() && paciente.activo) {
        botones.unshift(
          `<a class="boton" href="${RUTAS.consultaNueva}?paciente_id=${paciente.id}">+ Registrar consulta</a>`
        );
      }
      acciones.innerHTML = botones.join('');

      resumen.textContent =
        total === 0
          ? 'Este paciente todavía no tiene consultas registradas.'
          : `${total} consulta(s) registrada(s). Última visita: ${formatearFecha(datos[0].fecha)}.`;

      lista.innerHTML = datos.length
        ? datos.map(tarjetaConsulta).join('')
        : '<li><div class="tarjeta"><p style="margin:0;color:var(--color-texto-suave)">No hay consultas registradas para este paciente todavía.</p></div></li>';
    } catch (error) {
      contenedor.classList.add('oculto');
      mostrarError(mensaje, error);
    }
  }

  buscar.addEventListener(
    'input',
    debounce(async () => {
      const texto = buscar.value.trim();
      if (texto.length < 2) {
        sugerencias.classList.add('oculto');
        return;
      }
      try {
        const { datos } = await api.get('/pacientes', { q: texto, activo: 'todos', limite: 10 });
        sugerencias.innerHTML = datos.length
          ? datos
              .map(
                (p) =>
                  `<li><button type="button" data-id="${p.id}">${escapar(p.nombre_completo)} — DPI ${escapar(p.dpi)}${
                    p.activo ? '' : ' (Inactivo)'
                  }</button></li>`
              )
              .join('')
          : '<li><span style="padding:.55rem .8rem;display:block;color:var(--color-texto-suave)">No se encontraron pacientes</span></li>';
        sugerencias.classList.remove('oculto');
      } catch (error) {
        mostrarError(mensaje, error);
      }
    }, 300)
  );

  sugerencias.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-id]');
    if (!boton) return;
    sugerencias.classList.add('oculto');
    buscar.value = '';
    const url = new URL(window.location.href);
    url.searchParams.set('id', boton.dataset.id);
    window.history.replaceState({}, '', url);
    cargarHistorial(boton.dataset.id);
  });

  const idInicial = leerParametro('id');
  if (idInicial) {
    cargarHistorial(idInicial);
  }
}
