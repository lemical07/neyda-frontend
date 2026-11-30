# Manual de Usuario — NEYDA

Bienvenido a **NEYDA**, el Sistema de Gestión Clínica pensado para simplificar el trabajo diario de su clínica privada.

---

## 1. ¿Qué es NEYDA y qué problemas resuelve?

NEYDA reemplaza las agendas de papel, las fichas sueltas y los cuadernos de citas por un sistema ordenado, rápido y seguro que comparten la enfermera y los médicos de la clínica.

Con NEYDA usted puede:
- **Encontrar a cualquier paciente en segundos** buscando por nombre, número de DPI o teléfono.
- **Evitar citas repetidas o empalmadas:** el sistema avisa automáticamente si un médico ya tiene un paciente agendado a esa hora.
- **Consultar el historial completo** de cada paciente, incluyendo sus diagnósticos anteriores y los medicamentos que se le recetaron.
- **Ver el resumen del día al instante:** cuántas citas hay hoy, cuántas faltan por atender y cómo se distribuyen entre los médicos.
- **Imprimir recetas limpias y ordenadas** al finalizar una consulta.

---

## 2. ¿Cómo ingresar y salir del sistema?

### Iniciar sesión
1. Abra la dirección web de la clínica en su navegador (`neyda-clinic.app`).
2. Escriba su **correo electrónico** y su **contraseña**.
3. Si desea verificar que escribió bien su contraseña, marque la casilla **Mostrar contraseña**.
4. Haga clic en el botón **Ingresar**.

> **Nota de seguridad:** Si escribe mal su contraseña varias veces seguidas, el sistema le pedirá esperar unos minutos antes de intentar de nuevo para proteger los datos de los pacientes. Si olvidó su contraseña, pídasela a la enfermera administradora.

### Cerrar sesión
1. Al terminar su turno o al levantarse de la computadora, mire la parte inferior del menú izquierdo.
2. Haga clic en el botón **Cerrar sesión**.
3. Su sesión se cerrará de inmediato y volverá a la pantalla de inicio.

---

## 3. ¿Qué puede hacer cada perfil en la clínica?

Cada persona ingresa con su propio usuario y ve únicamente las opciones que necesita para su trabajo:

| Actividad | Enfermera administradora | Médico |
|---|:---:|:---:|
| Ver el resumen diario | Sí (toda la clínica) | Sí (sus propias citas y consultas) |
| Buscar y ver fichas de pacientes | Sí | Sí |
| Registrar, editar o desactivar pacientes | Sí | No |
| Agendar, editar y cancelar citas | Sí | No |
| Ver la agenda de citas | Sí (ambos médicos) | Sí (solo su propia agenda) |
| Marcar una cita como completada | No | Sí |
| Consultar el historial clínico de un paciente | Sí (solo lectura) | Sí |
| Registrar consultas y recetar medicamentos | No | Sí |
| Imprimir el detalle de una consulta o receta | Sí | Sí |

---

## 4. Guía paso a paso

### 4.1 Registrar, editar y desactivar pacientes *(Enfermera)*

**Registrar un nuevo paciente:**
1. En el menú izquierdo, haga clic en **Pacientes**.
2. Presione el botón **+ Nuevo paciente**.
3. Llene los datos del formulario:
   - **Nombre completo** *(obligatorio)*
   - **DPI** *(obligatorio: exactamente 13 dígitos; no puede repetirse con otro paciente)*
   - **Fecha de nacimiento** y **Sexo** *(obligatorios)*
   - **Teléfono**, **Dirección** y **Contacto de emergencia** *(opcionales, pero muy útiles)*
4. Haga clic en **Guardar paciente**. El sistema abrirá la ficha del paciente recién creado.

**Buscar o editar un paciente:**
1. Entre a **Pacientes** y escriba el nombre, DPI o teléfono en el cuadro **Buscar paciente**.
2. Haga clic en **Ver ficha** para revisar sus datos o en **Editar** para corregir algún dato y guardar los cambios.

**Desactivar o reactivar un paciente:**
1. Si un paciente ya no asiste a la clínica, haga clic en **Desactivar** y confirme el aviso.
2. **Tranquilidad total:** desactivar a un paciente **nunca borra su historial clínico**. Si regresa más adelante, cambie el filtro **Mostrar** a *Pacientes desactivados* y haga clic en **Reactivar**.

---

### 4.2 Agendar, consultar y cancelar citas

**Agendar una cita nueva *(Enfermera)*:**
1. En el menú izquierdo, entre a **Agenda de citas** y haga clic en **+ Agendar cita** *(también puede agendar directo desde la ficha del paciente)*.
2. En el campo **Paciente**, escriba el nombre o DPI y seleccione a la persona de la lista.
3. Elija el **Médico**, la **Fecha**, la **Hora** y escriba brevemente el **Motivo de la cita**.
4. Haga clic en **Agendar cita**.
   - Si ese médico ya tiene otra cita pendiente en la misma fecha y hora, NEYDA le mostrará un aviso para que elija otro horario u otro médico.

**Revisar y filtrar la agenda *(Enfermera y Médico)*:**
1. Entre a **Agenda de citas** (o **Mi agenda** si es médico).
2. Por defecto verá las citas de **hoy**. Use los botones **← Día anterior**, **Hoy** y **Día siguiente →** o el calendario para cambiar de fecha.
3. También puede filtrar por **Estado** (*Pendientes*, *Completadas*, *Canceladas*) o por **Médico** (solo enfermera).

**Cambiar horario o cancelar una cita *(Enfermera)*:**
- Para cambiar la fecha, la hora o el médico de una cita pendiente, haga clic en **Editar**.
- Si el paciente no podrá asistir, haga clic en **Cancelar cita** y confirme. Ese horario quedará libre de inmediato para otro paciente.

---

### 4.3 Registrar una consulta con medicamentos *(Médico)*

1. Desde **Inicio** o **Mi agenda**, ubique al paciente que está atendiendo y haga clic en **Atender** o **Registrar consulta** *(también puede entrar a **Historial clínico** o a la ficha del paciente y presionar **+ Registrar consulta**)*.
2. Verifique que el nombre del paciente y la fecha sean correctos.
3. Escriba el **Diagnóstico** *(obligatorio)*, el **Tratamiento e indicaciones** y las **Notas adicionales** si aplica.
4. En la sección **Medicamentos recetados**:
   - Escriba el **Medicamento**, la **Dosis**, la **Frecuencia**, los **Días** de tratamiento y cualquier indicación especial.
   - Si necesita recetar más de un medicamento, haga clic en **+ Agregar medicamento** cuantas veces necesite.
   - Si no recetará medicamentos, puede dejar la fila vacía o presionar **Quitar**.
5. Haga clic en **Guardar consulta**.
   - La consulta y sus medicamentos quedarán guardados en el historial del paciente.
   - Si la consulta provenía de una cita, la cita se marcará automáticamente como **Completada**.

**Consultar historial e imprimir receta *(Enfermera y Médico)*:**
1. En el menú izquierdo, entre a **Historial clínico**.
2. Busque al paciente por nombre o DPI y selecciónelo.
3. Verá todas sus visitas ordenadas de la más reciente a la más antigua, junto con los medicamentos recetados en cada una.
4. Haga clic en **Ver detalle** en cualquier consulta y luego en **Imprimir receta** para obtener una copia lista para entregar al paciente.

---

### 4.4 Leer el resumen diario *(Inicio)*

Al ingresar a NEYDA, la pantalla de **Inicio** le muestra automáticamente el pulso del día con información real y actualizada:
- **Tarjetas superiores:** total de citas del día (pendientes y completadas), consultas registradas, pacientes activos *(vista de enfermera)* y citas pendientes para los próximos 7 días.
- **Agenda del día:** lista en orden de horario con las citas activas del día para acceder con un clic a la ficha del paciente o registrar la consulta.
- **Citas por médico hoy *(vista de enfermera)*:** barra visual que muestra cuántos pacientes tiene agendados cada médico ese día.
- **Selector de fecha:** si desea revisar el resumen de otro día, elija la fecha en la esquina superior derecha y los números se actualizarán al momento.

---

## 5. Preguntas frecuentes

- **¿Por qué no me aparece el botón "+ Nuevo paciente"?**
  Solo el perfil de *Enfermera administradora* registra o modifica datos de pacientes. Los médicos pueden buscar y revisar toda la información del paciente y su historial.
- **¿Por qué el sistema me pide iniciar sesión otra vez?**
  Por seguridad clínica, la sesión se cierra automáticamente después de varias horas de inactividad o al cerrar la pestaña del navegador. Solo vuelva a ingresar con su correo y contraseña.
- **¿Qué hago si me equivoqué al escribir un dato de un paciente?**
  La enfermera puede abrir el listado de **Pacientes**, hacer clic en **Editar**, corregir el dato y guardar.
