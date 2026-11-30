// NEYDA — Dashboard con resumen diario real consultado desde la base de datos.
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { esAdmin, esMedico } from '../auth.js';
import { RUTAS } from '../config.js';
import {
  escapar,
  hoyIso,
  formatearFechaLarga,
  formatearHora,
  etiquetaEstado,
  leerParametro,
  mostrarError,
  limpiarMensaje
} from '../utils.js';

const usuario = montarEstructura({ activo: 'inicio' });
if (usuario) iniciar(usuario);

function crearTarjetaMetrica({ valor, etiqueta, detalle, icono, altIcono }) {
  return `<article class="tarjeta tarjeta-metrica">
    <span class="metrica-etiqueta">${escapar(etiqueta)}</span>
    <span class="metrica-valor">${escapar(valor)}</span>
    ${detalle ? `<span class="metrica-etiqueta" style="font-size:.82rem">${escapar(detalle)}</span>` : ''}
    <img class="metrica-icono" src="${icono}" alt="${escapar(altIcono)}" loading="lazy" />
  </article>`;
}

function iniciar(usuarioActual) {
  const avisoAcceso = document.getElementById('aviso-acceso');
  const mensaje = document.getElementById('mensaje');
  const selectorFecha = document.getElementById('selector-fecha');
  const fechaResumen = document.getElementById('fecha-resumen');
  const alcanceResumen = document.getElementById('alcance-resumen');
  const tarjetas = document.getElementById('tarjetas-metricas');
  const tablaAgenda = document.getElementById('tabla-agenda-dia');
  const tarjetaMedicos = document.getElementById('tarjeta-medicos');
  const listaMedicos = document.getElementById('lista-medicos');
  const accionesRapidas = document.getElementById('acciones-rapidas');

  if (leerParametro('acceso') === 'denegado') {
    avisoAcceso.innerHTML =
      '<div class="aviso aviso-error" role="alert">No tiene permisos para entrar a esa sección con su perfil actual.</div>';
  }

  document.getElementById('saludo-titulo').textContent = `Hola, ${usuarioActual.nombre}`;
  if (esMedico()) {
    document.getElementById('banner-imagen').src = '/assets/img/doctor-estetoscopio.png';
    document.getElementById('banner-imagen').alt = 'Médico con bata blanca y estetoscopio en consultorio';
    document.getElementById('saludo-subtitulo').textContent =
      'Este es el resumen de sus citas y consultas registradas.';
    document.getElementById('col-medico-th').classList.add('oculto');
    accionesRapidas.innerHTML = `
      <a class="boton" href="${RUTAS.consultaNueva}">+ Registrar consulta</a>
      <a class="boton boton-secundario" href="${RUTAS.agenda}">Mi agenda</a>`;
  } else {
    document.getElementById('saludo-subtitulo').textContent =
      'Panorama general de la clínica: pacientes, citas y actividad de ambos médicos.';
    accionesRapidas.innerHTML = `
      <a class="boton" href="${RUTAS.citaNueva}">+ Agendar cita</a>
      <a class="boton boton-secundario" href="${RUTAS.pacienteNuevo}">+ Nuevo paciente</a>`;
  }

  selectorFecha.value = hoyIso();

  function renderizarMetricas(d) {
    if (esAdmin()) {
      tarjetas.innerHTML = [
        crearTarjetaMetrica({
          etiqueta: 'Citas del día',
          valor: d.citas.total,
          detalle: `${d.citas.pendiente} pendiente(s) · ${d.citas.completada} completada(s)`,
          icono: '/assets/img/icono-enfermeria.png',
          altIcono: 'Ícono de enfermería y gestión'
        }),
        crearTarjetaMetrica({
          etiqueta: 'Consultas realizadas',
          valor: d.consultasRegistradas,
          detalle: `${d.citas.cancelada} cita(s) cancelada(s)`,
          icono: '/assets/img/icono-equipos-medicos.png',
          altIcono: 'Ícono de equipos médicos'
        }),
        crearTarjetaMetrica({
          etiqueta: 'Pacientes activos',
          valor: d.pacientesActivos,
          detalle: `${d.pacientesRegistradosHoy} registrado(s) desde esta fecha`,
          icono: '/assets/img/icono-salud-bienestar.png',
          altIcono: 'Ícono de salud y bienestar'
        }),
        crearTarjetaMetrica({
          etiqueta: 'Pendientes próximos 7 días',
          valor: d.citasPendientesProximos7Dias,
          detalle: `${d.medicosActivos} médico(s) activos`,
          icono: '/assets/img/icono-enfermeria.png',
          altIcono: 'Ícono de agenda clínica'
        })
      ].join('');
    } else {
      tarjetas.innerHTML = [
        crearTarjetaMetrica({
          etiqueta: 'Mis citas de hoy',
          valor: d.citas.total,
          detalle: `${d.citas.pendiente} por atender`,
          icono: '/assets/img/icono-enfermeria.png',
          altIcono: 'Ícono de citas médicas'
        }),
        crearTarjetaMetrica({
          etiqueta: 'Atendidas',
          valor: d.citas.completada,
          detalle: `${d.citas.cancelada} cancelada(s)`,
          icono: '/assets/img/icono-salud-bienestar.png',
          altIcono: 'Ícono de salud y bienestar'
        }),
        crearTarjetaMetrica({
          etiqueta: 'Consultas registradas',
          valor: d.consultasRegistradas,
          detalle: 'Con historial guardado',
          icono: '/assets/img/icono-equipos-medicos.png',
          altIcono: 'Ícono de equipos médicos'
        }),
        crearTarjetaMetrica({
          etiqueta: 'Próximos 7 días',
          valor: d.citasPendientesProximos7Dias,
          detalle: 'Citas pendientes en su agenda',
          icono: '/assets/img/icono-enfermeria.png',
          altIcono: 'Ícono de agenda'
        })
      ].join('');
    }
  }

  function renderizarAgenda(agenda) {
    const columnas = esMedico() ? 4 : 5;
    if (!agenda.length) {
      tablaAgenda.innerHTML = `<tr class="fila-vacia"><td colspan="${columnas}">No hay citas activas programadas para esta fecha.</td></tr>`;
      return;
    }
    tablaAgenda.innerHTML = agenda
      .map((c) => {
        const accion =
          esMedico() && c.estado === 'pendiente'
            ? `<a class="boton boton-pequeno" href="${RUTAS.consultaNueva}?paciente_id=${c.paciente_id}&cita_id=${c.id}">Atender</a>`
            : `<a class="boton boton-secundario boton-pequeno" href="${RUTAS.pacienteDetalle}?id=${c.paciente_id}">Ver ficha</a>`;
        return `<tr>
          <td><strong>${escapar(formatearHora(c.hora))}</strong></td>
          <td>${escapar(c.paciente_nombre)}</td>
          ${esMedico() ? '' : `<td>${escapar(c.medico_nombre)}</td>`}
          <td>${etiquetaEstado(c.estado)}</td>
          <td>${accion}</td>
        </tr>`;
      })
      .join('');
  }

  function renderizarCargaMedicos(citasPorMedico) {
    if (!esAdmin() || !Array.isArray(citasPorMedico)) {
      tarjetaMedicos.classList.add('oculto');
      return;
    }
    tarjetaMedicos.classList.remove('oculto');
    const maximo = Math.max(...citasPorMedico.map((m) => m.total), 1);
    listaMedicos.innerHTML = citasPorMedico.length
      ? citasPorMedico
          .map((m) => {
            const porcentaje = Math.round((m.total / maximo) * 100);
            return `<div class="barra-carga-item">
              <div class="barra-carga-cabeza">
                <strong>${escapar(m.medico_nombre)}</strong>
                <span>${escapar(m.total)} cita(s)</span>
              </div>
              <div class="barra-carga-fondo">
                <div class="barra-carga-relleno" style="width:${porcentaje}%"></div>
              </div>
            </div>`;
          })
          .join('')
      : '<p style="color:var(--color-texto-suave);margin:0">No hay médicos activos registrados.</p>';
  }

  async function cargar() {
    limpiarMensaje(mensaje);
    const fecha = selectorFecha.value || hoyIso();
    fechaResumen.textContent = formatearFechaLarga(fecha);
    alcanceResumen.textContent = esAdmin()
      ? 'Resumen general de la clínica (datos en tiempo real).'
      : 'Resumen personal de sus atenciones (datos en tiempo real).';

    tarjetas.innerHTML = '<div class="cargando" style="grid-column:1/-1">Cargando resumen diario…</div>';
    tablaAgenda.innerHTML = `<tr class="fila-vacia"><td colspan="${esMedico() ? 4 : 5}">Cargando agenda…</td></tr>`;

    try {
      const { datos } = await api.get('/dashboard/resumen', { fecha });
      renderizarMetricas(datos);
      renderizarAgenda(datos.agendaDelDia || []);
      renderizarCargaMedicos(datos.citasPorMedico);
    } catch (error) {
      tarjetas.innerHTML = '';
      tablaAgenda.innerHTML = '';
      mostrarError(mensaje, error);
    }
  }

  selectorFecha.addEventListener('change', cargar);
  cargar();
}
