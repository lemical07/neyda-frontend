// NEYDA — Registrar una consulta médica con uno o más medicamentos (solo médicos).
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { RUTAS, ROL_MEDICO } from '../config.js';
import {
  escapar,
  hoyIso,
  leerParametro,
  debounce,
  mostrarError,
  limpiarMensaje,
  conBotonOcupado,
  notificar
} from '../utils.js';

if (montarEstructura({ activo: 'historial', roles: [ROL_MEDICO] })) iniciar();

function crearFilaMedicamento() {
  const fila = document.createElement('div');
  fila.className = 'fila-medicamento';
  fila.innerHTML = `
    <div class="campo">
      <label>Medicamento <span class="obligatorio">*</span></label>
      <input type="text" data-campo="nombre" maxlength="150" placeholder="Ej. Amoxicilina 500mg" required />
    </div>
    <div class="campo">
      <label>Dosis</label>
      <input type="text" data-campo="dosis" maxlength="100" placeholder="Ej. 1 cápsula" />
    </div>
    <div class="campo">
      <label>Frecuencia</label>
      <input type="text" data-campo="frecuencia" maxlength="100" placeholder="Ej. Cada 8 horas" />
    </div>
    <div class="campo">
      <label>Días</label>
      <input type="number" data-campo="duracion_dias" min="1" max="3650" placeholder="7" />
    </div>
    <div>
      <button type="button" class="boton boton-peligro boton-pequeno" data-quitar="1" title="Quitar medicamento">Quitar</button>
    </div>
    <div class="campo" style="grid-column: 1 / -1">
      <label>Indicaciones del medicamento (opcional)</label>
      <input type="text" data-campo="notas" maxlength="500" placeholder="Ej. Tomar después de los alimentos" />
    </div>`;
  return fila;
}

async function iniciar() {
  const mensaje = document.getElementById('mensaje');
  const formulario = document.getElementById('formulario-consulta');
  const botonGuardar = document.getElementById('boton-guardar');

  const buscar = document.getElementById('buscar-paciente');
  const campoPaciente = document.getElementById('paciente_id');
  const campoCita = document.getElementById('cita_id');
  const elegido = document.getElementById('paciente-elegido');
  const sugerencias = document.getElementById('sugerencias');
  const campoFecha = document.getElementById('fecha');
  const contenedorMeds = document.getElementById('contenedor-medicamentos');

  campoFecha.value = hoyIso();
  campoFecha.max = hoyIso();

  function elegirPaciente(paciente, infoCita = '') {
    campoPaciente.value = paciente.id;
    elegido.innerHTML =
      `Paciente: <strong>${escapar(paciente.nombre_completo)}</strong>` +
      (paciente.dpi ? ` · DPI ${escapar(paciente.dpi)}` : '') +
      (infoCita ? ` · ${escapar(infoCita)}` : '');
    elegido.classList.remove('oculto');
    sugerencias.classList.add('oculto');
    buscar.value = '';
  }

  // Agregar primera fila de medicamento lista para usar (el médico puede quitarla si no receta)
  const agregarFila = () => contenedorMeds.appendChild(crearFilaMedicamento());
  document.getElementById('boton-agregar-med').addEventListener('click', agregarFila);
  contenedorMeds.addEventListener('click', (evento) => {
    if (evento.target.closest('button[data-quitar]')) {
      evento.target.closest('.fila-medicamento').remove();
    }
  });
  agregarFila();

  // Búsqueda de paciente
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

  // Preselección si viene desde la agenda o la ficha del paciente
  const pacientePrevio = leerParametro('paciente_id');
  const citaPrevia = leerParametro('cita_id');
  if (citaPrevia) campoCita.value = citaPrevia;
  if (pacientePrevio) {
    try {
      const { datos } = await api.get(`/pacientes/${pacientePrevio}`);
      elegirPaciente(datos, citaPrevia ? `Vinculada a cita #${citaPrevia}` : '');
      const rutaVolver = `${RUTAS.historialPaciente}?id=${datos.id}`;
      document.getElementById('enlace-volver').href = rutaVolver;
      document.getElementById('boton-cancelar').href = rutaVolver;
      if (citaPrevia) buscar.disabled = true;
    } catch (error) {
      mostrarError(mensaje, error);
    }
  }

  function leerMedicamentos() {
    const filas = Array.from(contenedorMeds.querySelectorAll('.fila-medicamento'));
    const medicamentos = [];
    const errores = [];

    filas.forEach((fila, indice) => {
      const leer = (campo) => fila.querySelector(`[data-campo="${campo}"]`).value.trim();
      const nombre = leer('nombre');
      const dosis = leer('dosis');
      const frecuencia = leer('frecuencia');
      const duracionTexto = leer('duracion_dias');
      const notas = leer('notas');

      // Si toda la fila está vacía, se ignora sin molestar al médico
      if (!nombre && !dosis && !frecuencia && !duracionTexto && !notas) return;
      if (!nombre) {
        errores.push(`Medicamento ${indice + 1}: escriba el nombre del medicamento`);
        return;
      }
      medicamentos.push({
        nombre,
        dosis: dosis || null,
        frecuencia: frecuencia || null,
        duracion_dias: duracionTexto ? Number(duracionTexto) : null,
        notas: notas || null
      });
    });

    return { medicamentos, errores };
  }

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarMensaje(mensaje);

    const diagnostico = document.getElementById('diagnostico').value.trim();
    const { medicamentos, errores } = leerMedicamentos();
    if (!campoPaciente.value) errores.unshift('Busque y seleccione al paciente');
    if (!diagnostico) errores.unshift('Escriba el diagnóstico de la consulta');

    if (errores.length) {
      mostrarError(mensaje, { message: 'Revise los datos de la consulta', detalles: errores });
      return;
    }

    const cuerpo = {
      paciente_id: Number(campoPaciente.value),
      cita_id: campoCita.value ? Number(campoCita.value) : null,
      fecha: campoFecha.value || hoyIso(),
      diagnostico,
      tratamiento: document.getElementById('tratamiento').value.trim(),
      notas: document.getElementById('notas').value.trim(),
      medicamentos
    };

    try {
      const respuesta = await conBotonOcupado(botonGuardar, 'Guardando consulta…', () =>
        api.post('/consultas', cuerpo)
      );
      notificar(respuesta.mensaje);
      window.location.href = `${RUTAS.historialPaciente}?id=${respuesta.datos.paciente_id}`;
    } catch (error) {
      mostrarError(mensaje, error);
    }
  });
}
