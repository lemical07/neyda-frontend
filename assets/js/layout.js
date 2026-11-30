// NEYDA — Estructura común: menú lateral según el rol, barra superior y cierre de sesión.
import { RUTAS, ROL_ADMIN, NOMBRE_ROL } from './config.js';
import { exigirSesion, cerrarSesion } from './auth.js';
import { escapar } from './utils.js';

const ICONOS = {
  inicio:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  pacientes:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M17 5.5a3 3 0 0 1 0 5.8"/><path d="M18.5 14.8c1.8.6 2.8 2.2 3 4.2"/></svg>',
  agenda:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="m9 15 2 2 4-4"/></svg>',
  historial:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M12 11v6M9 14h6"/></svg>',
  salir:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5"/><path d="M15 8l4 4-4 4M19 12H9"/></svg>'
};

function opcionesMenu(usuario) {
  const esAdminUsuario = usuario.rol === ROL_ADMIN;
  return [
    { id: 'inicio', texto: 'Inicio', ruta: RUTAS.dashboard, icono: ICONOS.inicio },
    { id: 'pacientes', texto: 'Pacientes', ruta: RUTAS.pacientes, icono: ICONOS.pacientes },
    {
      id: 'agenda',
      texto: esAdminUsuario ? 'Agenda de citas' : 'Mi agenda',
      ruta: RUTAS.agenda,
      icono: ICONOS.agenda
    },
    { id: 'historial', texto: 'Historial clínico', ruta: RUTAS.historialPaciente, icono: ICONOS.historial }
  ];
}

// activo: id de la opción del menú que se resalta. roles: roles que pueden ver la página.
export function montarEstructura({ activo, roles } = {}) {
  const usuario = exigirSesion(roles);
  if (!usuario) return null;

  const menu = document.getElementById('menu-lateral');
  const barra = document.getElementById('barra-superior');

  menu.innerHTML = `
    <a class="marca" href="${RUTAS.dashboard}" aria-label="NEYDA, ir al inicio">
      <img class="marca-logo" src="/assets/img/logo.svg" alt="" />
      <span><span class="marca-nombre">NEYDA</span><span class="marca-detalle">Gestión clínica</span></span>
    </a>
    <nav aria-label="Menú principal">
      <ul class="menu-lista">
        ${opcionesMenu(usuario)
          .map(
            (op) => `<li><a class="menu-enlace ${op.id === activo ? 'activo' : ''}" href="${op.ruta}"
              ${op.id === activo ? 'aria-current="page"' : ''}>${op.icono}<span>${escapar(op.texto)}</span></a></li>`
          )
          .join('')}
      </ul>
    </nav>
    <div class="menu-pie">
      <div class="usuario-actual">
        <strong>${escapar(usuario.nombre)}</strong>
        <span class="usuario-rol">${escapar(NOMBRE_ROL[usuario.rol] || usuario.rol)}</span>
      </div>
      <button type="button" class="boton boton-contorno-claro" id="boton-salir">
        ${ICONOS.salir.replace('<svg', '<svg width="18" height="18"')} Cerrar sesión
      </button>
    </div>`;

  barra.innerHTML = `
    <strong class="marca-nombre" style="font-size:1.1rem">NEYDA</strong>
    <button type="button" class="boton-menu" id="boton-menu" aria-label="Abrir el menú" aria-expanded="false">☰</button>`;

  const botonMenu = document.getElementById('boton-menu');
  botonMenu.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierto');
    botonMenu.setAttribute('aria-expanded', String(abierto));
  });

  document.getElementById('boton-salir').addEventListener('click', cerrarSesion);
  return usuario;
}
