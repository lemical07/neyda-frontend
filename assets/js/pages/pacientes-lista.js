// NEYDA — Lista de pacientes: búsqueda, filtros, y acciones según el rol.
import { api } from '../api.js';
import { montarEstructura } from '../layout.js';
import { esAdmin } from '../auth.js';
import { RUTAS } from '../config.js';
import {
  escapar,
  calcularEdad,
  etiquetaActivo,
  NOMBRE_SEXO,
  debounce,
  mostrarError,
  limpiarMensaje,
  mostrarCargando,
  confirmar,
  notificar
} from '../utils.js';

if (montarEstructura({ activo: 'pacientes' })) iniciar();

function iniciar() {
  const LIMITE = 20;
  let pagina = 1;
  let total = 0;

  const tabla = document.getElementById('tabla-pacientes');
  const mensaje = document.getElementById('mensaje');
  const busqueda = document.getElementById('busqueda');
  const filtroEstado = document.getElementById('filtro-estado');
  const resumen = document.getElementById('resumen-pagina');
  const anterior = document.getElementById('pagina-anterior');
  const siguiente = document.getElementById('pagina-siguiente');

  // Solo la enfermera (admin) puede registrar pacientes: el botón se oculta para el médico
  if (esAdmin()) document.getElementById('boton-nuevo').classList.remove('oculto');

  function filaPaciente(p) {
    const acciones = [
      `<a class="boton boton-secundario boton-pequeno" href="${RUTAS.pacienteDetalle}?id=${p.id}">Ver ficha</a>`,
      `<a class="boton boton-secundario boton-pequeno" href="${RUTAS.historialPaciente}?id=${p.id}">Historial</a>`
    ];
    if (esAdmin()) {
      acciones.push(
        `<a class="boton boton-secundario boton-pequeno" href="${RUTAS.pacienteEditar}?id=${p.id}">Editar</a>`
      );
      acciones.push(
        p.activo
          ? `<button type="button" class="boton boton-peligro boton-pequeno" data-accion="desactivar" data-id="${p.id}" data-nombre="${escapar(p.nombre_completo)}">Desactivar</button>`
          : `<button type="button" class="boton boton-pequeno" data-accion="reactivar" data-id="${p.id}">Reactivar</button>`
      );
    }
    return `<tr>
      <td><strong>${escapar(p.nombre_completo)}</strong></td>
      <td>${escapar(p.dpi)}</td>
      <td>${escapar(calcularEdad(p.fecha_nacimiento))} años · ${escapar(NOMBRE_SEXO[p.sexo] || p.sexo)}</td>
      <td>${escapar(p.telefono || '—')}</td>
      <td>${etiquetaActivo(p.activo)}</td>
      <td><div class="celda-acciones">${acciones.join('')}</div></td>
    </tr>`;
  }

  async function cargar() {
    limpiarMensaje(mensaje);
    tabla.innerHTML = '<tr class="fila-vacia"><td colspan="6">Cargando pacientes…</td></tr>';
    try {
      const respuesta = await api.get('/pacientes', {
        q: busqueda.value.trim(),
        activo: filtroEstado.value,
        limite: LIMITE,
        pagina
      });
      total = respuesta.total;
      tabla.innerHTML = respuesta.datos.length
        ? respuesta.datos.map(filaPaciente).join('')
        : '<tr class="fila-vacia"><td colspan="6">No se encontraron pacientes con esos datos.</td></tr>';

      const desde = total === 0 ? 0 : (pagina - 1) * LIMITE + 1;
      const hasta = Math.min(pagina * LIMITE, total);
      resumen.textContent = `Mostrando ${desde}–${hasta} de ${total} pacientes`;
      anterior.disabled = pagina <= 1;
      siguiente.disabled = pagina * LIMITE >= total;
    } catch (error) {
      tabla.innerHTML = '';
      mostrarError(mensaje, error);
    }
  }

  busqueda.addEventListener(
    'input',
    debounce(() => {
      pagina = 1;
      cargar();
    })
  );
  filtroEstado.addEventListener('change', () => {
    pagina = 1;
    cargar();
  });
  anterior.addEventListener('click', () => {
    pagina -= 1;
    cargar();
  });
  siguiente.addEventListener('click', () => {
    pagina += 1;
    cargar();
  });

  tabla.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    const { accion, id, nombre } = boton.dataset;

    try {
      if (accion === 'desactivar') {
        const acepta = await confirmar({
          titulo: 'Desactivar paciente',
          mensaje: `¿Desea desactivar a ${nombre}? Dejará de aparecer en la lista, pero su historial clínico se conserva.`,
          textoConfirmar: 'Sí, desactivar',
          peligro: true
        });
        if (!acepta) return;
        await api.delete(`/pacientes/${id}`);
        notificar('Paciente desactivado');
      } else if (accion === 'reactivar') {
        await api.patch(`/pacientes/${id}/reactivar`);
        notificar('Paciente reactivado');
      }
      cargar();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  mostrarCargando(mensaje, '');
  limpiarMensaje(mensaje);
  cargar();
}
