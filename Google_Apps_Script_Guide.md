# Guía para Google Apps Script

Para conectar tu Google Sheets con la aplicación web, sigue estos pasos:

1. En tu archivo de Google Sheets, ve a **Extensiones > Apps Script**.
2. Borra cualquier código que haya y pega el siguiente:

```javascript
function doGet(e) {
  var spreadsheetId = 'TU_ID_DE_GOOGLE_SHEET_AQUI'; // Reemplázalo con el ID de tu URL
  var sheet = SpreadsheetApp.openById(spreadsheetId);
  
  // Leer la hoja de Vistas
  var vistasSheet = sheet.getSheetByName("Vistas");
  var vistasData = vistasSheet.getDataRange().getValues();
  var vistas = [];
  
  // Asumiendo que la fila 1 es el encabezado
  for (var i = 1; i < vistasData.length; i++) {
    vistas.push({
      id: vistasData[i][0].toString(),
      nombre: vistasData[i][1],
      url: vistasData[i][2],
      orden: Number(vistasData[i][3]),
      tiempo: Number(vistasData[i][4]),
      estado: vistasData[i][5].toString().toLowerCase()
    });
  }
  
  // Leer la hoja de Calendario
  var calSheet = sheet.getSheetByName("Calendario");
  // Usar getDisplayValues() para obtener el texto exacto (ej. "22/5/2026") y no objetos Date que pueden causar problemas de zona horaria
  var calData = calSheet.getDataRange().getDisplayValues();
  var eventos = [];
  
  for (var j = 1; j < calData.length; j++) {
    eventos.push({
      id: calData[j][0],
      titulo: calData[j][1],
      descripcion: calData[j][2],
      fecha_inicio: calData[j][3],
      hora_inicio: calData[j][4],
      estado: calData[j][5].toLowerCase(),
      responsable: calData[j][6] || ''
    });
  }
  
  var responseData = {
    views: vistas,
    events: eventos
  };
  
  return ContentService.createTextOutput(JSON.stringify(responseData))
    .setMimeType(ContentService.MimeType.JSON);
}
```

3. **Guarda** el proyecto (icono de disquete).
4. Ve a **Implementar > Nueva implementación**.
5. Tipo: **Aplicación web**.
6. Descripción: "API v1".
7. Ejecutar como: **Tú**.
8. Quién tiene acceso: **Cualquier persona**.
9. Dale a **Implementar**, autoriza los permisos si te los pide.
10. Copia la **URL de la aplicación web** generada.
11. Pega esa URL en el archivo `src/services/api.ts` de este proyecto, reemplazando el mock por un fetch real:
```typescript
export async function fetchDashboardData(): Promise<DashboardData> {
  const SCRIPT_URL = 'PEGA_TU_URL_AQUI';
  const response = await fetch(SCRIPT_URL);
  return await response.json();
}
```
