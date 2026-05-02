# Estructura del Google Sheets

Para que la aplicación web pueda leer correctamente los datos, tu archivo de Google Sheets debe tener **exactamente dos pestañas** con los siguientes nombres y columnas en la **Fila 1 (Encabezados)**.

## Pestaña 1: `Vistas`
Esta pestaña controla qué páginas web se mostrarán en la rotación automática.

| A (Columna 1) | B (Columna 2) | C (Columna 3) | D (Columna 4) | E (Columna 5) | F (Columna 6) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ID** | **Nombre** | **URL** | **Orden** | **Tiempo** | **Estado** |

**Descripción de los campos:**
- **ID**: Un identificador único (ej: `V1`, `V2`, `1`, `2`).
- **Nombre**: El título que aparecerá en la parte superior del visor (ej: `Dashboard Ventas`).
- **URL**: El enlace completo de la página web (ej: `https://mi-dashboard.com`). *Asegúrate de que la URL permite ser embebida en iframes*.
- **Orden**: Un número que indica en qué posición aparecerá (ej: `1`, `2`, `3`).
- **Tiempo**: El tiempo en **segundos** que esta vista permanecerá en pantalla antes de rotar (ej: `60` para 1 minuto). *Recuerda: si interactúas con la pantalla, este tiempo se reiniciará para evitar que cambie mientras la usas.*
- **Estado**: Debe decir `activo` para que se muestre, o `inactivo` para ocultarla temporalmente.

---

## Pestaña 2: `Calendario`
Esta pestaña alimenta la barra lateral de eventos y tareas.

| A (Columna 1) | B (Columna 2) | C (Columna 3) | D (Columna 4) | E (Columna 5) | F (Columna 6) | G (Columna 7) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ID** | **Titulo** | **Descripcion** | **FechaInicio** | **FechaFin** | **Estado** | **Responsable** |

**Descripción de los campos:**
- **ID**: Un identificador único (ej: `E1`, `E2`).
- **Titulo**: El título corto del evento (ej: `Revisión de Seguridad`).
- **Descripcion**: Detalles más extensos sobre el evento (ej: `Revisión mensual de los protocolos del área norte`).
- **FechaInicio**: La fecha y hora en la que inicia. El formato ideal es `YYYY-MM-DD HH:MM` o simplemente una celda de tipo Fecha/Hora en Google Sheets (ej: `2024-05-10 14:00`).
- **FechaFin**: La fecha y hora en la que termina.
- **Estado**: Controla el color del evento. Debe ser estrictamente una de estas tres palabras:
  - `pendiente` (Muestra color Amarillo)
  - `cumplido` (Muestra color Verde)
  - `vencido` (Muestra color Rojo)
- **Responsable**: Nombre de la persona encargada (ej: `Juan Pérez`).

---
> **Nota importante:** El script de Google Apps (`Google_Apps_Script_Guide.md`) asume que los encabezados están en la **fila 1** y que los datos comienzan en la **fila 2**. El orden exacto de las columnas de la A a la G es crucial porque el script las lee por su posición.
